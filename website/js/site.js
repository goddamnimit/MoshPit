// The live demo and the App Store buttons.
import { APP_STORE_URL } from './config.js';
import { DEFAULTS, MODES, Mosh, SCENES } from './mosh.js';

if (APP_STORE_URL) {
  for (const link of document.querySelectorAll('[data-store]')) {
    link.href = APP_STORE_URL;
    link.textContent = link.classList.contains('store--small') ? 'Get the app' : 'Download on the App Store';
  }
}

const $ = (id) => document.getElementById(id);
const screen = $('screen');
const view = screen.getContext('2d');
const engine = new Mosh(270, 480);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const params = { ...DEFAULTS, mode: 'smear', gain: 1.1 };
const looks = {};
const LOOK_VALUES = { sort: 0.55, mirror: 'quad', color: 'duotone', tracker: true };
let video = null;
let stream = null;
let wantReset = true;
let visible = true;
let resetClock = 0;
let push = [0, 0];
let last = null;

function source(ctx, w, h, t) {
  if (!video || video.readyState < 2) return SCENES.stage(ctx, w, h, t);
  const k = Math.max(w / video.videoWidth, h / video.videoHeight);
  ctx.save();
  ctx.translate(w, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, (w - video.videoWidth * k) / 2, (h - video.videoHeight * k) / 2, video.videoWidth * k, video.videoHeight * k);
  ctx.restore();
}

for (const mode of MODES) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = mode.title;
  button.dataset.mode = mode.id;
  button.addEventListener('click', () => select(mode.id));
  $('modes').append(button);
}
function select(id) {
  params.mode = id;
  if (id === 'swap' || id === 'clean') wantReset = true;
  for (const button of $('modes').children) button.setAttribute('aria-pressed', String(button.dataset.mode === id));
  const mode = MODES.find((m) => m.id === id);
  $('modeLine').textContent = mode.original ? `${mode.line} Also called ${mode.original}.` : mode.line;
  resetClock = performance.now();
}
select('smear');
for (const button of document.querySelectorAll('[data-try]')) {
  button.addEventListener('click', () => {
    select(button.dataset.try);
    wantReset = true;
    $('play').scrollIntoView({ block: 'center' });
  });
}

$('chunk').addEventListener('input', (e) => { params.block = [4, 8, 16, 32][e.target.value]; $('chunkOut').value = params.block; });
$('gain').addEventListener('input', (e) => { params.gain = Number(e.target.value); $('gainOut').value = params.gain.toFixed(1); });
for (const button of document.querySelectorAll('[data-look]')) {
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    const key = button.dataset.look;
    looks[key] = looks[key] ? undefined : LOOK_VALUES[key];
    button.setAttribute('aria-pressed', String(Boolean(looks[key])));
  });
}
$('reset').addEventListener('click', () => { wantReset = true; resetClock = performance.now(); });
$('save').addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'moshpit-web-demo.png';
  link.href = screen.toDataURL('image/png');
  link.click();
});

async function toggleCamera() {
  const button = $('camera');
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
    stream = video = null;
    button.textContent = 'Use my camera';
    button.setAttribute('aria-pressed', 'false');
    wantReset = true;
    return;
  }
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
    video = Object.assign(document.createElement('video'), { muted: true, playsInline: true, srcObject: stream });
    await video.play();
    button.textContent = 'Stop camera';
    button.setAttribute('aria-pressed', 'true');
    wantReset = true;
  } catch {
    stream?.getTracks().forEach((track) => track.stop());
    stream = video = null;
    button.textContent = 'Camera unavailable';
  }
}
$('camera').addEventListener('click', toggleCamera);

// Dragging across the picture pushes it, like the square pad in the app.
screen.addEventListener('pointermove', (e) => {
  const box = screen.getBoundingClientRect();
  const at = [(e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height];
  if (last) push = [Math.max(-1, Math.min(1, (at[0] - last[0]) * 14)), Math.max(-1, Math.min(1, (at[1] - last[1]) * 14))];
  last = at;
});
screen.addEventListener('pointerleave', () => { last = null; });

new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(screen);

let previous = 0;
function frame(now) {
  requestAnimationFrame(frame);
  if (!visible || document.hidden || now - previous < 1000 / 30) return;
  previous = now;
  const t = now / 1000;
  // The built-in scene refreshes itself every few seconds so it never turns to mud.
  const auto = !video && params.mode !== 'tunnel' && now - resetClock > 4200;
  if (auto) resetClock = now;
  engine.step(source, t, { ...params, driftX: push[0], driftY: push[1] }, { reset: wantReset || auto });
  wantReset = false;
  push = [push[0] * 0.86, push[1] * 0.86];
  view.drawImage(engine.present({ ...looks, t }), 0, 0);
}

if (reduced) {
  engine.step(source, 1, params, { reset: true });
  view.drawImage(engine.present(), 0, 0);
  const start = document.createElement('button');
  start.type = 'button';
  start.textContent = 'Play';
  start.addEventListener('click', () => { start.remove(); requestAnimationFrame(frame); });
  document.querySelector('.bar').prepend(start);
} else {
  requestAnimationFrame(frame);
}
