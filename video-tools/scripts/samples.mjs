// Sample frames of every piece, for review before the full render.
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const run = (...args) => execFileSync("node", [resolve(here, args[0]), ...args.slice(1)], { stdio: "inherit" });
run("social.mjs", "samples");
run("ads.mjs", "samples");
run("mosaic.mjs", "samples");
run("stories.mjs", "samples");
run("captions.mjs");
