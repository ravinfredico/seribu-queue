// writes events.json for MidnightDoodlesShort: node scripts/md_events.mjs ../midnight-doodles/events.json
import { execSync } from "node:child_process"; import fs from "node:fs";
fs.writeFileSync("/tmp/md_ev_in.mjs", 'import { EVENTS } from "' + process.cwd() + '/src/videos/doodles/story.js"; console.log(JSON.stringify(EVENTS));');
execSync("npx esbuild /tmp/md_ev_in.mjs --bundle --platform=node --format=esm --loader:.json=json --outfile=/tmp/md_ev_out.mjs --log-level=error");
const ev = execSync("node /tmp/md_ev_out.mjs").toString();
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(JSON.parse(ev), null, 1));
const E = JSON.parse(ev); console.log("TOTAL", E.TOTAL, "shots", E.shots.length); console.log("mids", E.shots.map((s) => Math.round((s.a + s.b) / 2)).join(","));
