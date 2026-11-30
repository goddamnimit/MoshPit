// Cuts clean device pictures out of the film (copy hidden) for the stills.
import { existsSync, readdirSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { WEBSITE, WORK, shoot } from "./common.mjs";

const PHONE = { x: 1690, y: 70, width: 780, height: 1470 };
export const STILLS = {
  hero: { t: 10.5, clip: PHONE },
  styles: { t: 15.85, clip: PHONE },
  swap: { t: 22.0, clip: PHONE },
  pad: { t: 26.2, clip: PHONE },
  effects: { t: 34.4, clip: PHONE },
  mirror: { t: 37.0, clip: PHONE },
  cube: { t: 43.3, clip: PHONE },
  stream: { t: 50.2, clip: { x: 380, y: 130, width: 2160, height: 1130 } },
};

export async function makeStills(film) {
  // A picture is reused only if it is newer than every file the film is drawn from.
  const sources = ["js/mosh.js", ...readdirSync(resolve(WEBSITE, "video/js")).map((f) => `video/js/${f}`)];
  const changed = Math.max(...sources.map((f) => statSync(resolve(WEBSITE, f)).mtimeMs));
  const fresh = (file) => existsSync(file) && statSync(file).mtimeMs > changed;
  const missing = Object.keys(STILLS).filter((name) => !fresh(resolve(WORK, `still-${name}.png`)));
  if (!missing.length) return;
  const { page, seek } = await film("/video/?capture", "mpFilm", 2880, 1620);
  await page.addStyleTag({ content: ".type-layer { display: none !important; }" });
  for (const name of missing.sort((a, b) => STILLS[a].t - STILLS[b].t)) {
    await seek(STILLS[name].t);
    await shoot(page, { path: resolve(WORK, `still-${name}.png`), clip: STILLS[name].clip });
    console.log(`still-${name}`);
  }
  await page.close();
}
