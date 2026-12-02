// Timeline of "In This Town #1: The Shorter Day", timed to the voice words (words.json). Skill grammar: cuts on big
// jumps, smootherstep glides, every hold creeps, flip kicks over 7 f on impacts, 4-4.6 deg rolls, DOF per beat,
// reactions land 0-3 frames before their word. No captions (the day tablet, banner and lab screen are signs in the world).
import WORDS from './words.json';

export const FPS = 30;
export const TOTAL = Math.round(WORDS.dur * FPS);
const words = WORDS.words;
const lineStart = (li) => Math.round(words.find((w) => w.line === li).s * FPS);
export const W = (li, re, lead = 2) => { const w = words.find((x) => x.line === li && re.test(x.w)); return Math.round((w ? w.s : words.find((x) => x.line === li).s) * FPS) - lead; };

const sm = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k;
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
function glide(keys, lf, creep = 0.0022) {
  let i = 0; while (i < keys.length - 1 && lf > keys[i + 1].f) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)]; const k = b === a ? 0 : sm((lf - a.f) / (b.f - a.f));
  let pos = L3(a.pos, b.pos, k); const look = L3(a.look, b.look, k);
  const hold = Math.max(0, lf - keys[keys.length - 1].f); pos = L3(pos, look, Math.min(0.25, hold * creep));
  return { pos, look, fov: lerp(a.fov || 40, b.fov || 40, k), roll: lerp(a.roll || 0, b.roll || 0, k) };
}
const blink = (f, off = 0) => ((f + off * 30) % 63) < 4;
const walk = (f, speed = 0.24) => Math.round(Math.sin(f * speed) * 4) / 4;
const ISL = 0.3, PORCH = 0.6, STAGE = 0.75;
const BED = [-8.4, PORCH, -2.5];
const TOR = [2, 0.5, -44];
const LAB = 1000, SP = 2000, HOME = 3000, ROOF = 3060;
const EARTH = [SP, 20, 0];

const F = {
  alarm: W(0, /alarm/), idea: W(0, /idea/), forty: W(1, /forty/), oman: W(1, /Oman/), summer: W(1, /summer/), wakes: W(2, /wakes/), tf: W(2, /twenty-four/),
  d1: lineStart(3), late1: W(3, /late/), d2: lineStart(4), full: W(4, /full/), d24: lineStart(5), twelve: W(5, /twelve/), breakfast: W(5, /breakfast/), stars: W(5, /stars/),
  d48: lineStart(6), whole: W(6, /whole/, 1), runs: lineStart(7), party: W(7, /party/), yesterday: W(7, /yesterday/, 1),
  luckily: lineStart(8), clock: W(8, /clock/), unluckily: lineStart(9), clam: W(9, /clam/, 1),
  torre: lineStart(10), pint: W(10, /pint/), lid: W(10, /lid/), pastry: W(10, /pastry/), grows: W(10, /^It$/), sun: W(10, /sunlight/), night: W(10, /night/),
  later: lineStart(11), laser: W(11, /laser/), count: W(11, /count/), three: W(11, /Three/), s72: W(11, /seventy-two/, 1),
  same: lineStart(12), more: W(12, /more/), shorter: W(12, /shorter/),
  blame: lineStart(13), moon: W(13, /Moon/), tides: W(13, /tides,/), drag: W(13, /drag/), like: W(13, /like/), merry: W(13, /merry/),
  earth: lineStart(14), slows: W(14, /slows/), drifts: W(14, /drifts/), away: W(14, /away/),
  still: lineStart(15), backs: W(15, /backs/), about: W(15, /about/), nails: W(15, /fingernails/),
  home: lineStart(16), tf2: W(16, /Twenty-four/), perfect: W(16, /Perfect/), late: lineStart(17), late2: W(17, /late/, 1),
};
export const FLASH_AT = lineStart(1) - 3;
export const KICKS = [F.whole, F.yesterday, F.clam, F.s72, F.late2];
const kick = (f) => { for (const k of KICKS) { const d = f - k; if (d >= 0 && d < 7) return (d % 2 ? -1 : 1) * (1 - d / 7); } return 0; };
const ptero = (lf, x0, y, z, dx = 0.12) => ({ kind: 'ptero', pos: [x0 + lf * dx, y + Math.sin(lf / 9) * 0.6, z], size: 4 });

const S = (id, a, set, light, setup, cam, dof = 0, extra = {}) => ({ id, a, set, light, setup, cam, dof, ...extra });
const SHOTDEFS = [
  // 1 hook: wide over the reef town, glide down to Raka asleep on his porch; the alarm rings, he has no idea
  S(1, 0, 'town', 'day', (api, lf, f) => {
    const ring = f >= F.alarm; api.hutClock.group.rotation.z = ring ? Math.sin(f * 2.1) * 0.18 : 0; api.hutClock.set(7, 0); api.setDay(1);
    api.chars([{ kind: 'bed', pos: BED, h: 2.5, pose: { expr: 'sleep', blink: true } }, { kind: 'hadi', pos: [-0.8, ISL, -4.9], h: 3.3, pose: { expr: 'neutral', blink: blink(f, 1) } }]);
    const fx = [{ kind: 'zzz', pos: [-8.0, 3.4 + (lf % 40) / 80, -2.6], size: 1.1 }, ptero(lf, -16, 12, -26)];
    if (ring) fx.push({ kind: 'sparkle', pos: [-6.0, 2.2, -0.8], size: 0.5 + 0.2 * Math.sin(f / 1.5), rot: f / 6 });
    if (f >= F.idea) fx.push({ kind: 'question', pos: [-7.4, 3.9, -2.4], size: 1.0 + 0.08 * Math.sin(f / 2.5) });
    api.fx(fx);
  }, (lf) => glide([{ f: 0, pos: [8, 16, 26], look: [-5, 2, -8], fov: 46 }, { f: 95, pos: [-6.6, 2.8, 6.4], look: [-7.2, 1.7, -1.6], fov: 48, roll: -4 }], lf), 0),
  // 2 setting: 70 million years ago, a warm shallow sea (Oman's mountains today)
  S(2, lineStart(1), 'town', 'day', (api, lf, f) => {
    api.chars([{ kind: 'longneck', pos: [22, -0.6, -100], h: 16, shadow: false, pose: { blink: blink(f), t: f } }]);
    api.fx([ptero(lf, -30, 22, -30, 0.18), ptero(lf * 0.8, -50, 30, -60, 0.15), { kind: 'smoke', pos: [-190, 70 + lf * 0.05, -330], size: 30 }]);
  }, (lf) => glide([{ f: 0, pos: [34, 30, 52], look: [0, 2, -30], fov: 50 }, { f: 120, pos: [20, 20, 40], look: [-4, 4, -40], fov: 50, roll: 4 }], lf), 0),
  // 3 in summer the water hits forty degrees: toe in, steam
  S(3, F.summer, 'town', 'day', (api, lf, f) => {
    const hot = f >= F.forty;
    api.chars([{ kind: 'raka', pos: [0, -0.15, 41.5], h: 2.5, shadow: false, pose: { expr: hot ? 'shock' : 'happy', arms: hot ? 'up' : 'down', blink: !hot && blink(f) } }]);
    api.fx(hot ? [{ kind: 'heat', pos: [-1.2, 0.9 + (f - F.forty) / 60, 41.8], size: 1.4 }, { kind: 'heat', pos: [1.3, 0.8 + (f - F.forty) / 70, 41.6], size: 1.2 }] : []);
  }, (lf) => glide([{ f: 0, pos: [2.5, 2.0, 49], look: [0, 1.4, 40], fov: 40, roll: 4 }, { f: 60, pos: [2.0, 1.9, 47.8], look: [0, 1.4, 40], fov: 40, roll: 4.4 }], lf), 12),
  // 4 he wakes with a twenty-four hour clock
  S(4, F.wakes, 'town', 'day', (api, lf, f) => {
    api.hutClock.group.visible = false; api.setDay(1);
    api.chars([{ kind: 'bed', pos: BED, h: 2.5, pose: { expr: f >= F.tf ? 'smug' : 'dazed', prop: 'clock', blink: blink(f) } }]);
    api.fx(f >= F.tf ? [{ kind: 'sparkle', pos: [-7.9, 2.0, -2.5], size: 0.6, rot: f / 10 }] : []);
  }, (lf) => glide([{ f: 0, pos: [-7.0, 2.3, 3.0], look: [-8.4, 1.8, -3], fov: 40 }, { f: 60, pos: [-7.3, 2.2, 2.0], look: [-8.4, 1.8, -3], fov: 40, roll: -4 }], lf), 13, { xfade: 6 }),
  // 5 day one: half an hour late, Hadi waiting at the stall
  S(5, F.d1, 'town', 'day', (api, lf, f) => {
    api.setDay(1);
    api.chars([{ kind: 'raka', pos: [-5.6 + lf * 0.03, PORCH, -1.2], h: 2.5, pose: { expr: 'worried', step: walk(f, 0.6), blink: blink(f) } }, { kind: 'hadi', pos: [-0.8, ISL, -4.9], h: 3.3, pose: { expr: f >= F.late1 ? 'angry' : 'neutral', blink: blink(f, 1) } }]);
    api.fx([]);
  }, (lf) => glide([{ f: 0, pos: [-1.6, 3.0, 9.5], look: [-3.0, 1.8, -2.5], fov: 48, roll: 4 }, { f: 50, pos: [-1.7, 2.9, 8.6], look: [-3.0, 1.8, -2.5], fov: 48, roll: 4.4 }], lf), 0),
  // 6 day two: a full hour
  S(6, F.d2, 'town', 'day', (api, lf, f) => {
    api.setDay(2);
    api.chars([{ kind: 'raka', pos: [-5.6 + lf * 0.02, PORCH, -1.2], h: 2.5, pose: { expr: 'shock', arms: 'up', step: walk(f, 0.8) } }, { kind: 'hadi', pos: [-0.8, ISL, -4.9], h: 3.3, pose: { expr: 'angry', arms: f >= F.full ? 'up' : 'down', blink: blink(f, 1) } }]);
    api.fx(f >= F.full ? [{ kind: 'boom', pos: [-3.0, 2.8, -0.3], size: 0.9, rot: 0.2 }] : []);
  }, (lf) => glide([{ f: 0, pos: [-3.6, 2.6, 6.8], look: [-4.0, 1.9, -2.5], fov: 46, roll: -4 }, { f: 40, pos: [-3.6, 2.5, 6.0], look: [-4.0, 1.9, -2.5], fov: 46, roll: -4.4 }], lf), 10),
  // 7 day twenty-four: twelve hours, breakfast under the stars
  S(7, F.d24, 'town', 'night', (api, lf, f) => {
    api.setDay(24); api.skyMoon([-40, 60, -160], 26);
    api.chars([{ kind: 'raka', pos: [-5.0, PORCH, -1.2], h: 2.5, pose: { expr: f >= F.breakfast ? 'happy' : 'dazed', prop: 'bowl', blink: blink(f) } }, { kind: 'hadi', pos: [-0.8, ISL, -4.9], h: 3.3, pose: { expr: 'sleep', blink: true } }]);
    const fx = [{ kind: 'zzz', pos: [0.0, 4.2 + (lf % 40) / 80, -4.6], size: 1.0 }];
    if (f >= F.stars) for (let i = 0; i < 4; i++) fx.push({ kind: 'star', pos: [-7.5 + i * 1.6, 4.6 + (i % 2) * 0.5, -3], size: 0.5 + 0.15 * Math.sin((f + i * 7) / 3), rot: f / 20 + i });
    api.fx(fx);
  }, (lf) => glide([{ f: 0, pos: [-2.8, 2.4, 8.6], look: [-4.0, 2.6, -2.5], fov: 50, roll: 4 }, { f: 60, pos: [-2.9, 2.3, 7.6], look: [-4.0, 2.6, -2.5], fov: 50, roll: 4.4 }], lf), 6, { xfade: 8 }),
  // 8 day forty-eight: a whole day behind (the tablet)
  S(8, F.d48, 'town', 'day', (api, lf, f) => {
    const sh = f >= F.whole; api.setDay(48);
    api.chars([{ kind: 'raka', pos: [-4.5, PORCH, -1.1], h: 2.5, pose: { expr: sh ? 'shock' : 'worried', arms: sh ? 'up' : 'down', blink: !sh && blink(f) } }]);
    api.fx(sh && f - F.whole < 20 ? [{ kind: 'boom', pos: [-2.6, 2.6, -0.4], size: 0.8, rot: 0.1 }] : []);
  }, (lf) => glide([{ f: 0, pos: [-3.0, 2.0, 5.4], look: [-3.6, 1.6, -0.8], fov: 42 }, { f: 50, pos: [-3.1, 1.9, 4.4], look: [-3.6, 1.6, -0.8], fov: 42, roll: -4 }], lf), 12, { xfade: 8 }),
  // 9 his own birthday party: it was yesterday
  S(9, F.runs, 'town', 'day', (api, lf, f) => {
    const y = f >= F.yesterday;
    api.chars([{ kind: 'raka', pos: [Math.min(10.4, 6.5 + lf * 0.08), y ? STAGE : ISL + Math.min(0.45, Math.max(0, (lf - 30) * 0.02)), -4.6], h: 2.5, pose: { expr: y ? 'shock' : 'happy', arms: y ? 'up' : 'wave', wave: Math.sin(f / 3), step: y ? undefined : walk(f, 0.6), blink: false } },
      { kind: 'hadi', pos: [14.2, STAGE, -6.2], h: 3.3, pose: { expr: y ? 'worried' : 'neutral', prop: 'broom', blink: blink(f, 1) } }]);
    api.fx(y && f - F.yesterday < 22 ? [{ kind: 'boom', pos: [10.2, 3.6, -4.4], size: 1.3, rot: -0.1 }] : []);
  }, (lf) => glide([{ f: 0, pos: [11.4, 3.8, 10.5], look: [12.0, 2.8, -5.2], fov: 46 }, { f: 50, pos: [11.8, 3.6, 9.2], look: [12.0, 2.8, -5.2], fov: 46, roll: 4 }], lf), 0, { xfade: 8 }),
  // 10 luckily, the town has a perfect clock: Tor rises on the reef
  S(10, F.luckily, 'town', 'golden', (api, lf, f) => {
    api.chars([{ kind: 'tor', pos: TOR, h: 8, pose: { expr: 'neutral', bands: 18, blink: blink(f, 0.3) } }, { kind: 'raka', pos: [0.4, -0.1, -36.5], h: 2.5, shadow: false, pose: { expr: 'happy', blink: blink(f) } }]);
    api.fx(f >= F.clock ? [{ kind: 'sparkle', pos: [4.6, 8.5, -43.6], size: 1.2 + 0.2 * Math.sin(f / 2), rot: f / 10 }] : [ptero(lf, -12, 14, -60, 0.1)]);
  }, (lf) => glide([{ f: 0, pos: [-1.5, 1.6, -26], look: [1.6, 3.2, -44], fov: 44 }, { f: 50, pos: [-0.6, 3.0, -28], look: [1.8, 4.6, -44], fov: 44, roll: -4 }], lf), 0, { xfade: 10 }),
  // 11 unluckily, it's a clam
  S(11, F.unluckily, 'town', 'golden', (api, lf, f) => {
    api.chars([{ kind: 'tor', pos: TOR, h: 8, pose: { expr: 'neutral', bands: 18, blink: blink(f, 0.6) } }]);
    api.fx([]);
  }, (lf) => glide([{ f: 0, pos: [2.2, 5.2, -35.8], look: [1.9, 5.0, -44], fov: 40, roll: 4 }, { f: 40, pos: [2.2, 5.15, -36.6], look: [1.9, 5.0, -44], fov: 40, roll: 4.4 }], lf), 13),
  // 12 Torreites: pint glass shell, bear claw pastry lid
  S(12, F.torre, 'town', 'golden', (api, lf, f) => {
    const lid = sm((f - F.lid) / 14) * 0.55;
    api.chars([{ kind: 'tor', pos: TOR, h: 8, pose: { expr: 'smug', bands: 18, lid: Math.round(lid * 20) / 20, blink: blink(f, 0.2) } }]);
    const fx = []; if (f >= F.pint && f < F.lid) fx.push({ kind: 'sparkle', pos: [0, 3, -43.6], size: 0.8, rot: f / 10 });
    if (f >= F.pastry) fx.push({ kind: 'sparkle', pos: [3.8, 7.9, -43.4], size: 0.9 + 0.2 * Math.sin(f / 2), rot: f / 10 });
    api.fx(fx);
  }, (lf) => glide([{ f: 0, pos: [-3.0, 3.6, -31], look: [2, 4.4, -44], fov: 44 }, { f: 70, pos: [-1.4, 4.2, -32.5], look: [2, 4.6, -44], fov: 44, roll: -4 }], lf), 8),
  // 13 a new layer every day: fast in sunlight, slow at night (time-lapse)
  S(13, F.grows, 'town', (f) => (f >= F.night ? 'night' : f >= F.sun ? 'day' : (Math.floor((f - F.grows) / 10) % 2 ? 'night' : 'day')), (api, lf, f) => {
    const n = 18 + Math.min(14, Math.floor(lf / 5));
    if (f >= F.night) api.skyMoon([-30, 40, -120], 18);
    api.chars([{ kind: 'tor', pos: TOR, h: 8, pose: { expr: f >= F.night ? 'sleep' : 'happy', bands: n, blink: false } }]);
    api.fx([{ kind: 'ring', pos: [3.4, 1.3 + Math.min(14, Math.floor(lf / 5)) * 0.12, -43.4], size: 1.0 }]);
  }, (lf) => glide([{ f: 0, pos: [3.6, 2.8, -33], look: [2, 3.6, -44], fov: 44, roll: 4 }, { f: 80, pos: [3.2, 2.9, -34], look: [2, 3.8, -44], fov: 44, roll: 4.4 }], lf), 0),
  // 14 seventy million years later: the lab, laser, count the layers
  S(14, F.later, 'lab', 'lab', (api, lf, f) => {
    api.setScreen('365'); const on = f >= F.laser;
    api.laser(on, [LAB + 0.45, 2.55, -3.05], [LAB + 0.45 + 0.15 * Math.sin(f / 4), 1.3, -3.0]);
    api.chars([{ kind: 'sci', pos: [LAB + 1.9, 0, -1.9], h: 2.5, pose: { expr: f >= F.count ? 'happy' : 'neutral', prop: 'clipboard', blink: blink(f) } }]);
    api.fx(f >= F.count ? [{ kind: 'ring', pos: [LAB + 0.6, 1.5, -3.0], size: 0.9 + 0.3 * ((f - F.count) % 8) / 8 }] : on ? [{ kind: 'sparkle', pos: [LAB + 0.55, 1.4, -2.9], size: 0.4 + 0.15 * Math.sin(f), rot: f / 3 }] : []);
  }, (lf) => glide([{ f: 0, pos: [LAB - 3, 4.6, 9], look: [LAB + 0.4, 1.8, -3], fov: 46 }, { f: 90, pos: [LAB + 1.2, 3.0, 4.6], look: [LAB + 1.0, 1.7, -3], fov: 44, roll: -4 }], lf), 0, { xfade: 10 }),
  // 15 three hundred seventy-two days in every year: the wall screen
  S(15, F.three, 'lab', 'lab', (api, lf, f) => {
    const v = f >= F.s72; api.setScreen(v ? '372' : '365'); api.laser(false);
    api.chars([{ kind: 'sci', pos: [LAB + 1.5, 0, -5.2], h: 2.5, pose: { expr: v ? 'shock' : 'neutral', arms: v ? 'up' : 'down', prop: v ? null : 'clipboard', blink: !v && blink(f) } }]);
    api.fx(v && f - F.s72 < 40 ? [{ kind: 'sparkle', pos: [LAB + 5.0, 5.0, -6.5], size: 0.8, rot: f / 10 }, { kind: 'sparkle', pos: [LAB + 1.4, 3.2, -6.5], size: 0.6, rot: -f / 10 }] : []);
  }, (lf) => glide([{ f: 0, pos: [LAB + 2.2, 3.4, 4.2], look: [LAB + 2.6, 3.4, -6.7], fov: 42, roll: 4 }, { f: 60, pos: [LAB + 2.3, 3.4, 3.4], look: [LAB + 2.6, 3.5, -6.7], fov: 42, roll: 4.4 }], lf), 0),
  // 16 same trip around the Sun, more days: Earth on its orbit, Raka riding it
  S(16, F.same, 'space', 'space', (api, lf, f) => {
    api.sunBall.visible = api.orbit.visible = api.ticks.visible = true; api.setTicks(f >= F.more ? 372 : 365);
    const a = 0.9 + lf * 0.006, ex = SP + Math.cos(a) * 42, ez = -70 + Math.sin(a) * 42;
    api.earth.position.set(ex - SP, 20, ez); api.earth.scale.setScalar(0.55); api.earthBall.rotation.y = lf * (f >= F.shorter ? 0.12 : 0.08); api.bulge.visible = false;
    api.chars([{ kind: 'raka', pos: [ex, 23.2, ez], h: 3, shadow: false, lit: false, pose: { expr: f >= F.shorter ? 'shock' : 'happy', arms: 'up', blink: false } }]);
    api.fx([]);
  }, (lf) => { const a = 0.9 + lf * 0.006, ex = SP + Math.cos(a) * 42, ez = -70 + Math.sin(a) * 42, k = sm(lf / 90);
    return { pos: [ex + lerp(30, 12, k), lerp(46, 28, k), ez + lerp(40, 20, k)], look: [lerp(ex, ex - 2, k), lerp(14, 21, k), lerp(ez - 20, ez - 6, k)], fov: 50, roll: 4 * k }; }, 0, { xfade: 10 }),
  // 17 blame the Moon: tides drag on the spinning Earth
  S(17, F.blame, 'space', 'space', (api, lf, f) => {
    api.earth.position.set(0, 20, 0); api.earth.scale.setScalar(1); api.earthBall.rotation.y = lf * 0.06; api.bulge.visible = true;
    const pulse = f >= F.tides ? 1 + 0.04 * Math.sin((f - F.tides) / 3) : 1; api.bulge.scale.set(1.03, 1.16 * pulse, 1.03);
    const k = sm((f - F.moon + 4) / 10);
    api.chars([{ kind: 'moon', pos: [SP + 2.5, 36.5, -2], h: 8 * Math.max(0.05, k), shadow: false, lit: false, pose: { expr: f >= F.drag ? 'smug' : 'neutral', blink: blink(f) } }]);
    api.fx(f >= F.drag ? [{ kind: 'smoke', pos: [SP + 3.2, 24.6, 4.6], size: 1.4 + 0.3 * Math.sin(f / 3) }] : []);
  }, (lf) => glide([{ f: 0, pos: [SP + 2, 29, 56], look: [SP + 1.5, 29, 0], fov: 44 }, { f: 80, pos: [SP + 2, 29, 51], look: [SP + 1.5, 29.5, 0], fov: 44, roll: -4 }], lf), 0),
  // 18 like a hand on a merry-go-round
  S(18, F.like, 'town', 'day', (api, lf, f) => {
    const spin = 0.25 * Math.max(0.15, 1 - lf / 70); const ang = lf * 0.25 - Math.max(0, lf * lf / 280) * 0.25 + 0.5;
    api.mgr.rotation.y = ang; const rx = 5 + Math.cos(-ang + 0.6) * 1.8, rz = 5 + Math.sin(-ang + 0.6) * 1.8;
    api.chars([{ kind: 'raka', pos: [rx, ISL + 0.62, rz], h: 2.4, pose: { expr: spin > 0.15 ? 'laugh' : 'dazed', arms: 'up', blink: false } }, { kind: 'hadi', pos: [6.9, ISL, 8.0], h: 3.3, flip: true, pose: { expr: 'smug', blink: blink(f, 1) } }]);
    api.fx([{ kind: 'smoke', pos: [6.0, 1.0, 7.7], size: 0.6 + 0.2 * Math.sin(f / 2) }]);
  }, (lf) => glide([{ f: 0, pos: [4.4, 4.2, 16.5], look: [6.0, 1.7, 5.6], fov: 46, roll: 4 }, { f: 60, pos: [4.8, 4.0, 15.5], look: [6.0, 1.7, 5.6], fov: 46, roll: 4.4 }], lf), 7),
  // 19 Earth slows down, the Moon drifts away
  S(19, F.earth, 'space', 'space', (api, lf, f) => {
    api.earth.position.set(0, 20, 0); api.earth.scale.setScalar(1); api.earthBall.rotation.y = 4 + lf * 0.05 * Math.max(0.2, 1 - lf / 60); api.bulge.visible = true; api.bulge.scale.set(1.03, 1.12, 1.03);
    const k = sm((f - F.drifts) / 50);
    api.chars([{ kind: 'moon', pos: [SP + 2.5 + 6 * k, 36.5 + 6 * k, -2 - 30 * k], h: 8, shadow: false, lit: false, pose: { expr: 'smug', arms: f >= F.away ? 'wave' : undefined, wave: f / 4, blink: blink(f) } }]);
    api.fx([]);
  }, (lf) => glide([{ f: 0, pos: [SP + 2, 30, 58], look: [SP + 1.5, 30, -4], fov: 46 }, { f: 70, pos: [SP + 2, 30.5, 55], look: [SP + 2, 30.5, -4], fov: 46, roll: 4 }], lf), 0),
  // 20 it's still happening: Jakarta rooftop, a laser to the Moon
  S(20, F.still, 'home', 'night', (api, lf, f) => {
    api.skyMoon([-60, 110, -170], 30); const on = f >= F.backs;
    if (on) api.green(true, [ROOF + 1.9, 2.9, -3.3], [ROOF - 120, 260, -400]);
    api.chars([{ kind: 'raka', pos: [ROOF + 3.0, 0, -2.0], h: 2.5, pose: { expr: on ? 'happy' : 'neutral', blink: blink(f) } }]);
    api.fx([]);
  }, (lf) => glide([{ f: 0, pos: [ROOF + 7, 2.2, 8], look: [ROOF + 0.5, 4.5, -6], fov: 50, roll: -4 }, { f: 90, pos: [ROOF + 6.5, 2.0, 7], look: [ROOF + 0.2, 5, -6], fov: 50, roll: -4.4 }], lf), 0, { xfade: 10 }),
  // 21 about as fast as your fingernails grow
  S(21, F.about, 'home', 'night', (api, lf, f) => {
    api.skyMoon([-24, 30, -60], 12); api.green(true, [ROOF + 1.9, 2.9, -3.3], [ROOF - 120, 260, -400]);
    api.chars([{ kind: 'raka', pos: [ROOF + 3.0, 0, -2.0], h: 2.5, pose: { expr: f >= F.nails ? 'shock' : 'neutral', prop: f >= F.nails - 6 ? 'hand' : null, blink: f < F.nails && blink(f) } }]);
    api.fx(f >= F.nails ? [{ kind: 'sparkle', pos: [ROOF + 3.5, 2.4, -1.7], size: 0.35, rot: f / 8 }] : []);
  }, (lf) => glide([{ f: 0, pos: [ROOF + 3.6, 2.0, 2.6], look: [ROOF + 2.9, 2.2, -2], fov: 40, roll: 4 }, { f: 60, pos: [ROOF + 3.6, 2.0, 1.9], look: [ROOF + 2.9, 2.2, -2], fov: 40, roll: 4.4 }], lf), 13),
  // 22 Raka wakes up at home: twenty-four hours, perfect clock
  S(22, F.home, 'home', 'morning', (api, lf, f) => {
    api.homeClock.set(7, 0); api.homeClock.group.rotation.z = 0;
    api.chars([{ kind: 'bedHome', pos: [HOME, 0, -3.0], h: 2.5, pose: { expr: f >= F.perfect ? 'happy' : f >= F.tf2 ? 'smug' : 'dazed', arms: f < F.tf2 ? 'up' : 'down', blink: blink(f) } }]);
    api.fx(f >= F.perfect ? [{ kind: 'sparkle', pos: [HOME + 2.4, 2.3, -2.6], size: 0.5, rot: f / 10 }] : []);
  }, (lf) => glide([{ f: 0, pos: [HOME + 0.9, 2.4, 6.6], look: [HOME + 1.0, 1.6, -3], fov: 44 }, { f: 70, pos: [HOME + 1.1, 2.3, 5.4], look: [HOME + 1.1, 1.6, -3], fov: 44, roll: -4 }], lf), 6, { xfade: 12 }),
  // 23 he's still late
  S(23, F.late, 'home', 'morning', (api, lf, f) => {
    const sh = f >= F.late2; api.homeClock.set(9, 45); api.homeClock.group.rotation.z = Math.sin(f * 2.1) * 0.15;
    api.chars([{ kind: 'bedHome', pos: [HOME, 0, -3.0], h: 2.5, pose: { expr: sh ? 'shock' : 'neutral', arms: sh ? 'up' : 'down', blink: false } }]);
    api.fx(sh && f - F.late2 < 24 ? [{ kind: 'boom', pos: [HOME - 0.2, 3.0, -2.9], size: 1.0, rot: 0.1 }] : []);
  }, (lf) => glide([{ f: 0, pos: [HOME + 3.0, 2.0, 2.8], look: [HOME + 1.3, 1.6, -3.0], fov: 46, roll: 4 }, { f: 60, pos: [HOME + 2.9, 2.0, 2.2], look: [HOME + 1.3, 1.6, -3.0], fov: 46, roll: 4.4 }], lf), 10),
];
export const SHOTS = SHOTDEFS.map((s, i) => ({ ...s, b: i + 1 < SHOTDEFS.length ? SHOTDEFS[i + 1].a : TOTAL }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const layersAt = (f) => {
  for (const s of SHOTS) { const x = s.xfade; if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }]; }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
export const dofAt = (id) => ({ cInf: SHOTS[id - 1].dof });
export const lightAt = (id, f) => { const s = SHOTS[id - 1]; return typeof s.light === 'function' ? s.light(f) : s.light; };

export function poseShot(api, id, f, cam) {
  const s = SHOTS[id - 1]; const lf = f - s.a;
  api.set(s.set); api.hutClock.group.visible = true; api.hutClock.group.rotation.z = 0; api.bulge.visible = true;
  const c = s.cam(lf, f);
  cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.fov = c.fov || 40;
  if (c.roll) cam.rotateZ(c.roll * Math.PI / 180);
  const k = kick(f); if (k) { cam.position.x += k * 0.18; cam.rotateZ(k * 0.012); }
  cam.near = 0.2; cam.far = 3000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  api.frame();
  s.setup(api, lf, f);
  api.setLight(lightAt(id, f), c.look);
  return c.look;
}

export const EVENTS = { TOTAL, FLASH_AT, KICKS, F, shots: SHOTS.map((s) => ({ id: s.id, a: s.a, b: s.b, set: s.set, light: typeof s.light === 'function' ? 'timelapse' : s.light, xfade: s.xfade || 0 })) };
