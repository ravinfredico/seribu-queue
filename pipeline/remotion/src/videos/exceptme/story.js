// "In This Town: Except Me" timeline, timed to voice/words.json (script approved word for word by Ravin, 7 Dec 2026).
// cartoon-3d-short camera grammar: hard cuts on jumps in place or time, glides when the next line stays in the set, every
// hold creeps in, flip kicks over 8 f on impacts, DOF per beat, visual reactions 0-3 f before their word.
// Ravin's note (7 Dec): lots of movement and expressions, nothing still. So every card breathes (squash), blinks, and
// most do something every beat: walk cycles, waves, hops, double-takes, shakes, faints, side-eyes, mouth flaps on lines.
import WORDS from './words.json';
import { ST, BK, HM, SQ, DS } from './world.js';

export const FPS = 30;
const byLine = {};
for (const w of WORDS.words) (byLine[w.line] = byLine[w.line] || []).push(w);
export const W = (line, i) => Math.round(byLine[line][Math.min(i, byLine[line].length - 1)].s * FPS);
const WE = (line) => Math.round(byLine[line][byLine[line].length - 1].e * FPS);
export const TOTAL = Math.ceil(WORDS.dur * FPS);

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k;
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const blink = (f, off = 0) => ((f + off * 23) % (53 + (off % 4) * 9)) < 4;
const pop = (age) => (age < 0 ? 0 : age < 5 ? 1.25 * (age / 5) : age < 9 ? 1.25 - 0.25 * ((age - 5) / 4) : 1);
// squash-and-stretch on a reaction: squash down, stretch up into a hop, settle (age in frames)
const react = (age) => age < 0 || age > 14 ? { sq: 1, hop: 0 } : age < 3 ? { sq: 1 - 0.12 * (age / 3), hop: 0 } : age < 9 ? { sq: 1.1 - 0.1 * ((age - 3) / 6), hop: 0.28 * Math.sin(((age - 3) / 6) * Math.PI) } : { sq: 1 - 0.04 * Math.sin(((age - 9) / 5) * Math.PI), hop: 0 };
const walkStep = (f, off = 0, rate = 4) => Math.floor((f + off) / rate) % 4;
const talk = (f, a = 'talk', b = 'smile', rate = 5) => (Math.floor(f / rate) % 2 ? a : b);
// every person card: breathing squash, blinks, optional reaction
const P = (who, pos, h, pose = {}, extra = {}) => ({ kind: 'person', pos, h, pose: { who, ...pose }, ...extra });
const live = (list, f) => list.map((d, i) => {
  if (d.kind !== 'person' && d.kind !== 'baker') return d;
  const r = d.react !== undefined ? react(f - d.react) : { sq: 1, hop: 0 };
  const sq = (d.sq ?? 1) * r.sq * (1 + 0.018 * Math.sin(f * 0.19 + i * 1.7));
  const pose = { ...d.pose }; if (pose.blink === undefined && !d.noBlink) pose.blink = blink(f, i + 1);
  return { ...d, pose, sq, hop: (d.hop || 0) + r.hop };
});
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const S = (set, light, setup, from, to, dof = 0, extra = {}) => ({ set, light, setup, from, to, dof, ...extra });

// key frames (word anchors)
const F = {
  killer: W(0, 7), hookEnd: W(1, 0) - 3, taller: W(1, 8), tulips: W(2, 11), never: W(2, 13), already: W(3, 6), justT: W(3, 4),
  checked: W(4, 7), plan: W(5, 4), blend: W(5, 5), butter: W(6, 5), shaking: W(6, 14), mirrorBored: W(7, 10), dangerous: W(8, 2),
  notOne: W(10, 6), casserole: W(11, 3), years: W(12, 7), hurt: W(12, 11), seeMe: W(13, 9), scary: W(13, 10), wait: W(14, 0), whyMe: W(14, 6),
  picnic: W(15, 4), fourH: W(15, 8), salt: W(16, 4), down: W(16, 8), lucky: W(17, 0), fainted: W(18, 5), please: W(19, 0), method: W(19, 5),
  problem: W(20, 9), fight: W(21, 10), bite: W(21, 13), wrestle: W(21, 15), moves: W(22, 7), mine: W(23, 5), dared: W(24, 3), peace: W(25, 2),
  busy: W(26, 3), stare: W(27, 2), knife28: W(28, 8), waved: W(29, 9), locked: W(30, 3), last: W(31, 0), end: TOTAL,
};
export const FLASHES = [[F.hookEnd, '#ffffff'], [F.already + 1, '#ffffff'], [F.wrestle, '#fff1b8']];
export const KICKS = [F.killer, F.already + 1, F.notOne, F.wait, F.salt + 2, F.fainted, F.wrestle, ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => F.locked - 30 + i * 6)];
const kick = (f) => { for (const k of KICKS) { const d = f - k; if (d >= 0 && d < 8) return (d % 2 ? -1 : 1) * (1 - d / 8); } return 0; };

// cast placements
const TABLE = ['n0', 'baker', 'n1', 'walk1', 'okafor', 'n2', 'mailman', 'n3', 'mayor', 'n4', 'n5', 'walk3'];
const tableX = (i) => SQ - 9.2 + i * 1.45;
const isBaker = (w) => w === 'baker';
const tablePerson = (w, i, pose, extra = {}) => isBaker(w)
  ? { kind: 'baker', pos: [tableX(i) + 0.25, 0, -1.0], h: 2.7, pose: { who: 'baker', ...pose, prop: 'none' }, ...extra }
  : P(w, [tableX(i), 0, -1.0], w === 'mayor' ? 2.3 : 1.85, pose, extra);
const NEIGH = ['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'walk1', 'walk3'];
const HZ = [4, -6, -16, -26, -36, -46, -56, -66];
// street doors: index 2i = left house i (Raka's is 0), 2i+1 = right house i (Mrs. Okafor's is 3)
const doorPos = (d) => (d % 2 ? [ST + 9.3, 0, HZ[d >> 1] - 3] : [ST - 9.3, 0, HZ[d >> 1]]);

const PLAN = [
  // 0 HOOK (flash-forward): the picnic, a row of raised knives, every head turns to Raka holding the salt
  S('square', 'day', (api, lf, f) => {
    api.knives(() => 0);
    const turn = sm((lf - 10) / 30);
    const list = TABLE.map((w, i) => tablePerson(w, i, { expr: lf > 30 ? 'stare' : 'smile', arms: 'hold', prop: 'knife', shake: f * 0.2 + i, look: turn }, { react: F.killer - 2 + (i % 3) }));
    list.push(P('raka', [SQ + 8.9, 0, -0.85], 1.85, { expr: f >= F.killer ? 'worried' : 'smile', arms: 'hold', prop: 'salt', look: -1 }, { react: F.killer - 1, hop: f >= F.killer ? Math.abs(Math.sin(f * 1.7)) * 0.02 : 0 }));
    api.chars(live(list, f));
    api.fx(f >= F.killer ? [{ kind: 'sweat', pos: [SQ + 9.3, 1.95, -0.7], size: 0.5 * pop(f - F.killer) }, { kind: 'lines', pos: [SQ + 8.9, 1.7, -0.7], size: 1.1 * pop(f - F.killer) }] : []);
  }, C([SQ - 12.4, 2.4, 2.8], [SQ + 2, 1.3, -1.0], 46), C([SQ - 8.0, 1.9, 1.7], [SQ + 8.9, 1.2, -0.85], 40), 4),
  // 1 the baker sharpens his bread knife every morning; it's taller than he is
  S('bakery', 'bakery', (api, lf, f) => {
    api.lampAt([BK + 3.8, 1.6, -1.2]); api.wheel(f);
    const grind = Math.sin(f * 0.9);
    api.chars(live([{ kind: 'baker', pos: [BK - 0.35, 0, 0.95], h: 2.7, pose: { who: 'baker', expr: f >= F.taller ? 'grin' : talk(f, 'stern', 'smile', 7), look: f >= F.taller ? 0 : -0.6 }, roll: grind * 0.03, react: F.taller - 2 }], f));
    const fx = []; for (let k = 0; k < 3; k++) { const a = (lf + k * 5) % 15; fx.push({ kind: 'spark', pos: [BK - 1.6, 1.86 + a * 0.01, 0.35], size: 0.5 + a * 0.03, o: 1 - a / 15, rot: k * 0.5 }); }
    fx.push({ kind: 'warm', pos: [BK + 3.8, 1.3, -1.7], size: 3.0, o: 0.7 });
    if (f >= F.taller) fx.push({ kind: 'shine', pos: [BK + 0.15, 3.0, 1.0], size: 0.8 * pop(f - F.taller), o: 0.9 });
    api.fx(fx);
  }, C([BK - 0.7, 1.7, 5.6], [BK - 0.6, 1.6, 0.9], 44), C([BK - 0.4, 1.35, 4.6], [BK - 0.3, 1.9, 0.9], 42), 6),
  // 2 Mrs. Okafor digs a fresh hole every night ("For tulips.") and has never planted a tulip
  S('street', 'night', (api, lf, f) => {
    api.lampAt([ST + 5, 3.5, -7]); api.disc([180, 140, -420]);
    const turned = f >= F.tulips - 2, dig = turned ? 0 : Math.sin(f * 0.45);
    api.chars(live([P('okafor', [ST + 7.5, 0, -9.0], 1.8, { expr: turned ? 'grin' : 'smile', arms: turned ? 'wave' : 'down', wave: Math.sin(f * 0.4), look: turned ? 0 : -0.7 }, { roll: dig * 0.12, hop: Math.max(0, dig) * 0.06, react: F.tulips - 2 })], f));
    const fx = []; if (!turned) { const a = lf % 14; fx.push({ kind: 'dirt', pos: [ST + 6.8, 0.5 + a * 0.03, -8.0], size: 0.7 + a * 0.02, o: 1 - a / 14 }); }
    if (f >= F.never) fx.push({ kind: 'question', pos: [ST + 7.0, 0.9, -10.6], size: 0.5 * pop(f - F.never) });
    api.fx(fx);
  }, C([ST + 3.0, 1.55, -7.6], [ST + 7.5, 1.05, -9.0], 42), C([ST + 4.3, 1.35, -9.6], [ST + 7.4, 0.85, -9.4], 40), 7),
  // 3 the mailman doesn't knock; he's just... already inside
  S('home', 'home', (api, lf, f) => {
    api.lampAt([HM + 1, 3.5, 0]);
    const turn = f >= F.justT, jump = f >= F.already;
    api.chars(live([
      P('raka', [HM + 0.9 + (jump ? -0.2 : 0), 0, 0.3], 1.85, { expr: jump ? 'shock' : turn ? 'worried' : talk(f, 'smile', 'happy', 9), look: turn ? 1 : -0.4, arms: jump ? 'up' : 'down' }, { react: F.already, flip: turn }),
      P('mailman', [HM + 1.75, 0, -2.0], 2.0, { expr: 'stare', arms: jump ? 'hold' : 'down', prop: jump ? 'letter' : undefined, look: -0.6 }, { noBlink: true, hop: jump ? 0 : 0, sq: 1 }),
    ], f));
    api.fx(jump ? [{ kind: 'exclaim', pos: [HM + 0.75, 2.35, 0.4], size: 0.55 * pop(f - F.already) }, { kind: 'lines', pos: [HM + 0.7, 1.6, 0.4], size: 1.3 * pop(f - F.already) }] : []);
  }, C([HM + 1.0, 1.45, 4.9], [HM + 1.3, 1.3, -1.0], 44), C([HM + 1.2, 1.4, 4.0], [HM + 1.4, 1.35, -1.0], 40), 9),
  // 4 I'm Raka. Moved here Tuesday. I've checked my lock two hundred and twelve times (the door rattles, locks jiggle)
  S('home', 'homeDusk', (api, lf, f) => {
    api.lampAt([HM - 1, 3.2, 0]);
    const check = f >= F.checked, r = check ? Math.sin(f * 2.4) * 0.02 : 0; api.rattle(r);
    api.chars(live([P('raka', [HM - 2.5 + (check ? r * 4 : 0), 0, -2.1], 1.85, { expr: check ? 'worried' : talk(f, 'happy', 'smile', 8), arms: check ? 'point' : 'wave', wave: Math.sin(f * 0.35), look: check ? -1 : 0.2 }, { react: F.checked, flip: check })], f));
    api.fx(check ? [{ kind: 'lines', pos: [HM - 3.0, 1.4, -2.8], size: 0.9 + 0.1 * Math.sin(f), rot: Math.sin(f * 1.3) * 0.2 }, { kind: 'sweat', pos: [HM - 2.1, 2.0, -2.0], size: 0.45 }] : []);
  }, C([HM - 1.7, 1.45, 2.2], [HM - 2.8, 1.2, -2.6], 44), C([HM - 2.2, 1.35, 1.0], [HM - 2.8, 1.15, -2.6], 38), 8),
  // 5 so I made a plan: blend in (bursts out of his door, fist up)
  S('street', 'day', (api, lf, f) => {
    api.disc([-260, 200, -400]); api.doors((i) => (i === 0 ? sm(lf / 10) : 0));
    const x = lerp(ST - 9.1, ST - 7.7, sm(lf / 16)), up = f >= F.plan;
    api.chars(live([P('raka', [x, 0.4, 4.0], 1.85, { expr: up ? 'proud' : 'stern', arms: up ? 'up' : 'down', step: lf < 16 ? walkStep(f) : undefined, look: 0.4 }, { react: F.plan })], f));
    api.fx(f >= F.blend ? [{ kind: 'stars', pos: [x, 2.6, 4.1], size: 1.2 * pop(f - F.blend), rot: (f - F.blend) * 0.05 }] : []);
  }, C([ST - 3.4, 1.4, 8.0], [ST - 8.2, 1.4, 3.8], 42), C([ST - 5.0, 1.25, 6.4], [ST - 7.9, 1.4, 4.0], 38), 0),
  // 6 I bought a knife. A butter knife. All I could hold without shaking (it shakes harder and harder)
  S('square', 'day', (api, lf, f) => {
    const sh = f >= F.butter ? f * (0.4 + clamp((f - F.butter) / 60) * 1.6) : 0;
    api.chars(live([
      P('raka', [SQ - 12.2, 0, 9.4], 1.85, { expr: f >= F.butter ? 'worried' : 'proud', arms: 'hold', prop: 'butterknife', shake: sh, look: 0.3 }, { react: F.butter - 1, hop: f >= F.shaking ? Math.abs(Math.sin(f * 1.9)) * 0.03 : 0 }),
      P('n2', [SQ - 14.0, 0, 7.4], 1.8, { expr: f >= F.butter ? 'laugh' : 'smile', arms: f >= F.butter ? 'wave' : 'down', wave: Math.sin(f * 0.5), look: 0.8 }),
    ], f));
    api.fx(f >= F.shaking ? [{ kind: 'lines', pos: [SQ - 11.75, 1.85, 9.5], size: 0.8, rot: Math.sin(f * 2) * 0.3 }] : []);
  }, C([SQ - 8.8, 1.6, 14.0], [SQ - 12.8, 1.2, 8.6], 42), C([SQ - 10.2, 1.45, 12.8], [SQ - 12.4, 1.15, 9.2], 36), 9),
  // 7 I practiced my scary stare in the mirror. The mirror looked bored.
  S('home', 'home', (api, lf, f) => {
    api.lampAt([HM + 1, 3.5, 0]);
    const bored = f >= F.mirrorBored;
    api.mirror(bored ? (Math.floor(f / 18) % 2 ? 'whistle' : 'neutral') : talk(f, 'stern', 'pained', 6));
    api.chars(live([P('raka', [HM + 1.05, 0, -1.3], 1.85, { expr: talk(f, 'stern', 'pained', 6), arms: 'hold', prop: 'butterknife', look: 1 }, { roll: Math.sin(f * 0.3) * 0.04, react: F.mirrorBored })], f));
    api.fx(bored ? [{ kind: 'zzz', pos: [HM + 2.1, 2.45, -2.9], size: 0.5 + ((f - F.mirrorBored) % 30) / 120 }] : []);
  }, C([HM + 0.6, 1.35, 2.8], [HM + 1.3, 1.3, -2.2], 42), C([HM + 0.8, 1.3, 1.8], [HM + 1.35, 1.3, -2.4], 38), 8),
  // 8 RAKA (whisper): "I am... very dangerous." (close-up, leaning in, the reflection yawns)
  S('home', 'home', (api, lf, f) => {
    api.lampAt([HM + 1, 3.5, 0]); api.mirror(f >= F.dangerous ? 'shock' : 'whistle');
    api.chars(live([P('raka', [HM + 1.05, 0, -1.3], 1.85, { expr: talk(f, 'whisper', 'stern', 6), arms: 'hold', prop: 'butterknife', shake: f * 0.3, look: 1 }, { roll: 0.06 + Math.sin(f * 0.2) * 0.02 })], f));
    api.fx([]);
  }, C([HM + 0.85, 1.15, 1.1], [HM + 1.15, 1.1, -2.2], 34), C([HM + 0.9, 1.12, 0.5], [HM + 1.15, 1.1, -2.2], 32), 13, { glide: true }),
  // 9 but weird little things kept happening (Raka walks the street, neighbours too friendly)
  S('street', 'dusk', (api, lf, f) => {
    api.disc([-300, 60, -420]); api.lampAt([ST - 6, 3, -2]);
    const z = ST + 2 - lf * 0.035;
    api.chars(live([
      P('raka', [ST - 4.3, 0, z], 1.85, { expr: Math.floor(f / 20) % 2 ? 'worried' : 'stare', step: walkStep(f), look: Math.sin(f * 0.08), arms: 'hold', prop: 'butterknife' }),
      P('n0', [ST - 6.6, 0, -1.2], 1.8, { expr: 'happy', arms: 'wave', wave: Math.sin(f * 0.4), look: 0.5 }, { hop: Math.max(0, Math.sin(f * 0.3)) * 0.06 }),
      P('n3', [ST - 6.4, 0, -4.4], 1.8, { expr: 'smile', arms: 'wave', wave: Math.sin(f * 0.35 + 1), look: 0.6 }),
      P('n4', [ST - 6.8, 0, -7.8], 1.8, { expr: 'happy', arms: 'up', look: 0.8 }, { hop: Math.max(0, Math.sin(f * 0.3 + 2)) * 0.08 }),
    ], f));
  }, C([ST - 1.6, 1.6, 6.4], [ST - 4.6, 1.3, 1.0], 44), C([ST - 1.6, 1.6, 6.0], [ST - 4.7, 1.3, 0.6], 44), 0, { track: (lf) => [0, 0, -lf * 0.035] }),
  // 10 nobody in town locks their door. Not one. (every door pops open, neighbours wave from the doorways)
  S('street', 'dusk', (api, lf, f) => {
    api.disc([-300, 60, -420]);
    api.doors((i) => (i === 0 ? 0 : sm((lf - 6 - (i >> 1) * 3) / 6)));
    const list = [];
    for (let d = 2; d < 14; d += 2) { const [, , z] = doorPos(d); list.push(P(NEIGH[(d >> 1) % NEIGH.length], [ST - 3.9, 0, z + 1.2], 1.8, { expr: 'happy', arms: 'wave', wave: Math.sin(f * 0.4 + d), look: 0.7 }, { hop: Math.max(0, Math.sin(f * 0.25 + d)) * 0.08 })); }
    list.push(P('raka', [ST - 2.0, 0, 1.6], 1.85, { expr: f >= F.notOne ? 'shock' : 'worried', look: f >= F.notOne ? -1 : Math.sin(f * 0.1), arms: 'hold', prop: 'butterknife' }, { react: F.notOne - 1 }));
    api.chars(live(list, f));
  }, C([ST - 1.5, 1.3, 7.8], [ST - 3.4, 0.8, -24], 44), C([ST - 1.6, 1.3, 7.0], [ST - 3.4, 0.8, -26], 42), 0),
  // 11 every evening, a casserole appears on my porch
  S('street', 'dusk', (api, lf, f) => {
    api.disc([-300, 60, -420]); api.lampAt([ST - 8.6, 2.4, 5]);
    const c = f - F.casserole; api.porch(c >= -2, pop(c + 2)); api.doors((i) => (i === 0 ? (c > 8 ? 0.45 : 0) : 0));
    api.chars(live(c > 8 ? [P('raka', [ST - 9.05, 0.4, 4.5], 1.85, { expr: c > 30 ? 'happy' : 'shock', look: -0.4 }, { react: F.casserole + 9 })] : [], f));
    api.fx(c >= 0 ? [{ kind: 'shine', pos: [ST - 8.0, 0.8, 3.0], size: 0.8 * pop(c), o: Math.max(0, 1 - c / 20) }, ...[0, 1].map((k) => { const a = (lf + k * 12) % 24; return { kind: 'puff', pos: [ST - 8.0 + k * 0.1, 0.95 + a * 0.03, 3.0], size: 0.22, o: 0.7 * (1 - a / 24) }; })] : []);
  }, C([ST - 4.6, 1.45, 7.2], [ST - 8.5, 1.0, 3.6], 40), C([ST - 5.3, 1.3, 6.2], [ST - 8.4, 0.95, 3.5], 36), 11),
  // 12 the mayor throws a party every year: twenty-five years, and nobody's been hurt (the 25-candle cake)
  S('square', 'night', (api, lf, f) => {
    api.disc([200, 160, -400]); api.lampAt([SQ, 3.5, 1]); api.cake(true, f);
    const cheer = f >= F.years;
    const list = [P('mayor', [SQ + 1.0, 0, -1.0], 2.3, { expr: cheer ? 'proud' : talk(f, 'talk', 'happy', 6), arms: 'wave', wave: Math.sin(f * 0.45) }, { react: F.years })];
    ['n0', 'n1', 'n3', 'walk1', 'n4', 'okafor', 'n5'].forEach((w, i) => list.push(P(w, [SQ - 1.6 + (i % 4) * 1.1, 0, -2.4 - Math.floor(i / 4) * 1.3], 1.8, { expr: cheer ? (i % 2 ? 'laugh' : 'happy') : 'smile', arms: cheer ? 'up' : 'down' }, { hop: cheer ? Math.max(0, Math.sin(f * 0.5 + i)) * 0.18 : 0 })));
    api.chars(live(list, f));
    const fx = [{ kind: 'glow', pos: [SQ - 2.0, 2.3, 0.05], size: 2.6, o: 0.55 }];
    if (cheer) for (let k = 0; k < 4; k++) fx.push({ kind: 'confetti', pos: [SQ - 3 + k * 2, 4.2 - ((f - F.years + k * 9) % 60) * 0.05, 0.4], size: 2.4, rot: k });
    api.fx(fx);
  }, C([SQ + 1.4, 2.1, 6.4], [SQ + 0.8, 1.5, -1.8], 46), C([SQ + 1.3, 1.95, 5.0], [SQ + 0.9, 1.5, -1.8], 42), 8),
  // 13 the kids cross the street when they see me. Even the scary ones.
  S('street', 'day', (api, lf, f) => {
    api.disc([-260, 200, -400]);
    const rz = ST - 14.6 - lf * 0.015;
    const run = (age, x0) => (age < 0 ? x0 + 1.4 : lerp(x0 + 1.4, ST + 1.4, sm(age / 70)));
    const k1 = f - (F.seeMe - 30), k2 = f - (F.seeMe - 22), kt = f - F.scary - 6;
    void rz;
    api.chars(live([
      P('kid1', [run(k1, ST - 4.0), 0, -16.5], 1.85, { expr: k1 >= 0 ? 'scared' : 'happy', step: walkStep(f, 1, k1 >= 0 ? 2 : 4), look: k1 >= 0 ? 1 : 0 }, { react: k1 >= 0 ? F.seeMe - 30 : undefined }),
      P('kid2', [run(k2, ST - 3.6), 0, -17.6], 1.85, { expr: k2 >= 0 ? 'scared' : 'laugh', step: walkStep(f, 2, k2 >= 0 ? 2 : 4), look: k2 >= 0 ? 1 : 0 }, { react: k2 >= 0 ? F.seeMe - 22 : undefined }),
      P('kidTough', [run(kt, ST - 3.9), 0, -18.8], 1.85, { expr: kt >= -6 ? 'scared' : 'stern', step: kt >= 0 ? walkStep(f, 3, 2) : undefined, look: kt >= 0 ? 1 : 0 }, { react: F.scary - 1, hop: kt >= -6 && kt < 0 ? Math.abs(Math.sin(f * 2)) * 0.04 : 0 }),
    ], f));
    api.fx(kt >= -6 && kt < 20 ? [{ kind: 'sweat', pos: [ST - 3.6, 1.6, -18.6], size: 0.45 }] : []);
  }, C([ST - 1.4, 1.35, -11.2], [ST - 1.0, 0.9, -18], 50), C([ST - 1.0, 1.3, -11.8], [ST - 0.4, 0.9, -18.2], 48), 0),
  // 14 Wait. Why is everyone scared of me?
  S('street', 'day', (api, lf, f) => {
    api.disc([-260, 200, -400]);
    api.chars(live([P('raka', [ST - 4.3, 0, -15.2], 1.85, { expr: f >= F.whyMe - 4 ? 'worried' : 'shock', arms: f >= F.wait + 10 ? 'point' : 'down', look: Math.sin(f * 0.3) }, { react: F.wait - 1, roll: f >= F.whyMe - 4 ? 0.08 : 0 })], f));
    api.fx([...(f >= F.wait ? [{ kind: 'exclaim', pos: [ST - 4.0, 2.4, -15.1], size: 0.5 * pop(f - F.wait), o: f > F.whyMe - 6 ? 0 : 1 }] : []), ...(f >= F.whyMe - 6 ? [{ kind: 'question', pos: [ST - 3.9, 2.4, -15.1], size: 0.55 * pop(f - F.whyMe + 6) }] : [])]);
  }, C([ST - 3.5, 1.35, -11.4], [ST - 4.3, 1.2, -15.2], 36), C([ST - 3.8, 1.3, -12.2], [ST - 4.3, 1.25, -15.2], 32), 13),
  // 15 then came the town picnic. One long table. Four hundred knives.
  S('square', 'day', (api, lf, f) => {
    api.disc([-260, 200, -400]); api.knives(() => 0);
    const raise = f >= F.fourH;
    api.chars(live(TABLE.map((w, i) => tablePerson(w, i, { expr: raise ? 'grin' : talk(f + i * 4, 'talk', 'happy', 7), arms: raise ? 'hold' : 'wave', wave: Math.sin(f * 0.3 + i), prop: raise ? 'knife' : undefined, look: Math.sin(f * 0.05 + i) }, { react: raise ? F.fourH + (i % 4) : undefined })).concat([P('raka', [SQ + 9.0, 0, 1.8 - clamp(lf / 40) * 2.6], 1.85, { expr: 'smile', step: lf < 40 ? walkStep(f) : undefined, look: -0.5 })]), f));
    api.fx(raise ? TABLE.slice(0, 8).map((w, i) => ({ kind: 'shine', pos: [tableX(i) + 0.45, 2.15, -0.85], size: 0.35 * pop(f - F.fourH - i), o: 0.9 })) : []);
  }, C([SQ - 12.4, 2.6, 3.0], [SQ + 2, 1.3, -1.0], 46), C([SQ - 10.6, 2.1, 1.8], [SQ + 4, 1.3, -1.0], 44), 0),
  // 16 I reached for the salt. Four hundred knives slowly went down.
  S('square', 'day', (api, lf, f) => {
    const s = f - F.salt, low = (i) => clamp((f - F.down + 10 - (TABLE.length - i) * 3) / 26);
    api.knives((i) => clamp((f - F.down + 10 - (KN_ROW - i * 0.33) * 1) / 26));
    api.chars(live(TABLE.map((w, i) => tablePerson(w, i, { expr: s >= 0 ? (low(i) > 0.5 ? 'scared' : 'stare') : 'happy', arms: low(i) < 0.5 ? 'hold' : 'down', prop: low(i) < 0.5 ? 'knife' : undefined, look: s >= 0 ? 1 : 0 }, { react: s >= 0 ? F.salt + 1 + (i % 3) : undefined, sq: 1 - low(i) * 0.06 })).concat([P('raka', [SQ + 9.0, 0, -0.85], 1.85, { expr: s >= 0 ? 'worried' : 'happy', arms: s >= -6 ? 'hold' : 'down', prop: s >= -6 ? 'salt' : undefined, look: -1 })]), f));
    api.fx(s >= 0 ? [{ kind: 'sweat', pos: [SQ + 9.35, 1.95, -0.7], size: 0.45 * pop(s) }] : []);
  }, C([SQ - 6.0, 1.5, 1.2], [SQ + 8, 1.4, -0.9], 40), C([SQ + 3.4, 1.45, 1.4], [SQ + 8.8, 1.4, -0.9], 36), 9),
  // 17 Luckily, nobody screamed. (frozen faces, sweat, one twitching eye)
  S('square', 'day', (api, lf, f) => {
    api.knives(() => 1);
    api.chars(live(TABLE.map((w, i) => tablePerson(w, i, { expr: i % 3 ? 'scared' : 'sweat', look: 1 }, { noBlink: true, hop: Math.abs(Math.sin(f * 1.6 + i)) * 0.01 })).concat([P('raka', [SQ + 9.0, 0, -0.85], 1.85, { expr: 'worried', arms: 'hold', prop: 'salt', look: -1 })]), f));
    api.fx(TABLE.slice(4, 10).map((w, i) => ({ kind: 'sweat', pos: [tableX(i + 4) + 0.3, 2.05, -0.8], size: 0.36, o: 0.9 })));
  }, C([SQ - 1.4, 1.65, 1.6], [SQ + 4, 1.6, -1.0], 36), C([SQ - 0.6, 1.65, 1.4], [SQ + 4.6, 1.65, -1.0], 34), 11),
  // 18 Unluckily, that's because they all fainted. (dominoes)
  S('square', 'day', (api, lf, f) => {
    api.knives(() => 1);
    const fall = (i) => sm((f - (F.fainted - 22 + i * 3)) / 8);
    api.chars(live(TABLE.map((w, i) => tablePerson(w, i, { expr: fall(i) > 0.2 ? 'faint' : 'scared', look: 1 }, { roll: fall(i) * 1.45, noBlink: true })).concat([P('raka', [SQ + 9.0, 0, -0.85], 1.85, { expr: f >= F.fainted ? 'shock' : 'worried', arms: 'hold', prop: 'salt', look: -1 }, { react: F.fainted })]), f));
    api.fx(TABLE.map((w, i) => (fall(i) > 0.9 ? { kind: 'stars', pos: [tableX(i) - 0.7, 0.6, -0.8], size: 0.55, rot: f * 0.08 + i } : null)).filter(Boolean));
  }, C([SQ - 12.0, 2.2, -4.6], [SQ + 3, 0.8, -0.9], 46), C([SQ - 11.2, 2.0, -4.0], [SQ + 4, 0.8, -0.9], 44), 0), // far side of the table: the faints land in view
  // 19 MAYOR: "Please. Just tell us your... method." (kneeling, begging, sweating)
  S('square', 'day', (api, lf, f) => {
    api.knives(() => 1);
    const list = TABLE.filter((w) => w !== 'mayor').map((w, i) => tablePerson(w, i, { expr: 'faint' }, { roll: -1.45, noBlink: true }));
    list.push(P('mayor', [SQ + 8.2, 0, 2.7], 2.3, { mode: 'sit', expr: talk(f, 'pained', 'worried', 5), arms: 'up', look: 1 }, { hop: Math.abs(Math.sin(f * 1.3)) * 0.02, react: F.please }));
    list.push(P('raka', [SQ + 8.9, 0, 1.4], 1.85, { expr: 'worried', arms: 'hold', prop: 'salt', look: -1 }));
    api.chars(live(list, f));
    api.fx([{ kind: 'sweat', pos: [SQ + 8.1, 1.7, 2.8], size: 0.5, rot: Math.sin(f * 0.3) * 0.2 }]);
  }, C([SQ + 7.7, 1.3, 6.4], [SQ + 8.55, 1.0, 1.8], 40), C([SQ + 7.9, 1.25, 5.6], [SQ + 8.55, 1.0, 1.8], 36), 10),
  // 20 My method? I didn't have one. That was the problem. (big shrug, sheepish laugh)
  S('square', 'day', (api, lf, f) => {
    api.knives(() => 1);
    const list = [P('raka', [SQ + 8.9, 0, 1.4], 1.85, { expr: f >= F.problem - 8 ? 'laugh' : talk(f, 'talk', 'worried', 6), arms: 'wave', wave: Math.sin(f * 0.35), look: 0 }, { roll: Math.sin(f * 0.2) * 0.05, react: F.problem - 8 }),
      P('mayor', [SQ + 8.2, 0, 2.7], 2.3, { mode: 'sit', expr: 'scared', look: 1 }, { hop: Math.abs(Math.sin(f * 1.3)) * 0.02 })];
    api.chars(live(list, f));
    api.fx([]);
  }, C([SQ + 8.7, 1.2, 4.9], [SQ + 8.9, 1.0, 1.4], 36), C([SQ + 8.8, 1.15, 4.2], [SQ + 8.9, 1.05, 1.4], 33), 11, { glide: true }),
  // 21 You see, rattlesnakes carry deadly venom. But when two males fight, they don't bite. They wrestle.
  S('desert', 'desert', (api, lf, f) => {
    api.disc([-200, 240, -500]); api.tumble(lf);
    const rear = sm((f - F.fight + 20) / 20), close = sm((f - F.wrestle + 6) / 10), sway = Math.sin(f * 0.25);
    api.chars([
      { kind: 'snake', pos: [DS - 0.8 + close * 0.2, 0, -2], h: 2.3, pose: { who: 'a', t: f * 0.15, wave: rear * (0.7 + 0.2 * sway) }, roll: close * sway * 0.15 },
      { kind: 'snake', pos: [DS + 0.8 - close * 0.2, 0, -2.05], h: 2.3, flip: true, pose: { who: 'b', t: f * 0.15 + 1, wave: rear * (0.7 - 0.2 * sway) }, roll: -close * sway * 0.15 },
    ]);
    const fx = [];
    if (f >= F.bite && f < F.wrestle) fx.push({ kind: 'question', pos: [DS, 2.4, -2], size: 0.4 * pop(f - F.bite) });
    if (f >= F.wrestle) fx.push({ kind: 'puff', pos: [DS, 0.5, -1.9], size: 1.6 * pop(f - F.wrestle), o: 0.85 }, { kind: 'stars', pos: [DS, 2.3, -2], size: 1.0, rot: f * 0.1 });
    api.fx(fx);
  }, C([DS, 1.0, 5.6], [DS, 0.8, -2], 44), C([DS + 0.2, 1.0, 4.2], [DS, 1.0, -2], 40), 4, { xf: 6 }),
  // 22 when everyone is dangerous, nobody starts anything; they all know each other's moves (side-eye circle)
  S('square', 'day', (api, lf, f) => {
    const ring = ['n0', 'okafor', 'n2', 'mailman', 'n4', 'walk1', 'n3', 'n5'];
    api.chars(live(ring.map((w, i) => { const a = (i / ring.length) * Math.PI * 2 + 0.3; const side = Math.floor((f + i * 11) / 22) % 2 ? 1 : -1;
      return P(w, [SQ + Math.cos(a) * 1.7, 0, -5.5 + Math.sin(a) * 1.3], 1.8, { expr: f >= F.moves && (i % 3 === 0) ? 'stern' : 'stare', arms: 'hold', prop: i % 2 ? 'knife' : undefined, look: side }, { noBlink: true, hop: 0 }); }), f));
    api.fx([]);
  }, C([SQ - 1.6, 2.3, -0.6], [SQ, 1.2, -5.5], 46), C([SQ + 1.4, 2.1, -0.9], [SQ, 1.2, -5.5], 46), 6),
  // 23 except mine. Nobody could figure out mine. (they all turn to Raka; he does something unreadable)
  S('square', 'day', (api, lf, f) => {
    const ring = ['n0', 'okafor', 'n2', 'mailman', 'n4', 'walk1', 'n3', 'n5'];
    const silly = f >= F.mine - 8;
    const list = ring.map((w, i) => { const a = (i / ring.length) * Math.PI * 2 + 0.3, x = Math.cos(a) * 1.7;
      return P(w, [SQ + x, 0, -5.5 + Math.sin(a) * 1.3], 1.8, { expr: silly ? 'scared' : 'stare', look: x > 0 ? -1 : 1 }, { react: silly ? F.mine - 6 + (i % 3) : undefined, noBlink: true }); });
    list.push(P('raka', [SQ, 0, -5.4], 1.85, { expr: silly ? (Math.floor(f / 8) % 2 ? 'laugh' : 'grin') : 'smile', arms: silly ? (Math.floor(f / 8) % 2 ? 'up' : 'wave') : 'hold', prop: silly ? undefined : 'butterknife', wave: Math.sin(f * 0.6) }, { roll: silly ? Math.sin(f * 0.5) * 0.15 : 0, hop: silly ? Math.abs(Math.sin(f * 0.4)) * 0.15 : 0 }));
    api.chars(live(list, f));
    api.fx(silly ? [0, 2, 4, 6].map((i) => { const a = (i / 8) * Math.PI * 2 + 0.3; return { kind: 'question', pos: [SQ + Math.cos(a) * 1.7, 2.35, -5.5 + Math.sin(a) * 1.3], size: 0.4 * pop(f - F.mine + 6 - i) }; }) : []);
  }, C([SQ + 0.3, 1.7, -0.8], [SQ, 1.3, -5.4], 44), C([SQ + 0.2, 1.55, -1.6], [SQ, 1.25, -5.4], 40), 8, { glide: true }),
  // 24 (memory) the unlocked doors? Nobody dared break in (a sneak tiptoes up, sees the neighbours, backs off)
  S('street', 'memory', (api, lf, f) => {
    api.doors((i) => (i % 3 === 1 ? 1 : 0.35));
    const back = f >= F.dared + 4, x = back ? lerp(ST + 4.6, ST + 1.0, sm((f - F.dared - 4) / 18)) : lerp(ST + 1.6, ST + 4.6, sm(lf / 30));
    api.chars(live([
      P('n5', [x, 0, -9.3], 1.8, { expr: back ? 'scared' : 'grin', step: walkStep(f, 0, back ? 2 : 5), look: back ? -1 : 1 }, { react: back ? F.dared + 4 : undefined, sq: back ? 1 : 0.94 }),
      P('okafor', [ST + 9.0, 0, -8.7], 1.8, { expr: 'stare', prop: 'shovel', look: -1 }, { noBlink: true }),
    ], f));
    api.fx(back ? [{ kind: 'sweat', pos: [x, 2.0, -9.2], size: 0.4 }] : []);
  }, C([ST - 3.0, 1.6, -7.4], [ST + 7.6, 1.3, -9.0], 42), C([ST - 2.2, 1.55, -7.8], [ST + 7.6, 1.3, -9.0], 40), 0, { xf: 10, memory: 1 }),
  // 25 (memory) the casseroles? Peace offerings. (a neighbour leaves one, bows, flees)
  S('street', 'memory', (api, lf, f) => {
    api.lampAt([ST - 8.6, 2.4, 5]); const put = f >= F.peace - 6; api.porch(put, 1);
    const flee = f >= F.peace + 14, up = flee ? sm((f - F.peace - 14) / 6) : 0; // straightens up over 6 f before running
    const bow = (put ? sm((f - F.peace + 6) / 6) : 0) * (1 - up);
    api.chars(live([P('n1', [flee ? lerp(ST - 7.4, ST - 4, sm((f - F.peace - 18) / 16)) : ST - 7.4, 0, 3.0], 1.8, { expr: put ? 'worried' : 'smile', arms: put ? 'down' : 'hold', prop: put ? undefined : 'casserole', step: flee ? walkStep(f, 0, 2) : undefined, look: flee ? 1 : -1 }, { sq: 1 - bow * 0.2, roll: -bow * 0.35 })], f));
    api.fx(put ? [{ kind: 'heart', pos: [ST - 8.0, 1.1, 3.0], size: 0.4 * pop(f - F.peace) }] : []);
  }, C([ST - 4.6, 1.35, 6.4], [ST - 7.8, 0.9, 3.0], 40), C([ST - 5.4, 1.2, 5.6], [ST - 7.8, 0.9, 3.0], 38), 9, { memory: 1 }),
  // 26 (memory) twenty-five safe years? Everyone was too busy watching everyone. (party, all side-eyes)
  S('square', 'memory', (api, lf, f) => {
    api.lampAt([SQ, 3.5, 1]); api.cake(true, f);
    const list = ['mayor', 'n0', 'n1', 'n3', 'walk1', 'n4', 'okafor', 'n5'].map((w, i) => P(w, [SQ - 5.2 + i * 1.4 + (i > 3 ? 1.4 : 0), 0, -1.6 - (i % 2) * 0.5], w === 'mayor' ? 2.3 : 1.8, { expr: f >= F.busy ? 'stare' : 'happy', arms: 'up', look: Math.floor((f + i * 7) / 14) % 2 ? 1 : -1 }, { hop: Math.max(0, Math.sin(f * 0.5 + i)) * 0.12, noBlink: f >= F.busy }));
    api.chars(live(list, f));
    api.fx([{ kind: 'glow', pos: [SQ - 2.0, 2.3, 0.05], size: 2.6, o: 0.55 }, { kind: 'confetti', pos: [SQ, 3.8 - (lf % 60) * 0.04, 0.4], size: 3 }]);
  }, C([SQ + 1.8, 2.0, 6.4], [SQ + 0.4, 1.4, -1.8], 48), C([SQ + 1.6, 1.9, 5.2], [SQ + 0.4, 1.4, -1.8], 46), 8, { memory: 1 }),
  // 27 (memory) the kids? They'd seen me practicing my stare. (Raka glares on his porch, kids freeze and bolt)
  S('street', 'memory', (api, lf, f) => {
    const seen = f >= F.stare;
    api.chars(live([
      P('raka', [ST - 8.2, 0.4, 4.0], 1.85, { expr: talk(f, 'stern', 'pained', 7), arms: 'hold', prop: 'butterknife', look: 1 }, { roll: Math.sin(f * 0.25) * 0.05 }),
      P('kid1', [seen ? lerp(ST - 5.7, ST - 2.0, sm((f - F.stare - 6) / 22)) : ST - 5.7 + lf * 0.004, 0, 6.3], 1.85, { expr: seen ? 'scared' : 'happy', step: walkStep(f, 1, seen ? 2 : 4), look: -1 }, { react: F.stare }),
      P('kidTough', [seen ? lerp(ST - 6.4, ST - 2.4, sm((f - F.stare - 12) / 22)) : ST - 6.4 + lf * 0.004, 0, 6.9], 1.85, { expr: seen ? 'scared' : 'stern', step: walkStep(f, 2, seen ? 2 : 4), look: -1 }, { react: F.stare + 3 }),
    ], f));
    api.fx(seen ? [{ kind: 'exclaim', pos: [ST - 5.6, 1.75, 6.4], size: 0.45 * pop(f - F.stare) }] : []);
  }, C([ST - 4.4, 1.3, 9.4], [ST - 7.6, 1.15, 4.4], 42), C([ST - 4.7, 1.25, 8.8], [ST - 7.7, 1.15, 4.4], 40), 0, { memory: 1 }),
  // 28 now I'm the most feared man in town. With a butter knife. (the strut; everyone scrambles aside)
  S('street', 'dusk', (api, lf, f) => {
    api.disc([-300, 60, -420]);
    const rz = ST - 2 - lf * 0.03, knife = f >= F.knife28;
    const list = [P('raka', [ST, 0, rz], 1.85, { expr: knife ? 'grin' : 'proud', arms: 'hold', prop: 'butterknife', step: walkStep(f, 0, 5) }, { roll: Math.sin(f * 0.21) * 0.06, react: F.knife28 })];
    for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, z = rz + 1.2 + i * 1.3, k = clamp((lf - i * 6) / 20); list.push(P(NEIGH[i], [ST + s * lerp(0.7, 2.6, sm(k)), 0, z], 1.8, { expr: k > 0.1 ? 'scared' : 'stare', step: walkStep(f, i, 2), look: -s }, { hop: k > 0.1 && k < 1 ? Math.abs(Math.sin(f * 0.6 + i)) * 0.12 : 0 })); }
    api.chars(live(list, f));
    api.fx(knife ? [{ kind: 'shine', pos: [ST + 0.45, 2.05, rz + 0.1], size: 0.7 * pop(f - F.knife28), o: 0.9 }] : []);
  }, C([ST + 0.5, 1.35, -7.0], [ST, 1.1, -2], 42), C([ST + 0.4, 1.2, -4.8], [ST + 0.3, 1.05, -2], 36), 6, { xf: 8, track: (lf) => [0, 0, -lf * 0.03] }),
  // 29 last night, a new family moved in. Lovely people. They smiled and waved. (in perfect sync, never blinking)
  S('street', 'dusk', (api, lf, f) => {
    api.disc([-300, 30, -420]); api.truck(true); api.lampAt([ST + 6, 3, -18]);
    const w = Math.sin(f * 0.32);
    api.chars(live([
      P('dad', [ST + 6.6, 0, -18.4], 1.85, { expr: 'perfect', arms: 'wave', wave: w }, { noBlink: true, sq: 1 }),
      P('mum', [ST + 7.6, 0, -19.4], 1.85, { expr: 'perfect', arms: 'wave', wave: w }, { noBlink: true }),
      P('kid', [ST + 7.1, 0, -18.0], 1.85, { expr: 'perfect', arms: 'wave', wave: w }, { noBlink: true }),
      P('raka', [ST + 0.6, 0, -11.2], 1.85, { expr: f >= F.waved ? 'worried' : 'smile', arms: f < F.waved ? 'wave' : 'hold', prop: f < F.waved ? undefined : 'casserole', wave: Math.sin(f * 0.4), look: 1 }, { react: F.waved }),
    ], f));
    api.fx(f >= F.waved ? [{ kind: 'sweat', pos: [ST + 0.9, 2.0, -11.1], size: 0.4 }] : []);
  }, C([ST - 0.5, 1.6, -8.6], [ST + 7.0, 1.5, -18.8], 40), C([ST + 1.2, 1.6, -11.0], [ST + 7.1, 1.6, -18.9], 34), 6),
  // 30 the whole town locked their doors (slam, slam, slam, the windows go dark)
  S('street', 'night', (api, lf, f) => {
    api.disc([180, 140, -420]); api.truck(true);
    const shut = (i) => 1 - sm((f - (F.locked - 30 + (7 - (i >> 1)) * 6)) / 4);
    api.doors((i) => (i === 0 ? 0 : shut(i)));
    if (f > F.locked + 10) api.windows(false);
    api.chars(live([P('raka', [ST - 0.5, 0, 2.8], 1.85, { expr: 'shock', arms: 'hold', prop: 'casserole', look: 0 }, { react: F.locked - 30, noBlink: true, roll: Math.sin(f * 0.9) * 0.03 })], f));
    api.fx([]);
  }, C([ST + 0.3, 1.9, 8.0], [ST, 1.6, -30], 46), C([ST + 0.2, 1.85, 7.2], [ST, 1.6, -30], 44), 0),
  // 31 RAKA: "I'll bring a casserole." (on his porch, nervous brave smile)
  S('street', 'night', (api, lf, f) => {
    api.disc([180, 140, -420]); api.lampAt([ST - 8.6, 2.4, 5]); api.windows(false);
    api.chars(live([P('raka', [ST - 8.0, 0.4, 3.6], 1.85, { expr: f >= F.last + 10 ? 'grin' : 'worried', arms: 'hold', prop: 'casserole', look: 0.2 }, { react: F.last + 10, roll: Math.sin(f * 0.2) * 0.03 })], f));
    api.fx([{ kind: 'warm', pos: [ST - 9.3, 2.5, 5.1], size: 2.4, o: 0.6 }]);
  }, C([ST - 5.4, 1.35, 6.6], [ST - 8.0, 1.2, 3.6], 36), C([ST - 6.4, 1.25, 5.4], [ST - 8.0, 1.3, 3.6], 32), 12),
];
const KN_ROW = 36; // knives in the table instance (left to right)

export const SHOTS = PLAN.map((s, i) => ({ ...s, id: i, line: i, a: i === 0 ? 0 : W(i, 0) - 4, xf: s.xf || 0, memory: s.memory || 0, glide: !!s.glide }));
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : TOTAL; });
const shotById = (id) => SHOTS[id];

export const layersAt = (f) => {
  let i = SHOTS.findIndex((s) => f >= s.a && f < s.b); if (i < 0) i = SHOTS.length - 1;
  const s = SHOTS[i];
  if (s.xf && i > 0 && f < s.a + s.xf) return [{ id: i - 1, alpha: 1 }, { id: i, alpha: (f - s.a + 1) / (s.xf + 1) }];
  return [{ id: i, alpha: 1 }];
};
export const memoryOf = (id) => shotById(id).memory;
export const dofAt = (id) => ({ cInf: shotById(id).dof });
export const lightAt = (id) => shotById(id).light;

// camera: ease-out move from -> to over the shot, then a creep toward the look point; glide-in from the previous shot
const rawCam = (s, f) => {
  const len = s.b - s.a, p = clamp((f - s.a) / len), e = 1 - Math.pow(1 - p, 2.2);
  let pos = L3(s.from.pos, s.to.pos, e); const look = L3(s.from.look, s.to.look, e);
  // creep-in: about 0.2 %/f toward the look point, capped at ~0.9 m so far-aimed shots don't drive through the subject
  const dist = Math.hypot(look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]);
  pos = L3(pos, look, Math.min(0.2, (f - s.a) * 0.0018) * Math.min(1, 4.5 / Math.max(dist, 0.01)));
  return { pos, look, fov: lerp(s.from.fov, s.to.fov, e), roll: lerp(s.from.roll, s.to.roll, e) };
};
export function camAt(id, f) {
  const s = shotById(id); let c = rawCam(s, f);
  if (s.glide && id > 0) {
    const pe = rawCam(SHOTS[id - 1], s.a), G = Math.min(36, Math.max(18, Math.round((s.b - s.a) * 0.5))), g = sm((f - s.a) / G);
    c = { pos: L3(pe.pos, c.pos, g), look: L3(pe.look, c.look, g), fov: lerp(pe.fov, c.fov, g), roll: lerp(pe.roll, c.roll, g) };
  }
  // tracking shots follow their subject
  if (s.track) { const d = s.track(f - s.a); c = { ...c, pos: L3(c.pos, [c.pos[0] + d[0], c.pos[1] + d[1], c.pos[2] + d[2]], 1), look: [c.look[0] + d[0], c.look[1] + d[1], c.look[2] + d[2]] }; }
  return c;
}
export function poseShot(api, id, f, cam) {
  const s = shotById(id); const lf = f - s.a;
  api.set(s.set);
  const c = camAt(id, f);
  cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.fov = c.fov;
  if (c.roll) cam.rotateZ(c.roll * Math.PI / 180);
  const k = kick(f); if (k) { cam.position.x += k * 0.05; cam.rotateZ(k * 0.012); }
  cam.near = 0.05; cam.far = 3000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  api.frame(); api.fx([]); api.disc([-260, 200, -400]);
  s.setup(api, lf, f);
  api.setLight(s.light, c.look);
  return c.look;
}

export const EVENTS = { TOTAL, FLASHES, KICKS, F, shots: SHOTS.map((s) => ({ id: s.id, a: s.a, b: s.b, set: s.set, light: s.light, xfade: s.xf, glide: s.glide, memory: s.memory })) };
