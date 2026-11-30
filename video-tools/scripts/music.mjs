// Music generated in code: 120 bpm, a four-bar minor loop with kick, clap, hats,
// bass, arpeggio, pad and short bit-crushed stutters.
import { writeFileSync } from "node:fs";

const CHORDS = [
  [[57, 60, 64, 67], [53, 57, 60, 64], [50, 53, 57, 60], [52, 56, 59, 62]],
  [[52, 55, 59, 62], [48, 52, 55, 59], [55, 59, 62, 66], [50, 54, 57, 62]],
  [[50, 53, 57, 60], [46, 50, 53, 57], [53, 57, 60, 64], [48, 52, 55, 58]],
  [[55, 58, 62, 65], [51, 55, 58, 62], [48, 51, 55, 58], [50, 54, 57, 60]],
];
const ARP = [0, 2, 1, 3, 2, 1, 3, 2, 0, 2, 1, 3, 2, 3, 1, 2];

export function music(file, seconds, { chords = 0, drumsFrom = 0, endCardAt = seconds - 2.5 } = {}) {
  const rate = 44100;
  const beat = 0.5;
  const n = Math.round(seconds * rate);
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
  let seed = 7;
  const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const add = (start, length, voice, pan = 0) => {
    const from = Math.max(0, Math.round(start * rate));
    const to = Math.min(n, from + Math.round(length * rate));
    for (let i = from; i < to; i++) {
      const v = voice((i - from) / rate);
      left[i] += v * (1 - pan) * 0.5 + v * 0.5;
      right[i] += v * (1 + pan) * 0.5 + v * 0.5;
    }
  };
  const set = CHORDS[chords];
  const drumsUntil = endCardAt;
  for (let b = 0; b * beat < seconds; b++) {
    const t = b * beat;
    const chord = set[Math.floor(b / 4) % 4];
    const drums = t >= drumsFrom - 0.001 && t < drumsUntil;
    if (drums) {
      add(t, 0.35, (x) => Math.sin(2 * Math.PI * (45 * x + (75 / 28) * (1 - Math.exp(-28 * x)))) * Math.exp(-x * 11) * 0.55);
      if (b % 2 === 1) {
        let low = 0;
        add(t, 0.2, (x) => {
          low += (noise() - low) * 0.35;
          return low * Math.exp(-x * 26) * 0.32;
        });
      }
      for (const off of [beat / 2]) {
        let last = 0;
        add(t + off, 0.05, (x) => {
          const v = noise();
          const high = v - last;
          last = v;
          return high * Math.exp(-x * 90) * 0.08;
        }, 0.3);
      }
      add(t, beat * 0.9, (x) => Math.sin(2 * Math.PI * (hz(chord[0] - 24)) * x) * Math.min(1, x * 80) * Math.exp(-x * 3) * 0.3);
    }
    if (drums && b % 4 === 3) {
      // A stutter into the next bar, like a dropped frame.
      for (let k = 0; k < 4; k++) {
        add(t + beat / 2 + k * (beat / 8), beat / 16, (x) => Math.round(Math.sin(2 * Math.PI * hz(chord[2] + 12) * x) * 3) / 3 * 0.1, k % 2 ? 0.6 : -0.6);
      }
    }
    for (let s = 0; s < 4; s++) {
      const step = (b % 4) * 4 + s;
      const f = hz(chord[ARP[step]] + 12);
      add(t + (s * beat) / 4, 0.4, (x) => (Math.sin(2 * Math.PI * f * x) + 0.25 * Math.sin(4 * Math.PI * f * x)) * Math.min(1, x * 300) * Math.exp(-x * 9) * 0.085, s % 2 ? 0.35 : -0.35);
    }
    if (b % 4 === 0) {
      const length = Math.min(beat * 4 + 0.6, seconds - t);
      add(t, length, (x) => {
        const env = Math.min(1, x / 0.5) * Math.min(1, (length - x) / 0.6);
        return chord.reduce((sum, m) => sum + Math.sin(2 * Math.PI * hz(m) * x), 0) * 0.035 * env;
      });
    }
  }
  let peak = 0;
  for (let i = 0; i < n; i++) {
    const fade = Math.min(1, i / (rate * 0.05), (n - i) / (rate * 1.2));
    left[i] = Math.tanh(left[i] * 1.2) * fade;
    right[i] = Math.tanh(right[i] * 1.2) * fade;
    peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
  }
  const gain = 0.89 / peak;
  const data = Buffer.alloc(44 + n * 4);
  data.write("RIFF", 0);
  data.writeUInt32LE(36 + n * 4, 4);
  data.write("WAVEfmt ", 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(2, 22);
  data.writeUInt32LE(rate, 24);
  data.writeUInt32LE(rate * 4, 28);
  data.writeUInt16LE(4, 32);
  data.writeUInt16LE(16, 34);
  data.write("data", 36);
  data.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    data.writeInt16LE(Math.round(left[i] * gain * 32767), 44 + i * 4);
    data.writeInt16LE(Math.round(right[i] * gain * 32767), 46 + i * 4);
  }
  writeFileSync(file, data);
}
