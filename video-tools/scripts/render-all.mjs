// The full render, one script after another. Run only once the samples are approved.
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const run = (...args) => execFileSync("node", [resolve(here, args[0]), ...args.slice(1)], { stdio: "inherit" });
run("capture.mjs", "poster");
run("capture.mjs", "video", "60");
run("social.mjs");
run("ads.mjs");
run("mosaic.mjs");
run("stories.mjs");
run("captions.mjs");
