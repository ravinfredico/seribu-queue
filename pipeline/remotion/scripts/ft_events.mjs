// writes events.json for FTierShort: node scripts/ft_events.mjs ../f-tier/events.json
import { execSync } from "node:child_process"; import fs from "node:fs";
fs.writeFileSync("/tmp/ft_ev_in.mjs", 'import { EVENTS } from "' + process.cwd() + '/src/videos/ftier/story.ts"; console.log(JSON.stringify(EVENTS));');
execSync("npx esbuild /tmp/ft_ev_in.mjs --bundle --platform=node --format=esm --loader:.json=json --outfile=/tmp/ft_ev_out.mjs --log-level=error");
const ev = execSync("node /tmp/ft_ev_out.mjs").toString();
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(JSON.parse(ev), null, 1));
const E = JSON.parse(ev); console.log("TOTAL", E.TOTAL, "shots", E.shots.length); console.log("mids", E.shots.map((s) => Math.round((s.a + s.b) / 2)).join(","));
