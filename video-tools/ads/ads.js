// Vertical spots built from the film's own devices and screens. Every frame is a
// pure function of t: window.mpAd.seek(t). Cuts fall on the 120 bpm beat.
//   /__ads/?spot=rise|styles|steer|depth|honest
import { createRig } from '/video/js/rig.js';
import { SITE_URL } from '/video/js/timeline.js';
import { clamp, easeInOut, easeOut, track } from '/video/js/util.js';

export const BEAT = 0.5;
const END_SECONDS = 2.5;

const sim = (extra) => ({ scene: 'stage', start: 0, ...extra });
const phone = (t, o) => ({ pos: [0, 0, 0], opacity: 1, ...o });
const every = (from, to, step) => Array.from({ length: Math.ceil((to - from) / step) }, (_, i) => from + i * step);
const h1 = (html, size) => `<div class="h1" style="font-size:${size}px">${html}</div>`;

const RISE = sim({ resets: every(1.5, 8, 2), params: () => ({ mode: 'smear', gain: 1.2 }) });
const STYLE_LIST = [['smear', 'Smear.', 'Movement drags into streaks.'], ['burst', 'Burst.', 'Movement lets fresh picture in.'], ['push', 'Push.', 'Shove the picture like wind.'], ['blend', 'Blend.', 'Mix fresh picture into the smear.'], ['tunnel', 'Tunnel.', 'The picture copies into spirals.']];
const line = (text) => `<div class="sub" style="font-size:46px;color:#F4F1EE">${text}</div>`;
const styleAt = (t) => STYLE_LIST[Math.min(4, Math.floor(t / 1.5))][0];
const STYLES = sim({
  resets: [1.5, 3, 4.5, 6, 7.5],
  params: (t) => ({ mode: styleAt(t), gain: 1.25, rate: 3, driftX: styleAt(t) === 'push' ? 0.22 : 0, driftY: styleAt(t) === 'push' ? -0.12 : 0, mix: 0.1 }),
});
const knob = track([[0, [0.5, 0.5]], [1, [0.85, 0.28]], [2, [0.18, 0.2]], [3, [0.15, 0.78]], [4, [0.82, 0.76]], [5, [0.55, 0.18]], [6, [0.5, 0.5]]]);
const STEER = sim({ resets: every(1.2, 8, 1.2), params: (t) => ({ mode: 'smear', gain: 1.1, driftX: (knob(t)[0] - 0.5) * 0.7, driftY: (knob(t)[1] - 0.5) * 0.7 }) });
const DEPTH = sim({ resets: every(1.5, 8, 1.5), params: () => ({ mode: 'smear', gain: 1.15 }) });
const WALL = sim({ size: [270, 480], resets: every(2, 8, 2), params: () => ({ mode: 'smear', gain: 1.4 }) });

// The overview spot: one second for each of the seven styles, from 6 s.
const OVERVIEW_STYLES = [['smear', 'Smear', 'Movement drags into streaks.'], ['burst', 'Burst', 'Movement lets fresh picture in.'], ['pulse', 'Pulse Burst', 'Bursts fire on a timer.'], ['push', 'Push', 'Shove the picture like wind.'], ['blend', 'Blend', 'Mix fresh picture back in.'], ['swap', 'Swap Motion', 'One video’s movement drags another.'], ['tunnel', 'Tunnel', 'The picture copies into spirals.']];
const overviewMode = (t) => (t >= 6 && t < 13 ? OVERVIEW_STYLES[Math.floor(t - 6)][0] : 'smear');
const OVERVIEW = sim({
  resets: [1.5, 3, 4.5, 6, 7, 8, 9, 10, 11, 12, 13, 14.4, 15.8, 17.4, 18.5, 20, 21, 22, 23, 24.5],
  params: (t) => {
    const mode = overviewMode(t);
    const steer = t >= 13 && t < 15.8;
    const k = knob(t - 13);
    return { mode, gain: 1.25, rate: 3, mix: 0.1, driftX: steer ? (k[0] - 0.5) * 0.7 : mode === 'push' ? 0.22 : 0, driftY: steer ? (k[1] - 0.5) * 0.7 : mode === 'push' ? -0.12 : 0 };
  },
});
const OVERVIEW_WIDE = sim({ size: [480, 270], resets: [23, 24.5], params: () => ({ mode: 'smear', gain: 1.25 }) });
function beat(from, to, head, text) {
  return [
    { at: [from, to], y: 0.085, anim: 'punch', html: h1(head, 112) },
    { at: [from, to], y: 0.175, anim: 'punch', html: `<div class="sub" style="font-size:40px;color:#F4F1EE">${text}</div>` },
  ];
}

// Type cues: `at` is [in, out] in seconds, `y` the vertical centre as a share of the frame.
const SPOTS = {
  rise: {
    duration: 10.5,
    plan: (t) => {
      const up = easeOut(clamp((t - 0.5) / 2.5));
      return {
        camera: [0, 0.55, 11.8 - 1.6 * easeInOut(clamp(t / 8))], target: [0, 0.55, 0],
        phone: phone(t, { pos: [0, -6.5 * (1 - up) - 0.1, 0], tilt: 0.6 * (1 - up) + 0.04, turn: -0.5 + 0.6 * easeInOut(clamp(t / 8)), sweep: t < 5 ? [2.6, 4.0] : [5.5, 7.0], screen: { sim: RISE, look: {} } }),
      };
    },
    type: [
      { at: [0.5, 4.5], y: 0.13, anim: 'focus', html: h1('Glitch your<br>world, <em>live.</em>', 140) },
      { at: [5.0, 8], y: 0.13, anim: 'focus', html: h1('Your camera.<br><em>Now an instrument.</em>', 104) },
    ],
  },
  styles: {
    duration: 10,
    plan: (t) => {
      const shot = Math.floor(t / 1.5);
      const local = t - shot * 1.5;
      const side = shot % 2 ? 1 : -1;
      return {
        camera: [side * 0.5, 0.5, 10.6 - local * 0.35], target: [0, 0.5, 0],
        phone: phone(t, { pos: [0, -0.15, 0], turn: -side * (0.3 - local * 0.08), tilt: 0.04, sweep: [shot * 1.5 + 0.2, shot * 1.5 + 1.2], screen: { sim: STYLES, look: {}, chrome: false } }),
      };
    },
    type: STYLE_LIST.flatMap(([, word, what], i) => [
      { at: [i * 1.5, (i + 1) * 1.5], y: 0.105, anim: 'punch', html: h1(word, 180) },
      { at: [i * 1.5, (i + 1) * 1.5], y: 0.18, anim: 'punch', html: line(what) },
    ]),
  },
  steer: {
    duration: 9,
    plan: (t) => ({
      camera: [0, 0.55, 10.8 - 1.2 * easeInOut(clamp(t / 6.5))], target: [0.1 * easeInOut(clamp(t / 6.5)), 0.55, 0],
      phone: phone(t, { pos: [0, -0.15, 0], turn: -0.28 + 0.22 * easeInOut(clamp(t / 6.5)), tilt: 0.05, sweep: [3.0, 4.5], screen: { sim: STEER, look: {}, mode: 'smear', right: easeOut(clamp((t - 0.5) / 0.5)), knob: knob(t), gain: 1.1 } }),
    }),
    type: [
      { at: [0.5, 3.5], y: 0.105, anim: 'punch', html: h1('Drag to <em>steer.</em>', 128) },
      { at: [0.5, 3.5], y: 0.18, anim: 'punch', html: line('The square pad moves the glitch.') },
      { at: [3.5, 6.5], y: 0.105, anim: 'punch', html: h1('Tune it <em>live.</em>', 140) },
      { at: [3.5, 6.5], y: 0.18, anim: 'punch', html: line('Sliders sit over the picture.') },
    ],
  },
  depth: {
    duration: 10,
    plan: (t) => ({
      camera: [0, 0.5, 10.8 - 1.4 * easeInOut(clamp(t / 7.5))], target: [0, 0.5, 0],
      phone: phone(t, { pos: [0, -0.15, 0], turn: 0.3 - 0.45 * easeInOut(clamp(t / 7.5)), tilt: 0.03, sweep: [1.0, 2.4], screen: { sim: DEPTH, look: {}, chrome: false, view: t < 2.5 ? 'points' : t < 5 ? 'wire' : 'cube', yaw: t < 5 ? (t - 2.5) * 0.22 : (t - 3.5) * 0.65 } }),
    }),
    type: [
      { at: [0.2, 2.5], y: 0.105, anim: 'punch', html: h1('Dots.', 180) },
      { at: [0.2, 2.5], y: 0.18, anim: 'punch', html: line('Bright areas push toward you.') },
      { at: [2.5, 5], y: 0.105, anim: 'punch', html: h1('Mesh.', 180) },
      { at: [2.5, 5], y: 0.18, anim: 'punch', html: line('Your video as a 3D grid.') },
      { at: [5, 7.5], y: 0.105, anim: 'punch', html: h1('<em>Cube.</em>', 180) },
      { at: [5, 7.5], y: 0.18, anim: 'punch', html: line('Wrap it on a spinning shape.') },
    ],
  },
  honest: {
    duration: 9.5,
    plan: (t) => ({ camera: [0, 0, 24.9], target: [0, 0, 0], wall: { sim: WALL, opacity: 0 }, glow: { glowSize: 14 } }),
    type: [
      { at: [0, 1.5], anim: 'cut', bg: '#0D0D0F' },
      { at: [0, 1.5], y: 0.44, anim: 'punch', html: h1('No<br>account.', 220) },
      { at: [1.5, 3], anim: 'cut', bg: '#FF3B59' },
      { at: [1.5, 3], y: 0.44, anim: 'punch', html: h1('No ads.', 220) },
      { at: [3, 4.5], anim: 'cut', bg: '#F4F1EE' },
      { at: [3, 4.5], y: 0.44, anim: 'punch', html: '<div class="h1" style="font-size:170px;color:#0D0D0F;text-shadow:none">No sub&shy;<br>scription.</div>' },
      { at: [4.5, 7], anim: 'cut', bg: '#0D0D0F' },
      { at: [4.5, 7], y: 0.42, anim: 'punch', html: h1('Free to use.<br><em>One purchase<br>for Pro.</em>', 132) },
      { at: [5.5, 7], y: 0.64, anim: 'focus', html: '<div class="sub" style="font-size:44px">Free recordings carry a watermark.<br>Pro removes it and lets you save and share.</div>' },
    ],
  },
  // The whole app in 28 seconds, 4:5, for a Reddit post. Reads with the sound off.
  reddit: {
    duration: 28,
    plan: (t) => {
      const near = { camera: [0, 0.42, 9.2], target: [0, 0.42, 0] };
      const view = t >= 18.5 && t < 21 ? (t < 19.4 ? 'points' : t < 20.1 ? 'wire' : 'cube') : null;
      const screen = {
        sim: OVERVIEW, mode: overviewMode(t), look: {}, view, yaw: (t - 19.6) * 0.7, chrome: !view && !(t >= 6 && t < 13),
        right: t >= 13 && t < 15.8 ? easeOut(clamp((t - 13) / 0.4)) * (1 - easeOut(clamp((t - 15.4) / 0.4))) : 0,
        knob: knob(t - 13), gain: 1.1,
      };
      if (t >= 15.8 && t < 18.5) {
        screen.look = { sort: 0.55, tracker: t >= 16.6, mirror: t >= 17.5 ? 'quad' : undefined };
      }
      if (t >= 21 && t < 23) screen.look = { color: Math.floor((t - 21) * 2) % 2 ? 'hue' : 'duotone' };
      if (t >= 23 && t < 25.5) {
        const p = easeOut(clamp((t - 23) / 0.8));
        return {
          camera: [0, 0.5, 20.5], target: [0, 0.5, 0],
          monitor: { pos: [0.05, 0.55 + 6 * (1 - p), -1.2], turn: -0.1, opacity: 1, screen: { sim: OVERVIEW_WIDE, look: {}, chrome: false } },
          phone: phone(t, { pos: [-1.7, -2.25, 1.1], turn: 0.22, screen: { sim: OVERVIEW, mode: 'smear', look: {}, rec: t - 23 } }),
        };
      }
      return { ...near, phone: phone(t, { pos: [0, -0.1, 0], turn: -0.2 + 0.12 * Math.sin(t * 0.45), tilt: 0.04, sweep: t < 6 ? [1.2, 2.6] : [18.8, 20.2], screen }) };
    },
    type: [
      ...beat(0, 3, 'Meet <em>MoshPit.</em>', 'A live video glitch instrument for iPhone and iPad.'),
      ...beat(3, 6, 'Feed it <em>video.</em>', 'Camera, library clips or a web stream. Two at once.'),
      ...OVERVIEW_STYLES.map(([, name, what], i) => beat(6 + i, 7 + i, `<em>${name}</em>`, what)).flat(),
      ...beat(13, 15.8, 'Play it <em>live.</em>', 'Steer with a square pad and sliders.'),
      ...beat(15.8, 18.5, 'Eight <em>effects.</em>', 'Stack them, then mirror or recolor.'),
      ...beat(18.5, 21, '3D <em>view.</em>', 'Dots, mesh, solid or wrapped on a shape.'),
      ...beat(21, 23, 'Move to a <em>beat.</em>', 'Tap tempo, MIDI knobs, replayable moves.'),
      ...beat(23, 25.5, 'Show it. <em>Keep it.</em>', 'Stream over Wi-Fi. Record free with a watermark;<br>one purchase removes it and unlocks saving.'),
    ],
  },
  // One frame behind the profile-grid collage: the phone stands across both rows of the middle column.
  mosaic: {
    duration: 1, still: true,
    plan: () => ({ camera: [0, 0, 7.2], target: [0, 0, 0], glow: { glowSize: 9, blocksAlpha: 1 }, phone: phone(0, { turn: -0.16, tilt: 0.03, sweep: [1.1, 2.9], screen: { sim: RISE_STILL, look: {} } }) }),
    type: [],
  },
};
const RISE_STILL = sim({ params: () => ({ mode: 'smear', gain: 1.2 }) });

const END_CARD = `<div style="display:flex;flex-direction:column;align-items:center">
  <img class="icon" src="/img/icon.png" alt="">
  <div class="h1" style="font-size:180px;margin-top:44px">MoshPit</div>
  <div class="sub" style="font-size:46px;margin-top:24px">For iPhone and iPad</div>
  <div class="pill" style="font-size:42px;margin-top:56px">Download on the App Store</div>
  <div class="sub mono" style="font-size:38px;margin-top:46px">${SITE_URL}</div>
</div>`;

export async function createAd(root, name) {
  const spot = SPOTS[name];
  await document.fonts.ready;
  const rig = createRig(root.querySelector('canvas'), { capture: true });
  const layer = root.querySelector('.type');
  const end = spot.duration - END_SECONDS;
  const cues = [...spot.type, ...(spot.still ? [] : [{ at: [end, spot.duration + 1], anim: 'cut', bg: '#0D0D0F' }, { at: [end, spot.duration + 1], y: 0.47, anim: 'focus', html: END_CARD, end: true }])];
  const nodes = cues.map((cue) => {
    const node = document.createElement('div');
    if (cue.bg) { node.className = 'bg'; node.style.background = cue.bg; }
    else node.innerHTML = cue.html;
    layer.append(node);
    return node;
  });
  await Promise.all([...layer.querySelectorAll('img')].map((img) => img.decode()));

  function resize() {
    rig.resize(innerWidth, innerHeight, 1);
    rig.camera.aspect = innerWidth / innerHeight;
    rig.camera.updateProjectionMatrix();
  }
  resize();

  function seek(t) {
    rig.draw(t, spot.plan(t));
    cues.forEach((cue, i) => {
      const node = nodes[i];
      const [start, stop] = cue.at;
      if (t < start || t >= stop) { node.style.opacity = 0; return; }
      if (cue.bg) { node.style.opacity = 1; return; }
      const leave = cue.anim === 'punch' || cue.end ? 0 : easeInOut(clamp((t - (stop - 0.3)) / 0.3));
      let opacity = 1, transform = '', blur = 0;
      if (cue.anim === 'focus') {
        const p = easeInOut(clamp((t - start) / 0.8));
        opacity = p; blur = (1 - p) * 14; transform = `translateY(${(1 - p) * 50}px)`;
      } else {
        const p = easeOut(clamp((t - start) / 0.35));
        opacity = clamp((t - start) / 0.08 + 0.35); transform = `scale(${1.1 - 0.1 * p})`;
      }
      node.style.top = `${cue.y * 100}%`;
      node.style.opacity = opacity * (1 - leave);
      node.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none';
      node.style.transform = `translateY(-50%) ${transform}`;
    });
  }

  seek(0);
  return { seek, duration: spot.duration, resize };
}
