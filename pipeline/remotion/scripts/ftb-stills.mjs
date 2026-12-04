// usage: node scripts/ft-stills.mjs <outPrefix> <view,view,...|frames> [scale] [frame]
// views render review.js views (inputProps {view}); numbers render story frames.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [prefix, list, scale = "0.5", fr = "30"] = process.argv.slice(2);
const chromiumOptions = { gl: process.env.STILL_GL || "swangle" };
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
for (const v of list.split(",")) {
  const isFrame = /^\d+$/.test(v);
  const inputProps = isFrame ? {} : { view: v };
  const composition = await selectComposition({ serveUrl, id: "FTierBShort", inputProps, chromiumOptions, browserExecutable });
  const t0 = Date.now();
  await renderStill({ composition, serveUrl, inputProps, frame: isFrame ? Number(v) : Number(fr), output: `${prefix}${v}.jpg`, imageFormat: "jpeg", jpegQuality: 88, scale: Number(scale), chromiumOptions, browserExecutable, timeoutInMilliseconds: 300000,
    onBrowserLog: (l) => { if (l.type === "error") console.log("[err]", l.text.slice(0, 300)); } });
  console.log("still", v, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
