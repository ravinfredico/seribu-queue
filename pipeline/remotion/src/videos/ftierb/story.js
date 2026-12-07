// Timeline of "In This Town: F Tier" (FTierBShort), timed to the voice words (words.json, 136.6 s). Skill grammar
// (cartoon-3d-short story.ts conventions): a new shot every 2-4 s, smootherstep glides, every hold creeps, 4 deg rolls,
// flip kicks on impacts, DOF per beat, reactions 0-3 frames before their word, a white flash + music button after the
// hook, a silence beat after "Please." before the reveal, foreground props in about 1 shot in 3.
import WORDS from './words.json';

export const FPS = 30;
export const TOTAL = Math.round(WORDS.dur * FPS);
const words = WORDS.words;
const lineStart = (li) => Math.round(words.find((w) => w.line === li).s * FPS);
const lineEnd = (li) => Math.round(words.filter((w) => w.line === li).slice(-1)[0].e * FPS);
export const W = (li, re, lead = 2, nth = 0) => { const ws = words.filter((x) => x.line === li && re.test(x.w)); const w = ws[nth] || ws[0]; return Math.round((w ? w.s : words.find((x) => x.line === li).s) * FPS) - lead; };

const sm = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
const cl = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, k) => a + (b - a) * k;
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
function glide(keys, lf, creep = 0.0022) {
  let i = 0; while (i < keys.length - 1 && lf > keys[i + 1].f) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)]; const k = b === a ? 0 : sm((lf - a.f) / (b.f - a.f));
  let pos = L3(a.pos, b.pos, k); const look = L3(a.look, b.look, k);
  const hold = Math.max(0, lf - keys[keys.length - 1].f); pos = L3(pos, look, Math.min(0.25, hold * creep));
  return { pos, look, fov: lerp(a.fov || 40, b.fov || 40, k), roll: lerp(a.roll || 0, b.roll || 0, k), near: a.near };
}
// G(p0, l0, p1, l1, frames, fov, roll, near)
const G = (p0, l0, p1, l1, d = 60, fov = 40, roll = 4, near) => (lf) => glide([{ f: 0, pos: p0, look: l0, fov, near }, { f: d, pos: p1, look: l1 || l0, fov, roll, near }], lf);
const GK = (keys) => (lf) => glide(keys, lf);
const blink = (f, off = 0) => ((f + off * 30) % 67) < 4;
const PI = Math.PI;
const T = 0, C = 1000, H = 2000, K = 3000, SQX = 4000, P = 5000; // set x origins (world.js X)
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);

const F = {
  hook: 0, mine: W(0, /Mine/), last: W(0, /last/),
  mia: lineStart(1), dog: W(1, /dog/),
  theo: lineStart(2), lifts: W(2, /lifts/, 0), flat: W(2, /flat/),
  blaze: lineStart(3), melts: W(3, /melts/, 0), fun: W(3, /fun/),
  raka: lineStart(4), board: W(4, /Power/), n412: W(4, /four/, 2, 0), outof: W(4, /Out/), n412b: W(4, /twelve/, 0, 1),
  power: lineStart(5), ants: W(5, /ants/),
  morning: lineStart(6), waves: lineStart(7), show: W(7, /whole/),
  cafe: lineStart(8), floats: W(8, /floats/), bins: W(8, /bins/),
  hey: lineStart(9), tray: W(9, /tray/),
  nova: lineStart(10), atier: W(10, /tier/), low: W(10, /low/),
  weird: lineStart(11),
  pencil: lineStart(12), next: W(12, /Next/), back: W(12, /back/),
  corners: lineStart(13), trips: W(13, /trips/, 0), laces: W(13, /shoelaces/), every2: W(13, /Every/, 2, 1),
  crumbs: lineStart(14), line14: W(14, /line/),
  hill: lineStart(15), thumbs: W(15, /thumbs/),
  wait: lineStart(16), who: W(16, /Who/),
  nobody: lineStart(17), helps: W(17, /helps/), anF: W(17, /F/),
  heroday: lineStart(18),
  town: lineStart(19), statue: W(19, /statue/),
  strand: lineStart(20), stretches: W(20, /stretches/, 0), ranks: W(20, /ranks/),
  bow: lineStart(21), takes: W(21, /bow/), fireworks: W(21, /Fireworks/, 0),
  spark: lineStart(22), hits: W(22, /hits/, 0), crack: W(22, /crack/, 0),
  snaps: lineStart(23), snap: W(23, /snaps/, 0), falling: W(23, /falling/),
  luckily: lineStart(24), unluckily: lineStart(25), panic: W(25, /panic/),
  theoPush: lineStart(26), sinks: W(26, /sinks/), hot: W(26, /hot/), blazeFire: W(26, /Blaze/),
  novaGrab: lineStart(27), running: W(27, /running/),
  tap: lineStart(28), pip: W(28, /Queen/), looking: W(28, /Looking/), waiting: W(28, /Waiting/),
  please: lineStart(29), black: lineStart(30),
  every: lineStart(31), drain: W(31, /drain/), lawn: W(31, /lawn/), antsW: W(31, /Ants/), billions: W(31, /Billions/),
  stops: lineStart(32), above: W(32, /above/),
  gently: lineStart(33), carpet: W(33, /carpet/),
  asked: lineStart(34),
  yousee: lineStart(35), quad: W(35, /quadrillion/), million: W(35, /million/),
  outweigh: lineStart(36), combined: W(36, /Combined/, 0),
  share: lineStart(37),
  pencil2: lineStart(38), carried: W(38, /carried/),
  laces2: lineStart(39), night: W(39, /night/),
  crumbs2: lineStart(40), payday: W(40, /payday/),
  hill2: lineStart(41), them: W(41, /them/), fine: W(41, /fine/),
  look: lineStart(42), shoes: W(42, /shoes/),
  thanks: lineStart(43), iMean: W(43, /mean/), thx: W(43, /Thanks/),
  morning2: lineStart(44), climbs: lineStart(45), badge: W(45, /badge/),
  final: lineStart(46), friends: W(46, /friends/),
};
const WHITE = '#ffffff', GOLD = '#fff1b8';
export const FLASHES = [[F.mia - 1, WHITE], [F.fireworks + 2, GOLD], [F.crack, WHITE], [F.combined, GOLD]];
export const KICKS = [F.last + 2, F.lifts + 4, F.n412b, F.trips + 2, F.crack, F.snap + 2, F.sinks, F.stops + 4, F.combined];
const kick = (f) => { for (const k of KICKS) { const d = f - k; if (d >= 0 && d < 7) return (d % 2 ? -1 : 1) * (1 - d / 7); } return 0; };

// ------------------------------------------------------------------ shared actors and helpers
const BOARD = [-6.5, 0, -11], BN = [Math.sin(0.25), 0, Math.cos(0.25)];
const boardPt = (y, d = 0, side = 0) => [BOARD[0] + BN[0] * d + Math.cos(0.25) * side, y, BOARD[2] + BN[2] * d - Math.sin(0.25) * side];
const badgeAt = (pos, ry, s = 1, sit) => { const y = (sit !== undefined ? sit : 0) + (sit !== undefined ? 0.36 : 0.82) * s, z = 0.17 * s; return [pos[0] + Math.sin(ry) * z, y, pos[2] + Math.cos(ry) * z]; };
const R = (pos, ry, pose = {}, f = 0) => ({ kind: 'raka', pos, ry, pose: { blink: blink(f), ...pose } });
const walk = (f, sp = 0.3) => f * sp;
// the statue's fall (one function for every square shot): snap, tumble, slow-mo comic fall, Theo's push, the stop, the carry
const STATUE_HOME = [SQX, 22.4, -20];
const BLAZE_UNDER = [SQX + 0.4, 0, -3.2];
function statueAt(f) {
  if (f < F.hits + 8) return { pos: STATUE_HOME, rx: 0 };
  const keys = [
    [F.hits + 8, [SQX, 22.4, -20], 0], [F.snap + 4, [SQX, 22.6, -19.2], 0.14], [F.falling, [SQX, 18.5, -14.5], 0.5],
    [F.luckily, [SQX, 12.5, -9.5], 0.62], [F.theoPush, [SQX + 0.2, 6.2, -5.2], 0.42], [F.sinks + 10, [SQX + 0.3, 3.6, -3.8], 0.3],
    [F.novaGrab + 40, [SQX + 0.35, 3.1, -3.5], 0.27], [F.black, [SQX + 0.4, 2.85, -3.35], 0.24], [F.stops + 6, [SQX + 0.4, 2.7, -3.25], 0.22],
    [F.gently + 4, [SQX + 0.4, 2.7, -3.25], 0.2], [F.carpet + 20, [SQX + 5.5, 0.8, 1.5], 0.0], [F.asked + 400, [SQX + 5.5, 0.8, 1.5], 0],
  ];
  let i = 0; while (i < keys.length - 2 && f > keys[i + 1][0]) i++;
  const [fa, pa, ra] = keys[i], [fb, pb, rb] = keys[i + 1]; const k = sm((f - fa) / Math.max(1, fb - fa));
  const wob = f > F.stops + 6 && f < F.gently + 4 ? Math.sin(f * 0.4) * 0.015 : 0;
  return { pos: L3(pa, pb, k), rx: lerp(ra, rb, k) + wob };
}
function squareFall(api, f) {
  const s = statueAt(f); api.statue(s.pos, s.rx, 0);
  if (f >= F.stops - 2) { // ant pillars hold it once the carpet arrives, then the walking tray carries it
    const carry = f >= F.gently + 4; const base = s.pos[1] - 0.15;
    if (!carry) { const g = sm((f - F.stops + 2) / 10); api.pillar(0, s.pos[0] - 1.3, s.pos[2] - 0.6, 0, base * g); api.pillar(1, s.pos[0] + 1.4, s.pos[2] + 0.4, 0, base * g); api.pillar(2, s.pos[0] - 0.4, s.pos[2] + 1.4, 0, base * g * 0.98); }
    else { api.tray.visible = true; api.tray.position.set(s.pos[0], Math.max(0.35, s.pos[1] - 0.45), s.pos[2]); }
  }
}
const SOURCES = [[SQX + 3, 7, 1], [SQX - 9, 10, 1], [SQX + 13, -2, 1], [SQX - 3, -3, 1], [SQX - 6, 4, 0.9], [SQX + 7, 2, 0.9], [SQX - 2, 14, 0.9], [SQX + 10, 12, 0.9], [SQX - 11, -4, 0.9], [SQX - 16, 8, 1.3], [SQX + 16, 8, 1.3], [SQX + 18, -6, 1.3]];
const carpetR = (f) => (f < F.black ? 0 : f < F.billions + 10 ? lerp(0, 30, sm((f - F.black) / (F.billions + 10 - F.black))) : 30);
function antCarpet(api, f) { const r = carpetR(f); if (r > 0) api.carpetAt(r, SOURCES); }
// crowd on the square (12 extras), with a panic variant
const CROWD = ['x0', 'x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7', 'x8', 'x9', 'x10', 'x11'];
const crowdPos = (i) => [SQX - 9 + (i % 6) * 3.3 + (i > 5 ? 1.6 : 0), 0, 3 + Math.floor(i / 6) * 3.4];
function crowd(f, mode = 'cheer', skip = []) {
  return CROWD.filter((k) => !skip.includes(k)).map((k) => { const i = CROWD.indexOf(k); const p = crowdPos(i);
    if (mode === 'cheer') return { kind: k, pos: p, ry: PI + (i % 6 - 2.5) * 0.1, seed: i, pose: { expr: i % 3 ? 'happy' : 'smile', arms: i % 3 ? 'cheer' : 'down', blink: blink(f, i), armBob: i % 2 === 0 } };
    if (mode === 'look') return { kind: k, pos: p, ry: PI + (i % 6 - 2.5) * 0.1, seed: i, pose: { expr: 'shock', arms: i % 2 ? 'cover' : 'up', nod: -0.35, blink: false } };
    if (mode === 'stunned') return { kind: k, pos: p, ry: PI + (i % 6 - 2.5) * 0.1, seed: i, pose: { expr: i % 2 ? 'shock' : 'happy', arms: i % 3 ? 'down' : 'cheer', nod: 0.25, blink: blink(f, i) } };
    // run: scatter away from the statue
    const dir = (i % 2 ? 1 : -1); const t = f * 0.06; return { kind: k, pos: [p[0] + dir * t * 1.2, 0, p[2] + t * 0.6], ry: dir * 1.2, seed: i, pose: { expr: 'shock', step: f * 0.55 + i, arms: 'up', blink: false } };
  });
}
const BALLOONS_FG = (f) => [];

// ------------------------------------------------------------------ shots
const S = (id, a, set, light, setup, cam, dof = 0, extra = {}) => ({ id, a, set, light, setup, cam, dof, ...extra });
const townKids = (f) => [{ kind: 'x4', pos: [3.5 - f * 0.02, 0, -2.5], ry: -1.9, seed: 4, pose: { step: walk(f), expr: 'smile', blink: blink(f, 4) } }, { kind: 'x7', pos: [5.2 - f * 0.02, 0, -3.6], ry: -1.9, seed: 7, pose: { step: walk(f) + 1, expr: 'happy', blink: blink(f, 7) } },
  { kind: 'x8', pos: [-7.2, 0, -2.2], ry: 2.6, seed: 8, pose: { expr: 'happy', arms: 'wave', wave: f / 3, blink: blink(f, 8) } }, { kind: 'x10', pos: [1.2, 0, -6.5], ry: PI, seed: 10, pose: { step: walk(f) + 2, expr: 'smile' } }];

const SHOTDEFS = [
  // ================================================================ HOOK: the rule firing everywhere, Raka small in the middle
  S(1, 0, 'town', 'day', (api, lf, f) => {
    api.chars([R([-1.2, 0, -1.2], PI - 0.2, { expr: 'sad', lookY: 0.6, nod: -0.2 }, f),
      { kind: 'mia', pos: [-6 + lf * 0.12, 6.2 + Math.sin(lf * 0.1) * 0.2, -5.5], ry: PI / 2, pose: { fly: true, expr: 'happy', arms: 'fly', blink: blink(f, 2) } }, { kind: 'dog', pos: [-8.2 + lf * 0.12, 5.7, -5.3], ry: PI / 2 },
      { kind: 'blaze', pos: [3.2, 0, -4.6], ry: -0.6, pose: { expr: 'smug', arms: 'palms', blink: blink(f, 3) } },
      { kind: 'nova', pos: [-4.5 + lf * 0.05, 2.4, -7], ry: PI / 2, pose: { fly: true, flyPitch: 0.9, expr: 'smile', arms: 'fly' } }, ...townKids(f)], f);
    api.fx([{ kind: 'speed', pos: [-7.5 + lf * 0.12, 6.4, -5.4], size: 1.4, alpha: 0.7 }]);
  }, G([1.6, 0.7, 6.5], [-2, 3.6, -8], [0.6, 1.1, 4.4], [-1.4, 2.4, -6], 72, 52, -4), 0),
  S(2, F.mine - 2, 'town', 'day', (api, lf, f) => {
    api.chars([R(boardPt(0, 3.2, -0.6), PI + 0.25, { expr: f >= F.last ? 'worried' : 'sad', lookY: 0.9, nod: -0.4 }, f)], f);
  }, G(boardPt(2.0, 11.5, 0.6), boardPt(4.2, 0, 0), boardPt(2.2, 9.4, 0.2), boardPt(3.5, 0, 0), 48, 44, 4), 4),
  // ================================================================ PROOF x3
  S(3, F.mia - 1, 'town', 'day', (api, lf, f) => {
    const x = -30 + lf * 0.16;
    api.chars([{ kind: 'mia', pos: [x, 7.5 + Math.sin(lf * 0.12) * 0.3, 6], ry: PI / 2, pose: { fly: true, expr: 'happy', arms: 'fly', blink: blink(f, 2) } },
      { kind: 'dog', pos: [x - 2.2 - 6 * (1 - sm((lf - (F.dog - F.mia) + 12) / 16)), 7.1 + Math.sin(lf * 0.15 + 1) * 0.3, 6.3], ry: PI / 2 },
      { kind: 'x3', pos: [-22, 0, 6], ry: 0.4, pose: { expr: 'happy', arms: 'wave', wave: f / 3 } }], f);
    api.fx([{ kind: 'speed', pos: [x - 1.2, 7.6, 6], size: 1.2, alpha: 0.6 }, { kind: 'speed', pos: [x - 3.2, 7.2, 6.3], size: 0.8, alpha: 0.5 }]);
  }, G([-30.5, 4.2, -3.0], [-28.5, 7.2, 6], [-17.5, 4.6, -2.6], [-15.5, 7.5, 6], 88, 50, 4), 0),
  S(4, F.theo - 2, 'town', 'day', (api, lf, f) => {
    const up = sm((f - F.lifts) / 12) * 1.75; api.bus.position.set(-24, up, 1.6); api.bus.rotation.set(-up * 0.05, 0, 0);
    api.chars([{ kind: 'theo', pos: [-24.6, 0, 3.35], ry: 0.15, pose: { expr: f >= F.lifts ? 'grit' : 'smile', arms: f >= F.lifts ? 'lift' : 'hips', blink: blink(f, 5) } },
      { kind: 'x7', pos: [-20.0, 0, 4.4], ry: -1.9, pose: { expr: 'happy', arms: 'cheer', armBob: true } }, { kind: 'x10', pos: [-28.6, 0, 4.6], ry: 1.9, pose: { expr: 'smile', arms: 'down' } }], f);
    api.fx(f >= F.lifts && f < F.lifts + 10 ? [{ kind: 'dust', pos: [-24.6, 0.4, 3.6], size: 2.2, alpha: 1 - (f - F.lifts) / 10 }, { kind: 'burst', pos: [-23.4, 2.8, 3.4], size: 1.6, alpha: 0.9 }] : []);
  }, G([-22.0, 1.1, 7.7], [-24.4, 2.1, 3.0], [-22.3, 0.9, 7.4], [-24.4, 2.6, 3.0], 70, 52, -4), 3, { fo: 0.3 }),
  S(5, F.blaze - 2, 'cafe', 'indoor', (api, lf, f) => {
    const melt = sm((f - F.melts) / 30);
    const b = { kind: 'blaze', pos: [C - 6, 0, 2], ry: 0.5, pose: { expr: f >= F.fun - 4 ? 'smug' : 'laugh', arms: 'hold', prop: 'tray', blink: blink(f, 3), fireK: 1.6 } };
    api.chars([b, { kind: 'x3', pos: [C - 4.2, 0.65, 3.4], ry: -1.6, pose: { sit: 0.65, expr: 'laugh', blink: blink(f, 1) } }, { kind: 'x8', pos: [C - 7.8, 0.65, 3.6], ry: 1.3, pose: { sit: 0.65, expr: 'shock' } }], f);
    const tray = api.cast.people.blaze.props.tray; tray.scale.set(1 + melt * 0.25, 1 - melt * 0.6, 1 + melt * 0.2); tray.rotation.x = melt * 0.5;
    const tp = [C - 6 + Math.sin(0.5) * 0.65, 1.0, 2 + Math.cos(0.5) * 0.65];
    api.fx([{ kind: 'glow', pos: tp, size: 0.6 + melt * 0.3, alpha: 0.6, add: true }, ...(melt > 0.2 ? [{ kind: 'smoke', pos: [tp[0] + 0.3, 1.9 + melt * 0.4, tp[2] + 0.2], size: 0.35 + melt * 0.3, alpha: 0.45 }] : [])]);
  }, G([C - 2.6, 1.8, 7.6], [C - 6, 1.5, 2], [C - 3.0, 1.7, 6.8], [C - 6, 1.45, 2], 80, 40, 4), 5, { fo: 0.3 }),
  S(6, F.raka - 2, 'town', 'day', (api, lf, f) => {
    api.chars([R([-3.6, 0, -4.2], 0.4, { expr: 'smile', arms: 'wave', wave: lf / 3, capeAmt: 0.06, capeLift: 0.2 }, f), ...townKids(f)], f);
  }, G([-1.6, 1.3, 0.4], [-3.6, 1.1, -4.2], [-1.9, 1.3, -0.3], [-3.6, 1.1, -4.2], 50, 40, -4), 8),
  S(7, F.board - 4, 'town', 'day', (api, lf, f) => {
    api.chars([R(boardPt(0, 3.2, -0.6), PI + 0.25, { expr: f >= F.outof ? 'worried' : 'neutral', arms: f >= F.n412b ? 'shrug' : 'down', lookY: 0.8, nod: -0.35 }, f)], f);
  }, GK([{ f: 0, pos: boardPt(5.0, 14, 1.2), look: boardPt(5.2, 0, 0), fov: 44 }, { f: F.outof - F.board, pos: boardPt(3.6, 10.5, 0.4), look: boardPt(3.8, 0, 0), fov: 44 }, { f: F.n412b - F.board + 10, pos: boardPt(3.3, 8.8, 0.1), look: boardPt(3.35, 0, 0), fov: 44, roll: 3 }]), 4),
  // ================================================================ ME: I can talk to ants / Queen Pip
  S(8, F.power - 2, 'town', 'day', (api, lf, f) => {
    api.chars([R([12.6, 0, -10.6], PI + 0.3, { expr: f >= F.ants ? 'smile' : 'neutral', bend: 0.45, nod: 0.3, lookY: 0.8, arms: 'hand' }, f)], f);
    api.ants.begin(); api.ants.line([[10.6, 0.035, -12.4], [11.9, 0.035, -11.6], [12.3, 0.035, -12.6], [13.6, 0.035, -13.2]], 26, f, 0.006, 1.2, 0.02, 2); api.ants.end();
  }, G([11.7, 0.3, -13.4], [12.5, 0.75, -10.8], [11.85, 0.28, -13.1], [12.5, 0.72, -10.8], 50, 46, 4, 0.02), 10),
  S(9, F.morning - 3, 'town', 'day', (api, lf, f) => {
    api.chars([{ kind: 'pip', pos: [11.95, 0.03, -11.6], ry: 0.35, size: 0.13, wave: f >= F.waves, lookUp: true }], f);
    api.ants.begin(); api.ants.line([[11.45, 0.03, -11.1], [11.75, 0.03, -11.9], [12.35, 0.03, -12.3]], 8, f, 0.004, 0.8); api.ants.end();
    api.fx(f >= F.waves && f < F.waves + 30 ? [{ kind: 'heart', pos: [11.99, 0.16, -11.56], size: 0.035, alpha: 1 }] : []);
  }, G([12.25, 0.17, -10.8], [11.95, 0.09, -11.62], [12.18, 0.15, -10.95], [11.95, 0.08, -11.62], 60, 36, 4, 0.01), 14),
  S(10, F.show - 4, 'town', 'day', (api, lf, f) => {
    api.chars([R([12.6, 0, -10.6], PI + 0.3, { expr: 'smile', bend: 0.4, nod: 0.3, arms: 'wave', wave: lf / 3 }, f),
      { kind: 'mia', pos: [4 + lf * 0.2, 8.5, -16], ry: PI / 2, pose: { fly: true, expr: 'happy', arms: 'fly' } }, { kind: 'dog', pos: [2 + lf * 0.2, 8.1, -15.8], ry: PI / 2 },
      { kind: 'x3', pos: [16.5, 0, -19], ry: 0.8, pose: { expr: 'happy', arms: 'cheer', armBob: true } }, { kind: 'nova', pos: [22 - lf * 0.12, 3.5, -18], ry: -PI / 2, pose: { fly: true, flyPitch: 0.9, expr: 'smile', arms: 'fly' } }], f);
    api.chars([{ kind: 'pip', pos: [11.95, 0.03, -11.6], ry: 0.35, size: 0.13, wave: true }], f);
  }, G([16.4, 1.5, -6.8], [12.4, 1.2, -11.6], [17.2, 2.4, -6.2], [12.6, 1.8, -12.4], 70, 52, -4), 0),
  // ================================================================ WANT / HURT: cafeteria
  S(11, F.cafe - 2, 'cafe', 'indoor', (api, lf, f) => {
    const seat = (k, a, pose) => ({ kind: k, pos: [C + 3 + 2.3 * Math.cos(a), 0, -2 + 2.3 * Math.sin(a)], ry: Math.atan2(-Math.cos(a), -Math.sin(a)), pose: { sit: 4.95, blink: blink(f, a), ...pose } });
    const bob = Math.sin(f * 0.06) * 0.12; api.CAFE.sGroup.position.y = 5.4 + bob;
    api.chars([seat('blaze', 0.4, { expr: 'laugh', arms: 'palms' }), seat('mia', 0.4 + PI, { expr: 'happy' }), seat('theo', 0.4 + PI / 2, { expr: 'smile' }),
      R([C + 13.0, 0, 8.6], -1.9, { sit: 0.62, expr: 'sad', arms: 'hold', prop: 'tray' }, f),
      { kind: 'x3', pos: [C - 6.7, 0, -4], ry: -PI / 2, pose: { sit: 0.65, expr: 'happy', arms: 'hold' } }, { kind: 'x8', pos: [C - 11.3, 0, 4], ry: PI / 2, pose: { sit: 0.65, expr: 'smile' } },
      { kind: 'x7', pos: [C - 6.7, 0, 4], ry: -PI / 2, pose: { sit: 0.65, expr: 'laugh' } }, { kind: 'x10', pos: [C - 0.7, 0, -4], ry: -PI / 2, pose: { sit: 0.65, expr: 'smile' } }], f);
    for (const k of ['blaze', 'mia', 'theo']) api.cast.people[k].g.position.y += bob;
  }, GK([{ f: 0, pos: [C - 9, 2.0, 9.5], look: [C + 3, 5.6, -2], fov: 52 }, { f: F.bins - F.cafe - 20, pos: [C - 7, 3.0, 9.8], look: [C + 3, 5.0, -2], fov: 52 }, { f: F.bins - F.cafe + 18, pos: [C + 8.6, 1.6, 12.6], look: [C + 13.2, 1.0, 8.4], fov: 46, roll: -3 }]), 0),
  S(12, F.hey - 3, 'cafe', 'indoor', (api, lf, f) => {
    const a0 = 0.4; const bp = [C + 3 + 2.3 * Math.cos(a0), 0, -2 + 2.3 * Math.sin(a0)];
    api.CAFE.sGroup.position.y = 5.4 + Math.sin(f * 0.06) * 0.12;
    api.chars([{ kind: 'blaze', pos: bp, ry: Math.atan2(-Math.cos(a0), -Math.sin(a0)) + PI + 0.5, pose: { sit: 4.95 + Math.sin(f * 0.06) * 0.12, expr: f > F.tray - 6 ? 'laugh' : 'smug', talk: f < F.tray + 4, arms: 'point', bend: 0.35, nod: 0.35 } },
      { kind: 'theo', pos: [C + 3 + 2.3 * Math.cos(a0 + PI / 2), 0, -2 + 2.3 * Math.sin(a0 + PI / 2)], ry: Math.atan2(-Math.cos(a0 + PI / 2), -Math.sin(a0 + PI / 2)), pose: { sit: 4.95 + Math.sin(f * 0.06) * 0.12, expr: 'laugh' } }], f);
  }, G([C + 8.6, 1.0, 4.4], [C + 4.6, 5.3, -1.2], [C + 8.4, 0.9, 4.8], [C + 4.6, 5.5, -1.2], 60, 46, -4), 6),
  S(13, F.tray + 4, 'cafe', 'indoor', (api, lf, f) => {
    api.chars([R([C + 13.0, 0, 8.6], -1.9, { sit: 0.62, expr: 'sad', arms: 'hold', prop: 'tray', lookY: 0.9, lookX: -0.4 }, f)], f);
  }, G([C + 11.2, 2.8, 9.4], [C + 13.0, 0.9, 8.6], [C + 11.4, 2.6, 9.3], [C + 13.0, 0.9, 8.6], 40, 40, 4), 8),
  S(14, F.nova - 2, 'hall', 'indoor', (api, lf, f) => {
    const nz = lerp(-12, 3, cl(lf / 70));
    api.chars([{ kind: 'nova', pos: [H - 1.0, 0.6, nz], ry: 0, pose: { fly: true, flyPitch: 0.5, expr: 'happy', arms: 'wave', wave: lf / 3, blink: blink(f, 2) } },
      R([H - 2.6, 0, 1.2], 1.2, { expr: f >= F.atier ? 'happy' : 'smile', arms: f > F.low ? 'wave' : 'down', wave: lf / 3 }, f),
      { kind: 'x4', pos: [H + 2.4, 0, -6], ry: 0.2, pose: { expr: 'smile', step: walk(f) } }, { kind: 'x11', pos: [H + 2.8, 0, -14], ry: PI, pose: { expr: 'neutral', step: walk(f) } }], f);
  }, G([H + 1.2, 1.3, 6.4], [H - 1.8, 1.2, 0], [H + 0.9, 1.25, 5.6], [H - 1.8, 1.2, 0.6], 120, 44, -4), 6),
  // ================================================================ CLUES
  S(15, F.weird - 2, 'cls', 'indoor', (api, lf, f) => {
    api.chars([R([K + 4.8, 0, 2.05], PI, { sit: 0.72, expr: 'worried', arms: 'hold', lookX: 0.5 }, f), { kind: 'nova', pos: [K - 1.6, 0, 2.05], ry: PI, pose: { sit: 0.72, expr: 'smile' } }, { kind: 'x3', pos: [K + 1.6, 0, -0.95], ry: PI, pose: { sit: 0.72, expr: 'neutral' } }], f);
    api.fx([{ kind: 'question', pos: [K + 5.1, 2.25, 2.1], size: 0.5 * sm(lf / 8), alpha: 1 }]);
  }, G([K + 2.4, 1.7, -1.9], [K + 4.8, 1.25, 2.05], [K + 2.7, 1.65, -1.5], [K + 4.8, 1.25, 2.05], 60, 46, 4), 8),
  S(16, F.pencil - 2, 'cls', 'indoor', (api, lf, f) => {
    const back = f >= F.next; api.CLS.pencil.visible = back;
    api.chars([R([K + 4.8, 0, 2.05], PI, { sit: 0.72, expr: back ? 'shock' : 'worried', arms: back ? 'down' : 'shrug', bend: back ? 0.2 : 0.5, lookY: back ? 0.6 : 1 }, f)], f);
    // clue 1: a tiny ant leaving the desk edge on the morning the pencil is back
    if (back) { api.ants.begin(); api.ants.line([[K + 5.25, 1.215, 1.0], [K + 5.55, 1.215, 1.15], [K + 5.58, 0.6, 1.16]], 2, f, 0.005, 0.8); api.ants.end(); }
    api.fx(back && f < F.next + 12 ? [{ kind: 'sparkle', pos: [K + 5.0, 1.4, 1.0], size: 0.5, alpha: 1 - (f - F.next) / 12 }] : []);
  }, G([K + 6.1, 1.85, -0.5], [K + 4.9, 1.2, 1.4], [K + 5.9, 1.8, -0.3], [K + 4.9, 1.2, 1.4], 60, 42, -4), 6, { fo: 0.3 }),
  S(17, F.corners - 2, 'hall', 'indoor', (api, lf, f) => {
    const tr = f >= F.trips; const k = sm((f - F.trips) / 8);
    api.chars([R([H - 3.3, 0, -1.5], 0.9, { expr: tr ? 'shock' : 'worried', arms: 'shrug' }, f),
      { kind: 'blaze', pos: [H - 1.2 - k * 0.6, 0, 0.8 - k * 0.6], ry: -2.3, pose: { expr: tr ? 'shock' : 'angry', step: tr ? undefined : walk(f, 0.4), trip: tr ? 0.5 + k * 0.6 : 0, lift: tr ? -k * 0.3 : 0, arms: tr ? 'up' : 'palms', knot: true, blink: false } }], f);
    api.fx(tr && f < F.trips + 12 ? [{ kind: 'burst', pos: [H - 1.6, 0.5, 0.4], size: 1.2, alpha: 1 - (f - F.trips) / 12 }, { kind: 'dust', pos: [H - 1.8, 0.3, 0.2], size: 1.6, alpha: 0.8 }] : []);
  }, G([H + 1.6, 1.6, 6.5], [H - 2.2, 1.1, -0.6], [H + 1.2, 1.4, 5.4], [H - 2.2, 1.0, -0.4], 60, 44, 4), 6),
  S(18, F.laces - 3, 'hall', 'indoor', (api, lf, f) => {
    api.chars([{ kind: 'blaze', pos: [H - 1.8, 0, 0.2], ry: -2.3, pose: { expr: 'shock', trip: 1.1, lift: -0.3, arms: 'up', knot: true } }], f);
    // clue 2: a few black dots scatter away from the knotted shoes
    api.ants.begin(); api.ants.patch(H - 1.9, 0.01, 0.6, 0.45 + lf * 0.01, 7, f, null, 1.0, 5); api.ants.end();
  }, G([H - 0.3, 0.75, -1.7], [H - 1.95, 0.3, 0.05], [H - 0.4, 0.7, -1.6], [H - 1.95, 0.3, 0.05], 50, 46, -4, 0.02), 6),
  S(19, F.crumbs - 2, 'cafe', 'indoor', (api, lf, f) => {
    api.chars([R([C + 13.0, 0, 8.6], -1.9, { sit: 0.62, expr: 'neutral', arms: 'hold', prop: 'tray' }, f)], f);
    // clue 3: crumbs under the crate leave in one perfect dotted line to the crack
    api.ants.begin(); api.ants.line([[C + 13.2, 0.01, 8.3], [C + 14.6, 0.01, 8.8], [C + 15.75, 0.01, 9.2]], 22, f, 0.01, 0.9, 0.0); api.ants.end();
    const crumbs = []; for (let i = 0; i < 9; i++) { const t = ((f * 0.01 + i / 9 * 2.9) % 2.9) / 2.9; crumbs.push({ kind: 'sparkle', pos: [C + 13.2 + 2.55 * t, 0.06, 8.3 + 0.9 * t], size: 0.08, alpha: 0.9 }); }
    api.fx(crumbs);
  }, G([C + 9.8, 2.1, 12.3], [C + 14.0, 0.6, 8.8], [C + 10.2, 1.9, 12.0], [C + 14.1, 0.55, 8.8], 70, 48, 4), 4),
  S(20, F.hill - 2, 'town', 'day', (api, lf, f) => {
    api.chars([R([39.9, 0, -8.9], -2.45, { expr: f >= F.thumbs ? 'shock' : 'neutral', bend: 0.25, lookY: 0.6 }, f)], f);
    api.ants.begin(); api.ants.patch(38.5, 0.04, -10.5, 1.1, 40, f, null, 0.9); api.ants.end();
  }, G([34.2, 1.4, -9.2], [39.0, 0.55, -9.95], [34.8, 1.15, -9.3], [38.95, 0.5, -10.0], 80, 52, -4), 5),
  // ================================================================ MYSTERY BEAT + LOW POINT
  S(21, F.wait - 2, 'hall', 'indoor', (api, lf, f) => {
    api.chars([R([H - 2.0, 0, 2.0], 0.15, { expr: 'worried', lookX: lf < 30 ? -0.7 : 0.7, arms: 'down', headTilt: 0.12 }, f)], f);
    api.fx(f >= F.who ? [{ kind: 'question', pos: [H - 1.6, 2.0, 2.2], size: 0.55 * sm((f - F.who) / 6), alpha: 1 }] : []);
  }, G([H - 1.4, 1.45, 5.2], [H - 2.0, 1.3, 2.0], [H - 1.5, 1.4, 4.2], [H - 2.0, 1.3, 2.0], 50, 40, 4), 9),
  S(22, F.nobody - 2, 'town', 'golden', (api, lf, f) => {
    api.chars([R([14.2, 0, -19.0], 0.1, { sit: 0.85, expr: 'sad', arms: 'hold', nod: 0.25, capeAmt: 0.02 }, f)], f);
  }, GK([{ f: 0, pos: [15.6, 1.6, -12.6], look: [14.2, 1.4, -19], fov: 44 }, { f: F.anF - F.nobody - 10, pos: [14.6, 1.3, -16.2], look: [14.2, 1.2, -18.8], fov: 40 }, { f: F.anF - F.nobody + 12, pos: [14.3, 1.25, -17.7], look: [14.22, 1.2, -18.82], fov: 34, roll: 3 }]), 10),
  // ================================================================ CRISIS: Hero Day
  S(23, F.heroday - 2, 'square', 'day', (api, lf, f) => {
    api.chars(crowd(f, 'cheer'), f);
    api.fx([{ kind: 'fwY', pos: [SQX - 8, 18 + lf * 0.02, -14], size: 4 * sm(lf / 14), alpha: 1 - cl((lf - 20) / 20) }, { kind: 'fwB', pos: [SQX + 9, 16, -12], size: 3.4 * sm((lf - 8) / 14), alpha: 1 - cl((lf - 28) / 16) }]);
  }, G([SQX + 4, 2.0, 24], [SQX, 10, -14], [SQX + 3, 3.4, 20], [SQX, 13, -16], 50, 56, -4), 0),
  S(24, F.town - 2, 'square', 'day', (api, lf, f) => {
    api.chars([...crowd(f, 'cheer'), { kind: 'strand', pos: [SQX - 1.5, 1.0, -11], ry: 0, pose: { expr: 'smile', arms: 'clip', prop: 'clipboard' } }, { kind: 'blaze', pos: [SQX + 2, 1.0, -10.5], ry: 0, pose: { expr: 'smug', arms: 'hips' } },
      { kind: 'theo', pos: [SQX + 4.2, 1.0, -10.8], ry: -0.2, pose: { expr: 'happy', arms: 'cheer' } }, { kind: 'mia', pos: [SQX - 4.2, 1.0, -10.8], ry: 0.2, pose: { expr: 'happy', arms: 'wave', wave: f / 3 } }, R([SQX + 6.5, 0, 9.5], PI - 0.3, { expr: 'smile', lookY: 0.5 }, f)], f);
  }, GK([{ f: 0, pos: [SQX + 7.5, 1.6, 13.5], look: [SQX + 2, 2.2, 0], fov: 50 }, { f: F.statue - F.town + 6, pos: [SQX + 5, 3.5, 13], look: [SQX, 17, -18], fov: 50, roll: -3 }]), 0),
  S(25, F.strand - 2, 'square', 'day', (api, lf, f) => {
    const st = sm((f - F.stretches) / 30) * 1.25;
    api.chars([{ kind: 'strand', pos: [SQX - 1.5, 1.0, -11], ry: 0.15, pose: { expr: 'smile', arms: 'clip', prop: 'clipboard', stretch: st, blink: blink(f, 5), lookY: -0.2 } },
      { kind: 'blaze', pos: [SQX + 2, 1.0, -10.5], ry: -0.3, pose: { expr: 'smug', arms: 'hips' } }, { kind: 'x2', pos: [SQX - 3.5, 0, -6.5], ry: PI - 0.3, pose: { expr: 'shock', lookY: 0.8, nod: -0.4 } }], f);
  }, GK([{ f: 0, pos: [SQX + 2.6, 2.0, -4.0], look: [SQX - 1.4, 3.0, -11], fov: 48 }, { f: F.ranks - F.strand, pos: [SQX + 2.8, 2.8, -3.4], look: [SQX - 1.4, 4.8, -11], fov: 50, roll: 4 }]), 3),
  S(26, F.bow - 2, 'square', 'day', (api, lf, f) => {
    const fw = f >= F.fireworks;
    api.chars([{ kind: 'blaze', pos: [SQX + 1, 1.0, -10.2], ry: 0, pose: { expr: fw ? 'laugh' : 'smug', arms: fw ? 'up' : 'bow', bend: !fw && f >= F.takes ? 0.7 : 0, fireK: fw ? 2.2 : 1, blink: blink(f, 3) } }, ...crowd(f, 'cheer').slice(0, 4)], f);
    const d = f - F.fireworks; const fx = [];
    if (fw) for (let i = 0; i < 4; i++) { const t = d - i * 4; if (t < 0) continue; const h = 2.6 + Math.min(t, 10) * 0.22; fx.push({ kind: t > 10 ? ['fwR', 'fwY', 'fwB', 'fwG'][i] : 'sparkle', pos: [SQX + 1 + (i - 1.5) * 1.1, h, -9.6], size: t > 10 ? 1.0 + (t - 10) * 0.12 : 0.35, alpha: t > 10 ? 1 - (t - 10) / 22 : 1 }); }
    api.fx(fx);
  }, G([SQX + 2.8, 1.9, -5.2], [SQX + 1, 2.9, -10.2], [SQX + 2.5, 1.8, -5.8], [SQX + 1, 3.3, -10.2], 70, 48, -4), 6),
  S(27, F.spark - 2, 'square', 'day', (api, lf, f) => {
    squareFall(api, f);
    const t = cl((f - F.spark + 4) / (F.hits - F.spark + 4)); const sp = L3([SQX + 1.5, 6, -11], [SQX + 0.8, 22.2, -18.4], sm(t));
    const fx = f < F.hits + 2 ? [{ kind: 'sparkle', pos: sp, size: 1.2, alpha: 1 }, { kind: 'glow', pos: sp, size: 2, alpha: 0.8, add: true }] : [];
    if (f >= F.crack && f < F.crack + 14) fx.push({ kind: 'crack', pos: [SQX, 22.5, -16.7], size: 3.5, alpha: 1 - (f - F.crack) / 14 }, { kind: 'excl', pos: [SQX + 3.2, 24.5, -16.7], size: 1.6, alpha: 1 });
    api.fx(fx);
  }, G([SQX + 6, 2.2, 6], [SQX, 15, -18], [SQX + 5, 3.2, 3], [SQX, 21, -18], 60, 46, 4), 0),
  S(28, F.snaps - 2, 'square', 'day', (api, lf, f) => {
    squareFall(api, f);
    const deb = []; for (let i = 0; i < 10; i++) { const t = Math.max(0, f - F.snap) / 30; deb.push({ pos: [SQX - 2 + i * 0.45, 22 - t * t * 9 - i * 0.2, -17 + t * 3], rot: f * 0.1 + i }); }
    if (f > F.snap) api.debrisAt(deb);
    api.fx(f > F.snap && f < F.snap + 20 ? [{ kind: 'dust', pos: [SQX, 22, -17], size: 4, alpha: 0.9 - (f - F.snap) / 24 }] : []);
  }, G([SQX + 3, 1.0, 3], [SQX, 20, -17], [SQX + 2.6, 0.9, 2], [SQX, 18, -15], 70, 54, -4), 0),
  S(29, F.falling - 4, 'square', 'day', (api, lf, f) => {
    squareFall(api, f);
    api.chars([...crowd(f, 'look'), R([SQX + 5, 0, 1], PI - 0.4, { expr: 'shock', arms: 'up', nod: -0.4 }, f)], f);
    const s = statueAt(f); api.fx([{ kind: 'speed', pos: [s.pos[0] - 2, s.pos[1] + 5, s.pos[2]], size: 3, rot: PI / 2, alpha: 0.7 }]);
  }, G([SQX + 1, 0.9, 13], [SQX, 9, -6], [SQX + 1.4, 0.8, 12], [SQX, 8, -5], 60, 58, 4), 0),
  S(30, F.luckily - 2, 'square', 'day', (api, lf, f) => {
    squareFall(api, f);
    const up = sm(lf / 30) * 4;
    api.chars([{ kind: 'x2', pos: [SQX - 4, up, 4], ry: PI, pose: { fly: true, flyPitch: 0.2, arms: 'fly', expr: 'determined' } }, { kind: 'x6', pos: [SQX + 3.5, up * 0.9, 5], ry: PI, pose: { fly: true, flyPitch: 0.2, arms: 'fly', expr: 'determined' } },
      { kind: 'mia', pos: [SQX + 0.5, 1 + up * 1.1, 6], ry: PI, pose: { fly: true, flyPitch: 0.25, arms: 'fly', expr: 'determined' } }, { kind: 'dog', pos: [SQX + 1.3, 0.8 + up, 6.5], ry: PI },
      { kind: 'x10', pos: [SQX - 1.5, 0, 7], ry: PI, pose: { expr: 'determined', arms: 'cheer' } }, { kind: 'x4', pos: [SQX + 2, 0, 8], ry: PI, pose: { expr: 'determined', arms: 'hips' } }], f);
  }, G([SQX + 1.5, 0.6, 14.5], [SQX, 4, 2], [SQX + 1.2, 0.9, 13.4], [SQX, 6.5, 0], 56, 50, -4), 0),
  S(31, F.unluckily - 2, 'square', 'day', (api, lf, f) => {
    squareFall(api, f);
    const bonk = f >= F.panic; const k = sm((f - F.unluckily) / 18);
    api.chars([{ kind: 'x2', pos: [SQX - 2.2 + k * 1.6, 4.5, 3], ry: PI / 2, pose: { fly: true, arms: 'fly', expr: bonk ? 'shock' : 'determined', roll: bonk ? 0.5 : 0 } }, { kind: 'x6', pos: [SQX + 2.2 - k * 1.6, 4.5, 3], ry: -PI / 2, pose: { fly: true, arms: 'fly', expr: bonk ? 'shock' : 'determined', roll: bonk ? -0.5 : 0 } },
      { kind: 'mia', pos: [SQX + Math.sin(f * 0.2) * 2, 2.5, 5.5 + Math.cos(f * 0.2) * 1.2], ry: f * 0.2, pose: { fly: true, arms: 'up', expr: 'shock' } }, { kind: 'dog', pos: [SQX + Math.sin(f * 0.2 - 0.6) * 2, 2.3, 5.5 + Math.cos(f * 0.2 - 0.6) * 1.2], ry: f * 0.2 },
      { kind: 'x10', pos: [SQX - 3 + Math.sin(f * 0.25) * 0.8, 0, 7], ry: f * 0.25, pose: { expr: 'shock', step: f * 0.6, arms: 'up' } }, { kind: 'x4', pos: [SQX + 3 - Math.sin(f * 0.25) * 0.8, 0, 8], ry: -f * 0.25, pose: { expr: 'shock', step: f * 0.6, arms: 'cover' } },
      { kind: 'x9', pos: [SQX + 0.5, 0, 9], ry: PI, pose: { expr: 'shock', arms: 'cover', nod: 0.3 } }], f);
    api.fx(bonk && f < F.panic + 16 ? [{ kind: 'burst', pos: [SQX, 4.6, 3.1], size: 1.8, alpha: 1 - (f - F.panic) / 16 }, { kind: 'sweat', pos: [SQX + 1, 2.4, 9], size: 0.5, alpha: 1 }] : []);
  }, G([SQX + 0.5, 2.6, 15], [SQX, 3.5, 4], [SQX + 0.4, 2.8, 14], [SQX, 3.6, 4], 60, 50, 4), 4),
  S(32, F.theoPush - 2, 'square', 'day', (api, lf, f) => {
    squareFall(api, f); const s = statueAt(f);
    const sink = sm((f - F.sinks) / 20) * 0.55;
    const fire = f >= F.blazeFire;
    api.chars([{ kind: 'theo', pos: [SQX - 1.0, -sink, -2.0], ry: PI - 0.2, pose: { expr: 'grit', arms: 'lift', blink: false } },
      { kind: 'blaze', pos: BLAZE_UNDER, ry: PI - 0.6, pose: { expr: fire ? 'determined' : 'shock', arms: fire ? 'push' : 'cover', fireK: 2.0 } }], f);
    const fx = [];
    if (f >= F.sinks) fx.push({ kind: 'crack', pos: [SQX - 1.0, 0.05, -1.6], size: 2.2, alpha: 0.9 }, { kind: 'dust', pos: [SQX - 1.0, 0.3, -1.4], size: 1.8, alpha: cl(1 - (f - F.sinks) / 30) });
    if (fire) { for (let i = 0; i < 3; i++) fx.push({ kind: 'fire', pos: [BLAZE_UNDER[0] - 0.2 + i * 0.25, 2.2 + Math.sin(f * 0.6 + i) * 0.1, BLAZE_UNDER[2] - 0.4], size: 0.8, alpha: 0.95 }); fx.push({ kind: 'glow', pos: [s.pos[0], s.pos[1] + 0.2, s.pos[2] + 1.6], size: 3, alpha: cl((f - F.hot) / 10) * 0.8, add: true }); }
    if (f >= F.hot) fx.push({ kind: 'sweat', pos: [SQX - 0.6, 2.6, -1.6], size: 0.4, alpha: 1 });
    api.fx(fx);
  }, G([SQX + 3.5, 0.8, 4.5], [SQX - 0.2, 2.4, -3], [SQX + 3.0, 0.7, 3.6], [SQX - 0.2, 2.6, -3], 100, 46, -4), 6),
  S(33, F.novaGrab - 2, 'square', 'day', (api, lf, f) => {
    squareFall(api, f);
    const up = f >= F.novaGrab + 24 ? sm((f - F.novaGrab - 24) / 30) * 0.8 : 0;
    api.chars([R([SQX + 4.5, up, 1], -0.5, { expr: 'shock', arms: 'reach', lift: 0 }, f),
      { kind: 'nova', pos: [SQX + 5.3, 1.3 + up, 1.6 - (1 - cl(lf / 20)) * 4], ry: -2.2, pose: { fly: true, flyPitch: 0.7, arms: 'reach', expr: 'determined' } }, ...crowd(f - F.novaGrab, 'run').slice(0, 8)], f);
  }, G([SQX + 2.2, 1.4, 5.6], [SQX + 4.6, 1.6, 0.8], [SQX + 2.5, 1.6, 5.0], [SQX + 4.6, 1.9, 0.8], 80, 48, 4), 6),
  // the tap: Queen Pip at Raka's shoe (foreground: the cobbles), then her face, then Raka looks down
  S(34, F.tap - 2, 'square', 'day', (api, lf, f) => {
    squareFall(api, f);
    api.chars([R([SQX + 4.5, 0, 1], -0.5, { expr: 'shock', arms: 'down' }, f), { kind: 'pip', pos: [SQX + 4.5 - 0.06, 0.02, 1.32], ry: PI - 0.3, size: 0.07, tap: true, rear: f >= F.pip - 6, lookUp: true }], f);
  }, G([SQX + 4.9, 0.12, 2.1], [SQX + 4.45, 0.08, 1.2], [SQX + 4.82, 0.1, 1.95], [SQX + 4.45, 0.07, 1.2], 50, 40, 4, 0.01), 14),
  S(35, F.looking - 2, 'square', 'day', (api, lf, f) => {
    squareFall(api, f);
    api.chars([{ kind: 'pip', pos: [SQX + 4.44, 0.02, 1.3], ry: PI - 0.3, size: 0.09, rear: true, lookUp: true }], f);
  }, G([SQX + 4.3, 0.2, 0.92], [SQX + 4.44, 0.1, 1.3], [SQX + 4.32, 0.19, 0.95], [SQX + 4.44, 0.1, 1.3], 60, 36, 4, 0.005), 16),
  S(36, F.waiting - 4, 'square', 'day', (api, lf, f) => {
    squareFall(api, f);
    api.chars([R([SQX + 4.5, 0, 1], -0.5, { expr: f >= F.please ? 'whisper' : 'worried', bend: 0.25, nod: 0.45, lookY: 0.9, talk: f >= F.please && f < F.please + 14 }, f)], f);
  }, G([SQX + 3.85, 0.55, 2.2], [SQX + 4.5, 1.2, 1.0], [SQX + 3.9, 0.6, 2.1], [SQX + 4.5, 1.22, 1.0], 80, 40, -3), 6, { fo: 0.3 }),
  // ================================================================ REVEAL: the ground turns black
  S(37, F.black - 2, 'square', 'day', (api, lf, f) => {
    squareFall(api, f); antCarpet(api, f);
    api.chars([...crowd(f, 'look'), R([SQX + 4.5, 0, 1], -0.5, { expr: 'determined' }, f)], f);
  }, G([SQX + 2, 30, 24], [SQX, 0, 0], [SQX + 2, 33, 26], [SQX, 0, 0], 40, 54, 0), 0),
  S(38, F.every - 2, 'square', 'day', (api, lf, f) => {
    antCarpet(api, f);
    const cr = SOURCES[0]; api.ants.begin(); api.ants.patch(cr[0], 0.05, cr[1], 0.4 + lf * 0.05, 400, f, null, 2.2, 3); api.ants.end();
  }, G([SQX + 3.6, 0.6, 9.4], [SQX + 3, 0.05, 7], [SQX + 3.5, 0.7, 9.2], [SQX + 3, 0.05, 7], 30, 44, 4, 0.02), 10),
  S(39, F.drain - 2, 'square', 'day', (api, lf, f) => {
    antCarpet(api, f);
    api.ants.begin(); api.ants.patch(SQX - 6, 0.05, 4, 0.5 + lf * 0.06, 500, f, null, 2.2, 7); api.ants.end();
  }, G([SQX - 4.8, 1.0, 5.6], [SQX - 6, 0.05, 4], [SQX - 4.9, 1.1, 5.4], [SQX - 6, 0.05, 4], 30, 44, -4, 0.02), 10),
  S(40, F.lawn - 2, 'square', 'day', (api, lf, f) => {
    squareFall(api, f); antCarpet(api, f);
    api.chars(crowd(f, 'look'), f);
  }, GK([{ f: 0, pos: [SQX - 22, 2.5, 16], look: [SQX - 16, 0.5, 8], fov: 50 }, { f: F.antsW - F.lawn, pos: [SQX - 20, 6, 20], look: [SQX - 8, 1, 4], fov: 50 }, { f: F.billions - F.lawn + 26, pos: [SQX - 6, 34, 30], look: [SQX, 0, -2], fov: 58, roll: -3 }]), 0),
  S(41, F.stops - 2, 'square', 'day', (api, lf, f) => {
    squareFall(api, f); antCarpet(api, f);
    api.chars([{ kind: 'blaze', pos: BLAZE_UNDER, ry: PI - 0.4, pose: { expr: 'shock', arms: 'cover', nod: -0.3, fire: false } }, { kind: 'theo', pos: [SQX - 1.0, -0.55, -2.0], ry: PI - 0.2, pose: { expr: 'shock', arms: 'down' } }], f);
    api.ants.begin(); api.ants.patch(BLAZE_UNDER[0], 0.07, BLAZE_UNDER[2] + 1.2, 2.2, 700, f, null, 2.0, 11); api.ants.end();
    api.fx(f >= F.above && f < F.above + 20 ? [{ kind: 'excl', pos: [BLAZE_UNDER[0] + 1, 2.2, BLAZE_UNDER[2]], size: 0.7, alpha: 1 }] : []);
  }, G([SQX + 2.5, 1.45, -9.2], [SQX + 0.4, 1.5, -3.3], [SQX + 2.3, 1.4, -8.6], [SQX + 0.4, 1.7, -3.3], 60, 52, 4), 3, { fo: 0.3 }),
  S(42, F.gently - 2, 'square', 'day', (api, lf, f) => {
    squareFall(api, f); antCarpet(api, f);
    api.chars([...crowd(f, 'stunned', ['x4', 'x5', 'x10', 'x11']), { kind: 'blaze', pos: BLAZE_UNDER, ry: PI - 0.4, pose: { expr: 'shock', arms: 'down', fire: false } }, R([SQX + 8.5, 0, 4.5], -1.2, { expr: 'happy' }, f)], f);
    api.ants.begin(); const s = statueAt(f); api.ants.patch(s.pos[0], 0.07, s.pos[2] + 3, 3.2, 900, f, null, 2.0, 13); api.ants.end();
  }, G([SQX + 17, 7.5, 15], [SQX + 1.5, 3.6, -2.5], [SQX + 16, 5.8, 13.5], [SQX + 4.5, 2.4, 0.5], 130, 52, -4), 0),
  S(43, F.asked - 2, 'square', 'day', (api, lf, f) => {
    squareFall(api, f); antCarpet(api, f);
    api.chars([R([SQX + 8.5, 0, 4.5], -0.6, { expr: 'smile', arms: 'down' }, f), ...crowd(f, 'stunned', ['x0', 'x1', 'x2', 'x3', 'x4', 'x5', 'x11'])], f);
    api.ants.begin(); for (let r = 0; r < 4; r++) { const n = 60 + r * 30; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, rr = 0.9 + r * 0.35; api.ants.one(SQX + 8.5 + Math.cos(a) * rr, 0.07, 4.5 + Math.sin(a) * rr, Math.atan2(-Math.cos(a), -Math.sin(a)), 2.2); } } api.ants.end();
  }, G([SQX + 9.5, 1.2, 8.5], [SQX + 8.5, 1.0, 4.5], [SQX + 11, 7, 11], [SQX + 8.5, 0.6, 4.5], 80, 48, 4), 4),
  // ================================================================ "You see," real facts
  S(44, F.yousee - 2, 'panel', 'panel', (api, lf, f) => {
    const big = f >= F.million;
    api.setCounter(big ? '2,500,000' : f >= F.quad - 10 ? '20,000,000,000,000,000' : '...', big ? 'ANTS PER PERSON' : 'ANTS ON EARTH');
    api.PN.globe.rotation.y = f * 0.01;
    api.ants.begin(); for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2 + f * 0.01; api.ants.one(P - 4.2 + Math.cos(a) * 2.25, 3.6 + Math.sin(a) * 2.25, 0.3, PI / 2, 4, -a); } api.ants.end();
  }, G([P - 0.4, 5.6, 18.5], [P - 0.4, 5.8, 0], [P - 0.3, 5.7, 17], [P - 0.3, 6.0, 0], 140, 50, -3), 0),
  S(45, F.outweigh - 2, 'panel', 'panel', (api, lf, f) => {
    const tip = sm((f - F.outweigh - 20) / 50) * 0.26 + (f >= F.combined ? Math.sin((f - F.combined) * 0.6) * 0.04 * Math.max(0, 1 - (f - F.combined) / 20) : 0);
    api.PN.beam.rotation.z = -tip; for (const p of api.PN.pans) p.hang.rotation.z = tip;
    api.setCounter('ANTS > BIRDS + MAMMALS', 'WILD ONES, COMBINED');
  }, G([P + 1.4, 4.8, 20], [P + 1.4, 4.8, 0], [P + 1.4, 4.8, 18.5], [P + 1.4, 4.6, 0], 150, 50, 4), 0),
  S(46, F.share - 2, 'square', 'day', (api, lf, f) => {
    squareFall(api, f); antCarpet(api, f);
    api.chars([R([SQX + 8.5, 0, 4.5], 0.4, { expr: 'happy', arms: 'wave', wave: lf / 3 }, f)], f);
    api.ants.begin(); api.ants.patch(SQX + 8.5, 0.07, 6.0, 2.4, 900, f, [SQX + 8.5, 4.5], 2.2, 17); api.ants.end();
  }, G([SQX + 8.0, 0.35, 9.5], [SQX + 8.5, 1.1, 4.5], [SQX + 8.1, 0.45, 8.8], [SQX + 8.5, 1.2, 4.5], 60, 46, -4), 6),
  // ================================================================ CALLBACKS: every clue explained
  S(47, F.pencil2 - 2, 'cls', 'night', (api, lf, f) => {
    const t = cl(lf / 80); const path = [[K + 6.5, 0.01, 3.0], [K + 5.5, 0.01, 1.62], [K + 5.45, 1.19, 1.6], [K + 5.0, 1.22, 1.1]];
    const seg = t < 0.4 ? 0 : t < 0.75 ? 1 : 2; const k = seg === 0 ? t / 0.4 : seg === 1 ? (t - 0.4) / 0.35 : (t - 0.75) / 0.25; const pp = L3(path[seg], path[seg + 1], k);
    api.CLS.pencil.position.set(pp[0], pp[1] + 0.03, pp[2]); api.CLS.pencil.rotation.set(0, -0.66, seg === 1 ? PI / 2 : 0); // broadside to the camera
    api.ants.begin(); for (let i = 0; i < 10; i++) api.ants.one(pp[0] - 0.15 + i * 0.035, pp[1], pp[2], 0.6, 0.9, seg === 1 ? -PI / 2 : 0); api.ants.line(path, 30, f, 0.006, 0.9); api.ants.end();
    api.fx([{ kind: 'zzz', pos: [K + 4, 2.8, 1], size: 0.6, alpha: 0.8 }]);
  }, G([K + 6.7, 0.75, 0.5], [K + 5.7, 0.4, 1.8], [K + 6.4, 1.3, 0.45], [K + 5.15, 1.1, 1.25], 80, 42, 4), 4),
  S(48, F.laces2 - 2, 'hall', 'night', (api, lf, f) => {
    api.chars([{ kind: 'blaze', pos: [H - 1.8, 0, 0.2], ry: -2.3, pose: { expr: 'angry', step: 0.4, arms: 'palms', knot: f >= F.night, fire: false } }], f);
    api.ants.begin(); for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2 + f * 0.08; api.ants.one(H - 1.85 + Math.cos(a) * 0.22, 0.02 + (i % 3) * 0.04, 0.55 + Math.sin(a) * 0.12, a + PI / 2, 0.9); } api.ants.end();
    api.fx(f >= F.night ? [{ kind: 'sparkle', pos: [H - 1.75, 0.3, 0.75], size: 0.3, alpha: 1 }] : []);
  }, G([H - 0.7, 0.3, 1.9], [H - 1.8, 0.12, 0.5], [H - 0.8, 0.28, 1.7], [H - 1.8, 0.12, 0.5], 60, 40, -4, 0.02), 6),
  S(49, F.crumbs2 - 2, 'cafe', 'indoor', (api, lf, f) => {
    api.ants.begin(); api.ants.line([[C + 13.2, 0.01, 8.3], [C + 14.6, 0.01, 8.8], [C + 15.75, 0.01, 9.2]], 22, f, 0.01, 1.2, 0.0); api.ants.end();
    const fx = []; for (let i = 0; i < 9; i++) { const t = ((f * 0.01 + i / 9 * 2.9) % 2.9) / 2.9; fx.push({ kind: 'sparkle', pos: [C + 13.2 + 2.55 * t, 0.08, 8.3 + 0.9 * t], size: 0.1, alpha: 0.95 }); }
    if (f >= F.payday) fx.push({ kind: 'heartB', pos: [C + 15.6, 0.7, 9.0], size: 0.4, alpha: 1 });
    api.fx(fx);
  }, G([C + 14.0, 0.4, 10.6], [C + 15.4, 0.1, 9.0], [C + 14.2, 0.35, 10.3], [C + 15.5, 0.1, 9.05], 60, 40, 4, 0.02), 10),
  S(50, F.hill2 - 2, 'town', 'day', (api, lf, f) => {
    api.ants.begin(); api.ants.patch(38.5, 0.04, -10.5, 1.0, 50, f, null, 0.9); api.ants.line([[37.6, 0.04, -9.6], [38.3, 0.3, -10.3], [38.4, 0.55, -10.45]], 14, f, 0.004, 0.9); api.ants.end();
    api.fx(f >= F.them ? [{ kind: 'thumb', pos: [38.8, 1.25, -10.2], size: 0.55 * sm((f - F.them) / 8), alpha: 1 }] : []);
  }, G([39.8, 0.7, -8.4], [38.5, 0.45, -10.5], [39.5, 0.6, -8.8], [38.5, 0.4, -10.5], 90, 40, -4), 10),
  S(51, F.fine - 4, 'town', 'day', (api, lf, f) => {
    api.chars([R([39.9, 0, -8.9], -2.45, { expr: 'happy', bend: 0.15, lookY: 0.4, arms: 'down' }, f)], f);
  }, G([38.9, 1.2, -10.1], [39.9, 1.25, -8.9], [39.0, 1.2, -10.0], [39.9, 1.25, -8.9], 40, 40, 4), 10),
  // ================================================================ PAYOFF: Blaze's thanks, the board, Queen Pip on the badge
  S(52, F.look - 2, 'square', 'day', (api, lf, f) => {
    squareFall(api, f); antCarpet(api, f);
    const shoes = f >= F.shoes;
    api.chars([{ kind: 'blaze', pos: [SQX + 7.2, 0, 3.2], ry: 0.9, pose: { expr: shoes ? 'worried' : 'shock', nod: shoes ? 0.55 : 0.3, lookY: shoes ? 1 : 0.6, arms: 'down', fire: false, knot: false } }, R([SQX + 8.5, 0, 4.5], -2.3, { expr: 'neutral' }, f)], f);
  }, G([SQX + 9.4, 1.4, 2.2], [SQX + 7.3, 1.3, 3.3], [SQX + 9.2, 1.3, 2.4], [SQX + 7.3, 1.2, 3.3], 70, 40, -4), 5, { fo: 0.3 }),
  S(53, F.thanks - 2, 'square', 'day', (api, lf, f) => {
    squareFall(api, f); antCarpet(api, f);
    const bow = f >= F.thx - 4;
    api.chars([{ kind: 'blaze', pos: [SQX + 7.2, 0, 3.2], ry: 0.9, pose: { expr: bow ? 'smile' : 'worried', talk: f < F.thx + 12, arms: bow ? 'bow' : 'down', bend: bow ? 0.55 : 0, fire: false } }, R([SQX + 8.5, 0, 4.5], -2.3, { expr: bow ? 'happy' : 'neutral' }, f)], f);
  }, G([SQX + 10.4, 1.3, 5.6], [SQX + 7.6, 1.3, 3.6], [SQX + 10.1, 1.25, 5.3], [SQX + 7.6, 1.25, 3.6], 60, 40, 4), 8),
  S(54, F.morning2 - 2, 'town', 'day', (api, lf, f) => {
    api.chars([R(boardPt(0, 3.2, -0.6), PI + 0.25, { expr: 'happy', lookY: 0.6, nod: -0.3, arms: 'hips' }, f), ...townKids(f)], f);
  }, G(boardPt(2.2, 11.0, 0.8), boardPt(3.9, 0, 0), boardPt(2.3, 9.6, 0.4), boardPt(3.6, 0, 0), 60, 44, -4), 4),
  S(55, F.climbs - 2, 'town', 'day', (api, lf, f) => {
    const rp = [-3.6, 0, -4.2], ry = -0.35; const b = badgeAt(rp, ry);
    const t = sm(lf / (F.badge - F.climbs + 6)); const pp = [b[0] + Math.sin(ry) * 0.03, lerp(0.5, b[1] - 0.02, t), b[2] + Math.cos(ry) * 0.03];
    api.chars([R(rp, ry, { expr: 'happy', nod: 0.35, lookY: 0.8, arms: 'down' }, f), { kind: 'pip', pos: pp, ry: ry + PI, pitch: t < 0.98 ? -PI / 2 : 0, size: 0.035, walk: t < 0.98, wave: t >= 0.98 }], f);
  }, G(rpOff(-3.6, -4.2, -0.35, 0.95, 0.85), [-3.6 + Math.sin(-0.35) * 0.17, 0.78, -4.2 + Math.cos(-0.35) * 0.17], rpOff(-3.6, -4.2, -0.35, 0.8, 0.86), [-3.6 + Math.sin(-0.35) * 0.17, 0.8, -4.2 + Math.cos(-0.35) * 0.17], 60, 38, 3, 0.02), 12),
  S(56, F.final - 2, 'town', 'day', (api, lf, f) => {
    const rp = [-3.6, 0, -4.2], ry = -0.35; const b = badgeAt(rp, ry);
    api.chars([R(rp, ry, { expr: 'happy', talk: f < F.friends + 10, arms: 'hips' }, f), { kind: 'pip', pos: [b[0] + Math.sin(ry) * 0.03, b[1] - 0.02, b[2] + Math.cos(ry) * 0.03], ry: ry, size: 0.035, wave: true }, ...townKids(f)], f);
    api.ants.begin(); for (let i = 0; i < 160; i++) { const a = i / 160 * PI * 2; api.ants.one(rp[0] + Math.cos(a) * 1.1, 0.03, rp[2] + Math.sin(a) * 1.1, a + PI / 2, 1.6); } api.ants.end();
  }, GK([{ f: 0, pos: rpOffA(-3.6, -4.2, -0.35, 1.5, 1.2), look: [-3.6, 1.15, -4.2], fov: 40 }, { f: 66, pos: rpOffA(-3.6, -4.2, -0.35, 4.5, 2.6), look: [-3.6, 0.9, -4.2], fov: 44, roll: -3 }]), 6),
];
function rpOff(x, z, ry, d, y) { return [x + Math.sin(ry) * d, y, z + Math.cos(ry) * d]; }
function rpOffA(x, z, ry, d, y) { return [x + Math.sin(ry) * d, y, z + Math.cos(ry) * d]; }

export const SHOTS = SHOTDEFS.map((s, i) => ({ ...s, b: i + 1 < SHOTDEFS.length ? SHOTDEFS[i + 1].a : TOTAL }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const layersAt = (f) => {
  for (const s of SHOTS) { const x = s.xfade; if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }]; }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
export const dofAt = (id) => ({ cInf: SHOTS[id - 1].dof, fo: SHOTS[id - 1].fo || 0 }); // fo: metres the focus sits in front of the look point (faces)
export function poseShot(api, id, f, cam) {
  const s = SHOTS[id - 1]; const lf = f - s.a;
  api.set(s.set); api.reset(); api.CAFE.sGroup.position.y = 5.4;
  const blz = api.cast.people.blaze.props.tray; blz.scale.set(1, 1, 1); blz.rotation.set(0, 0, 0);
  const c = s.cam(lf, f);
  cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.fov = c.fov || 40;
  if (c.roll) cam.rotateZ(c.roll * Math.PI / 180);
  const k = kick(f); if (k) { cam.position.x += k * 0.12; cam.rotateZ(k * 0.012); }
  cam.near = c.near || 0.12; cam.far = 3000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  api.frame(f); api.fx([]);
  s.setup(api, lf, f);
  const grade = api.setLight(s.light, c.look);
  return { look: c.look, grade };
}
export const EVENTS = { TOTAL, FLASHES, KICKS, F, shots: SHOTS.map((s) => ({ id: s.id, a: s.a, b: s.b, set: s.set, light: s.light, xfade: s.xfade || 0 })) };
