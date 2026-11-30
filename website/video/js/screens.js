// The app's screens, redrawn in canvas from the SwiftUI layout (RootView.swift,
// Theme.swift, Labels.swift). `state` is plain data, so a screen is a pure
// function of what it is given.
import { MODES, draw3D } from '../../js/mosh.js';

export const THEME = {
  scrimBase: '#0D0D0F', accent: '#FF3B59', text: 'rgba(255,255,255,0.9)',
  text2: 'rgba(255,255,255,0.6)', stroke: 'rgba(255,255,255,0.18)', radius: 12,
};
const SANS = 'system-ui, -apple-system, sans-serif';
const MONO = '"SF Mono", Menlo, monospace';
const scrim = (a) => `rgba(13,13,15,${a})`;

export const PANELS = [
  ['video', 'Inputs'], ['wand', 'Effects'], ['cube', '3D View'], ['sliders', 'Rhythm & Links'],
  ['wave', 'Record Moves'], ['share', 'Record & Stream'], ['stack', 'My Clips'],
];
export const EFFECTS = ['Echo Trails', 'Time Slice', 'Weave', 'Pixel Streaks', 'Picture Tuning', 'Mesh Warp', 'Spreadsheet Look', 'Tracker Dots'];

function box(ctx, x, y, w, h, fill, stroke = THEME.stroke, r = THEME.radius) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
}

function text(ctx, value, x, y, { size = 13, weight = 500, color = THEME.text, align = 'left', font = SANS } = {}) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

/** Simple line icons, drawn on a 16 point grid centred on (x, y). */
function icon(ctx, name, x, y, color = THEME.text, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const line = (...p) => { ctx.beginPath(); for (let i = 0; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.stroke(); };
  const circle = (cx, cy, r) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); };
  const rect = (a, b, w, h, r = 2) => { ctx.beginPath(); ctx.roundRect(a, b, w, h, r); ctx.stroke(); };
  const star = (cx, cy, r) => { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, k = i % 2 ? r * 0.32 : r; ctx.lineTo(cx + Math.cos(a) * k, cy + Math.sin(a) * k); } ctx.closePath(); ctx.fill(); };
  if (name === 'video') { rect(-8, -5, 11, 10); line(3, -1, 8, -4, 8, 4, 3, 1); }
  else if (name === 'wand') { line(-6, 7, 3, -2); star(4, -5, 4); star(-5, -4, 2.5); }
  else if (name === 'cube') { line(0, -8, 7, -4, 7, 4, 0, 8, -7, 4, -7, -4, 0, -8); line(-7, -4, 0, 0, 7, -4); line(0, 0, 0, 8); }
  else if (name === 'sliders') { [-5, 0, 5].forEach((v, i) => { line(-8, v, 8, v); ctx.beginPath(); ctx.arc([-3, 4, -1][i], v, 2.2, 0, 7); ctx.fill(); }); }
  else if (name === 'wave') line(-8, 0, -5, 0, -3, -6, 0, 7, 3, -4, 5, 0, 8, 0);
  else if (name === 'share') { line(-3, -2, -6, -2, -6, 8, 6, 8, 6, -2, 3, -2); line(0, 3, 0, -8); line(-3, -5, 0, -8, 3, -5); }
  else if (name === 'stack') { rect(-7, -3, 14, 11); line(-5, -6, 5, -6); line(-3, -8, 3, -8); }
  else if (name === 'reset') { ctx.beginPath(); ctx.arc(0, 1, 6, -Math.PI * 0.75, Math.PI * 0.95); ctx.stroke(); line(-5, -7, -4.5, -3, -0.5, -3.5); }
  else if (name === 'camera' || name === 'flip') {
    rect(-8, -4, 16, 11); line(-3, -4, -2, -7, 2, -7, 3, -4);
    if (name === 'camera') circle(0, 1.5, 3); else { ctx.beginPath(); ctx.arc(0, 1.5, 3, 0.4, 5); ctx.stroke(); }
  } else if (name === 'sparkles') { star(2, 1, 7); star(-6, -5, 3.5); star(-5, 6, 2.5); }
  else if (name === 'fit') { rect(-7, -2, 14, 4, 1); line(0, -8, 0, -4); line(0, 8, 0, 4); }
  else if (name === 'help') text(ctx, '?', 0, 1, { size: 15, weight: 600, color, align: 'center' });
  ctx.restore();
}

function cover(ctx, image, x, y, w, h) {
  const k = Math.max(w / image.width, h / image.height);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image, x + (w - image.width * k) / 2, y + (h - image.height * k) / 2, image.width * k, image.height * k);
  ctx.imageSmoothingEnabled = true;
}

function pad(ctx, x, y, size, knob, mode) {
  box(ctx, x, y, size, size, scrim(0.65));
  ctx.strokeStyle = THEME.stroke; ctx.lineWidth = 0.5; ctx.beginPath();
  for (let i = 1; i < 4; i++) { ctx.moveTo(x + (i * size) / 4, y); ctx.lineTo(x + (i * size) / 4, y + size); ctx.moveTo(x, y + (i * size) / 4); ctx.lineTo(x + size, y + (i * size) / 4); }
  ctx.stroke();
  const kx = x + knob[0] * size, ky = y + knob[1] * size;
  ctx.strokeStyle = 'rgba(255,59,89,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(kx, y); ctx.lineTo(kx, y + size); ctx.moveTo(x, ky); ctx.lineTo(x + size, ky); ctx.stroke();
  ctx.fillStyle = THEME.accent; ctx.beginPath(); ctx.arc(kx, ky, 8, 0, 7); ctx.fill();
  const [ax, ay] = mode === 'tunnel' ? ['SLIDE ACROSS →', 'SLIDE DOWN →'] : mode === 'blend' ? ['BLEND →', 'STRENGTH →'] : ['PUSH LEFT/RIGHT →', 'PUSH UP/DOWN →'];
  const style = { size: 9, font: MONO, color: THEME.text2, align: 'center' };
  text(ctx, ax, x + size / 2, y + size - 10, style);
  ctx.save(); ctx.translate(x + 10, y + size / 2); ctx.rotate(-Math.PI / 2); text(ctx, ay, 0, 0, style); ctx.restore();
}

function slider(ctx, x, y, w, label, value, fraction, active) {
  box(ctx, x, y, w, 44, scrim(0.4), null);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, 44, 12); ctx.clip();
  box(ctx, x, y, Math.max(8, fraction * w), 44, `rgba(255,59,89,${active ? 0.45 : 0.28})`, null);
  ctx.restore();
  box(ctx, x, y, w, 44, null);
  text(ctx, label, x + 8, y + 22);
  text(ctx, value, x + w - 8, y + 22, { size: 11, font: MONO, align: 'right' });
}

function leftDrawer(ctx, W, H, state) {
  const w = Math.min(292, W * 0.75), x = -w * (1 - state.left);
  box(ctx, x - 14, -14, w + 14, H + 28, scrim(0.75), null);
  const compact = H < 840;
  const step = compact ? 44 : 46;
  let y = compact ? 40 : 52;
  for (const mode of MODES) {
    const on = mode.id === state.mode;
    box(ctx, x + 16, y, w - 48, step - 4, on ? THEME.accent : scrim(0.65), on ? null : THEME.stroke);
    const cx = x + 16 + (w - 48) / 2;
    text(ctx, mode.title, cx, y + (step - 4) / 2 - (mode.original ? 6 : 0), { align: 'center' });
    if (mode.original) text(ctx, mode.original, cx, y + (step - 4) / 2 + 9, { size: 10, color: on ? THEME.text : THEME.text2, align: 'center' });
    box(ctx, x + w - 58, y + step / 2 - 12, 20, 20, null, THEME.stroke, 10);
    text(ctx, '?', x + w - 48, y + step / 2 - 1.5, { size: 11, color: THEME.text2, align: 'center' });
    y += step;
  }
  ctx.fillStyle = THEME.stroke; ctx.fillRect(x + 16, y + 3, w - 48, 1); y += 12;
  for (const [glyph, label] of PANELS) {
    box(ctx, x + 16, y, w - 48, step - 4, scrim(0.65));
    icon(ctx, glyph, x + 34, y + (step - 4) / 2);
    text(ctx, label, x + 52, y + (step - 4) / 2);
    y += step;
  }
}

function rightDrawer(ctx, W, H, state) {
  const w = Math.min(230, W * 0.52), x = W - w * state.right;
  box(ctx, x, -14, w + 14, H + 28, scrim(0.75), null);
  const size = w - 48;
  const top = H > 830 ? 56 : 48;
  pad(ctx, x + 32, top, size, state.knob ?? [0.5, 0.5], state.mode);
  const chunk = state.chunk ?? 16;
  const rows = state.rows ?? [['Strength', (state.gain ?? 1).toFixed(2), (state.gain ?? 1) / 4], ['Recover', '0.00', 0]];
  [...rows, ['Chunk', String(chunk), [4, 8, 16, 32].indexOf(chunk) / 3]].forEach(([label, value, fraction], i) => {
    slider(ctx, x + 32, top + size + 8 + i * 52, size, label, value, fraction, label === state.activeRow);
  });
}

function sheet(ctx, W, H, state) {
  const { kind, p } = state.sheet;
  const wide = W > H;
  const sw = wide ? 420 : W;
  const sh = wide ? 360 : kind === 'effects' ? 520 : 330;
  const x = (W - sw) / 2, y = H - sh * p;
  box(ctx, x, y, sw, sh + 30, 'rgba(24,24,28,0.93)', THEME.stroke, 24);
  box(ctx, x + sw / 2 - 18, y + 8, 36, 5, THEME.stroke, null, 3);
  const title = { effects: 'Effects', threeD: '3D View', output: 'Record & Stream' }[kind];
  text(ctx, title, x + sw / 2, y + 34, { size: 17, weight: 700, align: 'center' });
  const chips = (cy, items, active) => items.forEach((item, i) => {
    const cw = (sw - 32 - (items.length - 1) * 8) / items.length, cx = x + 16 + i * (cw + 8);
    box(ctx, cx, cy, cw, 36, item === active ? THEME.accent : scrim(0.65), item === active ? null : THEME.stroke);
    text(ctx, item, cx + cw / 2, cy + 18, { size: 12, align: 'center' });
  });
  const heading = (cy, value) => text(ctx, value, x + 16, cy, { size: 11, color: THEME.text2, weight: 600 });
  const toggle = (cy, label, on) => {
    box(ctx, x + 16, cy, sw - 32, 36, scrim(0.5));
    text(ctx, label, x + 28, cy + 18);
    box(ctx, x + sw - 70, cy + 7, 40, 22, on ? THEME.accent : 'rgba(255,255,255,0.16)', null, 11);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + sw - (on ? 41 : 59), cy + 18, 9, 0, 7); ctx.fill();
  };
  if (kind === 'effects') {
    EFFECTS.forEach((name, i) => toggle(y + 56 + i * 40, name, state.sheet.on?.includes(name)));
    heading(y + 390, 'MIRROR'); chips(y + 402, ['Off', 'Left-Right', 'Up-Down', 'Four-way'], state.sheet.mirror ?? 'Off');
    heading(y + 452, 'COLOR LOOK'); chips(y + 464, ['Off', 'Invert', 'Two-tone', 'Rainbow'], state.sheet.color ?? 'Off');
  } else if (kind === 'threeD') {
    toggle(y + 62, '3D mode', true);
    heading(y + 120, 'DRAW AS'); chips(y + 134, ['Dots', 'Mesh', 'Solid'], state.sheet.draw);
    heading(y + 194, 'SHAPE'); chips(y + 208, ['Plane', 'Cube', 'Sphere', 'Torus'], state.sheet.shape ?? 'Plane');
    slider(ctx, x + 16, y + 262, sw - 32, 'Auto-spin', '0.20', 0.55, false);
  } else {
    heading(y + 66, 'RECORDING');
    box(ctx, x + 16, y + 80, sw - 32, 44, state.sheet.rec ? THEME.accent : scrim(0.65));
    text(ctx, state.sheet.rec ? 'Stop recording' : 'Start recording', x + sw / 2, y + 102, { align: 'center', weight: 600 });
    heading(y + 146, 'NETWORK VIDEO'); toggle(y + 160, 'Stream over Wi-Fi', state.sheet.live);
    heading(y + 216, 'WEB STREAM'); toggle(y + 230, 'Open in a browser', state.sheet.web);
    text(ctx, 'Live outputs are free and clean, no watermark.', x + sw / 2, y + 290, { size: 12, color: THEME.text2, align: 'center' });
  }
}

/**
 * state: { engine, mode, left, right, knob, chunk, gain, sheet, look, view, yaw,
 *          rec (seconds), pressed, chrome }
 */
export function paintScreen(device, state, t, scratch) {
  const { ctx, density, points: [W, H] } = device;
  ctx.setTransform(density, 0, 0, density, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const canvas = state.engine.present({ ...state.look, t });
  if (state.view) {
    const k = scratch.getContext('2d');
    draw3D(k, scratch.width, scratch.height, canvas, state.view, state.yaw ?? 0);
    cover(ctx, scratch, 0, 0, W, H);
  } else {
    cover(ctx, canvas, 0, 0, W, H);
  }
  if (state.chrome !== false) {
    const phone = H > W;
    const top = phone ? 56 : 20;
    box(ctx, 16, top, 74, 30, scrim(0.65), null);
    text(ctx, '30 FPS', 53, top + 15, { size: 12, font: MONO, align: 'center' });
    ['fit', 'help'].forEach((name, i) => { const x = W - 92 + i * 42; box(ctx, x, top, 34, 32, scrim(0.65)); icon(ctx, name, x + 17, top + 16); });
    if (state.rec != null) {
      box(ctx, W / 2 - 38, top + 40, 76, 28, scrim(0.75), null, 14);
      ctx.fillStyle = THEME.accent; ctx.beginPath(); ctx.arc(W / 2 - 22, top + 54, 4, 0, 7); ctx.fill();
      text(ctx, `00:${String(Math.floor(state.rec)).padStart(2, '0')}`, W / 2 + 9, top + 54, { size: 12, font: MONO, align: 'center' });
    }
    const cy = H - (phone ? 66 : 44);
    const items = [['reset', 60], ['flip', 44], ['record', 58], ['sparkles', 44], ['camera', 44]];
    let x = W / 2 - 173;
    for (const [name, width] of items) {
      if (name === 'record') {
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x + 29, cy, 27, 0, 7); ctx.stroke();
        if (state.rec != null) box(ctx, x + 18, cy - 11, 22, 22, THEME.accent, null, 5);
        else { ctx.fillStyle = THEME.accent; ctx.beginPath(); ctx.arc(x + 29, cy, 22, 0, 7); ctx.fill(); }
      } else {
        box(ctx, x, cy - 22, width, 44, state.pressed === name ? THEME.accent : scrim(0.65));
        icon(ctx, name, x + width / 2, cy);
      }
      x += width + 24;
    }
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    if (!(state.left > 0.05)) { ctx.beginPath(); ctx.roundRect(1, H / 2 - 24, 4, 48, 2); ctx.fill(); }
    if (!(state.right > 0.05)) { ctx.beginPath(); ctx.roundRect(W - 5, H / 2 - 24, 4, 48, 2); ctx.fill(); }
  }
  if (state.left > 0.001) leftDrawer(ctx, W, H, state);
  if (state.right > 0.001) rightDrawer(ctx, W, H, state);
  if (state.sheet?.p > 0.001) sheet(ctx, W, H, state);
  if (state.tap) {
    const [x, y, k] = state.tap;
    ctx.strokeStyle = `rgba(255,255,255,${0.9 * (1 - k)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 8 + k * 26, 0, 7); ctx.stroke();
  }
  if (H > W) box(ctx, W / 2 - 62, 11, 124, 36, '#000', null, 18);
  device.texture.needsUpdate = true;
}
