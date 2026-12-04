// cast portraits for config/cast.json: node scripts/ft_portraits.mjs <outdir> raka blaze ...
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [out, ...who] = process.argv.slice(2);
const chromiumOptions = { gl: "swangle" }; const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
for (const w of who) {
  const inputProps = { portrait: w };
  const composition = await selectComposition({ serveUrl, id: "FTierShort", inputProps, chromiumOptions, browserExecutable });
  await renderStill({ composition, serveUrl, frame: 0, output: `${out}/${w}.png`, imageFormat: "png", inputProps, chromiumOptions, browserExecutable });
  console.log("portrait", w);
}
