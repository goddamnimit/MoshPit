// The world shared by the film and the ads: three devices on a stage, each with
// a live screen. `draw(t, plan)` is the only way a frame is produced.
import * as THREE from '../vendor/three.min.js';
import { createSim } from '../../js/mosh.js';
import { createPhone, createTablet, createTelevision } from './devices.js';
import { paintScreen } from './screens.js';
import { createStage } from './stage.js';
import { clamp, easeInOut, span } from './util.js';

/** A diagonal glint on a small canvas laid over the screen glass. */
function createSweep(geometry) {
  const canvas = Object.assign(document.createElement('canvas'), { width: 128, height: 256 });
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, blending: 2 }));
  function draw(progress, strength) {
    ctx.clearRect(0, 0, 128, 256);
    const centre = progress * 1.6 - 0.3;
    const gradient = ctx.createLinearGradient(0, 256, 128, 0);
    const stop = (at, alpha) => gradient.addColorStop(clamp(at), `rgba(255,255,255,${alpha})`);
    stop(centre - 0.22, 0); stop(centre - 0.06, 0.12 * strength); stop(centre, 0.42 * strength);
    stop(centre + 0.05, 0.12 * strength); stop(centre + 0.2, 0);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 256);
    texture.needsUpdate = true;
  }
  return { mesh, draw };
}

export function createRig(canvas, { capture = false } = {}) {
  const stage = createStage(canvas, { capture });
  const anisotropy = Math.min(8, stage.maxAnisotropy);
  const devices = { phone: createPhone(anisotropy), tablet: createTablet(anisotropy), monitor: createTelevision(anisotropy) };
  const sweeps = {};
  for (const [name, device] of Object.entries(devices)) {
    stage.scene.add(device.group);
    const screen = device.group.children.find((child) => child.material?.map === device.texture);
    const sweep = createSweep(screen.geometry);
    sweep.mesh.position.z = screen.position.z + 0.002;
    sweep.mesh.renderOrder = 4;
    device.group.add(sweep.mesh);
    sweeps[name] = sweep;
  }
  const sims = new Map();
  const engine = (spec, t) => {
    if (!sims.has(spec)) sims.set(spec, createSim(spec));
    return sims.get(spec).seek(t);
  };
  const scratch = Object.assign(document.createElement('canvas'), { width: 540, height: 960 });

  /**
   * plan: { camera: [x,y,z], target: [x,y,z], glow, wall: {sim, opacity},
   *         phone|tablet|monitor: { pos, turn, tilt, opacity, sweep: [a, b], screen } }
   */
  function draw(t, plan) {
    stage.camera.position.set(...plan.camera);
    stage.camera.lookAt(...plan.target);
    stage.backdrop(t, plan.glow);
    if (plan.wall?.opacity > 0.004) stage.setWall(engine(plan.wall.sim, t).present({ t }), plan.wall.opacity);
    else stage.setWall(null, 0);
    for (const [name, device] of Object.entries(devices)) {
      const state = plan[name];
      const opacity = state?.opacity ?? 0;
      device.fader.set(opacity);
      if (!device.group.visible) continue;
      const [x, y, z] = state.pos;
      device.group.position.set(x, y + Math.sin(t * 0.8) * 0.025, z);
      device.group.rotation.set(state.tilt ?? 0, state.turn ?? 0, 0);
      const sweep = sweeps[name];
      sweep.mesh.visible = Boolean(state.sweep && t > state.sweep[0] && t < state.sweep[1]);
      if (sweep.mesh.visible) {
        const p = span(t, ...state.sweep);
        sweep.draw(easeInOut(p), Math.sin(Math.PI * p));
      }
      paintScreen(device, { ...state.screen, engine: engine(state.screen.sim, t) }, t, scratch);
    }
    stage.render();
  }

  return { draw, resize: stage.resize, dispose: stage.dispose, camera: stage.camera };
}
