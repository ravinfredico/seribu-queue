// "In This Town: The 4 A.M. Bell" timeline, timed to voice/words.json (script locked word for word by Ravin).
// cartoon-3d-short camera grammar: hard cuts only on jumps in place or time, glides (smootherstep, 18-36 f) when the
// next line stays in the same set, every hold creeps in, flip kicks over 7-8 f on bell hits, DOF per beat, visual
// reactions land a few frames before their word. One shot per script line, cut 4 frames before its first word.
import WORDS from './words.json';

export const FPS = 30;
const byLine = {};
for (const w of WORDS.words) (byLine[w.line] = byLine[w.line] || []).push(w);
export const W = (line, i) => Math.round(byLine[line][Math.min(i, byLine[line].length - 1)].s * FPS);
export const TOTAL = 2600;

const sm = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k;
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const blink = (f, off = 0) => ((f + off * 23) % 67) < 4;
const pop = (age) => (age < 0 ? 0 : age < 5 ? 1.25 * (age / 5) : age < 9 ? 1.25 - 0.25 * ((age - 5) / 4) : 1);
const swing = (age) => (age >= 0 && age < 60 ? Math.sin(age * 0.75) * 0.4 * Math.exp(-age / 22) : 0);
// a bell (with glow + ding rings while it rings) as fx entries
const bell = (pos, size, age, extra = {}) => {
  if (age < 0) return [];
  const s = size * pop(age), out = [];
  if (age < 30) out.push({ kind: 'glow', pos: [pos[0], pos[1], pos[2] - 0.02], size: s * 3.2, o: 1 - age / 30 }, { kind: 'ring', pos, size: s * (1.6 + age * 0.03), o: 1 - age / 30 });
  out.push({ kind: 'bell', pos, size: s, rot: swing(age), ...extra });
  return out;
};

const F = {
  bell0: W(0, 7), hookEnd: W(1, 0) - 3, stars: W(1, 0), ladyBell: W(2, 4), turn: W(2, 8), married: W(2, 11), jingle: W(3, 5),
  clock4: W(6, 1) + 3, never: W(7, 2), suspects: W(9, 5), baker: W(10, 0), breadBell: W(11, 2) + 3, cat: W(12, 1),
  ghost: W(14, 1), grandma: W(15, 0), clocks: W(16, 3), sticker: W(18, 3), box: W(20, 3), stamps: W(21, 1), eat: W(21, 7),
  remember: W(22, 0), noBell: W(23, 0), lebaran: W(24, 0), mat: W(26, 0), silence0: W(28, 3) + 12, silence1: W(29, 0) - 4,
  hk: W(29, 0), five: W(31, 5), four: W(32, 2), thinkMe: W(35, 7), years: W(36, 0), alarmSet: W(37, 0), alarm4: W(38, 0),
  sitUp: W(39, 0), thinkHer: W(39, 8), finalBell: W(40, 5) + 2, end: TOTAL,
};
export const FLASHES = [[F.bell0, '#fff1b8'], [F.hookEnd, '#ffffff'], [F.clock4, '#fff1b8'], [F.thinkMe, '#ffe08a'], [F.finalBell, '#ffe08a']];
export const KICKS = [F.bell0, F.clock4, F.alarm4, F.thinkMe, F.finalBell];
export const RINGS = [...[0, 1, 2, 3, 4, 5].map((i) => F.bell0 - 2 + i * 7), F.ladyBell + 4, F.clock4, F.breadBell, F.ghost, F.thinkMe, F.finalBell];
const kick = (f) => { for (const k of KICKS) { const d = f - k; if (d >= 0 && d < 8) return (d % 2 ? -1 : 1) * (1 - d / 8); } return 0; };

// set origins
const T = 0, B = 1000, ST = 2000, BUS = 3000, BK = 4000, K = 5000, H = 6000, HB = 7000, HR = 8000, WK = 9000;
const P = (who, pos, h, pose = {}, extra = {}) => ({ kind: 'person', pos, h, pose: { who, ...pose }, ...extra });
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
// PLAN: one entry per script line: set, light, setup(api, lf, f), cam [from, to], dof, extra
const S = (set, light, setup, from, to, dof = 0, extra = {}) => ({ set, light, setup, from, to, dof, ...extra });
const walkers = ['walk0', 'walk1', 'walk2', 'walk3', 'guy', 'lady'];
const PLAN = [
  // 0 rule: the street before dawn, a bell pops over every head as people think about each other
  S('town', 'predawn', (api, lf, f) => {
    const list = walkers.map((w, i) => P(w, [T + (i % 2 ? 1.6 : -1.6) + (i % 2 ? -1 : 1) * lf * 0.004, 0, 1 - i * 2.2 + (i % 2 ? 0.6 : 0)], w === 'walk3' ? 1.55 : 1.8, { step: Math.floor((f + i * 3) / 4) % 4, expr: lf > F.bell0 - 2 + i * 7 ? (i % 2 ? 'happy' : 'shock') : 'neutral', blink: blink(f, i), look: i % 2 ? -0.6 : 0.6 }));
    api.chars(list);
    api.fx(list.flatMap((d, i) => bell([d.pos[0], d.h + 0.35, d.pos[2]], 0.42, f - (F.bell0 - 2 + i * 7))));
    api.skyMoon([-180, 260, -500], 60);
  }, C([T, 2.6, 8.5], [T, 1.6, -5], 44), C([T + 0.3, 1.7, 5.6], [T, 1.6, -3], 42), 0),
  // 1 proof: the pop star cannot sleep, a ring of bells
  S('star', 'star', (api, lf, f) => {
    api.lampAt([ST + 1, 3, 1]); api.chars([{ kind: 'starbed', pos: [ST, 0, -1.6], h: 2.2, pose: { expr: 'tired', t: 0 } }]);
    const fx = []; for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + f * 0.01, R = 1.5 + (i % 3) * 0.25; fx.push(...bell([ST + Math.cos(a) * R, 1.9 + Math.sin(a) * R * 0.75, -1.2], 0.32 + (i % 3) * 0.04, (lf + i * 7) % 26)); }
    api.fx(fx);
  }, C([ST, 1.7, 5.6], [ST, 1.75, -1.6], 42), C([ST, 1.7, 4.8], [ST, 1.75, -1.6], 40), 9),
  // 2 proof: one bell on a bus, she turns around, and marries the guy
  S('bus', 'bus', (api, lf, f) => {
    api.busScroll(f); const turned = f >= F.turn, wed = f >= F.married;
    api.chars([P('lady', [BUS - 1.25, 0.25, -7.9], 1.75, { mode: 'sit', expr: wed ? 'happy' : turned ? 'smile' : 'neutral', look: turned ? 1 : -0.3, blink: blink(f, 4), veil: wed }),
      P('guy', [BUS - 1.25, 0.25, -5.7], 1.75, { mode: 'sit', expr: wed ? 'happy' : turned ? 'shock' : 'neutral', look: -0.8, blink: blink(f, 2) })]);
    const fx = bell([BUS - 1.25, 2.05, -7.9], 0.36, f - F.ladyBell - 4);
    if (wed) { const a = f - F.married; fx.push({ kind: 'heart', pos: [BUS - 1.25, 2.2 + a * 0.004, -6.8], size: 0.6 * pop(a) }, { kind: 'confetti', pos: [BUS - 0.6, 2.2 - a * 0.012, -6.6], size: 2.4 }); }
    api.fx(fx);
  }, C([BUS - 0.2, 1.9, -10.8], [BUS - 1.25, 1.25, -7.4], 44), C([BUS - 0.25, 1.85, -10.3], [BUS - 1.25, 1.25, -7.4], 42), 10),
  // 3 proof: when the mayor walks by, the whole street jingles
  S('town', 'predawn', (api, lf, f) => {
    const j = f - F.jingle;
    api.chars([P('mayor', [T + 0.2, 0, -12 + lf * 0.02], 2.4, { step: Math.floor(f / 4) % 4, expr: 'proud', arms: 'wave', wave: Math.sin(f * 0.3), blink: blink(f, 3) }),
      ...[[-4.6, -9, 'walk0'], [-4.8, -13, 'walk2'], [4.6, -10, 'walk1'], [4.8, -14, 'walk3']].map(([x, z, w], i) => P(w, [T + x, 0, z], 1.75, { expr: 'happy', arms: j > 0 ? 'up' : 'down', blink: blink(f, i), look: x > 0 ? -0.6 : 0.6 }))]);
    const fx = [];
    [[-5.9, -6.9], [-5.9, -10.2], [-5.9, -14.1], [-5.9, -17.4], [5.9, -11.5], [5.9, -14.9], [5.9, -18.7]].forEach(([x, z], i) => { for (const y of [2.3, 4.2]) fx.push(...bell([T + x * 0.97, y + 0.7, z], 0.4, j - (i % 4) * 3 - (y > 3 ? 2 : 0))); });
    api.fx(fx.slice(0, 40));
  }, C([T + 1.0, 1.6, -5.5], [T, 2.1, -14], 46), C([T + 0.8, 1.5, -7.0], [T, 2.1, -14], 44), 0),
  // 4 me: Raka, twelve
  S('bedroom', 'nightLamp', (api, lf, f) => {
    api.lampAt([B + 2.2, 1.6, -1.6]); api.clock('8:15');
    api.chars([P('raka', [B + 1.1, 0, -0.6], 2.0, { expr: 'happy', arms: 'wave', wave: Math.sin(f * 0.35), blink: blink(f) })]);
  }, C([B + 0.7, 1.35, 3.4], [B + 0.8, 1.15, -1.2], 40), C([B + 0.8, 1.3, 2.7], [B + 0.9, 1.15, -1.2], 38), 10),
  // 5 my bell rings once a day
  S('bedroom', 'night', (api, lf, f) => {
    api.clock('3:59'); api.chars([{ kind: 'rakabed', pos: [B - 0.9, 0.35, -1.5], h: 1.55, ry: 0, pose: { mode: 'lie', expr: 'sleep' }, shadow: false }]);
    api.fx([{ kind: 'bell', pos: [B - 1.3, 1.75, -1.7], size: 0.34, o: 0.55 }, { kind: 'zzz', pos: [B - 0.6, 1.5, -1.8], size: 0.5 + (lf % 40) / 400 }]);
    api.skyMoon([200, 150, -400], 30);
  }, C([B - 0.6, 1.4, 1.8], [B - 1.0, 1.0, -2.0], 40), C([B - 0.7, 1.35, 1.2], [B - 1.1, 1.05, -2.0], 38), 10),
  // 6 at four in the morning: the clock flips, the bell rings
  S('bedroom', 'night', (api, lf, f) => {
    const r = f - F.clock4; api.clock(r < 0 ? '3:59' : '4:00', r >= 0 && r < 20 ? Math.sin(r * 2.6) * 0.08 * (1 - r / 20) : 0);
    api.chars([{ kind: 'rakabed', pos: [B - 0.9, 0.35, -1.5], h: 1.55, ry: 0, pose: { mode: 'lie', expr: r > 6 ? 'shock' : 'sleep' }, shadow: false }]);
    api.fx(r < 0 ? [{ kind: 'bell', pos: [B - 1.3, 1.75, -1.7], size: 0.34, o: 0.55 }] : bell([B - 1.3, 1.75, -1.7], 0.4, r));
  }, C([B - 1.5, 1.45, 2.3], [B - 1.6, 1.3, -1.9], 46), C([B - 1.55, 1.4, 1.9], [B - 1.6, 1.3, -1.9], 44), 12, { glide: true }),
  // 7 exactly four, never four oh one (CLUE 1)
  S('bedroom', 'night', (api, lf, f) => {
    api.clock('4:00'); api.chars([]);
    const fx = []; const n = f - F.never;
    if (n >= 0) { fx.push({ kind: 'four01', pos: [B - 2.45, 1.42, -2.1], size: 0.3 * pop(n), ar: 2 }); if (f >= W(7, 4)) fx.push({ kind: 'cross', pos: [B - 2.45, 1.42, -2.05], size: 0.34 * pop(f - W(7, 4)) }); }
    fx.push(...bell([B - 2.05, 1.2, -2.1], 0.12, (lf + 10) % 40));
    api.fx(fx);
  }, C([B - 2.4, 1.28, -0.6], [B - 2.45, 1.2, -2.2], 36), C([B - 2.42, 1.26, -0.8], [B - 2.45, 1.2, -2.2], 34), 14, { glide: true }),
  // 8 who thinks about a kid at four in the morning?
  S('bedroom', 'night', (api, lf, f) => {
    api.clock('4:00'); api.chars([{ kind: 'rakabed', pos: [B - 0.9, 0.35, -1.5], h: 1.55, ry: 0, pose: { mode: 'sit', expr: 'shock', look: 0.6 }, shadow: false }]);
    api.fx([{ kind: 'bell', pos: [B - 0.9, 2.15, -1.8], size: 0.3 }]); api.skyMoon([200, 150, -400], 30);
  }, C([B - 0.75, 1.5, 2.3], [B - 0.9, 1.3, -1.7], 40), C([B - 0.8, 1.45, 1.8], [B - 0.9, 1.3, -1.7], 38), 10),
  // 9 I made a list of suspects
  S('bedroom', 'nightLamp', (api, lf, f) => {
    api.lampAt([B + 3.6, 1.6, -2.0]); api.clock('4:20'); api.note(f < F.suspects ? 'title' : f < F.suspects + 10 ? 'one' : 'all'); api.chars([]);
    api.fx([{ kind: 'lampGlow', pos: [B + 3.15, 1.05, -2.3], size: 1.6, o: 0.7 }]);
  }, C([B + 3.15, 2.55, -1.5], [B + 3.15, 1.0, -2.32], 40), C([B + 3.15, 2.4, -1.55], [B + 3.15, 1.0, -2.32], 38), 12),
  // 10 Pak Ujang, the baker, wakes up at three
  S('bakery', 'bakery', (api, lf, f) => {
    api.lampAt([BK + 2.6, 1.4, -1.4]);
    api.chars([P('ujang', [BK - 0.6, 0.25, -0.95], 2.35, { expr: 'tired', blink: blink(f, 4), arms: 'down' })]);
    api.fx([{ kind: 'lampGlow', pos: [BK + 2.6, 1.3, -1.6], size: 3.2, o: 0.8 }]);
  }, C([BK - 0.2, 1.75, 3.4], [BK - 0.6, 1.75, -1], 42), C([BK - 0.3, 1.75, 2.8], [BK - 0.6, 1.75, -1], 40), 0),
  // 11 wrong: his bell rings for his bread
  S('bakery', 'bakery', (api, lf, f) => {
    api.lampAt([BK + 2.6, 1.4, -1.4]); const b = f - F.breadBell;
    api.chars([P('ujang', [BK - 0.6, 0.25, -0.95], 2.35, { expr: 'proud', arms: 'up', blink: blink(f, 4) })]);
    const fx = []; for (let i = 0; i < 10; i++) fx.push(...bell([BK - 3.8 + (i % 5) * 0.7, (i < 5 ? 1.6 : 2.6) + 0.62, -2.6], 0.2, (b - i * 2) >= 0 ? (b - i * 2) % 24 : -1));
    api.fx(fx);
  }, C([BK - 1.6, 2.0, 2.6], [BK - 2.2, 2.0, -2.5], 42), C([BK - 1.7, 2.05, 2.1], [BK - 2.3, 2.05, -2.5], 40), 8),
  // 12 the mosque cat, it stares at me a lot
  S('town', 'predawn', (api, lf, f) => {
    api.chars([{ kind: 'cat', pos: [T + 1.4, 2.42, -63.8], h: 1.15, pose: { t: 1 } }, P('raka', [T - 1.4, 0, -59.5], 2.0, { expr: 'stare', look: 0.8 })]);
  }, C([T - 2.6, 1.3, -54.5], [T + 0.4, 2.2, -64], 44), C([T + 0.9, 2.95, -60.8], [T + 1.4, 2.95, -63.8], 34, 4), 0),
  // 13 cats don't count
  S('bedroom', 'nightLamp', (api) => {
    api.lampAt([B + 3.6, 1.6, -2.0]); api.note('cross'); api.chars([]);
    api.fx([{ kind: 'lampGlow', pos: [B + 3.15, 1.05, -2.3], size: 1.6, o: 0.7 }]);
  }, C([B + 3.15, 2.3, -1.6], [B + 3.12, 1.0, -2.32], 38), C([B + 3.15, 2.2, -1.65], [B + 3.12, 1.0, -2.32], 36), 12),
  // 14 a ghost, probably a ghost
  S('bedroom', 'night', (api, lf, f) => {
    api.clock('4:00'); const y = Math.sin(lf * 0.12) * 0.1;
    api.chars([{ kind: 'rakabed', pos: [B - 0.9, 0.35, -1.5], h: 1.55, ry: 0, pose: { mode: 'sit', expr: 'shock', look: 1 }, shadow: false }, { kind: 'ghost', pos: [B + 0.6, 0.5 + y, -1.4], h: 1.7, pose: { t: lf }, shadow: false }]);
    api.fx(bell([B + 0.6, 2.35 + y, -1.4], 0.26, lf % 30)); api.skyMoon([200, 150, -400], 30);
  }, C([B - 0.15, 1.5, 4.6], [B - 0.15, 1.35, -1.6], 42), C([B - 0.15, 1.5, 4.0], [B - 0.15, 1.35, -1.6], 40), 9),
  // 15 Grandma just laughs and stirs the rice (the two clocks are planted on the wall)
  S('kitchen', 'kitchen', (api, lf, f) => {
    api.lampAt([K, 3.8, 0]); api.chars([P('grandma', [K + 1.2, 0, -1.6], 1.8, { expr: 'laugh', blink: blink(f, 6) })]);
    api.fx([{ kind: 'steam', pos: [K + 3.0, 2.3 + (lf % 40) / 200, -2.4], size: 0.9, ar: 0.5, o: 0.7 }]);
  }, C([K + 0.4, 1.9, 4.6], [K + 0.4, 2.1, -1.5], 50), C([K + 0.4, 1.9, 4.1], [K + 0.4, 2.1, -1.5], 48), 0),
  // 16 her kitchen has two clocks (CLUE 2)
  S('kitchen', 'kitchen', (api, lf, f) => { api.lampAt([K, 3.8, 0]); api.chars([P('grandma', [K + 1.8, 0, -1.6], 1.8, { expr: 'smile', blink: blink(f, 6) })]); },
    C([K, 3.1, 3.8], [K, 3.15, -2.85], 40), C([K, 3.1, 3.3], [K, 3.15, -2.85], 40), 8, { glide: true }),
  // 17 one is right, one is an hour ahead
  S('kitchen', 'kitchen', (api) => { api.lampAt([K, 3.8, 0]); api.chars([]); },
    C([K - 0.9, 3.15, 0.2], [K - 0.9, 3.2, -2.85], 40), C([K + 0.9, 3.15, 0.2], [K + 0.9, 3.15, -2.85], 40), 10, { glide: true }),
  // 18 it has a sticker that says "Mama"
  S('kitchen', 'kitchen', (api) => { api.lampAt([K, 3.8, 0]); api.chars([]); },
    C([K + 0.92, 2.85, -0.9], [K + 0.92, 2.85, -2.8], 38), C([K + 0.92, 2.8, -1.2], [K + 0.92, 2.8, -2.8], 36), 12, { glide: true }),
  // 19 Grandma says the fast one is for Mama's work
  S('kitchen', 'kitchen', (api, lf, f) => { api.lampAt([K, 3.8, 0]); api.chars([P('grandma', [K + 0.2, 0, -1.7], 1.8, { expr: 'smile', arms: 'point', look: 0.5, blink: blink(f, 6) })]); },
    C([K + 0.1, 1.9, 3.9], [K + 0.3, 2.0, -2.0], 44), C([K + 0.15, 1.9, 3.4], [K + 0.35, 2.0, -2.0], 42), 8),
  // 20 every month a box of chocolates comes in the mail (CLUE 3)
  S('kitchen', 'kitchen', (api, lf, f) => { api.lampAt([K, 3.8, 0]); api.chars([P('raka', [K - 2.15, 0, 1.0], 2.0, { expr: 'happy', blink: blink(f, 1) })]); },
    C([K - 1.6, 1.6, 4.4], [K - 1.6, 1.15, 0.4], 44), C([K - 1.6, 1.55, 3.9], [K - 1.6, 1.15, 0.4], 42), 10),
  // 21 strange stamps, I never read them, I eat the chocolate
  S('kitchen', 'kitchen', (api, lf, f) => { api.lampAt([K, 3.8, 0]); api.chocolates(true); api.chars([P('raka', [K - 2.15, 0, 1.0], 2.0, { expr: f >= F.eat ? 'happy' : 'smile', blink: blink(f, 1) })]); },
    C([K - 0.7, 3.1, 0.65], [K - 0.7, 1.12, 0.2], 36), C([K - 1.9, 1.35, 3.4], [K - 1.95, 1.2, 1.0], 40), 12, { glide: true }),
  // 22 then I remembered
  S('kitchen', 'kitchen', (api) => { api.lampAt([K, 3.8, 0]); api.chocolates(true); api.chars([P('raka', [K - 2.15, 0, 1.0], 2.0, { expr: 'shock' })]); },
    C([K - 2.15, 1.28, 2.7], [K - 2.15, 1.2, 1.0], 36), C([K - 2.15, 1.26, 2.35], [K - 2.15, 1.2, 1.0], 32), 14, { glide: true }),
  // 23 there was one day the bell didn't ring (memory grade starts)
  S('bedroom', 'night', (api, lf, f) => {
    api.clock('4:00'); api.chars([{ kind: 'rakabed', pos: [B - 0.9, 0.35, -1.5], h: 1.55, ry: 0, pose: { mode: 'sit', expr: 'stare', look: 0 }, shadow: false }]);
    api.fx([{ kind: 'bellGhost', pos: [B - 0.9, 2.2, -1.8], size: 0.42 }]);
  }, C([B - 0.85, 1.5, 2.2], [B - 0.9, 1.35, -1.7], 40), C([B - 0.85, 1.5, 1.8], [B - 0.9, 1.35, -1.7], 38), 10, { xf: 12, memory: 1 }),
  // 24 last Lebaran
  S('home', 'memory', (api, lf, f) => {
    api.lampAt([H, 3.4, 1]); api.ketupat(f);
    api.chars([P('grandma', [H - 1.15, 0, -1.0], 1.8, { expr: 'happy', blink: blink(f, 1), look: 0.4 }), P('mamaHome', [H - 0.2, 0, -0.8], 1.85, { expr: 'happy', arms: 'wave', wave: Math.sin(f * 0.3), blink: blink(f, 5) }), P('raka', [H + 0.75, 0, -0.5], 2.0, { expr: 'laugh', arms: 'up' })]);
  }, C([H - 0.2, 1.6, 5.4], [H - 0.2, 1.45, -1], 54), C([H - 0.2, 1.6, 4.9], [H - 0.2, 1.45, -1], 52), 0, { xf: 8, memory: 1 }),
  // 25 the only morning Mama was home
  S('home', 'memory', (api, lf, f) => {
    api.lampAt([H, 3.4, 1]); api.ketupat(f);
    api.chars([P('mamaHome', [H + 0.1, 0, -1.6], 1.85, { expr: 'laugh', blink: blink(f, 3) }), P('raka', [H - 0.6, 0, -1.1], 2.0, { expr: 'laugh', arms: 'up' })]);
  }, C([H - 0.25, 1.5, 3.1], [H - 0.25, 1.4, -1.5], 40), C([H - 0.25, 1.45, 2.6], [H - 0.25, 1.4, -1.5], 38), 10, { memory: 1 }),
  // 26 asleep on the mat, right next to me (CLUE 4, seen from above, the clock at 4:00)
  S('home', 'memory', (api, lf, f) => { api.lampAt([H, 3.4, 1]); api.mat('smile'); api.chars([]); api.fx([{ kind: 'bellGhost', pos: [H - 0.61, 0.55, 0.15], size: 0.32 }]); },
    C([H, 6.4, 2.7], [H, 0, 1.25], 50), C([H, 5.8, 2.5], [H, 0, 1.2], 50), 0, { memory: 1 }),
  // 27 she didn't need to think about me
  S('home', 'memory', (api) => { api.lampAt([H, 3.4, 1]); api.mat('smile'); api.chars([]); },
    C([H + 0.61, 3.3, 1.35], [H + 0.61, 0, 0.53], 38), C([H + 0.61, 2.9, 1.25], [H + 0.61, 0, 0.53], 36), 12, { glide: true, memory: 1 }),
  // 28 I was right there (then the silence beat)
  S('home', 'memory', (api) => { api.lampAt([H, 3.4, 1]); api.mat('happy'); api.chars([]); api.fx([{ kind: 'bellGhost', pos: [H - 0.61, 0.55, 0.15], size: 0.26 }]); },
    C([H - 0.61, 3.1, 1.3], [H - 0.61, 0, 0.53], 36), C([H - 0.61, 2.5, 1.15], [H - 0.61, 0, 0.53], 34), 13, { glide: true, memory: 1 }),
  // 29 Mama works in Hong Kong (the reveal starts)
  S('harbour', 'hk', (api, lf, f) => { api.chars([]); api.fx([]); },
    C([HB - 22, 7, 32], [HB - 8, 22, -100], 46), C([HB + 6, 7, 30], [HB + 10, 22, -100], 46), 0, { xf: 12 }),
  // 30 Hong Kong is one hour ahead (Grandma's fast clock lights up)
  S('kitchen', 'kitchen', (api, lf) => { api.lampAt([K, 3.8, 0]); api.fastGlow(0.55 + 0.35 * Math.sin(lf * 0.2)); api.chars([]); },
    C([K + 0.3, 3.1, 3.0], [K + 0.5, 3.15, -2.85], 40), C([K + 0.6, 3.1, 2.4], [K + 0.8, 3.15, -2.85], 40), 10, { xf: 8 }),
  // 31 her alarm goes off at five
  S('hkroom', 'hk', (api, lf, f) => {
    api.phone('5:00', true, lf % 6 < 3 ? 0.012 : 0); api.chars([P('mama', [HR - 1.4, 0.35, -1.05], 1.75, { mode: 'sit', expr: lf > 20 ? 'smile' : 'tired', blink: blink(f, 2), look: 0.6 })]);
    api.fx([{ kind: 'phoneGlow', pos: [HR + 0.4, 0.75, -1.4], size: 1.0, o: 0.8 }]);
  }, C([HR - 0.8, 1.35, 3.4], [HR - 0.8, 1.0, -1.3], 56), C([HR - 0.6, 1.25, 2.9], [HR - 0.55, 0.95, -1.3], 54), 10, { xf: 8 }),
  // 32 here, that's four (split screen: her phone at 5:00 above, my clock at 4:00 below)
  S('split', 'hk', () => {}, C([0, 0, 0], [0, 0, -1]), C([0, 0, 0], [0, 0, -1]), 0),
  // 33 before she makes anyone's breakfast
  S('work', 'night', (api, lf, f) => { api.lampAt([WK, 3, 0]); api.chars([P('mama', [WK + 0.1, 0, -1.6], 1.8, { expr: 'smile', blink: blink(f, 7), look: 0.3 })]); },
    C([WK + 0.4, 1.55, 3.6], [WK + 0.3, 1.3, -2.0], 42), C([WK + 0.4, 1.5, 3.0], [WK + 0.3, 1.3, -2.0], 40), 8),
  // 34 before she cleans anyone's house
  S('work', 'night', (api, lf, f) => { api.lampAt([WK + 12, 3, 0]); api.chars([P('mama', [WK + 12.6, 0, -1.0], 1.8, { expr: 'smile', blink: blink(f, 7), look: -0.3 })]); },
    C([WK + 12.2, 1.5, 3.4], [WK + 12.4, 1.2, -1.5], 42), C([WK + 12.3, 1.45, 2.8], [WK + 12.5, 1.2, -1.5], 40), 8),
  // 35 the first thing she does is think about me (and a bell rings, far away, over Raka)
  S('hkroom', 'hk', (api, lf, f) => {
    api.phone('5:00', false); api.chars([P('mama', [HR - 1.4, 0.35, -1.05], 1.75, { mode: 'sit', expr: 'sleep' })]);
    const o = Math.min(1, Math.max(0, (lf - 8) / 8));
    api.fx([{ kind: 'thinkRaka', pos: [HR - 0.8, 2.05, -0.9], size: 1.05 * o, o }, ...bell([HR - 0.7, 2.8, -0.88], 0.2, f - F.thinkMe)]);
  }, C([HR - 1.1, 1.65, 3.4], [HR - 1.1, 1.7, -1.1], 42), C([HR - 1.1, 1.7, 2.9], [HR - 1.1, 1.75, -1.1], 40), 10),
  // 36 every day, for three years (three calendars, every day crossed)
  S('hkroom', 'hk', (api) => { api.phone('5:00', false); api.chars([]); },
    C([HR + 1.6, 2.5, -0.4], [HR - 3.4, 2.55, -0.4], 40), C([HR + 1.0, 2.5, -0.4], [HR - 3.4, 2.55, -0.4], 40), 8),
  // 37 tonight, I set my own alarm
  S('bedroom', 'nightLamp', (api, lf, f) => {
    api.lampAt([B - 2.2, 1.4, -1.6]); api.clock(f < F.alarm4 - 6 ? '9:30' : '4:00');
    api.chars([{ kind: 'rakabed', pos: [B - 0.9, 0.35, -1.5], h: 1.55, ry: 0, pose: { mode: 'sit', expr: 'neutral', arms: 'point', look: -0.8, blink: blink(f) }, shadow: false, flip: true }]);
  }, C([B - 1.4, 1.5, 4.4], [B - 1.4, 1.1, -1.9], 44), C([B - 1.5, 1.45, 3.8], [B - 1.5, 1.1, -1.9], 42), 10, { xf: 8 }),
  // 38 four a.m.
  S('bedroom', 'night', (api, lf, f) => {
    const r = f - F.alarm4; api.clock(r < 0 ? '3:59' : '4:00', r >= 0 && r < 20 ? Math.sin(r * 2.6) * 0.08 * (1 - r / 20) : 0); api.chars([]);
  }, C([B - 2.42, 1.2, -0.9], [B - 2.47, 1.08, -2.2], 34), C([B - 2.44, 1.18, -1.1], [B - 2.47, 1.08, -2.2], 32), 14, { glide: true }),
  // 39 I sit up in the dark, and I think about her
  S('bedroom', 'night', (api, lf, f) => {
    api.clock('4:00'); api.chars([{ kind: 'rakabed', pos: [B - 0.9, 0.35, -1.5], h: 1.55, ry: 0, pose: { mode: 'sit', expr: f >= F.thinkHer - 10 ? 'sleep' : 'neutral' }, shadow: false }]);
    const o = Math.min(1, Math.max(0, (f - F.thinkHer + 8) / 8)); api.fx(o > 0 ? [{ kind: 'thinkMama', pos: [B - 0.3, 2.35, -1.7], size: 1.0 * o, o }] : []);
    api.skyMoon([200, 150, -400], 30);
  }, C([B - 0.5, 1.7, 3.0], [B - 0.5, 1.7, -1.8], 40), C([B - 0.5, 1.75, 2.5], [B - 0.5, 1.75, -1.8], 38), 10),
  // 40 somewhere in Hong Kong, a bell rings
  S('hkroom', 'hk', (api, lf, f) => {
    const r = f - F.finalBell; api.phone('5:00', r < 0, lf % 6 < 3 && r < 0 ? 0.012 : 0);
    api.chars([P('mama', [HR - 1.4, 0.35, -1.05], 1.75, { mode: 'sit', expr: r >= 0 ? 'happy' : 'smile', blink: blink(f, 2), look: r >= 0 ? 0 : 0.5 })]);
    api.fx([...bell([HR - 1.4, 2.35, -1.0], 0.34, r), { kind: 'phoneGlow', pos: [HR + 0.4, 0.75, -1.4], size: 0.9, o: 0.6 }]);
  }, C([HR - 1.0, 1.5, 3.3], [HR - 1.1, 1.45, -1.2], 46), C([HR - 1.2, 1.6, 2.7], [HR - 1.35, 1.7, -1.2], 44), 9, { xf: 10 }),
];
// the split screen's two halves
export const SPLIT = [
  S('hkroom', 'hk', (api, lf, f) => { api.phone('5:00', true, f % 6 < 3 ? 0.008 : 0); api.chars([]); api.fx([{ kind: 'phoneGlow', pos: [HR + 0.4, 0.75, -1.4], size: 0.8, o: 0.6 }]); }, C([HR + 0.4, 1.9, -0.4], [HR + 0.4, 0.64, -1.4], 36), C([HR + 0.4, 1.8, -0.5], [HR + 0.4, 0.64, -1.4], 34), 0),
  S('bedroom', 'night', (api, lf, f) => { api.clock('4:00'); api.chars([]); api.fx(bell([B - 2.05, 1.2, -2.1], 0.1, (f + 10) % 30)); }, C([B - 2.45, 1.3, 0.0], [B - 2.5, 1.14, -2.12], 34), C([B - 2.46, 1.28, -0.2], [B - 2.5, 1.14, -2.12], 32), 0),
];

export const SHOTS = PLAN.map((s, i) => ({ ...s, id: i, line: i, a: i === 0 ? 0 : W(i, 0) - 4, xf: s.xf || 0, memory: s.memory || 0, glide: !!s.glide }));
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : TOTAL; });
SPLIT.forEach((s, i) => { Object.assign(s, { id: 100 + i, a: SHOTS[32].a, b: SHOTS[32].b, xf: 0, memory: 0, glide: false }); });
const shotById = (id) => (id >= 100 ? SPLIT[id - 100] : SHOTS[id]);

export const layersAt = (f) => {
  let i = SHOTS.findIndex((s) => f >= s.a && f < s.b); if (i < 0) i = SHOTS.length - 1;
  const s = SHOTS[i];
  if (s.xf && i > 0 && f < s.a + s.xf) return [{ id: i - 1, alpha: 1 }, { id: i, alpha: (f - s.a + 1) / (s.xf + 1) }];
  return [{ id: i, alpha: 1 }];
};
export const isSplit = (id) => SHOTS[id] && SHOTS[id].set === 'split';
export const memoryOf = (id) => shotById(id).memory;
export const dofAt = (id) => ({ cInf: shotById(id).dof });
export const lightAt = (id) => shotById(id).light;

// camera: ease-out move from -> to over the shot, then a creep toward the look point; glide-in from the previous shot
const rawCam = (s, f) => {
  const len = s.b - s.a, p = Math.max(0, Math.min(1, (f - s.a) / len)), e = 1 - Math.pow(1 - p, 2.2);
  let pos = L3(s.from.pos, s.to.pos, e); const look = L3(s.from.look, s.to.look, e);
  pos = L3(pos, look, Math.min(0.2, (f - s.a) * 0.0015));
  return { pos, look, fov: lerp(s.from.fov, s.to.fov, e), roll: lerp(s.from.roll, s.to.roll, e) };
};
export function camAt(id, f) {
  const s = shotById(id); let c = rawCam(s, f);
  if (s.glide && id > 0 && id < 100) {
    const pe = rawCam(SHOTS[id - 1], s.a), G = Math.min(36, Math.max(18, Math.round((s.b - s.a) * 0.5))), g = sm((f - s.a) / G);
    c = { pos: L3(pe.pos, c.pos, g), look: L3(pe.look, c.look, g), fov: lerp(pe.fov, c.fov, g), roll: lerp(pe.roll, c.roll, g) };
  }
  return c;
}
export function poseShot(api, id, f, cam) {
  const s = shotById(id); const lf = f - s.a;
  api.set(s.set === 'split' ? 'hkroom' : s.set);
  const c = camAt(id, f);
  cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.fov = c.fov;
  if (c.roll) cam.rotateZ(c.roll * Math.PI / 180);
  const k = kick(f); if (k) { cam.position.x += k * 0.05; cam.rotateZ(k * 0.012); }
  cam.near = 0.05; cam.far = 3000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  api.frame(); api.fx([]);
  s.setup(api, lf, f);
  api.setLight(s.light, c.look);
  return c.look;
}

export const EVENTS = { TOTAL, FLASHES, KICKS, RINGS, F, shots: SHOTS.map((s) => ({ id: s.id, a: s.a, b: s.b, set: s.set, light: s.light, xfade: s.xf, glide: s.glide })) };
