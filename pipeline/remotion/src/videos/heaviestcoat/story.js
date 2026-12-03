// Timeline of "In This Town #2: The Heaviest Coat", timed to the voice words (words.json). Skill grammar: a new shot
// every 2-4 s, smootherstep glides, every hold creeps, 4-4.6 deg rolls, flip kicks on impacts, DOF per beat,
// reactions land 0-3 frames before their word. Every pebble drop is a magic moment: gold flash + kick.
import WORDS from './words.json';

export const FPS = 30;
export const TOTAL = Math.round(WORDS.dur * FPS);
const words = WORDS.words;
const lineStart = (li) => Math.round(words.find((w) => w.line === li).s * FPS);
export const W = (li, re, lead = 2, nth = 0) => { const ws = words.filter((x) => x.line === li && re.test(x.w)); const w = ws[nth] || ws[0]; return Math.round((w ? w.s : words.find((x) => x.line === li).s) * FPS) - lead; };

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
const G = (p0, l0, p1, l1, d = 60, fov = 40, roll = 4) => (lf) => glide([{ f: 0, pos: p0, look: l0, fov }, { f: d, pos: p1, look: l1 || l0, fov, roll }], lf);
const blink = (f, off = 0) => ((f + off * 30) % 67) < 4;
const H = 200; // home x
const PI = Math.PI;

const F = {
  pebble: W(0, /pebble/), pocket: W(0, /pocket/),
  hw: lineStart(1), clack1: W(1, /Clack/, 0),
  sick: lineStart(2), clack2a: W(2, /Clack/, 0), clack2b: W(2, /clack/, 0, 1),
  mayor: lineStart(3), barrow: W(3, /wheelbarrow/), trousers: W(3, /trousers/),
  raka: lineStart(4), twelve: W(4, /twelve/), three: W(4, /Three/), broc: W(4, /broccoli/),
  dad: lineStart(5), kampung: W(5, /whole/),
  why: lineStart(6), coat: W(6, /coat/), hook: W(6, /hook/),
  both: lineStart(7), full: W(7, /Full/), swing: W(7, /doesn't/),
  watch: lineStart(8),
  walks: lineStart(9), uphill: W(9, /like/),
  late: lineStart(10), after: W(10, /after/),
  plate: lineStart(11), clean: W(11, /clean/),
  table: lineStart(12), clack3: W(12, /clack/, 0),
  wati: lineStart(13), tea: W(13, /only/),
  payday: lineStart(14), stops: W(14, /clacking/),
  list: lineStart(15), debt: W(15, /secret/), family: W(15, /second/), spy: W(15, /spy/),
  hide: lineStart(16),
  scoops: lineStart(17), mine: W(17, /Mine/),
  empty: lineStart(18),
  nisa: lineStart(19),
  smiles: lineStart(20), ate: W(20, /already/),
  clack4: W(21, /Clack/, 0),
  lie: lineStart(22), only: W(22, /only/),
  r1: lineStart(23), r2: lineStart(24), r3: lineStart(25), r4: lineStart(26),
  every: lineStart(27), dinner: W(27, /dinner/),
  push: lineStart(28), half: W(28, /half/),
  full2: lineStart(29), clack5: W(29, /Clack/, 0),
  last: lineStart(30), quiet: W(30, /quiet/),
};
const GOLD = '#fff1b8';
export const FLASHES = [[F.pocket - 4, GOLD], [F.clack1, GOLD], [F.clack2a, GOLD], [F.clack2b, GOLD], [F.clack3, GOLD], [F.clack4, '#ffe08a'], [F.clack5, GOLD]];
export const KICKS = [F.clack1, F.clack2a, F.clack2b, F.trousers, F.swing, F.clack3, F.clack4, F.clack5];
const kick = (f) => { for (const k of KICKS) { const d = f - k; if (d >= 0 && d < 7) return (d % 2 ? -1 : 1) * (1 - d / 7); } return 0; };

// pocket position for a character spec: side -1 / 1, coat pockets sit a bit higher
const SC = { raka: 0.74, dad: 1.0, nisa: 0.6, dodi: 0.7, beni: 1.0, mayor: 1.05 };
function pocketOf(c, side = 1, coat = false) {
  const s = SC[c.kind] || 1, ry = c.ry || 0; const base = (c.pose && c.pose.sit) ? c.pose.sit : 1.82 * s;
  const lx = side * 0.42 * s, lz = (coat ? 0.62 : 0.4) * s + (c.pose && c.pose.sit ? 0.2 : 0);
  return [c.pos[0] + Math.cos(ry) * lx + Math.sin(ry) * lz, base - (coat ? 0.25 : 0.2) * s, c.pos[2] - Math.sin(ry) * lx + Math.cos(ry) * lz];
}
// a pebble falls from above into a pocket, landing at frame `at` with a flash
function drop(f, at, p, h = 3, size = 1) {
  const out = []; const d = f - at;
  if (d >= -8 && d < 0) { const k = (d + 8) / 8; out.push({ kind: 'pebble', pos: [p[0], p[1] + h * (1 - k * k), p[2] + 0.1], rot: f * 0.5, size }); }
  if (d >= 0 && d < 10) { out.push({ kind: 'flash', pos: [p[0], p[1], p[2] + 0.3], size: (1.2 + d * 0.15) * size * (1 - d / 14), alpha: 1 - d / 10 }); if (d < 6) out.push({ kind: 'sparkle', pos: [p[0] + 0.5 * size, p[1] + 0.6 * size, p[2] + 0.35], size: 0.6 * size, rot: f / 4 }); }
  return out;
}
const walkStep = (f, sp = 0.3) => f * sp;

// home actors
const DAD_SEAT = (pose = {}) => ({ kind: 'dad', pos: [H, 0, -4.0], h: 0, pose: { sit: 1.1, arms: 'table', ...pose } });
const RAKA_SEAT = (pose = {}) => ({ kind: 'raka', pos: [H - 3.4, 0, -1.2], ry: PI / 2, pose: { sit: 1.3, arms: 'table', ...pose } });
const NISA_SEAT = (pose = {}) => ({ kind: 'nisa', pos: [H + 3.4, 0, -1.2], ry: -PI / 2, pose: { sit: 1.45, arms: 'table', ...pose } });

const S = (id, a, set, light, setup, cam, dof = 0, extra = {}) => ({ id, a, set, light, setup, cam, dof, ...extra });
const SHOTDEFS = [
  // ---------------------------------------------------------------- RULE
  // 1 wide over the bright kampung, glide down to Raka on his street
  S(1, 0, 'town', 'day', (api, lf, f) => {
    api.chars([{ kind: 'raka', pos: [1.2, 0, -2.2], pose: { expr: 'smile', blink: blink(f), arms: 'down' } }, { kind: 'beni', pos: [-8, 0, 1.0], ry: 0.6, pose: { expr: 'happy', step: walkStep(f), blink: blink(f, 1) } }], f);
    api.fx([]);
  }, G([14, 18, 26], [0, 2, -6], [3.6, 3.6, 7.0], [1.2, 2.4, -2.2], 70, 44, -4), 0),
  // 2 a pebble drops into Raka's pocket (the rule firing)
  S(2, F.pebble - 14, 'town', 'day', (api, lf, f) => {
    const c = { kind: 'raka', pos: [1.2, 0, -2.2], pose: { expr: f >= F.pocket - 4 ? 'shock' : 'neutral', blink: false, look: f >= F.pocket - 2 ? 0 : 0 } };
    api.chars([c], f);
    api.fx(drop(f, F.pocket - 4, pocketOf(c, 1), 3, 0.9));
  }, G([3.2, 2.6, 5.0], [1.3, 2.0, -2.2], [2.9, 2.4, 4.0], [1.3, 1.9, -2.2], 40, 40, 4), 10),
  // ---------------------------------------------------------------- PROOF x3
  // 3 "I did my homework." Clack. (Dodi at the school gate, the teacher waiting)
  S(3, F.hw - 4, 'town', 'day', (api, lf, f) => {
    const hit = f >= F.clack1; const c = { kind: 'dodi', pos: [-31.0, 0, 0.4], ry: 0.7, pose: { expr: hit ? 'shock' : 'smug', talk: f < F.clack1 - 4, arms: hit ? 'up' : 'down', blink: false } };
    api.chars([c, { kind: 'guru', pos: [-28.2, 0, 1.0], ry: -0.9, pose: { expr: hit ? 'stern' : 'neutral', arms: 'fists', blink: blink(f, 0.5) } }], f);
    api.fx(drop(f, F.clack1, pocketOf(c, 1), 3, 0.8));
  }, G([-30.8, 3.2, 10.5], [-29.6, 2.4, 0.2], [-30.6, 3.0, 9.0], [-29.6, 2.4, 0.2], 50, 42, -4), 6),
  // 4 "I'm sick today, boss." Clack, clack. (Om Beni on a beach chair)
  S(4, F.sick - 4, 'town', 'day', (api, lf, f) => {
    const c = { kind: 'beni', pos: [34, 0, 5.6], pose: { sit: 1.0, bend: -0.45, expr: f >= F.clack2a ? 'shock' : 'happy', talk: f < F.clack2a - 3, arms: 'phone', prop: 'phone', blink: false } };
    api.chars([c], f);
    api.fx([...drop(f, F.clack2a, pocketOf(c, 1), 3, 0.9), ...drop(f, F.clack2b, pocketOf(c, -1), 3, 0.9)]);
  }, G([36.5, 3.0, 13.5], [34.2, 1.9, 5.6], [36.0, 2.8, 12.2], [34.2, 1.9, 5.6], 50, 40, 4), 8),
  // 5 the mayor ... (close, proud)
  S(5, F.mayor - 4, 'town', 'day', (api, lf, f) => {
    api.barrow.visible = true; api.barrow.position.set(0, 0, -25.4 + lf * 0.012);
    api.chars([{ kind: 'mayor', pos: [0, 0, -28.3 + lf * 0.012], pose: { expr: 'smug', arms: 'push', step: walkStep(f, 0.12), blink: blink(f) } }], f);
    api.fx([]);
  }, G([1.4, 5.0, -21.5], [0, 4.8, -28], [1.2, 4.9, -22.2], [0, 4.8, -28], 40, 36, -4), 10),
  // 6 ... needs a wheelbarrow for his trousers (pull back)
  S(6, F.barrow - 2, 'town', 'day', (api, lf, f) => {
    const z = -25.4 + (lf + 40) * 0.012; api.barrow.visible = true; api.barrow.position.set(0, 0, z);
    api.chars([{ kind: 'mayor', pos: [0, 0, z - 2.9], pose: { expr: f >= F.trousers ? 'happy' : 'smug', arms: 'push', step: walkStep(f, 0.12), blink: blink(f) } }, { kind: 'dodi', pos: [5.5, 0, -19], ry: -0.6, pose: { expr: 'shock', arms: 'up' } }], f);
    api.fx(f >= F.trousers && f < F.trousers + 14 ? [{ kind: 'sparkle', pos: [0.8, 2.6, z + 0.6], size: 1.1, rot: f / 5 }] : []);
  }, G([4.6, 3.4, -15.5], [0, 2.4, -26], [6.8, 4.2, -12.5], [0, 2.8, -26.5], 50, 44, 4), 0),
  // ---------------------------------------------------------------- ME
  // 7 I'm Raka. I'm twelve. (waving in front of house No. 7)
  S(7, F.raka - 4, 'town', 'day', (api, lf, f) => {
    api.chars([{ kind: 'raka', pos: [0.6, 0, -3.2], pose: { expr: 'happy', arms: 'wave', wave: f / 3, blink: blink(f) } }], f);
    api.fx([]);
  }, G([1.6, 3.0, 5.4], [0.6, 2.6, -3.4], [1.4, 2.9, 4.2], [0.6, 2.6, -3.4], 60, 42, -4), 8),
  // 8 three pebbles, all about broccoli (at the table, broccoli on the plate)
  S(8, F.three - 3, 'home', 'indoorDay', (api, lf, f) => {
    api.plates.raka.set(1); api.broc.visible = true;
    api.chars([RAKA_SEAT({ expr: f >= F.broc ? 'sad' : 'smug', arms: f >= F.broc ? 'table' : 'give', prop: f >= F.broc ? null : 'pebbles', blink: blink(f) })], f);
    api.fx(f >= F.broc ? [{ kind: 'sweat', pos: [H - 3.0, 3.9, -0.5], size: 0.45 }] : []);
  }, G([H - 0.4, 4.0, 3.8], [H - 2.4, 2.6, -1.0], [H - 0.6, 3.8, 3.2], [H - 2.4, 2.6, -1.0], 60, 42, 4), 12),
  // ---------------------------------------------------------------- THE ANOMALY
  // 9 My dad never lies (Dad on the doorstep in his work coat)
  S(9, F.dad - 4, 'town', 'day', (api, lf, f) => {
    api.chars([{ kind: 'dad', pos: [0, 0.5, -4.6], pose: { expr: 'smile', bulge: 1, blink: blink(f) } }, { kind: 'raka', pos: [-1.9, 0, -3.2], ry: 0.4, pose: { expr: 'happy', blink: blink(f, 1) } }], f);
    api.fx([]);
  }, G([2.0, 4.2, 6.0], [0, 3.8, -4.6], [1.6, 4.1, 4.8], [0, 3.8, -4.6], 60, 40, 4), 10),
  // 10 The whole kampung says so (neighbours nodding)
  S(10, F.kampung - 3, 'town', 'day', (api, lf, f) => {
    const nod = Math.sin(f / 3) * 0.12;
    api.chars([{ kind: 'dad', pos: [0, 0.5, -4.6], pose: { expr: 'smile', blink: blink(f) } }, { kind: 'wati', pos: [-2.6, 0, 0.8], ry: 0.5, pose: { expr: 'happy', nod, arms: 'wave', wave: f / 3 } }, { kind: 'guru', pos: [2.6, 0, 0.6], ry: -0.5, pose: { expr: 'smile', nod } }, { kind: 'beni', pos: [1.8, 0, 3.6], ry: -0.4, pose: { expr: 'happy', nod, arms: 'up' } }, { kind: 'dodi', pos: [-1.4, 0, 4.2], ry: 0.4, pose: { expr: 'happy', nod } }], f);
    api.fx([]);
  }, G([0.4, 7.5, 16.5], [0.2, 2.2, -1], [0.3, 6.8, 14.8], [0.2, 2.2, -1], 50, 46, -4), 0),
  // 11 So why can't I lift his work coat off the hook? (inside, the coat on its hook)
  S(11, F.why - 3, 'home', 'indoorDay', (api, lf, f) => {
    api.chars([{ kind: 'raka', pos: [H - 4.5, 0, -3.6], ry: -0.7, pose: { expr: f >= F.coat ? 'worried' : 'neutral', look: 0, blink: blink(f) } }], f);
    api.fx(f >= F.hook ? [{ kind: 'question', pos: [H - 4.2, 4.3, -3.0], size: 0.9 + 0.06 * Math.sin(f / 2) }] : []);
  }, G([H - 2.4, 3.4, 3.4], [H - 5.4, 3.4, -5], [H - 3.6, 3.8, 0.6], [H - 6.0, 3.6, -5.4], 60, 42, -4), 8),
  // 12 Both hands. Full weight. (Raka hanging off the coat)
  S(12, F.both - 3, 'home', 'indoorDay', (api, lf, f) => {
    const hang = f >= F.full ? 0.5 : 0.15;
    api.chars([{ kind: 'raka', pos: [H - 6.2, 0, -4.3], pose: { expr: 'strain', arms: 'lift', lift: hang, blink: false } }], f);
    api.fx(f >= F.full ? [{ kind: 'sweat', pos: [H - 5.2, 4.0, -3.6], size: 0.5 }, { kind: 'sweat', pos: [H - 7.2, 3.8, -3.6], size: 0.4 }] : []);
  }, G([H - 5.0, 2.6, 2.4], [H - 6.2, 3.0, -4.6], [H - 5.2, 2.4, 1.8], [H - 6.2, 3.0, -4.6], 50, 44, 4), 10),
  // 13 It doesn't even swing (close on the hook and bulging pockets)
  S(13, F.swing - 4, 'home', 'indoorDay', (api, lf, f) => {
    api.chars([{ kind: 'raka', pos: [H - 6.2, 0, -4.3], pose: { expr: 'shock', arms: 'lift', lift: 0.55 + 0.03 * Math.sin(f), blink: false } }], f);
    api.fx([]);
  }, G([H - 4.4, 5.6, -1.6], [H - 6.2, 4.6, -5.4], [H - 4.6, 5.5, -2.1], [H - 6.2, 4.6, -5.4], 40, 40, -4.4), 6),
  // ---------------------------------------------------------------- CLUES
  // 14 So I start watching him (Raka behind a lamp post at dusk, notebook)
  S(14, F.watch - 3, 'town', 'dusk', (api, lf, f) => {
    api.chars([{ kind: 'raka', pos: [10.5, 0, -3.4], ry: -0.5, pose: { expr: 'smug', arms: 'hold', prop: 'paper', blink: blink(f) } }], f);
    api.fx([]);
  }, G([13.2, 3.0, 2.4], [10.2, 2.6, -3.6], [12.8, 2.9, 1.4], [10.2, 2.6, -3.6], 40, 40, 4), 10),
  // 15 CLUE 1: Dad walks home bent over, coat hanging low
  S(15, F.walks - 3, 'town', 'dusk', (api, lf, f) => {
    const x = 16 - lf * 0.05;
    api.chars([{ kind: 'dad', pos: [x, 0, 0.6], ry: -PI / 2 + 0.25, pose: { expr: 'sad', bend: 0.45, nod: 0.2, step: walkStep(f, 0.2), bulge: 1.3, blink: blink(f) } }], f);
    api.fx([]);
  }, (lf) => { const x = 16 - lf * 0.05; return glide([{ f: 0, pos: [x - 7.5, 3.0, 7.5], look: [x, 2.8, 0.4], fov: 40 }, { f: 60, pos: [x - 7.0, 2.8, 6.6], look: [x - 0.4, 2.8, 0.4], fov: 40, roll: -4 }], lf); }, 12),
  // 16 ... like the street goes uphill (low angle, feet dragging)
  S(16, F.uphill - 3, 'town', 'dusk', (api, lf, f) => {
    const x = 12.2 - lf * 0.04;
    api.chars([{ kind: 'dad', pos: [x, 0, 0.6], ry: -PI / 2 + 0.5, pose: { expr: 'sad', bend: 0.55, nod: 0.25, step: walkStep(f, 0.16), bulge: 1.3, blink: blink(f) } }], f);
    api.fx([]);
  }, (lf) => { const x = 12.2 - lf * 0.04; return glide([{ f: 0, pos: [x - 6.0, 1.0, 5.0], look: [x, 2.8, 0.6], fov: 46, roll: 4 }, { f: 50, pos: [x - 5.6, 1.0, 4.6], look: [x, 2.9, 0.6], fov: 46, roll: 4.4 }], lf); }, 0),
  // 17 CLUE 2a: he gets home after dinner (kids eating, Dad in the doorway, clock 9)
  S(17, F.late - 3, 'home', 'indoor', (api, lf, f) => {
    api.setClock(9, 10); api.plates.raka.set(0.6); api.plates.nisa.set(0.6); api.fdoor.rotation.y = f >= F.after - 10 ? 1.2 * sm((f - F.after + 10) / 12) : 0;
    const L = [RAKA_SEAT({ expr: 'chew', arms: 'eat', blink: blink(f), look: f >= F.after ? -0.7 : 0 }), NISA_SEAT({ expr: 'happy', arms: 'eat', blink: blink(f, 1) })];
    if (f >= F.after - 6) L.push({ kind: 'dad', pos: [H - 8.0, 0, -1.6], ry: PI / 2 - 0.5, pose: { expr: 'smile', bend: 0.3, bulge: 1.3, blink: blink(f) } });
    api.chars(L, f); api.fx([]);
  }, G([H + 2.2, 5.0, 9.6], [H - 4.2, 2.8, -1.4], [H + 1.6, 4.8, 8.6], [H - 4.6, 2.8, -1.4], 60, 50, -4), 0, { xfade: 8 }),
  // 18 CLUE 2b: his plate is always clean already
  S(18, F.plate - 3, 'home', 'indoor', (api, lf, f) => {
    api.plates.dad.set(0, false);
    api.chars([DAD_SEAT({ expr: 'smile', arms: 'down', bulge: 1.3, blink: blink(f) })], f);
    api.fx(f >= F.clean ? [{ kind: 'sparkle', pos: [H + 0.5, 2.4, -1.6], size: 0.5 + 0.1 * Math.sin(f / 2), rot: f / 6 }] : []);
  }, G([H + 0.6, 3.2, 1.6], [H, 2.2, -1.9], [H + 0.5, 3.0, 1.2], [H, 2.4, -2.2], 50, 40, 4), 10),
  // 19 CLUE 3: at the table, something in his coat goes clack
  S(19, F.table - 3, 'home', 'indoor', (api, lf, f) => {
    api.plates.raka.set(0.5); api.plates.nisa.set(0.5);
    const d = DAD_SEAT({ expr: f >= F.clack3 ? 'smile' : 'smile', arms: 'down', bulge: 1.3, blink: blink(f) });
    api.chars([d, RAKA_SEAT({ expr: f >= F.clack3 ? 'shock' : 'chew', arms: 'eat', look: f >= F.clack3 + 2 ? -0.5 : 0, blink: false }), NISA_SEAT({ expr: 'happy', arms: 'eat' })], f);
    api.fx(drop(f, F.clack3, pocketOf(d, 1, true), 1.4, 0.7));
  }, G([H + 3.2, 1.6, -2.75], [H + 0.3, 1.25, -3.6], [H + 3.0, 1.55, -2.8], [H + 0.3, 1.2, -3.6], 60, 46, -4), 10),
  // 20 CLUE 4: Bu Wati at the warung says he only ever buys tea
  S(20, F.wati - 3, 'town', 'day', (api, lf, f) => {
    api.chars([{ kind: 'wati', pos: [18, 0, 7.4], ry: PI, pose: { expr: 'smile', talk: true, arms: f >= F.tea ? 'give' : 'down', prop: f >= F.tea ? 'tea' : null, blink: blink(f) } }, { kind: 'raka', pos: [16.6, 0, 3.2], ry: PI - 0.4, pose: { expr: 'neutral', blink: blink(f, 1) } }], f);
    api.fx([]);
  }, G([20.6, 3.8, -0.4], [17.6, 3.7, 7.0], [20.2, 3.8, 0.6], [17.6, 3.7, 7.0], 70, 42, 4), 8),
  // 21 CLUE 5: payday week, the rice jar full, the clacking stops (calendar, then Dad eating)
  S(21, F.payday - 3, 'home', 'indoor', (api, lf, f) => {
    api.setJar(1);
    api.chars([], f);
    api.fx(lf > 18 ? [{ kind: 'sparkle', pos: [H + 6.4, 4.2, -4.6], size: 0.6, rot: f / 6 }] : []);
  }, G([H + 4.4, 4.0, -0.6], [H + 5.6, 3.8, -5.6], [H + 4.6, 3.6, -1.6], [H + 6.2, 3.2, -5.6], 40, 42, -4), 8),
  S(22, F.stops - 4, 'home', 'indoor', (api, lf, f) => {
    api.plates.dad.set(1); api.plates.raka.set(0.9); api.plates.nisa.set(0.9);
    api.chars([DAD_SEAT({ expr: 'laugh', arms: 'eat', bulge: 1.0, blink: false }), RAKA_SEAT({ expr: 'happy', arms: 'eat' }), NISA_SEAT({ expr: 'laugh', arms: 'up' })], f);
    api.fx([{ kind: 'heart', pos: [H + 1.6, 5.2 + Math.sin(f / 5) * 0.1, -2.4], size: 0.6 }]);
  }, G([H, 5.6, 9.4], [H, 2.8, -1.6], [H, 5.4, 8.6], [H, 2.8, -1.6], 50, 50, 4), 0),
  // ---------------------------------------------------------------- THE LIST
  // 23 I make a list (Raka with the notebook, three guesses pop up)
  S(23, F.list - 3, 'home', 'indoor', (api, lf, f) => {
    api.notebook.visible = true; api.notebook.position.set(H - 1.5, 2.06, -0.9); api.notebook.rotation.z = -0.15;
    api.chars([RAKA_SEAT({ expr: f >= F.spy ? 'shock' : 'worried', arms: 'table', nod: 0.25, blink: blink(f) })], f);
    const fx = [];
    if (f >= F.debt) fx.push({ kind: 'tag', text: 'SECRET DEBT?', pos: [H - 1.9, 5.3, -0.6], size: 0.3, rot: 0.06 });
    if (f >= F.family) fx.push({ kind: 'tag', text: '2ND FAMILY?', pos: [H - 1.6, 4.85, -0.6], size: 0.3, rot: -0.05, bg: '#ffd84a' });
    if (f >= F.spy) fx.push({ kind: 'tag', text: 'A SPY?!', pos: [H - 2.1, 4.4, -0.6], size: 0.3, rot: 0.08, bg: '#9fd6ff' });
    api.fx(fx);
  }, G([H - 1.4, 4.3, 4.8], [H - 2.4, 3.9, -1.0], [H - 1.6, 4.2, 4.2], [H - 2.4, 3.9, -1.0], 60, 48, -4), 8),
  // ---------------------------------------------------------------- THE TURN
  // 24 Tonight, I hide behind the kitchen door
  S(24, F.hide - 3, 'home', 'indoor', (api, lf, f) => {
    api.kdoor.rotation.y = -1.45;
    api.chars([{ kind: 'raka', pos: [H + 8.9, 0, 1.7], ry: -PI / 2 + 0.5, pose: { expr: 'worried', tilt: 0.12, headTilt: 0.1, blink: blink(f) } }], f);
    api.fx([]);
  }, G([H + 3.6, 3.0, 5.0], [H + 8.6, 2.8, 1.6], [H + 4.0, 3.0, 4.4], [H + 8.6, 2.8, 1.6], 50, 40, 4), 10, { xfade: 8 }),
  // 25 Dad scoops the last rice onto two plates (over Raka's shoulder from the doorway)
  S(25, F.scoops - 3, 'home', 'indoor', (api, lf, f) => {
    api.kdoor.visible = false; api.potRice.position.y = 0.2 - Math.min(0.5, lf / 120); api.plates.raka.g.position.set(H + 4.4, 2.34, -4.6); api.plates.nisa.g.position.set(H + 6.4, 2.34, -4.4);
    api.plates.raka.set(Math.min(1, 0.4 + lf / 50)); api.plates.nisa.set(Math.min(1, lf / 70));
    api.chars([{ kind: 'dad', pos: [H + 5.2, 0, -3.1], ry: PI, pose: { expr: 'neutral', arms: 'scoop', prop: 'scoop', bend: 0.25, bulge: 1.3 } }], f);
    api.fx([]);
  }, G([H + 9.6, 4.2, 3.8], [H + 5.2, 3.0, -3.6], [H + 9.3, 4.1, 3.4], [H + 5.2, 3.0, -3.8], 70, 44, -4), 14),
  // 26 Mine and my sister's (close on the two plates)
  S(26, F.mine - 4, 'home', 'indoor', (api, lf, f) => {
    api.potRice.position.y = -0.3; api.plates.raka.g.position.set(H + 4.4, 2.34, -4.6); api.plates.nisa.g.position.set(H + 6.4, 2.34, -4.4); api.plates.raka.set(1); api.plates.nisa.set(1);
    api.chars([], f);
    api.fx([]);
  }, G([H + 5.4, 5.4, -1.2], [H + 5.4, 2.4, -4.5], [H + 5.4, 5.2, -1.6], [H + 5.4, 2.4, -4.5], 50, 46, 4), 10),
  // 27 The pot is empty (looking down into the pot)
  S(27, F.empty - 3, 'home', 'indoor', (api, lf, f) => {
    api.potRice.visible = false;
    api.chars([], f);
    api.fx([]);
  }, G([H + 4.3, 5.4, -4.0], [H + 4.3, 2.4, -4.9], [H + 4.3, 5.0, -4.2], [H + 4.3, 2.4, -4.9], 40, 40, -4), 6),
  // 28 Nisa asks, "Dad, aren't you eating?"
  S(28, F.nisa - 3, 'home', 'indoor', (api, lf, f) => {
    api.plates.raka.set(1); api.plates.nisa.set(1); api.plates.dad.set(0, false);
    api.chars([NISA_SEAT({ expr: f >= W(19, /Dad/) ? 'worried' : 'neutral', talk: f >= W(19, /Dad/) && f < W(19, /eating/) + 14, look: 0.5, blink: blink(f) }), DAD_SEAT({ expr: 'smile', arms: 'down', bulge: 1.3 })], f);
    api.fx([]);
  }, G([H + 1.4, 3.4, 2.0], [H + 3.2, 2.9, -1.2], [H + 1.6, 3.3, 1.5], [H + 3.2, 2.9, -1.2], 50, 40, -4), 12),
  // 29 He smiles. "I already ate." (close on Dad)
  S(29, F.smiles - 3, 'home', 'indoor', (api, lf, f) => {
    api.plates.dad.set(0, false);
    api.chars([DAD_SEAT({ expr: 'smile', talk: f >= F.ate - 2 && f < F.clack4 - 4, arms: 'down', bulge: 1.3, blink: blink(f) })], f);
    api.fx([]);
  }, G([H + 0.3, 3.9, 0.8], [H, 3.8, -3.4], [H + 0.3, 3.9, 0.2], [H, 3.8, -3.4], 50, 36, 4), 14),
  // 30 Clack. (gold flash at Dad's pocket) then Raka frozen in the doorway through the silence
  S(30, F.clack4 - 6, 'home', 'indoor', (api, lf, f) => {
    const d = DAD_SEAT({ expr: 'smile', arms: 'down', bulge: 1.3, blink: false });
    api.plates.dad.set(0, false);
    api.chars([d], f);
    api.fx(drop(f, F.clack4, pocketOf(d, 1, true), 1.6, 1.0));
  }, G([H + 2.6, 1.5, -2.8], [H + 0.3, 1.1, -3.5], [H + 2.5, 1.5, -2.85], [H + 0.3, 1.1, -3.5], 30, 44, -4), 10),
  S(31, F.clack4 + 12, 'home', 'indoor', (api, lf, f) => {
    api.kdoor.rotation.y = -1.0;
    api.chars([{ kind: 'raka', pos: [H + 9.0, 0, 2.6], ry: -PI / 2, pose: { expr: 'shock', tilt: 0.12, blink: false } }], f);
    api.fx([]);
  }, G([H + 6.4, 3.0, 3.6], [H + 8.7, 3.0, 2.4], [H + 6.7, 3.0, 3.4], [H + 8.7, 3.0, 2.4], 50, 38, 4), 10),
  // ---------------------------------------------------------------- THE REVEAL
  // 32 That's the lie. The only one he tells. (the coat on its hook, slow push)
  S(32, F.lie - 3, 'home', 'indoor', (api, lf, f) => {
    api.chars([], f); api.fx([]);
  }, G([H - 3.4, 3.8, 2.8], [H - 6.2, 3.6, -5.2], [H - 4.6, 3.6, -1.2], [H - 6.2, 3.4, -5.4], 140, 40, -4), 8, { xfade: 10 }),
  // 33 He comes home late, so we eat first (replay: Dad outside the window at dusk, kids eating inside)
  S(33, F.r1 - 3, 'town', 'dusk', (api, lf, f) => {
    const x = 6 - lf * 0.03;
    api.chars([{ kind: 'dad', pos: [x, 0, 0.6], ry: -PI / 2 + 0.3, pose: { expr: 'smile', bend: 0.4, step: walkStep(f, 0.18), bulge: 1.3, blink: blink(f) } }], f);
    api.fx([]);
  }, (lf) => { const x = 6 - lf * 0.03; return glide([{ f: 0, pos: [x - 7, 2.6, 4.4], look: [x, 3.0, 0.2], fov: 44 }, { f: 60, pos: [x - 6.6, 2.5, 4.0], look: [x - 0.3, 3.0, 0.2], fov: 44, roll: 4 }], lf); }, 0, { xfade: 10 }),
  // 34 His plate is clean, because nobody used it (the clean plate, Dad's hand turning it over)
  S(34, F.r2 - 3, 'home', 'indoor', (api, lf, f) => {
    api.plates.dad.set(0, false);
    api.chars([DAD_SEAT({ expr: 'smile', arms: 'table', bulge: 1.3, blink: blink(f) })], f);
    api.fx([]);
  }, G([H - 1.6, 4.6, 2.2], [H, 2.6, -2.4], [H - 1.4, 4.4, 1.7], [H, 2.6, -2.4], 60, 40, -4), 10, { xfade: 8 }),
  // 35 Tea at the warung, because tea is cheap (Dad alone on the bench with a glass of tea)
  S(35, F.r3 - 3, 'town', 'dusk', (api, lf, f) => {
    api.chars([{ kind: 'dad', pos: [18.0, 0, 3.6], ry: -PI / 2, pose: { sit: 1.1, expr: 'smile', arms: 'give', prop: 'tea', bulge: 1.3, blink: blink(f) } }, { kind: 'wati', pos: [18, 0, 7.4], ry: PI, pose: { expr: 'worried', blink: blink(f, 1) } }], f);
    api.fx([{ kind: 'steam', pos: [17.0, 3.4 + (lf % 30) / 60, 4.0], size: 0.7, alpha: 0.8 }]);
  }, G([11.6, 3.4, 1.0], [17.4, 2.8, 4.2], [12.4, 3.3, 1.4], [17.4, 2.8, 4.2], 60, 42, 4), 10, { xfade: 8 }),
  // 36 On payday, there's enough rice for three (three full plates, Dad eating)
  S(36, F.r4 - 3, 'home', 'indoor', (api, lf, f) => {
    api.setJar(1); api.plates.dad.set(1); api.plates.raka.set(1); api.plates.nisa.set(1);
    api.chars([DAD_SEAT({ expr: 'laugh', arms: 'eat', bulge: 1.0 }), RAKA_SEAT({ expr: 'laugh', arms: 'table' }), NISA_SEAT({ expr: 'happy', arms: 'eat' })], f);
    api.fx([]);
  }, G([H + 0.2, 6.6, 3.8], [H, 2.2, -1.4], [H + 0.2, 6.2, 3.0], [H, 2.2, -1.4], 60, 44, -4), 0, { xfade: 8 }),
  // 37 Every pebble in that coat is a dinner he gave us (the pocket, open, full of pebbles)
  S(37, F.every - 3, 'home', 'indoor', (api, lf, f) => {
    api.spill.visible = true;
    api.chars([], f); api.fx(f >= F.dinner ? [{ kind: 'sparkle', pos: [H - 6.6, 3.7, -4.6], size: 0.4, rot: f / 8 }] : []);
  }, G([H - 5.0, 4.0, -2.2], [H - 6.6, 3.6, -5.2], [H - 5.6, 3.8, -3.4], [H - 6.6, 3.5, -5.2], 80, 36, 4), 8),
  // ---------------------------------------------------------------- FINAL
  // 38 So tonight, I push half my rice across the table
  S(38, F.push - 3, 'home', 'indoor', (api, lf, f) => {
    const k = sm((f - F.half) / 30);
    api.plates.raka.set(1 - 0.5 * k); api.plates.dad.set(0.5 * k, false); api.plates.nisa.set(0.4);
    api.chars([RAKA_SEAT({ expr: 'smile', arms: 'push', blink: blink(f) }), DAD_SEAT({ expr: k > 0.3 ? 'shock' : 'smile', arms: 'down', bulge: 1.3, blink: false }), NISA_SEAT({ expr: 'neutral', arms: 'table', blink: blink(f, 1) })], f);
    api.fx([]);
  }, G([H - 1.2, 5.6, 6.0], [H - 1.7, 2.4, -1.6], [H - 1.3, 5.3, 5.2], [H - 1.7, 2.4, -1.6], 60, 50, 4), 0, { xfade: 8 }),
  // 39 "I'm full, Dad." Clack. (the pebble drops into Raka's pocket)
  S(39, F.full2 - 3, 'home', 'indoor', (api, lf, f) => {
    api.plates.raka.set(0.5);
    const r = RAKA_SEAT({ expr: f >= F.clack5 ? 'smile' : 'happy', talk: f < F.clack5 - 4, arms: 'table', blink: false });
    api.chars([r], f);
    api.fx(drop(f, F.clack5, [H - 2.95, 1.35, -0.85], 2.2, 0.8));
  }, G([H - 1.0, 2.8, 3.0], [H - 3.0, 2.2, -1.2], [H - 1.1, 2.7, 2.6], [H - 3.0, 2.2, -1.2], 40, 46, -4), 12),
  // 40 Tonight, Dad's pocket stays quiet (Dad eats, laughing, the family together)
  S(40, F.last - 3, 'home', 'indoor', (api, lf, f) => {
    api.plates.raka.set(0.5); api.plates.dad.set(0.5, false); api.plates.nisa.set(0.4);
    api.chars([DAD_SEAT({ expr: 'chew', arms: 'eat', bulge: 1.3, blink: blink(f) }), RAKA_SEAT({ expr: 'happy', arms: 'table' }), NISA_SEAT({ expr: 'happy', arms: 'table' })], f);
    api.fx([]);
  }, G([H + 2.4, 4.0, 5.8], [H, 3.0, -2.6], [H + 1.6, 3.8, 4.4], [H, 3.0, -2.8], 40, 42, 4), 6),
  // 41 ... quiet (close on the coat pocket, still)
  S(41, F.quiet - 6, 'home', 'indoor', (api, lf, f) => {
    api.plates.dad.set(0.5, false);
    api.chars([DAD_SEAT({ expr: 'chew', arms: 'eat', bulge: 1.3 })], f);
    api.fx([]);
  }, G([H + 3.0, 1.55, -2.75], [H + 0.3, 1.2, -3.6], [H + 2.8, 1.5, -2.8], [H + 0.3, 1.15, -3.6], 60, 44, -4), 10),
];
export const SHOTS = SHOTDEFS.map((s, i) => ({ ...s, b: i + 1 < SHOTDEFS.length ? SHOTDEFS[i + 1].a : TOTAL }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const layersAt = (f) => {
  for (const s of SHOTS) { const x = s.xfade; if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }]; }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
export const dofAt = (id) => ({ cInf: SHOTS[id - 1].dof });

export function poseShot(api, id, f, cam) {
  const s = SHOTS[id - 1]; const lf = f - s.a;
  api.set(s.set); api.reset();
  const c = s.cam(lf, f);
  cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.fov = c.fov || 40;
  if (c.roll) cam.rotateZ(c.roll * Math.PI / 180);
  const k = kick(f); if (k) { cam.position.x += k * 0.12; cam.rotateZ(k * 0.012); }
  cam.near = 0.2; cam.far = 2000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  api.frame();
  s.setup(api, lf, f);
  const grade = api.setLight(s.light, c.look);
  return { look: c.look, grade };
}

export const EVENTS = { TOTAL, FLASHES, KICKS, F, shots: SHOTS.map((s) => ({ id: s.id, a: s.a, b: s.b, set: s.set, light: s.light, xfade: s.xfade || 0 })) };
