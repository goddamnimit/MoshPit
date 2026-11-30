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
  "1-meet": `${backdrop()}${wrap(`<div class="label">Out now</div><h1 class="h1" style="font-size:112px;margin-top:36px">Glitch your<br>world, <em>live.</em></h1>${photo(origin, "hero", "height:800px;margin-top:30px")}<p class="sub" style="font-size:40px">MoshPit for iPhone and iPad</p>`)}`,
  "2-styles": `${backdrop()}${wrap(`<div class="label">Pick your glitch</div><h1 class="h1" style="font-size:96px;margin-top:40px;line-height:1.28">Smear<br><em>Burst</em><br>Pulse Burst<br><em>Push</em><br>Blend<br><em>Swap Motion</em><br>Tunnel</h1><p class="sub" style="font-size:44px;margin-top:50px">Which would you try first?<br>Reply and tell us.</p>`)}`,
  "3-3d": `${backdrop()}${wrap(`<div class="label">3D view</div><h1 class="h1" style="font-size:122px;margin-top:36px">Wrap it<br>around <em>a cube.</em></h1>${photo(origin, "cube", "height:820px;margin-top:40px")}`)}`,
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
