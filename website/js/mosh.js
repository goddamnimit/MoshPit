// A small browser re-creation of MoshPit's technique, shared by the website's
// live demo and the film: estimate block motion between consecutive source
// frames, then apply that motion to a canvas that is never cleared.
// No assets: every source frame is drawn in code.

export const MODES = [
  { id: 'clean', title: 'Clean', original: null, line: 'The picture, untouched.' },
  { id: 'smear', title: 'Smear', original: 'Classic Smear', line: 'Moving parts drag into streaks. No fresh picture gets in.' },
  { id: 'burst', title: 'Burst', original: 'Bloom', line: 'Pulses let fresh picture back in where something moves.' },
  { id: 'pulse', title: 'Pulse Burst', original: 'Timed Bloom', line: 'Timed bursts that lean in changing directions.' },
  { id: 'push', title: 'Push', original: 'Drift', line: 'Shoves the whole picture one way, like wind.' },
  { id: 'blend', title: 'Blend', original: 'Mix Mosh', line: 'Keeps mixing fresh picture into the smear.' },
  { id: 'swap', title: 'Swap Motion', original: 'Cross-Mosh', line: 'One source’s movement pushes another’s pixels.' },
  { id: 'tunnel', title: 'Tunnel', original: 'Feedback', line: 'The picture copies itself into tunnels and spirals.' },
];

export const DEFAULTS = {
  mode: 'smear', block: 16, gain: 1, driftX: 0, driftY: 0, heal: 0, mix: 0.15,
  rate: 2, threshold: 0.8, zoom: 0.018, rotate: 0.025,
};

const TAU = Math.PI * 2;
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ── Sources: abstract, high-texture scenes so motion estimation has something to hold ──
function checker(ctx, x, y, w, h, cell, a, b) {
  for (let j = 0; j * cell < h; j++) {
    for (let i = 0; i * cell < w; i++) {
      ctx.fillStyle = (i + j) % 2 ? a : b;
      ctx.fillRect(x + i * cell, y + j * cell, Math.min(cell, w - i * cell), Math.min(cell, h - j * cell));
    }
  }
}

/** A lit stage: striped sun, orbiting tiles, sweeping bars. */
export function sceneStage(ctx, w, h, t) {
  const u = Math.min(w, h);
  const bg = ctx.createLinearGradient(0, 0, w * 0.4, h);
  bg.addColorStop(0, '#120a18'); bg.addColorStop(0.55, '#3a0d2e'); bg.addColorStop(1, '#0d0d0f');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 12; i++) {
    const y = ((i / 12 + t * 0.09) % 1) * h;
    ctx.fillStyle = i % 3 ? 'rgba(255,59,89,0.35)' : 'rgba(90,70,255,0.45)';
    ctx.fillRect(0, y, w, 2 + (i % 4) * 2);
  }
  const cx = w * (0.5 + 0.22 * Math.sin(t * 1.7));
  const cy = h * (0.45 + 0.14 * Math.sin(t * 2.3 + 1));
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, u * 0.33, 0, TAU); ctx.clip();
  const sun = ctx.createLinearGradient(cx, cy - u * 0.33, cx, cy + u * 0.33);
  sun.addColorStop(0, '#ffffff'); sun.addColorStop(0.35, '#ffb199'); sun.addColorStop(0.7, '#ff3b59'); sun.addColorStop(1, '#6a1bd1');
  ctx.fillStyle = sun; ctx.fillRect(cx - u, cy - u, u * 2, u * 2);
  ctx.fillStyle = '#16101f';
  for (let i = 0; i < 9; i++) ctx.fillRect(cx - u, cy - u * 0.3 + i * u * 0.085 + ((t * 30) % (u * 0.085)), u * 2, u * 0.018);
  ctx.restore();
  for (let i = 0; i < 6; i++) {
    const a = t * (0.9 + i * 0.07) + (i * TAU) / 6;
    const r = u * (0.36 + 0.08 * Math.sin(t * 1.3 + i));
    const s = u * (0.13 + 0.05 * (i % 3));
    ctx.save();
    ctx.translate(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a * 1.2) * r * 1.35);
    ctx.rotate(a * 1.4);
    checker(ctx, -s / 2, -s / 2, s, s, s / 4, ['#ffffff', '#ff6258', '#2fe6d2'][i % 3], '#111014');
    ctx.restore();
  }
}

/** A colour field with a checkerboard and a travelling ring, like a test clip. */
export function scenePattern(ctx, w, h, t) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  const hue = (t * 22) % 360;
  g.addColorStop(0, `hsl(${(hue + 140) % 360} 85% 30%)`);
  g.addColorStop(0.5, `hsl(${(hue + 255) % 360} 85% 45%)`);
  g.addColorStop(1, `hsl(${(hue + 350) % 360} 95% 52%)`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const cell = w / 7;
  const ox = ((t * 46) % (cell * 2)) - cell * 2;
  const oy = ((t * 31) % (cell * 2)) - cell * 2;
  checker(ctx, ox, oy, w + cell * 3, h + cell * 3, cell, 'rgba(255,255,255,0.16)', 'rgba(0,0,0,0.18)');
  ctx.strokeStyle = '#f4f1ee'; ctx.lineWidth = w * 0.045;
  ctx.beginPath();
  ctx.arc(w * (0.5 + 0.28 * Math.sin(t * 1.9)), h * (0.5 + 0.22 * Math.cos(t * 1.4)), w * 0.3, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = '#0d0d0f';
  ctx.beginPath();
  ctx.arc(w * (0.5 + 0.34 * Math.cos(t * 2.4)), h * (0.5 + 0.3 * Math.sin(t * 2.9)), w * 0.09, 0, TAU);
  ctx.fill();
}

export const SCENES = { stage: sceneStage, pattern: scenePattern };

const makeCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

export class Mosh {
  constructor(width = 270, height = 480) {
    this.w = width; this.h = height;
    this.dw = width >> 1; this.dh = height >> 1;
    this.srcCanvas = makeCanvas(width, height);
    this.src = this.srcCanvas.getContext('2d', { willReadFrequently: true });
    this.bCanvas = makeCanvas(width, height);
    this.b = this.bCanvas.getContext('2d', { willReadFrequently: true });
    this.canvas = makeCanvas(width, height);
    this.out = this.canvas.getContext('2d', { willReadFrequently: true });
    this.cur = new Uint8ClampedArray(width * height * 4);
    this.next = new Uint8ClampedArray(width * height * 4);
    this.luma = new Uint8Array(this.dw * this.dh);
    this.prev = new Uint8Array(this.dw * this.dh);
    this.primed = false;
  }

  /** Motion vectors per block, in canvas pixels (cur(x) ≈ prev(x − v)). */
  estimate(block) {
    const bs = Math.max(2, block >> 1);
    const { dw, dh, luma, prev } = this;
    const cols = Math.ceil(dw / bs), rows = Math.ceil(dh / bs);
    const flow = new Float32Array(cols * rows * 2);
    const stride = bs > 4 ? 2 : 1;
    for (let by = 0; by < rows; by++) {
      for (let bx = 0; bx < cols; bx++) {
        let best = Infinity, vx = 0, vy = 0;
        for (let dy = -5; dy <= 5; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            let sad = 0.3 * (Math.abs(dx) + Math.abs(dy));
            for (let y = by * bs; y < by * bs + bs && y < dh && sad < best; y += stride) {
              const py = Math.min(dh - 1, Math.max(0, y - dy)) * dw;
              for (let x = bx * bs; x < bx * bs + bs && x < dw; x += stride) {
                sad += Math.abs(luma[y * dw + x] - prev[py + Math.min(dw - 1, Math.max(0, x - dx))]);
              }
            }
            if (sad < best) { best = sad; vx = dx; vy = dy; }
          }
        }
        const i = (by * cols + bx) * 2;
        flow[i] = vx * 2; flow[i + 1] = vy * 2;
      }
    }
    return { flow, cols, size: bs * 2 };
  }

  read(ctx, draw, t) {
    draw(ctx, this.w, this.h, t);
    return ctx.getImageData(0, 0, this.w, this.h).data;
  }

  downsample(data) {
    const { dw, dh, w, luma } = this;
    for (let y = 0; y < dh; y++) {
      for (let x = 0; x < dw; x++) {
        const i = (y * 2 * w + x * 2) * 4;
        luma[y * dw + x] = (data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) >> 8;
      }
    }
  }

  /**
   * Advance one frame. `draw` paints source A, `drawB` source B (Swap Motion).
   * `reset` is the manual I-frame.
   */
  step(draw, t, params = {}, { drawB = SCENES.pattern, reset = false } = {}) {
    const p = { ...DEFAULTS, ...params };
    const { w, h } = this;
    const fresh = this.read(this.src, draw, t);
    this.downsample(fresh);
    const swap = p.mode === 'swap';
    if (reset || !this.primed || p.mode === 'clean') {
      this.cur.set(swap ? this.read(this.b, drawB, t) : fresh);
    } else {
      const { flow, cols, size } = this.estimate(p.block);
      const { cur, next } = this;
      const tick = Math.floor(t * p.rate);
      const phase = t * p.rate - tick;
      const gate = (p.mode === 'burst' || p.mode === 'pulse') && phase < 0.16;
      const angle = hash(tick) * TAU;
      const biasX = p.mode === 'pulse' ? Math.cos(angle) * 7 * (1 - phase) : 0;
      const biasY = p.mode === 'pulse' ? Math.sin(angle) * 7 * (1 - phase) : 0;
      const tunnel = p.mode === 'tunnel';
      const cos = Math.cos(p.rotate), sin = Math.sin(p.rotate), shrink = 1 / (1 + p.zoom);
      for (let y = 0; y < h; y++) {
        const row = Math.floor(y / size) * cols;
        for (let x = 0; x < w; x++) {
          const f = (row + Math.floor(x / size)) * 2;
          const ex = flow[f] * p.gain, ey = flow[f + 1] * p.gain;
          let sx = x - ex - p.driftX * 9 - biasX, sy = y - ey - p.driftY * 9 - biasY;
          if (tunnel) {
            const rx = sx - w / 2, ry = sy - h / 2;
            sx = w / 2 + (rx * cos - ry * sin) * shrink;
            sy = h / 2 + (rx * sin + ry * cos) * shrink;
          }
          sx = sx < 0 ? 0 : sx > w - 1 ? w - 1 : (sx + 0.5) | 0;
          sy = sy < 0 ? 0 : sy > h - 1 ? h - 1 : (sy + 0.5) | 0;
          const s = (sy * w + sx) * 4, d = (y * w + x) * 4;
          let admit = p.mode === 'blend' ? p.mix : 0;
          if (gate && Math.abs(ex) + Math.abs(ey) + Math.abs(biasX) * hash(f + tick) > p.threshold * 3) admit = 1;
          // Tunnel feeds a thin edge of fresh picture back in, so it never runs dry.
          if (tunnel && (x < 14 || y < 14 || x > w - 15 || y > h - 15)) admit = 1;
          if (p.heal > admit) admit = p.heal;
          if (admit > 0) {
            next[d] = cur[s] + (fresh[d] - cur[s]) * admit;
            next[d + 1] = cur[s + 1] + (fresh[d + 1] - cur[s + 1]) * admit;
            next[d + 2] = cur[s + 2] + (fresh[d + 2] - cur[s + 2]) * admit;
          } else {
            next[d] = cur[s]; next[d + 1] = cur[s + 1]; next[d + 2] = cur[s + 2];
          }
          next[d + 3] = 255;
        }
      }
      this.cur = next; this.next = cur;
    }
    this.prev.set(this.luma);
    this.primed = true;
  }

  /** Draw the canvas with the finishing looks. `look`: { sort, mirror, color, mesh, sheet, tracker, t } */
  present(look = {}) {
    const { w, h, out } = this;
    const data = new Uint8ClampedArray(this.cur);
    if (look.sort) pixelStreaks(data, w, h, look.sort);
    if (look.color) recolor(data, look.color, look.t ?? 0);
    if (look.mirror) mirror(data, w, h, look.mirror);
    out.putImageData(new ImageData(data, w, h), 0, 0);
    if (look.mesh) mesh(out, w, h, look.t ?? 0);
    if (look.sheet) sheet(out, data, w, h, look.t ?? 0);
    if (look.tracker) tracker(out, w, h, look.t ?? 0);
    return this.canvas;
  }
}

function pixelStreaks(data, w, h, amount) {
  const cut = 255 * (1 - amount);
  const lum = (i) => data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11;
  for (let y = 0; y < h; y++) {
    let x = 0;
    while (x < w) {
      while (x < w && lum((y * w + x) * 4) < cut) x++;
      const start = x;
      while (x < w && x - start < 90 && lum((y * w + x) * 4) >= cut) x++;
      if (x - start < 2) continue;
      const run = [];
      for (let i = start; i < x; i++) run.push([lum((y * w + i) * 4), data.slice((y * w + i) * 4, (y * w + i) * 4 + 4)]);
      run.sort((a, b) => a[0] - b[0]);
      run.forEach((px, i) => data.set(px[1], (y * w + start + i) * 4));
    }
  }
}

function recolor(data, kind, t) {
  for (let i = 0; i < data.length; i += 4) {
    if (kind === 'invert') {
      data[i] = 255 - data[i]; data[i + 1] = 255 - data[i + 1]; data[i + 2] = 255 - data[i + 2];
      continue;
    }
    const l = (data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11) / 255;
    if (kind === 'duotone') {
      data[i] = 22 + l * 233; data[i + 1] = 16 + l * l * 190; data[i + 2] = 110 + l * 20;
    } else {
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      const k = (Math.sin(t * 1.4) + 1) / 2;
      data[i] = r + (g - r) * k; data[i + 1] = g + (b - g) * k; data[i + 2] = b + (r - b) * k;
    }
  }
}

function mirror(data, w, h, kind) {
  const copy = new Uint8ClampedArray(data);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sx = (kind === 'horizontal' || kind === 'quad') && x >= w / 2 ? w - 1 - x : x;
      const sy = (kind === 'vertical' || kind === 'quad') && y >= h / 2 ? h - 1 - y : y;
      const s = (sy * w + sx) * 4;
      data.set(copy.subarray(s, s + 4), (y * w + x) * 4);
    }
  }
}

function mesh(ctx, w, h, t) {
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 0.7;
  const step = w / 10;
  const at = (i, j) => [i * step + Math.sin(t * 2 + j * 0.9 + i * 0.4) * 5, j * step + Math.cos(t * 1.7 + i * 0.8) * 5];
  for (let j = 0; j <= h / step; j++) {
    ctx.beginPath(); for (let i = 0; i <= 10; i++) ctx.lineTo(...at(i, j)); ctx.stroke();
  }
  for (let i = 0; i <= 10; i++) {
    ctx.beginPath(); for (let j = 0; j <= h / step; j++) ctx.lineTo(...at(i, j)); ctx.stroke();
  }
}

// A generic cell grid (not modelled on any particular product).
function sheet(ctx, data, w, h, t) {
  const cols = 12, cw = w / cols, ch = cw * 0.62;
  for (let y = 0; y < h; y += ch) {
    for (let x = 0; x < w; x += cw) {
      const i = (Math.min(h - 1, (y + ch / 2) | 0) * w + Math.min(w - 1, (x + cw / 2) | 0)) * 4;
      ctx.fillStyle = `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`;
      ctx.fillRect(x, y, cw + 1, ch + 1);
    }
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 0.6; ctx.beginPath();
  for (let x = 0; x <= w; x += cw) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
  for (let y = 0; y <= h; y += ch) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
  ctx.stroke();
  const k = Math.floor(t * 4);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.strokeRect(Math.floor(hash(k) * cols) * cw, Math.floor(hash(k + 9) * (h / ch - 1)) * ch, cw, ch);
}

function tracker(ctx, w, h, t) {
  const points = Array.from({ length: 24 }, (_, i) => [
    w * (0.1 + 0.8 * hash(i) + 0.06 * Math.sin(t * (1 + hash(i + 3)) + i)),
    h * (0.1 + 0.8 * hash(i + 41) + 0.05 * Math.cos(t * (1.2 + hash(i + 7)) + i)),
  ]);
  ctx.strokeStyle = 'rgba(255,59,89,0.75)'; ctx.fillStyle = '#ff3b59'; ctx.lineWidth = 0.8;
  ctx.beginPath();
  points.forEach(([x, y], i) => { const [a, b] = points[(i + 5) % points.length]; if (Math.hypot(a - x, b - y) < w * 0.55) { ctx.moveTo(x, y); ctx.lineTo(a, b); } });
  ctx.stroke();
  ctx.font = '7px Menlo, monospace';
  points.forEach(([x, y], i) => {
    ctx.strokeRect(x - 4, y - 4, 8, 8); ctx.fillRect(x - 1, y - 1, 2, 2);
    if (i % 3 === 0) ctx.fillText(`${x | 0},${y | 0}`, x + 6, y - 4);
  });
}

/** Re-draws the mosh canvas as a 3D scene: 'points', 'wire' or 'cube'. */
export function draw3D(ctx, W, H, canvas, kind, yaw, pitch = 0.35) {
  ctx.fillStyle = '#050506'; ctx.fillRect(0, 0, W, H);
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const project = (x, y, z) => {
    const rx = x * cy + z * sy, rz = -x * sy + z * cy;
    const ry = y * cp - rz * sp, rz2 = y * sp + rz * cp;
    const k = (W * 1.35) / (3.4 + rz2);
    return [W / 2 + rx * k, H / 2 + ry * k, rz2];
  };
  if (kind === 'cube') {
    const faces = [
      [[-1, -1, -1], [1, -1, -1], [-1, 1, -1]], [[1, -1, -1], [1, -1, 1], [1, 1, -1]],
      [[1, -1, 1], [-1, -1, 1], [1, 1, 1]], [[-1, -1, 1], [-1, -1, -1], [-1, 1, 1]],
      [[-1, -1, 1], [1, -1, 1], [-1, -1, -1]], [[-1, 1, -1], [1, 1, -1], [-1, 1, 1]],
    ];
    const size = Math.min(canvas.width, canvas.height);
    const N = 6; // subdivided so the affine texture reads as perspective
    const quads = [];
    for (const [o, u, v] of faces) {
      const at = (i, j) => project(...[0, 1, 2].map((a) => (o[a] + ((u[a] - o[a]) * i) / N + ((v[a] - o[a]) * j) / N) * 0.68));
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
        quads.push({ q, i, j, z: (q[0][2] + q[2][2]) / 2 });
      }
    }
    quads.sort((a, b) => b.z - a.z);
    const s = size / N, top = (canvas.height - size) / 2;
    for (const { q, i, j } of quads) {
      const [a, b, , d] = q;
      ctx.save();
      ctx.beginPath(); q.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.clip();
      ctx.setTransform((b[0] - a[0]) / s, (b[1] - a[1]) / s, (d[0] - a[0]) / s, (d[1] - a[1]) / s, a[0], a[1]);
      ctx.drawImage(canvas, i * s, top + j * s, s, s, -1, -1, s + 2, s + 2);
      ctx.restore();
    }
    return;
  }
  const cols = kind === 'wire' ? 44 : 84, rows = Math.round(cols * 1.78);
  const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
  const pts = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const px = Math.floor((i / (cols - 1)) * (canvas.width - 1)), py = Math.floor((j / (rows - 1)) * (canvas.height - 1));
      const k = (py * canvas.width + px) * 4;
      const l = (data[k] * 0.3 + data[k + 1] * 0.59 + data[k + 2] * 0.11) / 255;
      pts.push([...project((i / (cols - 1) - 0.5) * 1.7, (j / (rows - 1) - 0.5) * 3, -(l - 0.35) * 0.9), `rgb(${data[k]},${data[k + 1]},${data[k + 2]})`]);
    }
  }
  ctx.globalCompositeOperation = 'lighter';
  const dot = W / cols * 0.55;
  pts.forEach(([x, y, , color], n) => {
    if (kind === 'wire') {
      ctx.strokeStyle = color; ctx.lineWidth = W / 420;
      ctx.beginPath(); ctx.moveTo(x, y);
      if ((n + 1) % cols) ctx.lineTo(pts[n + 1][0], pts[n + 1][1]);
      if (n + cols < pts.length) { ctx.moveTo(x, y); ctx.lineTo(pts[n + cols][0], pts[n + cols][1]); }
      ctx.stroke();
    } else {
      ctx.fillStyle = color; ctx.fillRect(x - dot / 2, y - dot / 2, dot, dot);
    }
  });
  ctx.globalCompositeOperation = 'source-over';
}

/**
 * A repeatable simulation: frame n is a pure function of (spec, n). The state is
 * rebuilt from the latest reset at or before the requested time.
 *   spec: { scene, start, resets: [seconds], params: (t) => object, size?: [w, h] }
 */
export function createSim(spec, fps = 30) {
  const engine = new Mosh(...(spec.size ?? [270, 480]));
  const resets = [spec.start, ...(spec.resets ?? [])].map((s) => Math.round(s * fps)).sort((a, b) => a - b);
  let at = null;
  return {
    engine,
    seek(t) {
      const n = Math.max(resets[0], Math.floor(t * fps + 1e-6));
      let from = resets[0];
      for (const r of resets) if (r <= n) from = r;
      let first = at !== null && at <= n && at >= from ? at + 1 : from;
      for (let i = first; i <= n; i++) {
        const time = i / fps;
        engine.step(SCENES[spec.scene], time, spec.params(time), {
          drawB: SCENES[spec.sceneB ?? 'pattern'],
          reset: i === from,
        });
      }
      at = n;
      return engine;
    },
  };
}
