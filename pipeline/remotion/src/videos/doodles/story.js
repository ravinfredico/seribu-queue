// "In This Town: Midnight Doodles" timeline, timed to voice/words.json (script approved word for word by Ravin,
// 10 Dec 2026). One shot per script line, every shot and beat anchored to (line, word) in words.json, never a typed time.
// cartoon-3d-short camera grammar: hard cuts on jumps in place or time, glides when the next line stays in the set,
// every hold creeps in (punch-ins on punch words), flip kicks decaying over 8 f on impacts, 4-5 degree rolls for drama,
// lens blur per beat, foreground props in about 1 in 3 shots, visual reactions 0-3 f before their word.
// Light follows the acts: day (proof), class (the drawing days), kitchen/night (every midnight), study ("You see,"),
// dawn (the mountain potato). Doodles boil (their crayon lines re-wobble every 4 f), people breathe and blink.
import WORDS from './words.json';
import { TW, CL, KT, SD, T, HILL_Y } from './world.js';
import { boilAt } from './doodle';

export const FPS = 30;
const byLine = {};
for (const w of WORDS.words) (byLine[w.line] = byLine[w.line] || []).push(w);
export const W = (line, i) => Math.round(byLine[line][Math.min(i, byLine[line].length - 1)].s * FPS);
export const TOTAL = Math.ceil(WORDS.dur * FPS);

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k;
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const blink = (f, off = 0) => ((f + off * 23) % (53 + (off % 4) * 9)) < 4;
const pop = (age) => (age < 0 ? 0 : age < 5 ? 1.25 * (age / 5) : age < 9 ? 1.25 - 0.25 * ((age - 5) / 4) : 1);
const react = (age) => age < 0 || age > 14 ? { sq: 1, hop: 0 } : age < 3 ? { sq: 1 - 0.12 * (age / 3), hop: 0 } : age < 9 ? { sq: 1.1 - 0.1 * ((age - 3) / 6), hop: 0.28 * Math.sin(((age - 3) / 6) * Math.PI) } : { sq: 1 - 0.04 * Math.sin(((age - 9) / 5) * Math.PI), hop: 0 };
const walkStep = (f, off = 0, rate = 4) => Math.floor((f + off) / rate) % 4;
const talk = (f, a = 'talk', b = 'smile', rate = 5) => (Math.floor(f / rate) % 2 ? a : b);
const P = (who, pos, h, pose = {}, extra = {}) => ({ kind: 'person', pos, h, pose: { who, ...pose }, ...extra });
/** a doodle card; boil is filled in by live() */
const D = (kind, pos, h, pose = {}, extra = {}) => ({ kind, pos, h, pose, doodle: true, ...extra });
const live = (list, f) => list.map((d, i) => {
  const r = d.react !== undefined ? react(f - d.react) : { sq: 1, hop: 0 };
  if (d.doodle) return { ...d, pose: { boil: boilAt(f, i), ...d.pose }, sq: (d.sq ?? 1) * r.sq * (1 + 0.025 * Math.sin(f * 0.23 + i)), hop: (d.hop || 0) + r.hop * (d.h / 2) };
  const sq = (d.sq ?? 1) * r.sq * (1 + 0.018 * Math.sin(f * 0.19 + i * 1.7));
  const pose = { ...d.pose }; if (pose.blink === undefined && !d.noBlink) pose.blink = blink(f, i + 1);
  return { ...d, pose, sq, hop: (d.hop || 0) + r.hop };
});
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const S = (set, light, setup, from, to, dof = 0, extra = {}) => ({ set, light, setup, from, to, dof, ...extra });

// key frames (word anchors)
const F = {
  midnight: W(0, 8), doodle: W(0, 4), hookEnd: W(1, 0) - 3, trots: W(1, 2), own: W(1, 7), parks: W(2, 3), spot: W(2, 8), teacher: W(2, 7),
  worst: W(3, 3), c4b: W(3, 7), doodles4: W(4, 5), potato4: W(4, 7), legs: W(4, 8), mid5: W(5, 1), climbs: W(5, 4), notebook: W(5, 7),
  eats: W(6, 1), snack: W(6, 3), house: W(6, 6), okay: W(7, 0), fix: W(7, 3), draws8: W(8, 2), cat8: W(8, 4), catch: W(8, 6),
  wrong: W(9, 5), three: W(9, 9), six: W(9, 13), legs9: W(9, 14), chases: W(10, 1), bakery: W(10, 6), through: W(10, 7), wall: W(10, 10),
  draws11: W(11, 2), dog11: W(11, 4), chase11: W(11, 6), bus: W(12, 7), barks: W(12, 10), church: W(12, 12), ring: W(12, 14),
  draws13: W(13, 2), eraser13: W(13, 4), erase13: W(13, 6), all13: W(13, 7), lucky: W(14, 0), rubs: W(14, 3), dog14: W(14, 6), cat14: W(14, 9),
  unlucky: W(15, 0), stop15: W(15, 3), busStop: W(16, 2), school: W(16, 4), hall: W(16, 9), who: W(17, 0), wait: W(18, 0), stop18: W(18, 4),
  yousee: W(19, 0), rubbed: W(19, 6), bread19: W(19, 11), real: W(19, 12), draws20: W(20, 2), biggest: W(20, 4), history: W(20, 9),
  mid21: W(21, 1), rolls: W(21, 3), hill21: W(21, 6), rubs21: W(21, 8), away: W(21, 11), crumb: W(21, 12), crumb2: W(21, 14),
  cheers: W(22, 3), wakes: W(23, 3), sees: W(23, 6), bread23: W(23, 8), bite: W(24, 1), ten: W(24, 2), bites: W(24, 3), grows: W(24, 6), crumb24: W(24, 9),
  morning: W(25, 1), mountain: W(25, 8), sitting: W(25, 10), townhall: W(25, 13), newrule: W(26, 0), raka26: W(26, 2), pens: W(26, 3), only: W(26, 4),
  pens27: W(27, 0), cant: W(27, 1), erased: W(27, 3), end: TOTAL,
};
export const FLASHES = [[F.hookEnd, '#ffffff'], [F.through + 1, '#ffffff'], [F.rubs21 + 1, '#fff1b8'], [F.morning - 2, '#ffe8c0']];
export const KICKS = [F.midnight, F.through + 1, F.barks, F.busStop, F.school, F.hall, F.who + 2, F.rubs21 + 1, F.bite, F.ten, F.cheers];
const kick = (f) => { for (const k of KICKS) { const d = f - k; if (d >= 0 && d < 8) return (d % 2 ? -1 : 1) * (1 - d / 8); } return 0; };

// shared placements
const DESK = [CL + 0.95, 0, 1.45];         // Raka sits at the right side of his desk (row 2, middle), the page beside him
const HALL = T.hall, SQZ = T.square[1];
const hillPt = (zLocal, lift = 0) => [T.hill[0], HILL_Y(zLocal) + lift, T.hill[1] + zLocal];
const pageReveal = (f, a, b) => clamp((f - a) / Math.max(1, b - a));

const PLAN = [
  // 0 HOOK (the rule firing): the clock tower strikes midnight, gold ring; down in the square, doodles hop off glowing pages
  S('town', 'night', (api, lf, f) => {
    api.lampAt([0, 4, SQZ + 4]); api.disc([-120, 120, -420]);
    const m = f >= F.midnight - 2; api.clock(m ? 12 : 11.85 + 0.15 * clamp(lf / 57), m ? Math.max(0, 1 - (f - F.midnight) / 30) : 0);
    const out = (age) => clamp(age / 10);
    const list = [];
    if (f >= F.midnight - 4) {
      const a = f - F.midnight + 4;
      list.push(D('unicorn', [-1.4, 0, SQZ + 3.5], 1.9 * out(a), { step: walkStep(f, 0, 4) }, { react: F.midnight, hop: Math.abs(Math.sin(f * 0.3)) * 0.15 }));
      list.push(D('racecar', [-0.1 + Math.max(0, a - 6) * 0.04, 0, SQZ + 2.5], 1.4 * out(a - 3), { t: f * 0.5 }, { react: F.midnight + 3 }));
      list.push(D('potato', [1.0, 0, SQZ + 4.6], 1.1 * out(a - 6), { step: walkStep(f, 1, 3), chomp: Math.abs(Math.sin(f * 0.25)) * 0.4 }, { react: F.midnight + 6, hop: Math.abs(Math.sin(f * 0.4)) * 0.2 }));
    }
    api.chars(live(list, f));
    const fx = [{ kind: 'moon', pos: [HALL[0], 12.6, HALL[1] + 2.2], size: m ? 6 : 3, o: m ? 0.8 : 0.4 }];
    if (m) fx.push({ kind: 'ring', pos: [HALL[0], 12.6, HALL[1] + 2.4], size: 4 + (f - F.midnight) * 0.4, o: Math.max(0, 1 - (f - F.midnight) / 18) });
    if (f >= F.midnight - 4) for (const [x, k] of [[-1.4, 0], [0.0, 3], [1.4, 6]]) { const a = f - F.midnight + 4 - k; if (a >= 0 && a < 16) fx.push({ kind: 'paper', pos: [x, 0.8 + a * 0.05, SQZ + 3.6], size: 1.8 * pop(a), o: 1 - a / 16 }, { kind: 'glow', pos: [x, 0.3, SQZ + 3.5], size: 2.4, o: 0.8 * (1 - a / 16) }); }
    api.fx(fx);
  }, C([HALL[0] + 1.5, 11.0, HALL[1] + 17], [HALL[0], 12.4, HALL[1]], 30), C([1.0, 1.6, SQZ + 13.5], [0.0, 1.0, SQZ + 3.6], 44), 0, { delay: 50, dur: 26 }),
  // 1 Priya's unicorn trots to school on its own (Priya runs after it with her sketchbook)
  S('town', 'day', (api, lf, f) => {
    api.disc([-260, 200, -400]);
    const z = 1.0 - lf * 0.075;
    api.chars(live([
      D('unicorn', [-2.5, 0, z], 1.9, { step: walkStep(f, 0, 3), neat: true }, { flip: true, hop: Math.abs(Math.sin(f * 0.42)) * 0.12 }),
      P('priya', [-1.9, 0, z + 2.6 - Math.min(1.0, lf * 0.01)], 1.85, { expr: f >= F.own ? 'laugh' : 'happy', step: walkStep(f, 1, 3), arms: f >= F.own ? 'wave' : 'hold', wave: Math.sin(f * 0.5), look: -0.4 }, { react: F.own }),
      P('kid1', [-6.4, 0, -8.8], 1.3, { expr: 'shock', look: 1, arms: 'point' }, { react: F.trots + 6 }),
    ], f));
    api.fx(f >= F.trots ? [{ kind: 'stars', pos: [-2.5, 2.3, z - 0.3], size: 0.9, rot: f * 0.05, o: 0.85 }] : []);
  }, C([0.4, 1.5, 8.0], [-2.4, 1.0, -1.0], 42), C([0.2, 1.45, 5.0], [-2.4, 1.0, -4.0], 40), 4, { fg: ['bush', [0.9, 0, 5.6]] }),
  // 2 Ben's race car parks itself in the teacher's spot (the teacher arrives on a tiny bicycle, no spot left)
  S('town', 'day', (api, lf, f) => {
    api.disc([-260, 200, -400]);
    const t = clamp((f - F.parks + 26) / 34), drive = sm(t);
    const cx = lerp(1.6, -7.4, sm(clamp((t - 0.45) / 0.55))), cz = lerp(8, -6.6, sm(clamp(t / 0.7)));
    const parked = t >= 1;
    api.chars(live([
      D('racecar', [cx, 0, cz], 1.45, { t: f * (parked ? 0 : 0.8) }, { ry: parked ? Math.PI / 2 : undefined, sq: parked ? 1 : 1.02, hop: parked ? 0 : Math.abs(Math.sin(f * 0.9)) * 0.05 }),
      P('ben', [-5.8, 0, -9.0], 1.85, { expr: parked ? 'happy' : 'proud', arms: parked ? 'up' : 'point', look: 0.6 }, { react: F.parks + 4, hop: parked ? Math.abs(Math.sin(f * 0.4)) * 0.12 : 0 }),
      P('teacher', [-3.9, 0, lerp(-0.6, -3.4, clamp((f - F.teacher + 30) / 30))], 1.8, { expr: f >= F.spot - 2 ? 'shock' : 'smile', step: f < F.teacher ? walkStep(f, 0, 3) : undefined, look: -0.8, arms: f >= F.spot ? 'up' : 'down' }, { react: F.spot - 2 }),
    ], f));
    const fx = []; if (!parked && t > 0) fx.push({ kind: 'lines', pos: [cx + 0.8, 0.8, cz + 1.0], size: 1.4, rot: 1.3 }); if (parked && f - F.parks < 30) fx.push({ kind: 'puff', pos: [-7.4, 0.4, -5.6], size: 1.3 * pop(f - F.parks - 8), o: 0.8 });
    if (f >= F.spot - 2) fx.push({ kind: 'exclaim', pos: [-3.8, 2.3, -3.3], size: 0.55 * pop(f - F.spot + 2) });
    api.fx(fx);
  }, C([-0.6, 1.9, 2.2], [-6.0, 0.8, -6.0], 44), C([-1.4, 1.7, 0.4], [-6.4, 0.85, -6.8], 42), 0),
  // 3 Raka is the worst drawer in Class 4B (Priya gets the gold star, Raka's page is a scribble, he grins anyway)
  S('class', 'class', (api, lf, f) => {
    api.lampAt([CL, 3.8, 1]); api.page(null, 0);
    api.chars(live([
      P('raka', DESK, 1.85, { mode: 'sit', expr: f >= F.worst + 4 ? 'proud' : 'smile', arms: 'hold', prop: 'pencil', look: 0.3 }, { react: F.worst + 4 }),
      P('priya', [CL - 0.3, 0, 2.2], 1.85, { mode: 'sit', expr: 'proud', prop: 'sketchbook', look: 0.5 }),
      P('kid2', [CL + 0.3, 0, 4.4], 1.85, { mode: 'sit', expr: f >= F.c4b ? 'laugh' : 'smile', look: -0.6 }, { react: F.c4b }),
    ], f));
    api.fx([{ kind: 'goldstar', pos: [CL - 0.3, 2.3, 2.25], size: 0.42 * (0.9 + 0.1 * Math.sin(f * 0.3)) }, ...(f >= F.worst ? [{ kind: 'sweat', pos: [CL + 1.3, 1.95, 1.5], size: 0.32 * pop(f - F.worst) }] : [])]);
  }, C([CL + 1.2, 2.3, -3.8], [CL + 0.2, 1.0, 1.8], 46), C([CL + 1.0, 2.1, -3.0], [CL + 0.2, 1.0, 1.8], 42), 9, { fg: ['cup', [CL + 0.75, 0.82, -1.25]] }),
  // 4 On Monday, in maths, he doodles a potato. With legs. (chalkboard sums, then the page: the pencil draws it, legs last)
  S('class', 'class', (api, lf, f) => {
    api.lampAt([CL, 3.8, 1]);
    const k = f < F.legs - 3 ? 0.78 * pageReveal(f, F.doodles4, F.potato4 + 12) : 0.78 + 0.22 * pageReveal(f, F.legs - 3, F.legs + 4);
    api.page('potato', k, boilAt(f));
    api.chars(live([P('raka', DESK, 1.85, { mode: 'sit', expr: f >= F.legs ? 'happy' : talk(f, 'stern', 'smile', 9), arms: 'hold', prop: 'pencil', shake: f >= F.doodles4 && f < F.legs + 4 ? f * 1.2 : 0, look: -0.3 }, { react: F.legs })], f));
    api.fx(f >= F.legs ? [{ kind: 'shine', pos: [CL, 1.0, 0.95], size: 0.5 * pop(f - F.legs), o: 0.9 }] : []);
  }, C([CL + 0.4, 2.0, 4.8], [CL + 0.1, 2.3, -4.8], 40), C([CL + 0.15, 1.95, 2.25], [CL + 0.1, 0.83, 0.95], 36), 12, { dur: 40, delay: 30 }),
  // 5 At midnight, the potato climbs out of his notebook (kitchen table, the page glows, the page goes blank behind it)
  S('kitchen', 'kitchen', (api, lf, f) => {
    api.lampAt([KT - 0.6, 2.4, 0.4]);
    const out = clamp((f - F.climbs + 4) / 16), glow = f >= F.mid5 ? 0.9 * (0.75 + 0.25 * Math.sin(f * 0.4)) : 0;
    api.kitPage(out > 0.6 ? null : 'potato', 1, glow, boilAt(f));
    const list = out > 0 ? [D('potato', [KT - 0.6, 0.92, 0.45], 0.25 + 0.6 * sm(out), { step: walkStep(f, 0, 3), chomp: 0 }, { hop: out < 1 ? 0 : Math.abs(Math.sin(f * 0.35)) * 0.08, react: F.notebook })] : [];
    api.chars(live(list, f));
    api.fx(f >= F.mid5 ? [{ kind: 'glow', pos: [KT - 0.6, 1.0, 0.45], size: 1.6, o: glow * 0.7 }, ...(out > 0 && out < 1 ? [{ kind: 'paper', pos: [KT - 0.6, 1.1, 0.45], size: 0.6, o: 1 - out }] : [])] : []);
  }, C([KT + 0.7, 1.6, 2.6], [KT - 0.6, 0.95, 0.4], 40), C([KT + 0.3, 1.35, 1.9], [KT - 0.6, 1.15, 0.4], 36), 12, { xf: 6, fg: ['mug', [KT + 0.15, 0.91, 0.95]] }),
  // 6 It eats every snack in the house (fridge open, cupboards open, wrappers flying, the potato gets rounder)
  S('kitchen', 'kitchen', (api, lf, f) => {
    api.lampAt([KT + 3.6, 1.6, -2.4]); api.fridge(1); api.cupboards(1); api.mess(f >= F.snack);
    const fat = 1 + 0.25 * clamp((f - F.eats) / 40);
    api.chars(live([D('potato', [KT + 2.6, 0, -1.9], 1.0 * fat, { chomp: Math.abs(Math.sin(f * 0.6)), step: 0 }, { sq: 1 + 0.06 * Math.sin(f * 1.2), react: F.house })], f));
    const fx = []; for (let k = 0; k < 3; k++) { const a = (lf + k * 9) % 27; fx.push({ kind: 'wrappers', pos: [KT + 2.6 + (k - 1) * 0.4, 0.8 + a * 0.06, -1.6], size: 1.0 + a * 0.02, o: 1 - a / 27, rot: k + a * 0.1 }); }
    if (f >= F.house) fx.push({ kind: 'lines', pos: [KT + 2.6, 0.8, -1.7], size: 1.6 * pop(f - F.house) });
    api.fx(fx);
  }, C([KT + 0.4, 1.3, 2.6], [KT + 2.9, 0.8, -2.2], 42), C([KT + 1.0, 1.15, 1.6], [KT + 2.9, 0.75, -2.2], 38), 9, { glide: true }),
  // 7 RAKA: "Okay. I can fix this." (pyjamas, in the doorway, pencil out; the potato snores in the empty fridge)
  S('kitchen', 'kitchen', (api, lf, f) => {
    api.lampAt([KT + 3.6, 1.6, -2.4]); api.fridge(1); api.cupboards(1); api.mess(true);
    const fix = f >= F.fix - 2;
    api.chars(live([
      P('rakaPJ', [KT + 4.8, 0, 2.2], 1.85, { expr: fix ? 'stern' : talk(f, 'worried', 'pained', 6), arms: fix ? 'hold' : 'down', prop: fix ? 'pencil' : undefined, look: -0.6 }, { react: F.fix - 2 }),
      D('potato', [KT + 3.6, 0.1, -2.9], 1.25, { chomp: 0 }, { sq: 1 + 0.05 * Math.sin(f * 0.15) }),
    ], f));
    api.fx([{ kind: 'zzz', pos: [KT + 4.1, 1.6, -2.6], size: 0.5 + (lf % 30) / 100, o: 0.9 }, ...(fix ? [{ kind: 'shine', pos: [KT + 5.2, 1.6, 2.25], size: 0.5 * pop(f - F.fix), o: 0.9 }] : [])]);
  }, C([KT + 3.9, 1.45, 7.6], [KT + 4.45, 0.9, 0.0], 42), C([KT + 4.1, 1.35, 6.8], [KT + 4.45, 0.9, 0.0], 38), 10),
  // 8 Tuesday, he draws a cat, to catch the potato (over his shoulder; Priya leans in to look)
  S('class', 'class', (api, lf, f) => {
    api.lampAt([CL, 3.8, 1]);
    api.page('cat', pageReveal(f, F.draws8, F.cat8 + 20), boilAt(f));
    api.chars(live([
      P('raka', [CL + 1.9, 0, 1.9], 1.85, { mode: 'sit', expr: f >= F.catch ? 'proud' : 'stern', arms: 'hold', prop: 'pencil', shake: f * 1.1, look: -0.2 }, { react: F.catch }),
      P('priya', [CL + 0.2, 0, -0.5], 1.85, { expr: f >= F.cat8 + 10 ? 'worried' : 'smile', look: 1 }, { react: F.cat8 + 10, roll: -0.08 }),
    ], f));
    api.fx(f >= F.cat8 + 10 ? [{ kind: 'question', pos: [CL + 0.3, 2.2, -0.5], size: 0.3 * pop(f - F.cat8 - 10) }] : []);
  }, C([CL + 0.2, 2.2, 4.2], [CL + 0.5, 0.95, 0.8], 40), C([CL + 0.25, 2.0, 3.6], [CL + 0.5, 0.95, 0.8], 36), 11, { xf: 6 }),
  // 9 His cats always come out wrong. Three metres tall, with six legs. (night street: Raka next to it, tilt up, the legs)
  S('town', 'night', (api, lf, f) => {
    api.lampAt([-4.6, 3.8, -4.5]); api.disc([140, 120, -420]);
    api.chars(live([
      D('cat', [-1.2, 0, -5.6], 3.0, { step: f >= F.six - 4 ? walkStep(f, 0, 3) : 0 }, { react: F.three }),
      P('rakaPJ', [-2.4, 0, -4.6], 1.85, { expr: f >= F.wrong ? 'worried' : 'smile', look: 1, arms: f >= F.six ? 'point' : 'down' }, { react: F.wrong }),
    ], f));
    const fx = []; if (f >= F.six) for (let i = 0; i < 6; i++) fx.push({ kind: 'shine', pos: [-2.6 + i * 0.52, 0.45, -5.4], size: 0.28 * pop(f - F.six - i * 2), o: 0.9 });
    api.fx(fx);
  }, C([0.4, 0.8, 2.4], [-2.4, 1.0, -4.8], 44), C([0.8, 0.9, 3.8], [-1.8, 2.6, -5.4], 46, -4), 4, { xf: 6, fg: ['post', [0.9, 0, 0.4]] }),
  // 10 It chases the potato into the bakery. Through the bakery wall. (crash: cat-shaped hole, bricks)
  S('town', 'night', (api, lf, f) => {
    api.lampAt([7, 3.5, -8]); api.disc([140, 120, -420]);
    const through = f >= F.through + 1; api.hole(through);
    const run = clamp((f - F.chases + 6) / (F.through + 1 - F.chases + 6));
    const list = [];
    if (!through) {
      list.push(D('potato', [lerp(1.0, 8.6, run), 0, lerp(-6.0, -8.8, run)], 1.0, { step: walkStep(f, 0, 2), chomp: 0.6 }, { hop: Math.abs(Math.sin(f * 0.6)) * 0.25 }));
      list.push(D('cat', [lerp(-3.4, 7.6, clamp(run * 1.08 - 0.08)), 0, lerp(-5.0, -8.6, run)], 3.0, { step: walkStep(f, 1, 2) }, { hop: Math.abs(Math.sin(f * 0.5)) * 0.2 }));
    }
    list.push(P('n3', [7.4, 0, -12.4], 1.8, { expr: through ? 'shock' : 'sleep', arms: through ? 'up' : 'down', look: 0.5 }, { react: F.through + 2 }));
    api.chars(live(list, f));
    const fx = []; if (through) { const a = f - F.through - 1; fx.push({ kind: 'bricks', pos: [9.0, 1.6 + a * 0.02, -8.6], size: 3.0 * pop(a), o: Math.max(0, 1 - a / 30) }, { kind: 'puff', pos: [8.8, 1.2, -8.6], size: 2.4 * pop(a), o: Math.max(0, 0.9 - a / 34) }); }
    api.fx(fx);
  }, C([-4.6, 1.8, 0.2], [6.0, 1.6, -9.0], 42), C([-3.6, 1.7, -1.6], [8.0, 1.7, -9.0], 40), 0),
  // 11 Wednesday, he draws a dog, to chase the cat (low angle across the desk; Ben watches)
  S('class', 'class', (api, lf, f) => {
    api.lampAt([CL, 3.8, 1]);
    api.page('dog', pageReveal(f, F.draws11, F.dog11 + 18), boilAt(f));
    api.chars(live([
      P('raka', [CL + 0.95, 0, 2.15], 1.85, { mode: 'sit', expr: f >= F.chase11 ? 'grin' : 'stern', arms: 'hold', prop: 'pencil', shake: f * 1.3, look: 0 }, { react: F.chase11 }),
      P('ben', [CL + 2.0, 0, 2.6], 1.85, { expr: f >= F.dog11 + 6 ? 'shock' : 'smile', look: -1 }, { react: F.dog11 + 6 }),
    ], f));
    api.fx([]);
  }, C([CL - 0.5, 1.6, -1.0], [CL + 0.9, 0.8, 1.4], 42), C([CL - 0.3, 1.55, -0.6], [CL + 0.9, 0.82, 1.4], 38), 10, { xf: 6 }),
  // 12 The dog is the size of a bus. When it barks, the church bells ring. (beside the bus; the bark rings the tower)
  S('town', 'night', (api, lf, f) => {
    api.lampAt([-4.6, 3.8, -34]); api.disc([140, 160, -420]);
    const bark = f >= F.barks - 2 ? Math.max(0, Math.sin((f - F.barks + 2) * 0.35)) : 0;
    api.bells(f >= F.church - 4 ? (f - F.church + 4) * 0.35 : 0);
    api.chars(live([
      D('dog', [-1.0, 0, -36.2], 5.6, { bark, step: 0 }, { react: F.barks }),
      P('rakaPJ', [1.6, 0, -29.6], 1.85, { expr: f >= F.barks ? 'shock' : 'worried', look: -0.6, arms: f >= F.barks ? 'up' : 'down' }, { react: F.barks + 1 }),
    ], f));
    const fx = []; if (f >= F.barks) fx.push({ kind: 'lines', pos: [-3.6, 3.6, -35.4], size: 3.6 * pop(f - F.barks), rot: 1.2 });
    if (f >= F.church) for (let k = 0; k < 2; k++) { const a = (f - F.church + k * 8) % 16; fx.push({ kind: 'note', pos: [-7.8 + k * 1.2, 16.4 + a * 0.12, -35.6], size: 1.4, o: 1 - a / 16 }, { kind: 'ring', pos: [-8.6, 15.6, -35.4], size: 3 + a * 0.4, o: 0.6 * (1 - a / 16) }); }
    api.fx(fx);
  }, C([2.4, 2.0, -10.0], [-1.0, 3.0, -36.0], 44), C([1.6, 2.6, -13.0], [-6.4, 11.5, -36.0], 46, 4), 0, { delay: 44, dur: 30 }),
  // 13 Thursday, he draws an eraser. To erase all of it. (he stands up, pencil high)
  S('class', 'class', (api, lf, f) => {
    api.lampAt([CL, 3.8, 1]);
    api.page('eraser', pageReveal(f, F.draws13, F.eraser13 + 16), boilAt(f));
    const up = f >= F.all13 - 3;
    api.chars(live([P('raka', up ? [CL + 0.95, 0, 1.6] : DESK, 1.85, { mode: up ? 'stand' : 'sit', expr: up ? 'proud' : 'stern', arms: up ? 'up' : 'hold', prop: 'pencil', shake: up ? 0 : f * 1.2, look: 0.2 }, { react: F.all13 - 3 })], f));
    api.fx(up ? [{ kind: 'stars', pos: [CL + 0.95, 2.3, 1.6], size: 0.9 * pop(f - F.all13 + 3), rot: f * 0.04 }] : []);
  }, C([CL + 1.4, 1.35, 5.0], [CL + 0.95, 1.0, 1.4], 40), C([CL + 1.3, 1.25, 4.3], [CL + 0.95, 1.15, 1.4], 36), 10, { xf: 6 }),
  // 14 Luckily, the eraser rubs out the dog. And the cat. (pink crumbs; the doodles vanish edge first)
  S('town', 'night', (api, lf, f) => {
    api.lampAt([4.6, 3.8, -26]); api.disc([140, 160, -420]);
    const ed = clamp((f - F.rubs) / (F.dog14 + 6 - F.rubs)), ec = clamp((f - F.cat14 + 8) / 14);
    const ex = ed < 1 ? lerp(-2.6, 0.2, ed) : lerp(0.2, 3.6, ec);
    api.chars(live([
      ...(ed < 1 ? [D('dog', [1.0, 0, -31.2], 5.6, { bark: 0.4, erase: Math.round(ed * 12) / 12, eraseRight: false }, { flip: true })] : []),
      ...(ec < 1 ? [D('cat', [4.6, 0, -30.4], 3.0, { step: walkStep(f, 0, 2), erase: Math.round(ec * 12) / 12 }, { flip: true })] : []),
      D('eraser', [ex, 0, -30.8], 3.6, { rub: Math.sin(f * 0.9) }, { roll: Math.sin(f * 0.9) * 0.06 }),
    ], f));
    const fx = []; if (f >= F.rubs) { const a = lf % 10; fx.push({ kind: 'crumbsPink', pos: [ex + 1.6, 0.8 + a * 0.04, -30.6], size: 1.8, o: 1 - a / 10, rot: a * 0.2 }); }
    api.fx(fx);
  }, C([-2.0, 2.2, -16.8], [1.6, 2.2, -30.8], 44), C([-1.0, 2.0, -18.6], [2.6, 1.9, -30.8], 42), 0, { xf: 6, fg: ['fence', [-4.0, 0, -20.0]] }),
  // 15 Unluckily, it doesn't stop. (it rubs the road white; Raka deadpan in the foreground)
  S('town', 'night', (api, lf, f) => {
    api.lampAt([-4.6, 3.8, -18]); api.disc([140, 160, -420]);
    api.patches(Math.floor(clamp((f - F.unlucky + 10) / 50) * 6));
    const ex = lerp(1.2, -0.4, clamp(lf / 55)), ez = lerp(-26, -30, clamp(lf / 55));
    api.chars(live([
      D('eraser', [ex, 0, ez], 3.6, { rub: Math.sin(f * 0.9) }, { roll: Math.sin(f * 0.9) * 0.08 }),
      P('rakaPJ', [-3.6, 0, -14.4], 1.85, { expr: f >= F.stop15 ? 'worried' : 'stare', look: 0.2 }, { react: F.stop15, noBlink: f >= F.stop15 }),
    ], f));
    api.fx([{ kind: 'crumbsPink', pos: [ex + 1.2, 0.6, ez + 0.4], size: 1.4, o: 0.8, rot: f * 0.1 }]);
  }, C([-3.9, 1.2, -10.4], [-1.8, 1.5, -22], 40), C([-3.7, 1.15, -11.2], [-1.9, 1.5, -22], 38), 8, { glide: true }),
  // 16 The bus stop. The school. Half of the town hall. (high wide: three erasures, three kicks)
  S('town', 'night', (api, lf, f) => {
    api.disc([140, 160, -420]); api.lampAt([0, 6, -40]);
    api.patches(8);
    api.erase('busStop', f >= F.busStop ? 1 : 0); api.erase('school', f >= F.school ? 1 : 0); api.erase('hallR', f >= F.hall ? 1 : 0);
    const path = [[3.6, -30], [-6.0, -16], [-1.6, -71]], tt = [F.busStop - 6, F.school - 6, F.hall - 8];
    let ep = path[0]; for (let i = 0; i < 2; i++) if (f >= tt[i] + 6) ep = [lerp(path[i][0], path[i + 1][0], sm((f - tt[i] - 6) / (tt[i + 1] - tt[i] - 4))), lerp(path[i][1], path[i + 1][1], sm((f - tt[i] - 6) / (tt[i + 1] - tt[i] - 4)))];
    api.chars(live([D('eraser', [ep[0], 0, ep[1]], 7, { rub: Math.sin(f * 0.9) }, { roll: Math.sin(f * 0.7) * 0.08, hop: Math.abs(Math.sin(f * 0.25)) * 0.6 })], f));
    const fx = []; for (const [at, pos, s] of [[F.busStop, [5.6, 2, -30], 6], [F.school, [-12, 4, -14], 12], [F.hall, [-1.4, 5, -74], 12]]) { const a = f - at; if (a >= 0 && a < 30) fx.push({ kind: 'paper', pos, size: s * pop(a), o: 1 - a / 30 }, { kind: 'crumbsPink', pos: [pos[0], pos[1] - 1, pos[2] + 2], size: s * 0.7, o: 1 - a / 30 }); }
    api.fx(fx);
  }, C([10, 34, 16], [-3, 0, -38], 54), C([8, 30, 8], [-3, 0, -46], 52), 0),
  // 17 MAYOR PLUM: "Who drew that?!" (in front of the half town hall, paper flying; Raka hides his pencil)
  S('town', 'night', (api, lf, f) => {
    api.disc([140, 160, -420]); api.lampAt([-3, 4, -64]); api.erase('hallR', 1); api.patches(8);
    api.chars(live([
      P('mayor', [-4.4, 0, -66.4], 2.3, { expr: 'stern', arms: 'up', look: 0.3 }, { react: F.who, hop: Math.abs(Math.sin(f * 1.1)) * 0.05 }),
      P('rakaPJ', [-2.7, 0, -65.0], 1.85, { expr: 'worried', arms: 'down', look: -1 }, { react: F.who + 4 }),
    ], f));
    api.fx([{ kind: 'paper', pos: [-3.6, 2.2 + lf * 0.03, -67], size: 2.2, o: 0.9, rot: lf * 0.05 }, { kind: 'lines', pos: [-4.4, 2.0, -66.2], size: 1.3 * pop(f - F.who) }]);
  }, C([-1.6, 1.1, -59.4], [-3.6, 1.7, -66.6], 42, -4), C([-1.8, 1.05, -60.2], [-3.6, 1.75, -66.6], 40, -4.5), 9),
  // 18 Wait. How do you stop an eraser? (close on Raka; the eraser rubs away behind him, out of focus)
  S('town', 'night', (api, lf, f) => {
    api.disc([140, 160, -420]); api.lampAt([-1, 4, -58]); api.erase('hallR', 1); api.patches(8);
    api.chars(live([
      P('rakaPJ', [-0.6, 0, -58.2], 1.85, { expr: f >= F.stop18 ? 'worried' : 'shock', arms: f >= F.stop18 ? 'point' : 'down', look: Math.sin(f * 0.15) * 0.6 }, { react: F.wait }),
      D('eraser', [-1.7, 0, -67], 4.5, { rub: Math.sin(f * 0.9) }, { roll: Math.sin(f * 0.7) * 0.08 }),
    ], f));
    api.fx([...(f < F.stop18 ? [{ kind: 'exclaim', pos: [-0.5, 2.2, -58.1], size: 0.35 * pop(f - F.wait) }] : [{ kind: 'question', pos: [-0.4, 2.25, -58.1], size: 0.38 * pop(f - F.stop18) }]), { kind: 'crumbsPink', pos: [-0.6, 1.6, -66.6], size: 2.2, o: 0.8, rot: f * 0.1 }]);
  }, C([0.5, 1.25, -54.4], [-0.4, 1.15, -58.2], 36), C([0.45, 1.22, -55.0], [-0.45, 1.18, -58.2], 32), 14, { glide: false }),
  // 19 You see, before rubber erasers, people rubbed out pencil marks with bread. Real bread. (candlelit 1700s study)
  S('study', 'study', (api, lf, f) => {
    api.lampAt([SD - 1.1, 1.8, -1.4]);
    const real = f >= F.real;
    api.chars(live([P('artist', [SD - 0.3, 0, -0.8], 1.8, { expr: real ? 'lick' : f >= F.rubbed ? 'proud' : 'smile', arms: 'hold', prop: 'breadchunk', look: real ? 0 : -0.5 }, { roll: !real && f >= F.rubbed ? Math.sin(f * 0.9) * 0.05 : 0, react: F.real })], f));
    const fx = [{ kind: 'warm', pos: [SD - 1.1, 1.55, -1.95], size: 1.8, o: 0.75 + 0.1 * Math.sin(f * 0.7) }];
    if (f >= F.rubbed && !real) { const a = lf % 12; fx.push({ kind: 'crumbs', pos: [SD - 0.2, 1.15 + a * 0.02, -1.5], size: 0.5, o: 1 - a / 12, rot: a * 0.3 }); }
    if (real) fx.push({ kind: 'crumbs', pos: [SD + 0.25, 1.35, -0.7], size: 0.6 * pop(f - F.real), o: 0.9 });
    api.fx(fx);
  }, C([SD + 1.3, 1.5, 2.6], [SD - 0.3, 1.0, -1.2], 40), C([SD + 0.8, 1.4, 1.8], [SD - 0.3, 1.1, -1.2], 36), 11, { xf: 8 }),
  // 20 So Raka draws the biggest loaf of bread in history. (on a paper roll across the kitchen floor and out the door)
  S('kitchen', 'kitchen', (api, lf, f) => {
    api.lampAt([KT - 0.6, 2.4, 0.4]); api.floorPaper('bread', pageReveal(f, F.draws20, F.history + 10));
    const x = lerp(KT - 0.2, KT + 4.4, clamp((f - F.draws20) / (F.history + 10 - F.draws20)));
    api.chars(live([P('rakaPJ', [x, 0, 2.9], 1.85, { mode: 'sit', expr: f >= F.history ? 'proud' : 'stern', arms: 'hold', prop: 'pencil', shake: f * 1.4, look: 0.4 }, { react: F.history })], f));
    api.fx(f >= F.biggest ? [{ kind: 'stars', pos: [KT + 2.6, 0.8, 2.4], size: 1.6 * pop(f - F.biggest), rot: f * 0.03, o: 0.9 }] : []);
  }, C([KT - 0.6, 2.2, 6.0], [KT + 0.4, 0.4, 2.7], 42), C([KT + 3.4, 2.2, 6.0], [KT + 4.4, 0.4, 2.7], 42), 0, { xf: 8, delay: 26, dur: 60 }),
  // 21 At midnight, it rolls down the hill and rubs the eraser away. Crumb by crumb.
  S('town', 'night', (api, lf, f) => {
    api.disc([-100, 140, -420]); api.lampAt([8, 5, -62]); api.erase('hallR', 1); api.patches(8); api.clock(12, 0.4);
    const r = clamp((f - F.rolls + 6) / (F.rubs21 + 1 - F.rolls + 6)), zl = lerp(6, 46, sm(r));
    const pos = zl < 40 ? hillPt(zl, 0) : [T.hill[0], 0, T.hill[1] + zl];
    const ee = f < F.rubs21 + 1 ? 0 : clamp(Math.floor((f - F.rubs21 - 1) / 9) / 6);
    api.chars(live([
      D('bread', pos, 7, { }, { roll: -zl * 0.35, hop: f < F.rubs21 ? Math.abs(Math.sin(zl * 0.6)) * 0.6 : 0, shadow: true }),
      ...(ee < 1 ? [D('eraser', [T.hill[0] - 1.8, 0, T.hill[1] + 52], 7, { rub: Math.sin(f * 0.9), erase: ee, eraseRight: true }, { roll: Math.sin(f * 0.7) * 0.08, react: F.rubs21 + 1 })] : []),
    ], f));
    const fx = []; if (f >= F.rubs21 + 1) { const a = (f - F.rubs21 - 1) % 9; fx.push({ kind: 'crumbs', pos: [T.hill[0] - 1.0, 2 + a * 0.15, T.hill[1] + 53], size: 5 * (0.8 + a / 20), o: 1 - a / 9, rot: f * 0.05 }, { kind: 'crumbsPink', pos: [T.hill[0] - 3.4, 2.5, T.hill[1] + 53], size: 3.6, o: 0.9 * (1 - ee) }); }
    api.fx(fx);
  }, C([2.5, 6, -36], [T.hill[0], 16, T.hill[1] + 20], 46), C([3.5, 4.5, -39], [T.hill[0] - 1.4, 3.5, T.hill[1] + 50], 44), 0, { xf: 8 }),
  // 22 The whole town cheers. (square at night, everyone out in pyjamas, the loaf takes a bow; silence beat after)
  S('town', 'night', (api, lf, f) => {
    api.disc([-100, 140, -420]); api.lampAt([2, 4, -60]); api.erase('hallR', 1); api.patches(8);
    const cheer = f >= F.cheers - 6;
    const crowd = ['n0', 'priya', 'n1', 'ben', 'n2', 'n3', 'teacher', 'n4', 'n5', 'kid1', 'kid2'];
    const list = crowd.map((w, i) => P(w, [-6 + i * 1.15, 0, -57.6 - (i % 2) * 0.9], w.startsWith('kid') || w === 'priya' || w === 'ben' ? 1.85 : 1.8, { expr: cheer ? (i % 2 ? 'laugh' : 'happy') : 'smile', arms: cheer ? 'up' : 'down', look: Math.sin(i) * 0.5 }, { hop: cheer ? Math.max(0, Math.sin(f * 0.45 + i)) * 0.22 : 0 }));
    list.push(P('rakaPJ', [1.2, 0, -55.4], 1.85, { expr: cheer ? 'happy' : 'smile', arms: cheer ? 'up' : 'down', prop: 'pencil' }, { hop: cheer ? Math.max(0, Math.sin(f * 0.5)) * 0.25 : 0 }));
    list.push(D('bread', [6.4, 0, -63], 7, {}, { roll: cheer ? Math.sin(f * 0.12) * 0.05 : 0, sq: 1 + 0.04 * Math.sin(f * 0.2) }));
    api.chars(live(list, f));
    const fx = []; if (cheer) for (let k = 0; k < 4; k++) fx.push({ kind: 'confetti', pos: [-5 + k * 3.4, 6 - ((f - F.cheers + k * 9) % 60) * 0.08, -56.6], size: 4, rot: k });
    api.fx(fx);
  }, C([-1.6, 2.0, -45.4], [2.0, 2.6, -58], 46), C([-1.2, 1.9, -46.6], [2.0, 2.6, -58], 44), 0, { glide: false }),
  // 23 Then the potato wakes up. And sees the bread. (on a rooftop, one eye, then the jaw drops)
  S('town', 'night', (api, lf, f) => {
    api.disc([-100, 140, -420]); api.lampAt([8, 6, -46]);
    const awake = f >= F.wakes - 2, sees = f >= F.sees;
    api.chars(live([
      D('potato', [12.0, 8.3, -40.0], 2.6, { chomp: sees ? 0.5 + 0.2 * Math.sin(f * 0.3) : awake ? 0.15 : 0 }, { react: F.sees, sq: awake ? 1 : 0.92, shadow: false }),
      D('bread', [6.4, 0, -63], 7, {}, { sq: 1 + 0.04 * Math.sin(f * 0.2) }),
    ], f));
    api.fx([...(!awake ? [{ kind: 'zzz', pos: [12.8, 10.7, -39.8], size: 0.9 + (lf % 30) / 60 }] : [{ kind: 'exclaim', pos: [12.6, 11.1, -39.8], size: 0.8 * pop(f - F.wakes + 2), o: sees ? 0 : 1 }]), ...(sees ? [{ kind: 'sweat', pos: [11.2, 10.3, -39.9], size: 0.8 }] : [])]);
  }, C([15.8, 10.0, -33.0], [12.0, 9.4, -40.0], 40), C([16.2, 10.6, -31.6], [8.0, 4.0, -60], 44), 8, { delay: 34, dur: 24 }),
  // 24 One bite. Ten bites. The potato grows with every crumb. (the loaf goes bite by bite, the potato swells)
  S('town', 'night', (api, lf, f) => {
    api.disc([-100, 140, -420]); api.lampAt([4, 6, -60]); api.erase('hallR', 1); api.patches(8);
    const be = f < F.bite ? 0 : f < F.ten ? 0.15 : clamp(0.15 + (f - F.ten) / (F.crumb24 - F.ten) * 0.85);
    const grow = 2.6 + 3 * clamp((f - F.bite) / 20) + 11 * clamp((f - F.ten) / (F.crumb24 + 10 - F.ten));
    api.chars(live([
      ...(be < 1 ? [D('bread', [6.4, 0, -63], 7, { erase: Math.round(be * 16) / 16, eraseRight: true }, {})] : []),
      D('potato', [1.0, 0, -61.6], grow, { chomp: Math.abs(Math.sin(f * 0.55)), step: 0 }, { react: F.bite }),
    ], f));
    const fx = []; if (f >= F.bite) { const a = lf % 8; fx.push({ kind: 'crumbs', pos: [4.6, 3 + a * 0.2, -61.6], size: 4 + grow * 0.2, o: 1 - a / 8, rot: a * 0.4 }); }
    api.fx(fx);
  }, C([2.6, 3.0, -42], [2.8, 4.0, -62], 46), C([2.6, 6.0, -30], [2.4, 9.0, -62], 50), 0),
  // 25 By morning, a potato the size of a mountain is sitting on the town hall. (dawn wide, tiny people, birds' eye)
  S('town', 'dawn', (api, lf, f) => {
    api.disc([-420, 60, -380]); api.erase('hallR', 1); api.patches(8); api.clock(7.0);
    const list = [D('potato', [HALL[0] + 1.0, 9.6, HALL[1] - 1.0], 58, { chomp: 0.1 + 0.05 * Math.sin(f * 0.1) }, { shadow: false, sq: 1 + 0.01 * Math.sin(f * 0.08) })];
    ['n0', 'n2', 'mayor', 'n3', 'teacher', 'n4', 'kid1', 'n5'].forEach((w, i) => list.push(P(w, [-6 + i * 1.6, 0, -50 - (i % 3) * 1.2], w.startsWith('kid') ? 1.85 : 1.8, { expr: 'shock', look: 0, arms: i % 2 ? 'up' : 'down' }, { noBlink: true })));
    api.chars(live(list, f));
    api.fx([]);
  }, C([8, 16, 40], [-5, 24, -76], 50), C([6, 15, 30], [-5, 26, -76], 50), 0, { xf: 10 }),
  // 26 MAYOR PLUM: "New rule, Raka. Pens only." (he hands Raka a pen; the potato fills the sky behind them)
  S('town', 'dawn', (api, lf, f) => {
    api.disc([-420, 60, -380]); api.erase('hallR', 1); api.patches(8);
    const give = f >= F.pens - 6;
    api.chars(live([
      D('potato', [HALL[0] + 1.0, 9.6, HALL[1] - 1.0], 58, { chomp: 0.1 }, { shadow: false }),
      P('mayor', [-1.3, 0, -51.4], 2.3, { expr: talk(f, 'stern', 'pained', 6), arms: give ? 'hold' : 'point', prop: give ? 'pen' : undefined, look: 0.7 }, { react: F.pens - 6 }),
      P('raka', [0.2, 0, -50.8], 1.85, { expr: give ? 'worried' : 'smile', look: -0.6 }, { react: F.raka26 }),
    ], f));
    api.fx([]);
  }, C([0.3, 0.9, -42.4], [-0.5, 3.4, -51], 50), C([0.3, 0.9, -43.2], [-0.5, 3.4, -51], 48), 9, { fg: ['bush', [1.3, 0, -46.0]] }),
  // 27 RAKA: "Pens can't be erased." (he looks at the pen... and slowly grins; the potato grins too)
  S('town', 'dawn', (api, lf, f) => {
    api.disc([-420, 60, -380]); api.erase('hallR', 1); api.patches(8);
    const dawn = f >= F.erased + 2;
    api.chars(live([
      D('potato', [HALL[0] + 1.0, 9.6, HALL[1] - 1.0], 58, { chomp: dawn ? 0.35 : 0.1 }, { shadow: false }),
      P('raka', [0.2, 0, -50.8], 1.85, { expr: dawn ? 'grin' : 'stare', arms: 'hold', prop: 'pen', look: dawn ? 0 : 0.6 }, { react: F.erased + 2 }),
    ], f));
    api.fx(dawn ? [{ kind: 'shine', pos: [0.5, 1.3, -50.7], size: 0.35 * pop(f - F.erased - 2), o: 0.9 }] : []);
  }, C([0.85, 1.0, -48.0], [0.2, 0.85, -50.8], 34), C([0.7, 0.98, -48.7], [0.2, 0.88, -50.8], 30), 13),
];

export const SHOTS = PLAN.map((s, i) => ({ ...s, id: i, line: i, a: i === 0 ? 0 : W(i, 0) - 4, xf: s.xf || 0, glide: !!s.glide }));
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : TOTAL; });
const shotById = (id) => SHOTS[id];
export const layersAt = (f) => {
  let i = SHOTS.findIndex((s) => f >= s.a && f < s.b); if (i < 0) i = SHOTS.length - 1;
  const s = SHOTS[i];
  if (s.xf && i > 0 && f < s.a + s.xf) return [{ id: i - 1, alpha: 1 }, { id: i, alpha: (f - s.a + 1) / (s.xf + 1) }];
  return [{ id: i, alpha: 1 }];
};
export const dofAt = (id) => ({ cInf: shotById(id).dof });
export const lightAt = (id) => shotById(id).light;
export const fgOf = (id) => shotById(id).fg || null;

// camera: ease-out move from -> to (optionally after a hold of `delay` frames, over `dur` frames), then a creep toward
// the look point (0.2 %/f, 0.6 %/f for 10 f on punch words in KICKS), glide-in from the previous shot
const rawCam = (s, f) => {
  const len = s.b - s.a, d0 = s.delay || 0, dd = s.dur || (len - d0);
  const p = clamp((f - s.a - d0) / Math.max(1, dd)), e = s.delay ? sm(p) : 1 - Math.pow(1 - p, 2.2);
  let pos = L3(s.from.pos, s.to.pos, e); const look = L3(s.from.look, s.to.look, e);
  const dist = Math.hypot(look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]);
  let creep = (f - s.a) * 0.002; for (const k of KICKS) if (k >= s.a && k < s.b && f > k) creep += Math.min(10, f - k) * 0.004;
  pos = L3(pos, look, Math.min(0.22, creep) * Math.min(1, 6 / Math.max(dist, 0.01)));
  return { pos, look, fov: lerp(s.from.fov, s.to.fov, e), roll: lerp(s.from.roll, s.to.roll, e) };
};
export function camAt(id, f) {
  const s = shotById(id); let c = rawCam(s, f);
  if (s.glide && id > 0) {
    const pe = rawCam(SHOTS[id - 1], s.a), G = Math.min(36, Math.max(18, Math.round((s.b - s.a) * 0.5))), g = sm((f - s.a) / G);
    c = { pos: L3(pe.pos, c.pos, g), look: L3(pe.look, c.look, g), fov: lerp(pe.fov, c.fov, g), roll: lerp(pe.roll, c.roll, g) };
  }
  return c;
}
// living layer per set: chimney smoke in town, the candle flicker is in the study shot itself
const ambient = (set, light, f) => {
  if (set !== 'town') return [];
  const out = []; for (const [x, y, z, k] of [[10.3, 9.2, -12.2, 0], [-10.6, 7.6, 7.7, 1], [10.6, 8.4, 1.7, 2], [-10.6, 8.6, -0.3, 3]]) { const a = ((f + k * 17) % 60) / 60; out.push({ kind: 'smoke', pos: [x + a * 0.6, y + a * 2.2, z], size: 1.6 + a * 1.4, o: 0.55 * (1 - a) }); }
  return out;
};
export function poseShot(api, id, f, cam) {
  const s = shotById(id); const lf = f - s.a;
  api.set(s.set);
  const c = camAt(id, f);
  cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.fov = c.fov;
  if (c.roll) cam.rotateZ(c.roll * Math.PI / 180);
  const k = kick(f); if (k) { cam.position.x += k * 0.05; cam.rotateZ(k * 0.012); }
  cam.near = 0.05; cam.far = 3000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  api.frame(f); api.disc([-260, 200, -400]);
  if (s.fg) api.fg(...s.fg);
  const realFx = api.fx; api.fx = (l) => realFx([...l, ...ambient(s.set, s.light, f)]);
  api.fx([]); s.setup(api, lf, f); api.fx = realFx;
  api.setLight(s.light, c.look);
  return c.look;
}

export const EVENTS = { TOTAL, FLASHES, KICKS, F, shots: SHOTS.map((s) => ({ id: s.id, a: s.a, b: s.b, set: s.set, light: s.light, xfade: s.xf, glide: s.glide, fg: !!s.fg })) };
