// 540p preview of MidnightDoodlesShort for preview QA: node scripts/ftb-preview.mjs <out.mp4> [concurrency]
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [out, conc = "2", fr0 = "", fr1 = ""] = process.argv.slice(2);
const chromiumOptions = { gl: "swangle" };
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "MidnightDoodlesShort", chromiumOptions, browserExecutable });
const t0 = Date.now(); let last = -1;
await renderMedia({ composition, serveUrl, codec: "h264", crf: 23, scale: 0.5, outputLocation: out, chromiumOptions, browserExecutable,
  concurrency: Number(conc), ...(fr0 ? { frameRange: [Number(fr0), Number(fr1)] } : {}), timeoutInMilliseconds: 300000,
  onProgress: ({ renderedFrames }) => { const p = Math.floor(renderedFrames / 50); if (p !== last) { last = p; console.log("frames", renderedFrames, ((Date.now() - t0) / 1000).toFixed(0) + "s"); } } });
console.log("done", ((Date.now() - t0) / 1000).toFixed(0) + "s");
