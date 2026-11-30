// A six-post profile-grid collage: one picture across two rows of the three-column
// grid, plus a second carousel slide per post on one feature.
//   node scripts/mosaic.mjs [samples]  -> grid-r<row>c<col>-1.png and -2.png
// The profile grid shows each 4:5 post as a centred 3:4 crop, hiding 34 px on each
// side, so the collage is laid out in "grid space" (3 x 1012 wide) and each
// 1080-wide tile borrows its hidden edges from its neighbours.
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { SITE_URL, css, photo, sign } from "./brand.mjs";
import { WORK, folder, session, shoot } from "./common.mjs";
import { makeStills } from "./stills.mjs";

const TILE = { width: 1080, height: 1350, visible: 1012 };
const EDGE = (TILE.width - TILE.visible) / 2;
const FULL = { width: TILE.visible * 3 + EDGE * 2, height: TILE.height * 2 };
const centre = (col) => EDGE + TILE.visible * col + TILE.visible / 2;
const out = folder(process.argv[2] === "samples" ? "samples/grid" : "grid");
const { origin, open, film, close } = await session(8803);

// The four corner cells of the collage; the middle column is the phone.
const block = (col, row, html) => `<div style="position:absolute;width:${TILE.visible - 110}px;left:${centre(col)}px;top:${row * TILE.height + TILE.height / 2}px;transform:translate(-50%,-50%);text-align:center">${html}</div>`;
const collageHtml = () => `<!doctype html><meta charset="utf-8">${css(origin, FULL.width, FULL.height)}<style>body{background:url(${origin}/__work/mosaic-stage.png)}.h1{text-shadow:0 4px 50px #0D0D0F}</style>
${block(0, 0, `<img src="${origin}/img/icon.png" style="width:330px;height:330px;border-radius:74px"><div class="h1" style="font-size:210px;margin-top:50px">Mosh<em>Pit</em></div><p class="sub" style="font-size:52px;margin-top:30px">Real-time datamoshing</p>`)}
${block(2, 0, `<div class="h1" style="font-size:170px">Glitch<br>your<br>world,<br><em>live.</em></div>`)}
${block(0, 1, `<div class="h1" style="font-size:540px"><em>7</em></div><p class="h1" style="font-size:112px;margin-top:20px">glitch styles.<br>Plus Clean.</p>`)}
${block(2, 1, `<div class="h1" style="font-size:132px">Free<br>on the<br><em>App Store.</em></div><p class="sub" style="font-size:52px;margin-top:56px">For iPhone and iPad</p>`)}`;

const SLIDES = {
  r1c1: { label: "What it is", head: "A glitch<br><em>instrument.</em>", sub: "MoshPit reads movement in your camera or video and drags the picture along with it, live.", still: "hero" },
  r1c2: { label: "Play it", head: "Drag the pad <em>to steer.</em>", sub: "The square pad steers the glitch. Sliders tune the style over the live picture.", still: "pad" },
  r1c3: { label: "Effects", head: "Eight effects.<br><em>Mirror. Color.</em>", sub: "Echo, time slice, weave, pixel streaks, picture tuning, mesh warp, spreadsheet look and tracker dots.", still: "mirror" },
  r2c1: { label: "Glitch styles", head: "Seven styles.<br><em>One tap apart.</em>", sub: "Each decides how movement smears the picture and when fresh video gets back in.", still: "styles" },
  r2c2: { label: "3D view", head: "Orbit it <em>in 3D.</em>", sub: "Bright areas push toward you. Dots, mesh or solid, on a plane, cube, sphere or torus.", still: "cube" },
  r2c3: { label: "Live output", head: "Send it to<br><em>a bigger screen.</em>", sub: "Network video or a browser view over your own Wi-Fi, free and without a watermark.", still: "stream", wide: true },
};
const slideHtml = (s) => `<!doctype html><meta charset="utf-8">${css(origin, 1080, 1350)}<div class="glow" style="top:850px"></div>
<div style="position:absolute;left:0;right:0;top:70px;padding:0 60px;text-align:center"><div class="label">${s.label}</div><h1 class="h1" style="font-size:88px;margin-top:32px">${s.head}</h1><p class="sub" style="font-size:33px;margin:26px auto 0;max-width:880px">${s.sub}</p></div>
${photo(origin, s.still, s.wide ? "position:absolute;left:0;top:590px;width:1080px" : "position:absolute;left:50%;transform:translateX(-50%);top:505px;height:740px")}
<div style="position:absolute;left:0;right:0;bottom:36px;display:flex;justify-content:center;align-items:center;gap:30px">${sign(origin, 40)}<span class="sub mono" style="font-size:26px">${SITE_URL}</span></div>`;

try {
  await makeStills(film);
  const stage = await film("/__ads/?spot=mosaic", "mpAd", FULL.width, FULL.height);
  await stage.seek(1.6);
  await shoot(stage.page, { path: resolve(WORK, "mosaic-stage.png") });
  await stage.page.close();

  const page = await open("/", FULL.width, FULL.height);
  await page.setContent(collageHtml(), { waitUntil: "networkidle" });
  const full = resolve(WORK, "mosaic-full.png");
  await shoot(page, { path: full });
  await page.close();
  for (const row of [1, 2]) {
    for (const col of [1, 2, 3]) {
      execFileSync("ffmpeg", ["-nostdin", "-y", "-loglevel", "error", "-i", full, "-vf", `crop=${TILE.width}:${TILE.height}:${(col - 1) * TILE.visible}:${(row - 1) * TILE.height}`, "-frames:v", "1", resolve(out, `grid-r${row}c${col}-1.png`)]);
    }
  }
  // What the profile grid will actually show: the centred 3:4 part of each tile, with thin gutters.
  const parts = [1, 2].flatMap((row) => [1, 2, 3].map((col) => resolve(out, `grid-r${row}c${col}-1.png`)));
  execFileSync("ffmpeg", ["-nostdin", "-y", "-loglevel", "error", ...parts.flatMap((p) => ["-i", p]), "-filter_complex",
    parts.map((_, i) => `[${i}]crop=${TILE.visible}:${TILE.height}:${EDGE}:0,pad=${TILE.visible + 8}:${TILE.height + 8}:4:4:white[t${i}]`).join(";") + `;${parts.map((_, i) => `[t${i}]`).join("")}xstack=inputs=6:layout=0_0|w0_0|w0+w1_0|0_h0|w0_h0|w0+w1_h0,scale=1530:-1`,
    "-frames:v", "1", resolve(folder("samples"), "grid-profile-preview.png")]);

  const slide = await open("/", 1080, 1350);
  for (const [id, spec] of Object.entries(SLIDES)) {
    await slide.setContent(slideHtml(spec), { waitUntil: "networkidle" });
    await shoot(slide, { path: resolve(out, `grid-${id}-2.png`) });
    console.log(`grid-${id}-2`);
  }
} finally {
  await close();
}
