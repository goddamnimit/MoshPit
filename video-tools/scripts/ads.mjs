// Renders the vertical spots in ../ads with a generated beat:
//   node scripts/ads.mjs samples [ids]  -> one frame of each
//   node scripts/ads.mjs [videos] [ids] -> Desktop ads/ad-*.mp4 (1080 x 1920)
import { resolve } from "node:path";
import { WORK, encoder, folder, session, shoot } from "./common.mjs";
import { music } from "./music.mjs";

const FPS = 30;
const [mode = "videos", ids] = process.argv.slice(2);
// Each spot: chord set, when the drums start, and the second its sample frame is taken.
const SPOTS = [
  { id: "rise", chords: 0, drumsFrom: 2.5, sample: 6.3 },
  { id: "styles", chords: 1, drumsFrom: 0, sample: 2.4 },
  { id: "steer", chords: 2, drumsFrom: 0.5, sample: 2.6 },
  { id: "depth", chords: 3, drumsFrom: 0, sample: 6.4 },
  { id: "honest", chords: 0, drumsFrom: 0, sample: 6.4 },
];

const { film, close } = await session(8798);
try {
  for (const spot of SPOTS) {
    if (ids && !ids.split(",").includes(spot.id)) continue;
    const { page, seek, duration } = await film(`/__ads/?spot=${spot.id}`, "mpAd", 1080, 1920);
    if (mode === "samples") {
      for (const [suffix, t] of [["", spot.sample], ["-end", duration - 0.5]]) {
        if (suffix && spot.id !== "rise") continue;
        await seek(t);
        await shoot(page, { path: resolve(folder("samples/ads"), `ad-${spot.id}${suffix}.png`) });
        console.log(`ad-${spot.id}${suffix}`);
      }
    } else {
      const wav = resolve(WORK, `music-ad-${spot.id}.wav`);
      music(wav, duration, spot);
      const video = encoder(resolve(folder("ads"), `ad-${spot.id}.mp4`), {
        fps: FPS, inputs: ["-i", wav], args: ["-map", "0:v", "-map", "1:a", "-t", String(duration), "-c:a", "aac", "-b:a", "192k"],
      });
      for (let i = 0; i < Math.round(duration * FPS); i++) {
        await seek(i / FPS);
        await video.push(await shoot(page));
      }
      await video.finish();
    }
    await page.close();
  }
} finally {
  await close();
}
