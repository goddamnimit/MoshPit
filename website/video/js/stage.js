// Renderer, camera, lights and the backdrop: near-black, a coral glow, drifting
// macroblocks, and an optional wall of live mosh behind everything.
import * as THREE from '../vendor/three.min.js';
import { PALETTE, lerp, seeded } from './util.js';

const BLOCKS = 110;

function canvasTexture(size, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createStage(canvas, { capture = false } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas, antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: capture,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(new THREE.Color(PALETTE.ink), 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(new THREE.Color(PALETTE.ink), 24, 60);
  const camera = new THREE.PerspectiveCamera(28, 16 / 9, 0.1, 120);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x201018, 1.4));
  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.position.set(-5, 5, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xff3b59, 3.2);
  rim.position.set(7, -1, 2);
  scene.add(rim);

  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: canvasTexture(512, (ctx, size) => {
        const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        gradient.addColorStop(0, 'rgba(255, 59, 89, 0.34)');
        gradient.addColorStop(0.45, 'rgba(140, 30, 90, 0.14)');
        gradient.addColorStop(1, 'rgba(255, 59, 89, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);
      }),
      transparent: true, depthWrite: false, fog: false,
    }),
  );
  glow.position.z = -3;
  glow.renderOrder = -4;
  scene.add(glow);

  const random = seeded(20261129);
  const square = new THREE.PlaneGeometry(1, 1);
  const blocks = Array.from({ length: BLOCKS }, () => {
    const tint = random();
    const mesh = new THREE.Mesh(square, new THREE.MeshBasicMaterial({
      color: tint < 0.55 ? PALETTE.accent : tint < 0.85 ? '#5a5660' : PALETTE.white,
      transparent: true, depthWrite: false,
    }));
    mesh.renderOrder = -2;
    scene.add(mesh);
    return {
      mesh, x: lerp(-13, 13, random()), y: lerp(-7, 7, random()), z: lerp(-9, -2.5, random()),
      size: [0.06, 0.12, 0.24, 0.48][Math.floor(random() * 4)], alpha: lerp(0.08, 0.4, random()),
      speed: lerp(0.15, 0.9, random()), phase: random() * 10,
    };
  });

  let wall = null;
  function setWall(source, opacity) {
    if (!wall && source) {
      const texture = new THREE.CanvasTexture(source);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.magFilter = THREE.LinearFilter;
      wall = new THREE.Mesh(new THREE.PlaneGeometry(22, 12.4), new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, fog: false }));
      wall.position.z = -8;
      wall.renderOrder = -6;
      scene.add(wall);
    }
    if (!wall) return;
    wall.visible = opacity > 0.004;
    if (source) wall.material.map.image = source;
    wall.material.map.needsUpdate = true;
    wall.material.opacity = opacity;
  }

  function backdrop(t, { glowSize = 13, glowX = 0, blocksAlpha = 1 } = {}) {
    glow.scale.set(glowSize, glowSize, 1);
    glow.position.x = glowX;
    for (const b of blocks) {
      // Blocks move in steps, like motion vectors rather than a smooth drift.
      const x = ((b.x + 13 + Math.floor((t + b.phase) * b.speed * 6) * 0.12) % 26) - 13;
      b.mesh.position.set(x, b.y, b.z);
      b.mesh.scale.set(b.size * (1 + 3 * (Math.sin(t * 2 + b.phase * 5) > 0.93)), b.size, 1);
      b.mesh.material.opacity = b.alpha * blocksAlpha;
    }
  }

  function resize(width, height, pixelRatio) {
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
  }

  return {
    renderer, scene, camera, backdrop, setWall,
    maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
    resize,
    render: () => renderer.render(scene, camera),
    dispose: () => renderer.dispose(),
  };
}
