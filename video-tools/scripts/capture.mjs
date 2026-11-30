// Frame-accurate capture of the film.
//   node scripts/capture.mjs stills 3,12.2,24  -> out/stills/*.png
//   node scripts/capture.mjs poster 42.8       -> website/video/poster.jpg
//   node scripts/capture.mjs video [fps]       -> Desktop film
import { mkdirSync, renameSync } from "node:fs";
import { resolve } from "node:path";
import { TOOLS, WEBSITE, encoder, folder, session, shoot } from "./common.mjs";

const [mode = "stills", argument] = process.argv.slice(2);
const { film, close } = await session(8791);
try {
  const size = mode === "poster" ? [1280, 720] : [1920, 1080];
  const { page, seek, duration } = await film("/video/?capture", "mpFilm", ...size);
  if (mode === "stills") {
    const out = resolve(TOOLS, "out/stills");
    mkdirSync(out, { recursive: true });
    for (const t of argument.split(",").map(Number)) {
      await seek(t);
      await shoot(page, { path: resolve(out, `t${t.toFixed(2).padStart(5, "0")}.png`) });
      console.log(t);
    }
  } else if (mode === "poster") {
    await seek(Number(argument ?? 42.8));
    await shoot(page, { path: resolve(WEBSITE, "video/poster.jpg"), type: "jpeg", quality: 84 });
  } else {
    const fps = Number(argument ?? 60);
    const file = resolve(folder("film"), `moshpit-tour-1080p${fps}.mp4`);
    const partial = file.replace(".mp4", ".partial.mp4");
    const video = encoder(partial, { fps, crf: 16, args: ["-an"] });
    const frames = Math.round(duration * fps);
    for (let i = 0; i < frames; i++) {
      await seek(i / fps);
      await video.push(await shoot(page));
      if (i % (fps * 5) === 0) console.log(`frame ${i}/${frames}`);
    }
    await video.finish();
    renameSync(partial, file);
    console.log(file);
  }
} finally {
  await close();
}
