// Writes captions.txt: one caption and set of hashtags for every piece.
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { SITE_URL } from "./brand.mjs";
import { folder } from "./common.mjs";

const BASE = "#datamosh #glitchart #videoart";
const soon = `Free on the App Store. ${SITE_URL}`.trim();
const PIECES = [
  ["film/moshpit-tour", `A one-minute tour of MoshPit, a real-time datamosh instrument for iPhone and iPad. ${soon}`, "#vjloops #creativecoding"],
  ["reels/reel-1-smear", "Point it at your camera or any video and watch moving parts smear into streaks.", "#glitch #motionart"],
  ["reels/reel-2-styles", "Seven glitch styles, plus Clean. Switch between them mid-glitch.", "#glitchvideo #visualart"],
  ["reels/reel-3-steer", "Drag the square pad to steer the smear.", "#liveVisuals #vj"],
  ["reels/reel-4-effects", "Eight effects to stack, then mirror it or change its colors.", "#videoeffects #glitchaesthetic"],
  ["reels/reel-5-3d", "Your glitch as dots, mesh, a solid surface, or wrapped around a cube.", "#3dart #pointcloud"],
  ["reels/reel-6-live", "Send the picture to a bigger screen over your own Wi-Fi.", "#vjlife #livevisuals"],
  ["ads/ad-rise", `Glitch your world, live. ${soon}`, "#iosapp #newapp"],
  ["ads/ad-styles", "Smear. Burst. Push. Blend. Tunnel. And two more.", "#glitch #motiondesign"],
  ["ads/ad-steer", "Play the picture with one finger.", "#liveVisuals #vj"],
  ["ads/ad-depth", "Dots, mesh, cube.", "#3dart #generativeart"],
  ["ads/ad-honest", "No account, no ads, no subscription. Free to use; one purchase removes the watermark and lets you save and share.", "#indieapp #iosapp"],
  ["feed/feed-1-styles", "Seven styles, one tap apart.", "#glitch"],
  ["feed/feed-2-pad", "A square pad and sliders over the live picture. Chunk size from 4 to 32 pixels.", "#liveVisuals"],
  ["feed/feed-3-effects", "Eight effects. Stack them.", "#videoeffects"],
  ["feed/feed-4-3d", "Your glitch in 3D.", "#3dart"],
  ["feed/feed-5-stream", "Network video or a browser stream over your own Wi-Fi. Live outputs are free and carry no watermark.", "#vj"],
  ["feed/feed-6-free", `Free to use. ${soon}`, "#indieapp"],
  ["grid/r1c1", `Meet MoshPit. ${soon}`, "#newapp"],
  ["grid/r1c2", "Drag the pad to steer.", "#liveVisuals"],
  ["grid/r1c3", "Eight effects, plus mirror and color looks.", "#videoeffects"],
  ["grid/r2c1", "Seven glitch styles, plus Clean.", "#glitch"],
  ["grid/r2c2", "3D view: orbit your glitch.", "#3dart"],
  ["grid/r2c3", "Send it to a bigger screen over Wi-Fi.", "#vj"],
  ["stories/story-1-meet", "Glitch your world, live.", "#newapp"],
  ["stories/story-2-styles", "Which glitch would you try first?", "#glitch"],
  ["stories/story-3-3d", "Wrapped around a cube.", "#3dart"],
  ["stories/story-4-free", "No account. No ads. No subscription.", "#indieapp"],
];
const order = "Grid posting order (newest shows first): r2c3, r2c2, r2c1, r1c3, r1c2, r1c1.\nEach grid post is two slides: -1 (the collage tile) then -2 (the feature).\n";
writeFileSync(resolve(folder(), "captions.txt"), `${order}\n${PIECES.map(([name, text, tags]) => `== ${name}\n${text}\n${BASE} ${tags}\n`).join("\n")}`);
console.log("captions.txt");
