// writes events.json for the HeaviestCoat short (story.js imports words.json, so load it through a temp copy)
import fs from 'node:fs'; import path from 'node:path';
const dir = 'src/videos/heaviestcoat'; const tmp = path.join(dir, '.story_node.mjs');
fs.writeFileSync(tmp, fs.readFileSync(path.join(dir, 'story.js'), 'utf8').replace("import WORDS from './words.json';", "import fs_ from 'node:fs'; const WORDS = JSON.parse(fs_.readFileSync(new URL('./words.json', import.meta.url)));"));
const m = await import(path.resolve(tmp)); fs.unlinkSync(tmp);
const out = process.argv[2]; if (out) fs.writeFileSync(out, JSON.stringify(m.EVENTS));
console.log(m.EVENTS.shots.map((s) => `${s.id}:${s.a}-${s.b}`).join(' '));
console.log('mids', m.EVENTS.shots.map((s) => Math.round((s.a + s.b) / 2)).join(','));
