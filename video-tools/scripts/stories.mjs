// Story frames (1080 x 1920) with text kept between y = 280 and y = 1580,
// clear of the top and bottom bars:  node scripts/stories.mjs [samples]
import { resolve } from "node:path";
import { SITE_URL, blocks, css, photo } from "./brand.mjs";
import { folder, session, shoot } from "./common.mjs";
import { makeStills } from "./stills.mjs";

const out = folder(process.argv[2] === "samples" ? "samples/stories" : "stories");
const { origin, open, film, close } = await session(8804);
const wrap = (html) => `<div style="position:absolute;left:70px;right:70px;top:290px;bottom:350px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">${html}</div>`;
const backdrop = () => `<div class="glow" style="top:960px"></div>${blocks(1080, 1920, 46)}`;

const STORIES = () => ({
  "1-meet": `${backdrop()}${wrap(`<div class="label">Out now</div><h1 class="h1" style="font-size:112px;margin-top:36px">Glitch your<br>world, <em>live.</em></h1>${photo(origin, "hero", "height:800px;margin-top:30px")}<p class="sub" style="font-size:40px">Live video glitch art on iPhone and iPad</p>`)}`,
  "2-styles": `${backdrop()}${wrap(`<div class="label">Pick your glitch</div>${[["Smear", "Movement drags into streaks"], ["Burst", "Movement lets picture back in"], ["Pulse Burst", "Bursts on a timer"], ["Push", "Shove it like wind"], ["Blend", "Mix fresh picture in"], ["Swap Motion", "One video moves another"], ["Tunnel", "Copies into spirals"]].map(([n, d]) => `<div style="margin-top:30px"><div class="h1" style="font-size:66px"><em>${n}</em></div><div class="sub" style="font-size:36px;color:#F4F1EE">${d}</div></div>`).join("")}<p class="sub" style="font-size:38px;margin-top:54px">Which would you try first?</p>`)}`,
  "3-3d": `${backdrop()}${wrap(`<div class="label">3D view</div><h1 class="h1" style="font-size:122px;margin-top:36px">Wrap it<br>around <em>a cube.</em></h1><p class="sub" style="font-size:40px;margin-top:24px;max-width:820px">3D view turns your live glitch into a shape you can orbit.</p>${photo(origin, "cube", "height:760px;margin-top:20px")}`)}`,
  "4-free": `<div style="position:absolute;inset:0;background:#FF3B59"></div>${wrap(`<h1 class="h1" style="font-size:146px">No account.<br>No ads.<br>No sub&shy;scription.</h1><p style="font-size:48px;font-weight:600;line-height:1.4;margin-top:80px">Free to use. One purchase<br>removes the watermark<br>and lets you save and share.</p><p class="mono" style="font-size:36px;margin-top:80px">${SITE_URL}</p>`)}`,
});

try {
  await makeStills(film);
  const page = await open("/", 1080, 1920);
  for (const [id, body] of Object.entries(STORIES())) {
    await page.setContent(`<!doctype html><meta charset="utf-8">${css(origin, 1080, 1920)}${body}`, { waitUntil: "networkidle" });
    await shoot(page, { path: resolve(out, `story-${id}.png`) });
    console.log(`story-${id}`);
  }
} finally {
  await close();
}
