import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "node:path";
const chromiumOptions = { gl: "swangle" }; const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "ToyMotionTest", chromiumOptions, browserExecutable });
const t0 = Date.now();
await renderMedia({ composition, serveUrl, codec: "h264", crf: 18, outputLocation: process.argv[2], chromiumOptions, browserExecutable, concurrency: 4, timeoutInMilliseconds: 240000, scale: Number(process.argv[3] ?? 1),
  onProgress: ({ progress }) => { if (Math.round(progress * 100) % 20 === 0) process.stdout.write(Math.round(progress * 100) + "% "); } });
console.log("\ndone", ((Date.now() - t0) / 1000).toFixed(0) + "s");
