// cast portraits for config/cast.json: node scripts/md_portraits.mjs (writes app/renderer/assets/cast/<id>.png)
import { bundle } from "@remotion/bundler"; import { renderStill, selectComposition } from "@remotion/renderer"; import path from "node:path";
const MAP = { raka: "raka-pencil", priya: "priya", ben: "ben", mayor: "mayor-plum", teacher: "mr-osei", artist: "artist-1700s", potato: "doodle-potato", cat: "doodle-cat", dog: "doodle-dog", eraser: "doodle-eraser", bread: "doodle-bread", unicorn: "doodle-unicorn", racecar: "doodle-racecar" };
const chromiumOptions = { gl: "swangle" }, browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
for (const who of Object.keys(MAP)) {
  const inputProps = { portrait: who }; const composition = await selectComposition({ serveUrl, id: "MidnightDoodlesShort", inputProps, chromiumOptions, browserExecutable });
  await renderStill({ composition, serveUrl, frame: 0, inputProps, output: path.resolve(`../../app/renderer/assets/cast/${MAP[who]}.png`), imageFormat: "png", scale: 0.4, chromiumOptions, browserExecutable });
  console.log("portrait", who);
}
