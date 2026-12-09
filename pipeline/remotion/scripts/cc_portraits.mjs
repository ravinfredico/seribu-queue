// cast portraits for config/cast.json: node scripts/cc_portraits.mjs raka sennu ... (writes app/renderer/assets/cast/<id>.png)
import { bundle } from "@remotion/bundler"; import { renderStill, selectComposition } from "@remotion/renderer"; import path from "node:path";
const MAP = { raka: "raka-toy", sennu: "sennu", kamose: "kamose", baker: "baker-pharaoh", ears: "ears", dad: "brow-dad", mum: "brow-mum", kid: "brow-kid", trav: "traveller" };
const chromiumOptions = { gl: "swangle" }, browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
for (const who of process.argv.slice(2)) {
  const inputProps = { portrait: who }; const composition = await selectComposition({ serveUrl, id: "CatsChooseShort", inputProps, chromiumOptions, browserExecutable });
  await renderStill({ composition, serveUrl, frame: 0, inputProps, output: path.resolve(`../../app/renderer/assets/cast/${MAP[who]}.png`), imageFormat: "png", scale: 0.4, chromiumOptions, browserExecutable });
  console.log("portrait", who);
}
