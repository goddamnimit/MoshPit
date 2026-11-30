// Writes captions.txt: one caption and set of hashtags for every piece.
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { SITE_URL } from "./brand.mjs";
import { folder } from "./common.mjs";

const BASE = "#datamosh #glitchart #videoart";
const soon = `Free on the App Store. ${SITE_URL}`.trim();
const PIECES = [
  ["film/moshpit-tour", `A one-minute tour of MoshPit: inputs, seven glitch styles, the square pad, effects, 3D view, live output and recording. ${soon}`, "#vjloops #creativecoding"],
  ["reels/reel-1-smear", "Point it at your camera, a video or a web stream. Smear drags movement into streaks.", "#glitch #motionart"],
  ["reels/reel-2-styles", "Burst lets fresh picture back in where things move. Pulse Burst does it on a timer. Push shoves the picture like wind.", "#glitchvideo #visualart"],
  ["reels/reel-3-more-styles", "Blend mixes fresh picture into the smear. Swap Motion lets one video's movement drag another. Tunnel copies the picture into spirals.", "#glitchvideo #videofeedback"],
  ["reels/reel-4-steer", "Drag the square pad to steer. Chunk sets the block size, from 4 to 32 pixels.", "#liveVisuals #vj"],
  ["reels/reel-5-effects", "Pixel Streaks, Tracker Dots and Mesh Warp are three of the eight effects. Then mirror it or change its colors.", "#videoeffects #glitchaesthetic"],
  ["reels/reel-6-3d", "3D view: bright areas push toward you, as dots or mesh, or wrapped around a shape.", "#3dart #pointcloud"],
  ["reels/reel-7-live", "Stream to another screen over your Wi-Fi, or record. Free recordings carry a watermark; Pro saves and shares without it.", "#vjlife #livevisuals"],
  ["ads/ad-rise", `Glitch your world, live. ${soon}`, "#iosapp #newapp"],
  ["ads/ad-styles", "Smear drags movement into streaks. Burst lets fresh picture in. Push shoves it. Blend mixes. Tunnel spirals. Plus two more styles.", "#glitch #motiondesign"],
  ["ads/ad-steer", "A square pad and sliders sit over the live picture, so you can steer the glitch as it happens.", "#liveVisuals #vj"],
  ["ads/ad-depth", "3D view: bright areas push toward you. Dots, mesh, or wrapped on a cube.", "#3dart #generativeart"],
  ["ads/ad-honest", "No account, no ads, no subscription. Free recordings carry a watermark; one purchase removes it and lets you save and share.", "#indieapp #iosapp"],
  ["feed/feed-1-styles", "Each style decides how movement smears the picture and when fresh video gets back in.", "#glitch"],
  ["feed/feed-2-pad", "The square pad steers, sliders tune, and Chunk sets the block size from 4 to 32 pixels.", "#liveVisuals"],
  ["feed/feed-3-effects", "Eight effects to stack, plus mirror and color looks.", "#videoeffects"],
  ["feed/feed-4-3d", "Your live glitch as a 3D shape you can orbit.", "#3dart"],
  ["feed/feed-5-stream", "Send the picture over your own Wi-Fi to VJ and streaming software, or a browser. Live outputs carry no watermark.", "#vj"],
  ["feed/feed-6-free", `Free to use, with an optional one-time Pro unlock. ${soon}`, "#indieapp"],
  ["grid/r1c1", `Meet MoshPit, a live video glitch instrument. ${soon}`, "#newapp"],
  ["grid/r1c2", "Drag the square pad to steer the glitch.", "#liveVisuals"],
  ["grid/r1c3", "Eight effects, plus mirror and color looks.", "#videoeffects"],
  ["grid/r2c1", "Smear, Burst, Pulse Burst, Push, Blend, Swap Motion and Tunnel. Plus Clean.", "#glitch"],
  ["grid/r2c2", "3D view: bright areas push toward you. Drag to orbit.", "#3dart"],
  ["grid/r2c3", "Network video or a browser view over your own Wi-Fi.", "#vj"],
  ["stories/story-1-meet", "Glitch your camera or any video, live.", "#newapp"],
  ["stories/story-2-styles", "Seven glitch styles. Which would you try first?", "#glitch"],
  ["stories/story-3-3d", "3D view, wrapped around a cube.", "#3dart"],
  ["stories/story-4-free", "No account. No ads. No subscription.", "#indieapp"],
];
const order = "Grid posting order (newest shows first): r2c3, r2c2, r2c1, r1c3, r1c2, r1c1.\nEach grid post is two slides: -1 (the collage tile) then -2 (the feature).\n";
const reddit = `== reddit/moshpit-reddit (no hashtags on Reddit; say that you made it)
Title: I made a live datamoshing instrument for iPhone and iPad
Comment: MoshPit glitches your camera, a video or a web stream in real time. Seven styles, eight effects, a 3D view, tap tempo and MIDI, and live output over Wi-Fi. Free to use; free recordings carry a watermark and one purchase removes it. No ads, account or subscription. The video is redrawn in code to show the app. https://apps.apple.com/us/app/moshpit-datamosh/id6788566659
`;
writeFileSync(resolve(folder(), "captions.txt"), `${reddit}\n${order}\n${PIECES.map(([name, text, tags]) => `== ${name}\n${text}\n${BASE} ${tags}\n`).join("\n")}`);
console.log("captions.txt");
