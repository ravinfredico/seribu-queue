// "The 4 A.M. Bell": shot plan against voice/words.json. One shot per script line (cut 4 frames before the line's
// first word), camera keys [x0,y0,z0, x1,y1,z1] in set coordinates (1080x1920 world, zoom 1 = full set), eased out
// (fast start, slow creep, so no hold is ever static). xf = crossfade frames at place or time changes.
import WORDS from './words.json';

const FPS = 30;
const byLine = {};
for (const w of WORDS.words) (byLine[w.line] = byLine[w.line] || []).push(w);
export const W = (line, i) => Math.round(byLine[line][Math.min(i, byLine[line].length - 1)].s * FPS);
export const TOTAL = 2600;

// line -> [set, mode, cam, xf, memory]
const PLAN = [
  ['town', '', [540, 1000, 1.0, 540, 960, 1.12]],
  ['star', '', [540, 860, 1.05, 540, 840, 1.2]],
  ['bus', '', [540, 1000, 1.0, 520, 980, 1.1]],
  ['mayor', '', [540, 1060, 1.0, 560, 1040, 1.12]],
  ['room', 'intro', [640, 1000, 1.05, 660, 980, 1.18], 8],
  ['room', 'sleep', [480, 1000, 1.35, 470, 980, 1.5]],
  ['room', 'clock', [340, 980, 1.5, 330, 960, 1.9]],
  ['room', 'exact', [210, 960, 2.3, 195, 950, 2.6]],
  ['room', 'situp', [560, 960, 1.15, 560, 940, 1.3]],
  ['list', 'write', [540, 900, 1.05, 540, 880, 1.15]],
  ['bakery', 'knead', [540, 1060, 1.0, 520, 1040, 1.12]],
  ['bakery', 'proud', [360, 900, 1.15, 330, 880, 1.25]],
  ['mosque', '', [540, 1000, 1.0, 640, 780, 1.55]],
  ['list', 'cats', [540, 880, 1.15, 540, 860, 1.25]],
  ['room', 'ghost', [700, 920, 1.1, 720, 900, 1.25]],
  ['kitchen', 'stir', [540, 980, 1.0, 560, 960, 1.08]],
  ['kitchen', 'clocks', [545, 640, 1.45, 545, 610, 1.65]],
  ['kitchen', 'clocks', [380, 520, 2.2, 700, 540, 2.2]],
  ['kitchen', 'clocks', [726, 590, 2.6, 726, 580, 3.0]],
  ['kitchen', 'says', [640, 900, 1.1, 660, 860, 1.2]],
  ['kitchen', 'box', [330, 1150, 1.3, 400, 1170, 1.45]],
  ['kitchen', 'stamps', [655, 1196, 3.0, 260, 1120, 1.8]],
  ['kitchen', 'remember', [200, 1120, 1.8, 195, 1110, 2.4]],
  ['room', 'nobell', [500, 960, 1.2, 520, 940, 1.35], 12, 1],
  ['lebaran', 'wide', [540, 1080, 1.0, 540, 1060, 1.08], 8, 1],
  ['lebaran', 'home', [600, 1180, 1.15, 600, 1160, 1.25], 0, 1],
  ['lebaran', 'mat', [540, 800, 1.0, 540, 720, 1.15], 0, 1],
  ['lebaran', 'mat', [660, 560, 1.8, 700, 540, 2.1], 0, 1],
  ['lebaran', 'mat', [380, 520, 2.1, 370, 500, 2.6], 0, 1],
  ['hk', '', [400, 900, 1.05, 680, 900, 1.15], 12],
  ['kitchen', 'reveal', [545, 600, 1.6, 620, 580, 1.8], 8],
  ['hkroom', 'alarm', [560, 960, 1.15, 640, 1000, 1.4], 8],
  ['split', '', [540, 960, 1.0, 540, 960, 1.04]],
  ['work', 'breakfast', [540, 1000, 1.0, 560, 960, 1.1]],
  ['work', 'clean', [540, 1000, 1.0, 520, 960, 1.1]],
  ['hkroom', 'think', [560, 800, 1.1, 600, 740, 1.25]],
  ['years', '', [540, 900, 1.0, 540, 880, 1.08]],
  ['room', 'alarm', [400, 1000, 1.15, 330, 1000, 1.4], 8],
  ['room', 'alarmflip', [210, 980, 2.3, 190, 990, 2.7]],
  ['room', 'final', [640, 900, 1.1, 680, 860, 1.25]],
  ['hkroom', 'final', [520, 860, 1.1, 470, 800, 1.3], 10],
];

// shots that glide in from the previous shot's framing (same set, continuous content) instead of a hard cut
const GLIDE = new Set([6, 7, 16, 17, 18, 21, 22, 27, 28, 38, 39]);
export const SHOTS = PLAN.map(([set, mode, cam, xf = 0, memory = 0], i) => {
  const a = i === 0 ? 0 : W(i, 0) - 4;
  return { id: i, line: i, set, mode, cam, xf, memory, a, glide: GLIDE.has(i) };
});
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : TOTAL; });

export const F = {
  bell0: W(0, 7), hookEnd: W(1, 0) - 3, stars: W(1, 0), ladyBell: W(2, 4), married: W(2, 11), jingle: W(3, 5),
  clock4: W(6, 1) + 3, never: W(7, 2), suspects: W(9, 3), baker: W(10, 0), breadBell: W(11, 2) + 3, cat: W(12, 1),
  ghost: W(14, 1), grandma: W(15, 0), clocks: W(16, 3), sticker: W(18, 3), box: W(20, 3), stamps: W(21, 1), eat: W(21, 7),
  remember: W(22, 0), noBell: W(23, 0), lebaran: W(24, 0), mat: W(26, 0), silence0: W(28, 3) + 12, silence1: W(29, 0) - 4,
  hk: W(29, 0), five: W(31, 5), four: W(32, 2), thinkMe: W(35, 7), years: W(36, 0), alarmSet: W(37, 0), alarm4: W(38, 0),
  sitUp: W(39, 0), finalBell: W(40, 5) + 2, end: TOTAL,
};
export const FLASHES = [[F.bell0, '#fff1b8'], [F.hookEnd, '#ffffff'], [F.clock4, '#fff1b8'], [F.thinkMe, '#ffe08a'], [F.finalBell, '#ffe08a']];
export const KICKS = [F.bell0, F.clock4, F.alarm4 - 4, F.thinkMe, F.finalBell];
// bell rings (for the sound): every time a bell appears or rings on screen
export const RINGS = [
  ...[0, 1, 2, 3, 4, 5].map((i) => F.bell0 - 2 + i * 7),
  F.ladyBell + 4, F.clock4, F.breadBell, F.ghost, F.thinkMe, F.finalBell,
];

export const layersAt = (f) => {
  let i = SHOTS.findIndex((s) => f >= s.a && f < s.b);
  if (i < 0) i = SHOTS.length - 1;
  const s = SHOTS[i];
  if (s.xf && i > 0 && f < s.a + s.xf) return [{ id: i - 1, alpha: 1 }, { id: i, alpha: (f - s.a) / s.xf }];
  return [{ id: i, alpha: 1 }];
};

// position eases out, zoom moves at a constant rate in log space plus a 0.1 %/frame creep, so no hold is static.
const rawCam = (s, f) => {
  const len = s.b - s.a, p = Math.max(0, Math.min(1, (f - s.a) / len));
  const e = 1 - Math.pow(1 - p, 2.2);
  const [x0, y0, z0, x1, y1, z1] = s.cam;
  return { x: x0 + (x1 - x0) * e, y: y0 + (y1 - y0) * e, z: z0 * Math.pow(z1 / z0, p) * (1 + 0.001 * (f - s.a)) };
};
const smoother = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * u * (u * (u * 6 - 15) + 10); };
export const camAt = (id, f) => {
  const s = SHOTS[id];
  let { x, y, z } = rawCam(s, f);
  if (s.glide && id > 0) {
    const pe = rawCam(SHOTS[id - 1], s.a), G = Math.min(36, Math.max(18, Math.round((s.b - s.a) * 0.5)));
    const g = smoother((f - s.a) / G);
    x = pe.x + (x - pe.x) * g; y = pe.y + (y - pe.y) * g; z = Math.exp(Math.log(pe.z) + (Math.log(z) - Math.log(pe.z)) * g);
  }
  for (const k of KICKS) { const d = f - k; if (d >= 0 && d < 8) { const a = (1 - d / 8) * 10 * (d % 2 ? -1 : 1); x += a / z; y -= a * 0.6 / z; } }
  return { x, y, z };
};

export const EVENTS = { TOTAL, FLASHES, KICKS, RINGS, F, shots: SHOTS.map((s) => ({ id: s.id, a: s.a, b: s.b, set: s.set, mode: s.mode, xfade: s.xf, glide: s.glide })) };
