// The film: what the camera, the devices and the app screens are doing at any
// second. `seek(t)` depends on t alone.
import { createRig } from './rig.js';
import { DURATION } from './timeline.js';
import { createType } from './type.js';
import { clamp, easeOut, glide, span, track, window01 } from './util.js';

// ── What the person is doing in the app ──────────────────────────────────
const MODE_CHANGES = [[0, 'smear'], [14.3, 'burst'], [16.2, 'push'], [18.0, 'blend'], [19.3, 'tunnel'], [21.1, 'swap'], [23.0, 'smear'], [31.0, 'blend'], [39.0, 'smear']];
const RESETS = [5.0, 7.9, 10.8, 14.35, 18.05, 19.35, 21.15, 22.4, 23.05, 26.0, 28.8, 31.05, 34.9, 37.0, 39.05, 41.6, 43.4];
const modeAt = (t) => MODE_CHANGES.filter(([at]) => t >= at).at(-1)[1];
const knobAt = track([[24.4, [0.5, 0.5]], [25.0, [0.86, 0.3]], [25.7, [0.2, 0.22]], [26.4, [0.16, 0.78]], [27.0, [0.8, 0.74]], [27.5, [0.5, 0.5]]]);
const chunkAt = (t) => (t < 27.9 ? 16 : t < 28.6 ? 4 : t < 29.4 ? 8 : t < 30.2 ? 32 : 16);

export const PHONE_SIM = {
  scene: 'stage', start: 0, resets: RESETS,
  params: (t) => {
    const knob = knobAt(t);
    const steering = t > 24.3 && t < 27.6;
    return {
      mode: modeAt(t), block: chunkAt(t), gain: 1.1, mix: 0.12, rate: 2.4,
      driftX: steering ? (knob[0] - 0.5) * 2 : modeAt(t) === 'push' ? 0.55 : 0,
      driftY: steering ? (knob[1] - 0.5) * 2 : modeAt(t) === 'push' ? -0.35 : 0,
    };
  },
};
export const WIDE_SIM = { scene: 'stage', start: 0, size: [480, 270], resets: [44.4, 46.9, 49.4], params: () => ({ mode: 'smear', gain: 1.25 }) };
const HOOK_SIM = { scene: 'stage', start: 0, size: [480, 270], resets: [2.2, 52.0, 55.4], params: () => ({ mode: 'smear', gain: 1.3 }) };

/** A drawer that opens at `a` and closes at `b`. */
const open = (t, a, b) => easeOut(span(t, a, a + 0.35)) * (1 - easeOut(span(t, b, b + 0.35)));
const tap = (t, at, x, y) => (t >= at && t < at + 0.45 ? [x, y, span(t, at, at + 0.45)] : null);
const modeRow = (id) => 52 + ['clean', 'smear', 'burst', 'pulse', 'push', 'blend', 'swap', 'tunnel'].indexOf(id) * 46 + 21;

export function phoneScreen(t) {
  const screen = { sim: PHONE_SIM, mode: modeAt(t), look: {}, knob: knobAt(t), chunk: chunkAt(t), gain: 1.1 };
  // Glitch styles: open the drawer, tap a style, it closes.
  screen.left = Math.max(open(t, 13.4, 14.4), open(t, 15.4, 16.3), open(t, 17.2, 18.1), open(t, 20.3, 21.2));
  screen.tap = tap(t, 14.0, 130, modeRow('burst')) ?? tap(t, 15.95, 130, modeRow('push')) ?? tap(t, 17.75, 130, modeRow('blend')) ?? tap(t, 20.85, 130, modeRow('swap')) ?? tap(t, 22.3, 52, 778);
  if (t > 22.35 && t < 22.75) screen.pressed = 'reset';
  // The square pad and sliders.
  screen.right = open(t, 24.0, 30.4);
  if (t > 27.7 && t < 30.4) screen.activeRow = 'Chunk';
  // Effects sheet, one effect after another.
  const on = [];
  if (t >= 32.2 && t < 34.9) screen.look.sort = 0.55, on.push('Pixel Streaks');
  if (t >= 33.2 && t < 34.9) screen.look.tracker = true, on.push('Tracker Dots');
  if (t >= 34.2 && t < 35.3) screen.look.mesh = true, on.push('Mesh Warp');
  const mirror = t >= 35.6 && t < 38.8;
  const recolor = t >= 36.6 && t < 38.8;
  if (mirror) screen.look.mirror = 'quad';
  if (recolor) screen.look.color = t < 37.7 ? 'duotone' : 'invert';
  const sheetUp = open(t, 31.5, 38.2);
  if (sheetUp > 0.001) {
    screen.sheet = { kind: 'effects', p: sheetUp * (t > 32.0 ? 0.62 : 1), on, mirror: mirror ? 'Quad' : 'Off', color: recolor ? (t < 37.7 ? 'Two-tone' : 'Invert') : 'Off' };
    if (t > 35.2) screen.sheet.p = sheetUp;
  }
  // 3D view.
  if (t >= 39.4 && t < 45) {
    screen.view = t < 40.7 ? 'points' : t < 42.0 ? 'wire' : 'cube';
    screen.yaw = (t - 40.2) * 0.75;
    screen.chrome = false;
  }
  return screen;
}

// ── Camera and devices ───────────────────────────────────────────────────
const camera = track([
  [0, [-1.42, 0, 9.5]], [5.0, [-1.42, 0.05, 8.2]], [7.0, [-1.42, 0, 7.45]], [12.8, [-1.38, 0, 7.15]],
  [23.8, [-1.45, 0.05, 7.35]], [30.8, [-1.36, -0.05, 6.95]], [38.8, [-1.42, 0, 7.4]], [44.4, [-1.35, 0.1, 6.9]],
  [46.2, [0, -0.7, 20.5]], [51.6, [0, -0.6, 19.2]], [53, [0, 0, 12]],
]);
const target = track([[44.4, [-1.42, 0, 0]], [46.2, [0, -0.85, 0]], [51.6, [0, -0.85, 0]], [53, [0, 0, 0]]]);
const phoneTurn = track([[5.0, -0.75], [7.2, -0.22], [12.8, -0.14], [16, -0.24], [23.8, -0.12], [27, -0.26], [30.8, -0.1], [38.8, -0.22], [42, -0.1], [44.5, -0.2], [46.4, 0.34]]);

export function filmPlan(t) {
  const rise = glide(t, 4.8, 7.0);
  const wide = glide(t, 44.6, 46.4);
  const leave = glide(t, 51.7, 52.4);
  return {
    camera: camera(t),
    target: target(t),
    glow: { glowSize: 13 + 3 * window01(t, 52, 60.5, 1), glowX: 0 },
    wall: { sim: HOOK_SIM, opacity: 0.4 * window01(t, -1, 5.6, 0.9) + 0.22 * window01(t, 52.0, 61, 0.8) },
    phone: {
      pos: [-4.6 * wide, -5.5 * (1 - rise) - 0.55 * wide, 1.4 * wide],
      tilt: 0.55 * (1 - rise) + 0.02, turn: phoneTurn(t),
      opacity: clamp(span(t, 4.8, 5.5)) * (1 - leave), sweep: t < 20 ? [6.8, 8.4] : t < 40 ? [24.0, 25.4] : [42.1, 43.5],
      screen: phoneScreen(t),
    },
    tablet: {
      pos: [-0.9, -1.35 - 5 * (1 - glide(t, 44.8, 46.6)), 0.6], tilt: 0.04, turn: 0.1,
      opacity: wide * (1 - leave), sweep: [46.4, 47.8],
      screen: { sim: WIDE_SIM, mode: 'smear', rec: t > 49.0 ? t - 49.0 : null, sheet: { kind: 'output', p: open(t, 45.9, 50.9), live: t > 46.8, web: t > 47.7, rec: t > 49.0 }, look: {} },
    },
    monitor: {
      pos: [2.2, 1.0 + 6 * (1 - glide(t, 45.2, 47.0)), -2.6], turn: -0.12,
      opacity: glide(t, 45.4, 46.4) * (1 - leave), sweep: [47.9, 49.2],
      screen: { sim: WIDE_SIM, chrome: false, look: {} },
    },
  };
}

export { DURATION };

export async function createFilm(root, { capture = false } = {}) {
  await document.fonts.ready;
  const rig = createRig(root.querySelector('canvas'), { capture });
  const type = createType(root.querySelector('.type-layer'));
  function seek(time) {
    const t = clamp(time, 0, DURATION);
    type.update(t);
    rig.draw(t, filmPlan(t));
  }
  return { duration: DURATION, seek, resize: rig.resize, dispose: rig.dispose };
}
