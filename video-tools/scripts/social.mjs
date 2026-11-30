// Feed pictures and reels, built from the film.
//   node scripts/social.mjs samples          -> feed pictures + one frame per reel, into Desktop samples/
//   node scripts/social.mjs [reels|feed] [ids]
// Reels are vertical crops of the film (its copy hidden) under a text header, with
// a short generated music bed and an end card.
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { SITE_URL, blocks, css, photo, sign } from "./brand.mjs";
import { WORK, encoder, folder, session, shoot } from "./common.mjs";
import { music } from "./music.mjs";
import { makeStills } from "./stills.mjs";

const [mode = "all", ids] = process.argv.slice(2);
const sampling = mode === "samples";
const { origin, open, film, close } = await session(8796);

// ── Six feed pictures, one per feature ─────────────────────────────────────
const FEED = [
  { id: "1-styles", still: "styles", label: "Glitch styles", head: "Seven styles.<br><em>One tap apart.</em>", sub: "Smear, Burst, Pulse Burst, Push, Blend, Swap Motion and Tunnel. Plus Clean." },
  { id: "2-pad", still: "pad", label: "Play it", head: "Drag to <em>steer.</em>", sub: "A square pad and sliders. Chunk size from 4 to 32 pixels." },
  { id: "3-effects", still: "effects", label: "Effects", head: "Eight effects.<br><em>Stack them.</em>", sub: "Then mirror it, or change its colors." },
  { id: "4-3d", still: "cube", label: "3D view", head: "Your glitch,<br><em>in 3D.</em>", sub: "Dots, mesh or solid. Plane, cube, sphere or torus." },
  { id: "5-stream", still: "stream", wide: true, label: "Live output", head: "Send it to<br><em>a bigger screen.</em>", sub: "Network video or a browser stream over your own Wi-Fi. Free and clean, no watermark." },
  { id: "6-free", label: "Free to use", head: "No account.<br>No ads.<br><em>No subscription.</em>", sub: "Free recordings carry a small watermark.<br>One purchase removes it and lets you save and share." },
];

const feedHtml = (post) => `<!doctype html><meta charset="utf-8">${css(origin, 1080, 1350)}
<div class="glow" style="top:850px"></div>${blocks(1080, 1350)}
<div style="position:absolute;left:0;right:0;${post.still ? "top:70px" : "top:300px"};padding:0 60px;text-align:center">
  <div class="label">${post.label}</div>
  <h1 class="h1" style="font-size:${post.still ? 92 : 124}px;margin-top:32px">${post.head}</h1>
  <p class="sub" style="font-size:33px;margin:26px auto 0;max-width:900px">${post.sub}</p>
</div>
${post.still ? photo(origin, post.still, post.wide ? "position:absolute;left:0;top:590px;width:1080px" : "position:absolute;left:50%;transform:translateX(-50%);top:500px;height:750px") : ""}
<div style="position:absolute;left:0;right:0;bottom:36px;display:flex;justify-content:center;align-items:center;gap:30px">${sign(origin, 40)}<span class="sub mono" style="font-size:26px">${SITE_URL}</span></div>`;

async function feed() {
  const page = await open("/", 1080, 1350);
  for (const post of FEED) {
    if (ids && !ids.split(",").includes(post.id)) continue;
    await page.setContent(feedHtml(post), { waitUntil: "networkidle" });
    await shoot(page, { path: resolve(folder(sampling ? "samples/feed" : "feed"), `feed-${post.id}.png`) });
    console.log(`feed-${post.id}`);
  }
  await page.close();
}

// ── Reels ──────────────────────────────────────────────────────────────────
const REEL = { width: 1080, height: 1920, header: 430, fps: 30, filmHeight: 1490 };
const END_SECONDS = 2.5;
// `centre` is where the crop sits across the 16:9 frame; `span` shows a wider
// slice as a band with `foot` text underneath.
const REELS = [
  { id: "1-smear", from: 5.0, to: 12.8, sample: 10.5, centre: 0.715, label: "Live glitch art", head: "Glitch your world, <em>live.</em>", sub: "Moving parts smear into streaks." },
  { id: "2-styles", from: 13.2, to: 23.9, sample: 15.85, centre: 0.715, chords: 1, label: "Glitch styles", head: "Seven styles. <em>One tap.</em>", sub: "Switch between them mid-glitch." },
  { id: "3-steer", from: 23.9, to: 30.8, sample: 26.2, centre: 0.715, chords: 2, label: "Play it", head: "Drag to <em>steer.</em>", sub: "Chunk size from 4 to 32 pixels." },
  { id: "4-effects", from: 31.1, to: 38.8, sample: 34.4, centre: 0.715, chords: 3, label: "Effects", head: "Stack it. <em>Mirror it.</em>", sub: "Eight effects, plus mirror and color looks." },
  { id: "5-3d", from: 39.0, to: 44.6, sample: 43.3, centre: 0.715, chords: 1, label: "3D view", head: "Your glitch, <em>in 3D.</em>", sub: "Dots, mesh, solid or a cube." },
  { id: "6-live", from: 44.8, to: 51.7, sample: 50.2, centre: 0.5, span: 0.74, chords: 0, label: "Record & stream", head: "Send it <em>live.</em>", foot: "Network video or a browser stream<br>over your own Wi-Fi." },
];

const headerHtml = (reel, bandTop, bandHeight) => `<!doctype html><meta charset="utf-8">${css(origin, 1080, 1920)}
<div style="position:absolute;left:0;right:0;top:${reel.span ? 270 : 120}px;padding:0 50px;text-align:center">
  <div class="label">${reel.label}</div>
  <h1 class="h1" style="font-size:${reel.span ? 108 : 74}px;margin-top:30px">${reel.head}</h1>
  ${reel.sub ? `<p class="sub" style="font-size:34px;margin-top:16px">${reel.sub}</p>` : ""}
</div>
${reel.foot ? `<p class="sub" style="position:absolute;left:0;right:0;top:${bandTop + bandHeight + 60}px;text-align:center;font-size:46px">${reel.foot}</p>` : ""}`;

const endHtml = () => `<!doctype html><meta charset="utf-8">${css(origin, 1080, 1920)}<div class="glow" style="top:900px"></div>${blocks(1080, 1920)}
<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">
  <img src="${origin}/img/icon.png" style="width:270px;height:270px;border-radius:60px">
  <div class="h1" style="font-size:180px;margin-top:44px">MoshPit</div>
  <p class="sub" style="font-size:46px;margin-top:20px">For iPhone and iPad</p>
  <div class="pill" style="font-size:42px;margin-top:56px">Download on the App Store</div>
  <p class="sub mono" style="font-size:38px;margin-top:44px">${SITE_URL}</p>
</div>`;

const even = (n) => 2 * Math.round(n / 2);

async function reels() {
  const card = await open("/", REEL.width, REEL.height);
  await card.setContent(endHtml(), { waitUntil: "networkidle" });
  const endCard = resolve(WORK, "endcard.png");
  await shoot(card, { path: endCard });

  for (const reel of REELS) {
    if (ids && !ids.split(",").includes(reel.id)) continue;
    const filmWidth = even(reel.span ? REEL.width / reel.span : (REEL.filmHeight * 16) / 9);
    const filmHeight = even((filmWidth * 9) / 16);
    const shown = reel.span ? filmHeight : REEL.filmHeight;
    const filmTop = reel.span ? 700 : REEL.header;
    const header = resolve(WORK, `header-${reel.id}.png`);
    await card.setContent(headerHtml(reel, filmTop, shown), { waitUntil: "networkidle" });
    await shoot(card, { path: header });

    const { page, seek } = await film("/video/?capture", "mpFilm", filmWidth, filmHeight);
    // Fade the crop's edges into the header colour so there is no seam.
    const edge = `body::after{content:'';position:fixed;left:0;right:0;top:0;height:${shown}px;z-index:99999;pointer-events:none;background:linear-gradient(#0D0D0F,rgba(13,13,15,0) 130px,rgba(13,13,15,0) calc(100% - 130px),#0D0D0F)}`;
    await page.addStyleTag({ content: `.type-layer { display: none !important; } ${edge}` });
    const x = Math.round(Math.min(filmWidth - REEL.width, Math.max(0, reel.centre * filmWidth - REEL.width / 2)));
    const frame = () => shoot(page, { clip: { x, y: 0, width: REEL.width, height: Math.min(shown, filmHeight) } });

    if (sampling) {
      await seek(reel.sample);
      const raw = resolve(WORK, `reel-frame-${reel.id}.png`);
      await shoot(page, { path: raw, clip: { x, y: 0, width: REEL.width, height: Math.min(shown, filmHeight) } });
      execFileSync("ffmpeg", ["-nostdin", "-y", "-loglevel", "error", "-i", header, "-i", raw, "-filter_complex", `overlay=0:${filmTop}`, "-frames:v", "1", resolve(folder("samples/reels"), `reel-${reel.id}.png`)]);
      console.log(`reel-${reel.id} sample`);
    } else {
      const body = reel.to - reel.from;
      const total = body + END_SECONDS;
      const wav = resolve(WORK, `music-reel-${reel.id}.wav`);
      music(wav, total, { chords: reel.chords ?? 0, endCardAt: body });
      const still = (path) => ["-loop", "1", "-framerate", String(REEL.fps), "-t", String(total), "-i", path];
      const video = encoder(resolve(folder("reels"), `reel-${reel.id}.mp4`), {
        fps: REEL.fps,
        inputs: [...still(header), ...still(endCard), "-i", wav],
        args: [
          "-filter_complex",
          `[0:v]tpad=stop_mode=clone:stop_duration=${END_SECONDS}[film];[1:v][film]overlay=0:${filmTop}[body];` +
          `[2:v]format=rgba,fade=t=in:st=${(body - 0.4).toFixed(2)}:d=0.4:alpha=1[card];[body][card]overlay=0:0[v]`,
          "-map", "[v]", "-map", "3:a", "-t", String(total), "-c:a", "aac", "-b:a", "160k",
        ],
      });
      for (let i = 0; i < Math.round(body * REEL.fps); i++) {
        await seek(reel.from + i / REEL.fps);
        await video.push(await frame());
      }
      await video.finish();
    }
    await page.close();
  }
  await card.close();
}

try {
  if (mode === "all" || mode === "feed" || sampling) { await makeStills(film); await feed(); }
  if (mode === "all" || mode === "reels" || sampling) await reels();
} finally {
  await close();
}
