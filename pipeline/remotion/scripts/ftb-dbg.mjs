import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const chromiumOptions = { gl: "swangle" }; const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const runs = JSON.parse(process.argv[2]);
for (const [name, inputProps] of runs) { const composition = await selectComposition({ serveUrl, id: "FTierBShort", inputProps, chromiumOptions, browserExecutable });
  await renderStill({ composition, serveUrl, inputProps, frame: 30, output: `/tmp/ft/d_${name}.jpg`, imageFormat: "jpeg", scale: 0.35, chromiumOptions, browserExecutable }); console.log(name); }
