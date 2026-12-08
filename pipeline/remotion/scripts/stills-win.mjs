// Windows stills with the Shorts Studio runtime and its Chrome.
// usage: node scripts/stills-win.mjs <Comp> <outPrefix> <f,f,...> [scale] [inputPropsJSON]
// env: STILL_GL (default angle), REMOTION_TMP (bundle temp dir; default %LOCALAPPDATA%/remotion-tmp)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";
const [comp, prefix, frames, scale = "0.5", props = "{}"] = process.argv.slice(2);
const tmp = process.env.REMOTION_TMP || path.join(process.env.LOCALAPPDATA, "remotion-tmp");
fs.mkdirSync(tmp, { recursive: true }); process.env.TEMP = tmp; process.env.TMP = tmp;
const chromiumOptions = { gl: process.env.STILL_GL || "angle" };
const browserExecutable = path.join(process.env.APPDATA, "Shorts Studio/remotion-home/node_modules/.remotion/chrome-headless-shell/158.0.8127.2-remotion-v3/win64/chrome-headless-shell-win64/chrome-headless-shell.exe");
const inputProps = JSON.parse(props);
fs.mkdirSync(path.dirname(path.resolve(prefix)), { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: comp, chromiumOptions, browserExecutable, inputProps });
for (const f of frames.split(",").map(Number)) {
  const t0 = Date.now();
  await renderStill({ composition, serveUrl, frame: f, output: `${prefix}${f}.jpg`, imageFormat: "jpeg", jpegQuality: 88, scale: Number(scale), chromiumOptions,
    browserExecutable, inputProps, timeoutInMilliseconds: 240000, onBrowserLog: (l) => { if (l.type === "error") console.log("[err]", l.text.slice(0, 300)); } });
  console.log("still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
