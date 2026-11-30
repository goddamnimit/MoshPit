// Shared by every render script: folders, the browser, and the ffmpeg encoder.
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { startServer } from "./serve.mjs";

export const TOOLS = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const WEBSITE = resolve(TOOLS, "../website");
export const WORK = resolve(TOOLS, "out/work");
export const DELIVER = resolve(homedir(), "Desktop/MoshPit-marketing");
export const folder = (name) => { const path = name ? resolve(DELIVER, name) : DELIVER; mkdirSync(path, { recursive: true }); return path; };
mkdirSync(WORK, { recursive: true });

export async function session(port) {
  const server = await startServer(port);
  const browser = await chromium.launch({ timeout: 600000, args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"] });
  const origin = `http://127.0.0.1:${port}`;
  async function open(path, width, height) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    page.on("pageerror", (error) => console.error("page error:", error.message));
    page.on("console", (message) => { if (message.type() === "error") console.error("console error:", message.text()); });
    if (path) await page.goto(origin + path, { timeout: 120000 });
    return page;
  }
  // The film or an ad: both expose window.<hook> = Promise<{ duration, seek }>.
  async function film(path, hook, width, height) {
    const page = await open(path, width, height);
    const duration = await page.evaluate(async (name) => (await window[name]).duration, hook);
    const seek = (t) => page.evaluate(async ([name, time]) => (await window[name]).seek(time), [hook, t]);
    return { page, seek, duration };
  }
  const close = async () => { await browser.close(); server.close(); };
  return { origin, browser, open, film, close };
}

/** Pipes PNG frames into ffmpeg. `inputs`/`args` add backdrops, audio and filters. */
export function encoder(file, { fps, inputs = [], args = [], crf = 17 }) {
  const ffmpeg = spawn("ffmpeg", [
    "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "png", "-i", "-",
    ...inputs, ...args,
    "-c:v", "libx264", "-preset", "slow", "-crf", String(crf), "-profile:v", "high", "-pix_fmt", "yuv420p", "-r", String(fps),
    "-bsf:v", "h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1",
    "-movflags", "+faststart", file,
  ], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((ok, fail) => ffmpeg.on("close", (code) => (code === 0 ? ok() : fail(new Error(`ffmpeg ${code}`)))));
  return {
    async push(png) { if (!ffmpeg.stdin.write(png)) await new Promise((drained) => ffmpeg.stdin.once("drain", drained)); },
    async finish() { ffmpeg.stdin.end(); await done; console.log(file); },
  };
}

// A busy machine can stall one screenshot; the frame is already drawn, so retry.
export async function shoot(page, options = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await page.screenshot({ type: "png", timeout: 120000, ...options });
    } catch (error) {
      if (attempt === 4) throw error;
      console.log(`retrying a frame (attempt ${attempt + 1})`);
    }
  }
}
