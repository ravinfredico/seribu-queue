// Timeline of "In This Town #3: The Loose Thread", timed to voice/words.json. Escalation engine: every beat unravels
// something bigger. state() sets the whole town for a story frame (what is gone, the ball size, the light), each shot
// then poses the cast, draws the thread and moves the camera. Shot 1 is a flash-forward that shows the end state.
import WORDS from './words.json';
import { poseDoll } from './world.js';

export const FPS = 30;
const words = WORDS.words;
const lastWord = words[words.length - 1];
export const TOTAL = Math.round(lastWord.e * FPS) + 22;
const lineStart = (li) => Math.round(words.find((w) => w.line === li).s * FPS);
const W = (li, re, lead = 2, nth = 0) => { const ws = words.filter((x) => x.line === li && re.test(x.w)); const w = ws[nth] || ws[0]; return Math.round((w ? w.s : words.find((x) => x.line === li).s) * FPS) - lead; };

const PI = Math.PI;
const cl = (x) => Math.min(1, Math.max(0, x));
const sm = (x) => { x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k;
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const ramp = (f, a, b) => cl((f - a) / Math.max(1, b - a));
const pw = (f, pts) => { if (f <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (f <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (f - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts[pts.length - 1][1]; };
function glide(keys, lf, creep = 0.0018) {
  let i = 0; while (i < keys.length - 1 && lf > keys[i + 1].f) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)]; const k = b === a ? 0 : sm((lf - a.f) / (b.f - a.f));
  let pos = L3(a.pos, b.pos, k); const look = L3(a.look, b.look, k);
  const hold = Math.max(0, lf - keys[keys.length - 1].f); pos = L3(pos, look, Math.min(0.2, hold * creep));
  return { pos, look, fov: lerp(a.fov || 40, b.fov || 40, k), roll: lerp(a.roll || 0, b.roll || 0, k) };
}
const G = (p0, l0, p1, l1, d = 60, fov = 40, roll = 3) => (lf) => glide([{ f: 0, pos: p0, look: l0, fov, roll: 0 }, { f: d, pos: p1, look: l1 || l0, fov, roll }], lf);
const blink = (f, off = 0) => ((f + off * 30) % 71) < 4;

// ---------------------------------------------------------------- word frames
const F = {
  hold: W(0, /hold/), hand: W(0, /hand/),
  rule: lineStart(1), loose: W(1, /loose/),
  knit: lineStart(2), hills: W(2, /hills/), bread: W(2, /bread/), sun: W(2, /sun/, 6),
  gruff: lineStart(3), pulled: W(3, /pulled/), sock: W(3, /sock/), hops: W(3, /Now/),
  girl: lineStart(4), tugged: W(4, /tugged/), rained: W(4, /It/),
  raka: lineStart(5), today: W(5, /Today/), parade: W(5, /parade/), ten: W(5, /ten/),
  see: lineStart(6), one: W(6, /One/), scarfW: W(6, /scarf/),
  tug: lineStart(7), tugW: W(7, /tug/),
  gone: lineStart(8), but: W(8, /But/),
  across: lineStart(9), signW: W(9, /bakery/), stitch: W(9, /stitch/),
  zip: lineStart(10), forty: W(10, /Forty/),
  granny: lineStart(11),
  needles: lineStart(12), faster: W(12, /faster/),
  cant: lineStart(13), wound: W(13, /wound/),
  bridge: lineStart(14), river: W(14, /Then/), fish: W(14, /button/, 6),
  drummers: lineStart(15), ash: W(15, /Ash/), lina: W(15, /Lina/),
  mayor: lineStart(16), hat: W(16, /hat/), cold: W(16, /He/),
  newb: lineStart(17), nine: W(17, /nine/), lasts: W(17, /It/),
  hillsR: lineStart(18), pompom: W(18, /pom-pom/, 6),
  whisker: lineStart(19), whiskW: W(19, /whisker/),
  sky: lineStart(20),
  justme: lineStart(21), ball: W(21, /ball/),
  hush: lineStart(22),
  blinks: lineStart(23), blinkW: W(23, /blinks/),
  cat: lineStart(24), woke: W(24, /woke/),
};
const WHITE = '#fffaf0', GOLD = '#ffe9a8', PINK = '#ffd6e2';
export const FLASHES = [[F.pulled + 8, WHITE], [F.tugged + 6, WHITE], [F.gone, GOLD], [F.zip, WHITE], [F.bridge + 4, PINK], [F.ash + 8, WHITE], [F.hat + 6, WHITE], [F.lasts + 6, PINK], [F.pompom + 4, WHITE], [F.sky + 8, GOLD], [F.blinkW, '#ffcf6a']];
export const KICKS = [F.zip, F.bridge + 4, F.hat + 6, F.pompom + 4, F.woke];
const kick = (f) => { for (const k of KICKS) { const d = f - k; if (d >= 0 && d < 7) return (d % 2 ? -1 : 1) * (1 - d / 7); } return 0; };

// ---------------------------------------------------------------- unravel schedule [entity, start, end]
const HOUSES = Array.from({ length: 12 }, (_, i) => ['house' + i, F.sky + 4 + i * 4, F.sky + 30 + i * 4]);
const SCHED = [
  ['sock', F.pulled + 6, F.pulled + 26], ['kite', F.tugged + 4, F.tugged + 26],
  ['scarf', F.tugW + 8, F.gone + 6],
  ['bakery', F.zip, F.zip + 74],
  ['bridge', F.bridge + 2, F.bridge + 34], ['river', F.river + 2, F.river + 34],
  ['ash', F.ash, F.ash + 22], ['lina', F.lina, F.lina + 22],
  ['hat', F.hat, F.hat + 26],
  ['hill0', F.hillsR, F.hillsR + 36], ['hill1', F.hillsR + 6, F.hillsR + 42], ['hill2', F.hillsR + 3, F.hillsR + 39], ['hill3', F.hillsR + 9, F.hillsR + 40], ['hill4', F.hillsR + 12, F.hillsR + 44],
  ['sky', F.sky + 2, F.sky + 66], ['sun', F.sky + 12, F.sky + 46],
  ['banner', F.sky + 6, F.sky + 30], ['bunting', F.sky + 2, F.sky + 22], ['shop', F.sky + 10, F.sky + 40],
  ...HOUSES,
  ['ground', F.sky + 30, F.sky + 74],
];
// thread target order (the thread always runs to what is unravelling now, or to the next victim)
const VICTIMS = ['bakery', 'bridge', 'river', 'ash', 'lina', 'hat', 'hill1', 'sky'];
const VSTART = { bakery: F.zip, bridge: F.bridge + 2, river: F.river + 2, ash: F.ash, lina: F.lina, hat: F.hat, hill1: F.hillsR, sky: F.sky + 2 };
const VEND = { bakery: F.zip + 62, bridge: F.bridge + 34, river: F.river + 34, ash: F.ash + 22, lina: F.lina + 22, hat: F.hat + 26, hill1: F.hillsR + 42, sky: F.sky + 66 };
const ballR = (f) => pw(f, [[F.tugW + 8, 0], [F.gone + 6, 0.12], [F.zip + 62, 0.2], [F.river + 34, 0.3], [F.lina + 22, 0.36], [F.hat + 26, 0.4], [F.hillsR + 44, 0.5], [F.pompom + 40, 0.56], [F.sky + 74, 0.85]]);
const lightK = (f) => sm(ramp(f, F.sky + 8, F.sky + 66));

// fixed spots
const RAKA = [0, 0, 4];
const MAYOR = [0, 0, 11.5], ASH = [-1.4, 0, 8.8], LINA = [1.4, 0, 8.8];
const GRANNY = [6.0, 0, 0.6];
const GRUFF = [21, 0, 3], MIA = [-19, 0, 22], KITE = [-16.5, 10.5, 17];
const FOLK = [[-4.6, 0, 2.2, 0.7], [-5.2, 0, 6.4, 1.1], [4.4, 0, 6.2, -1.0], [-3.6, 0, 10.2, 2.0]];

function state(api, sf, f) {
  for (const [n, a, b] of SCHED) api.setU(n, ramp(sf, a, b), f);
  // Granny's rainbow bridge: knits up from the bottom, then unravels
  const nb = sf < F.newb + 4 ? 1 : sf < F.nine + 26 ? 1 - ramp(sf, F.newb + 4, F.nine + 26) : ramp(sf, F.lasts + 4, F.lasts + 26);
  api.setU('newbridge', nb, f);
  api.newbridge.visible = nb < 1;
  // trees pop
  const popAt = (i) => F.pompom + i * 2;
  api.puffs.children.forEach((m) => (m.visible = false));
  api.trees.forEach((t, i) => {
    const d = sf - popAt(i); const top = t.userData.top;
    if (d < 0) { t.visible = true; top.scale.setScalar(1); }
    else if (d < 4) { t.visible = true; top.scale.setScalar(1 + d * 0.12); }
    else { t.visible = false; }
    if (d >= 3 && d < 16 && i * 3 + 2 < api.puffs.children.length) for (let k = 0; k < 3; k++) { const m = api.puffs.children[i * 3 + k]; const a = k * 2.1 + i; const r = 1 + (d - 3) * 0.35; m.visible = true; m.position.set(t.position.x + Math.cos(a) * r, 4.4 + (d - 3) * 0.12 - Math.pow((d - 3) * 0.1, 2), t.position.z + Math.sin(a) * r); m.rotation.set(d * 0.3 + k, d * 0.2, 0); }
  });
  // fish: jump in the river, then flop on the grass
  const riverGone = sf > F.river + 20;
  api.fish.forEach((g, i) => {
    const [bx, bz] = g.userData.base; const ph = f * 0.22 + i * 1.7;
    if (!riverGone) { g.position.set(bx + Math.sin(ph * 0.3) * 0.6, 0.35 + Math.max(0, Math.sin(ph)) * 1.1, bz); g.rotation.set(0, 0, Math.sin(ph) * 0.6); g.visible = sf < F.sky + 40; }
    else { g.position.set(bx, 0.45 + Math.abs(Math.sin(f * 0.45 + i)) * 0.55, bz + 1.2); g.rotation.set(0, 0, Math.sin(f * 0.45 + i) * 1.1); g.visible = sf < F.sky + 40; }
  });
  api.riverTex.map.offset.x = -f * 0.006; api.riverTex.nor.offset.x = -f * 0.006;
  api.light(lightK(sf));
  // whisker near the sun (clue 4)
  const wd = sf < F.whisker ? 0 : (sf - F.whisker) * 0.32;
  api.whisker.position.set(18 + wd, 128 - wd * 0.15, -205); api.whisker.rotation.set(0, 0, PI / 2 - 0.22 + Math.sin(f * 0.03) * 0.04);
  api.whisker.visible = sf < F.sky + 20;
  // cat
  const lid = sf < F.blinkW ? 0 : sf < F.blinkW + 6 ? ramp(sf, F.blinkW, F.blinkW + 6) : sf < F.blinkW + 26 ? 1 : sf < F.blinkW + 30 ? 1 - ramp(sf, F.blinkW + 26, F.blinkW + 29) : ramp(sf, F.blinkW + 31, F.blinkW + 35);
  api.catEyes.forEach((e) => { e.userData.lidU.rotation.x = -lid * 1.35; e.userData.lidD.rotation.x = PI + lid * 1.0; });
  api.paw.visible = sf >= F.cat - 6;
  const pk = sm(ramp(sf, F.cat - 6, F.woke + 18));
  api.paw.position.set(0.6, lerp(150, 8.5, pk), lerp(-30, 3.6, pk)); api.paw.rotation.set(lerp(-0.6, -0.05, pk), 0, 0.08);
  // the townsfolk end up in the ball
  const inBall = sf > F.sky + 34;
  const C = api.cast;
  for (const k of ['granny', 'mayor', 'gruff', 'mia']) C[k].root.visible = !inBall;
  C.folk.forEach((p) => (p.root.visible = !inBall));
  api.props.visible = !inBall;
  api.rain.visible = false; api.kiteFrame.visible = false;
}

// default poses for a story frame
const ON_FLOOR = (sf) => (sf > F.sky + 52 ? -0.32 : 0);
function rakaPose(api, sf, f, o = {}) {
  const C = api.cast; const r = ballR(sf);
  poseDoll(C.raka, { pos: [RAKA[0], ON_FLOOR(sf), RAKA[2]], expr: 'worry', blink: blink(f), arms: r > 0.01 ? 'hold' : 'down', ball: r, ballSpin: sf * 0.15, roofs: sf > F.sky + 40, loose: sf < F.tugW + 8, ...o }, f);
}
function paradePoses(api, sf, f) {
  const C = api.cast; const marching = sf < F.tugW + 8; const st = f * 0.32;
  poseDoll(C.mayor, { pos: MAYOR, expr: sf > F.hat + 6 ? 'cold' : 'happy', step: marching ? st : null, arms: marching ? 'march' : 'down', shiver: sf > F.hat + 20, blink: blink(f, 2) }, f);
  for (const [P, pos, off] of [[C.ash, ASH, 0], [C.lina, LINA, 1]]) { P.wrap.position.set(...pos); poseDoll(P, { pos: [0, 0, 0], expr: sf > F.ash - 10 ? 'shock' : 'happy', step: marching ? st + off : null, arms: 'drum', blink: blink(f, off) }, f + off * 7); }
  poseDoll(C.granny, { pos: GRANNY, ry: -0.75, expr: sf > F.gone ? 'worry' : 'smile', arms: 'knit', knitSpeed: sf < F.granny ? 0.35 : sf < F.needles ? 0.0 : lerp(0.6, 3.2, ramp(sf, F.needles, F.faster + 20)), blink: blink(f, 3), talk: sf >= F.granny && sf < F.granny + 38 }, f);
  FOLK.forEach(([x, y, z, ry], i) => poseDoll(C.folk[i], { pos: [x, y, z], ry, expr: sf > F.gone ? 'shock' : 'happy', arms: sf > F.zip ? 'up' : 'down', blink: blink(f, i + 4) }, f));
  poseDoll(C.gruff, { pos: GRUFF, ry: -0.5, expr: 'stern' }, f);
  poseDoll(C.mia, { pos: MIA, ry: 0.6, expr: 'smile', arms: 'kite' }, f);
  api.kite.visible = sf > F.girl - 12 && sf < F.tugged + 40 && api.ents.kite.u < 1; api.kite.position.set(...KITE); api.kite.rotation.set(0, 0.5, Math.sin(f * 0.05) * 0.15);
}
// thread from Raka's ball to the current or next victim
function mainThread(api, sf, f) {
  const r = ballR(sf); if (r <= 0.01 || sf > F.sky + 70) return;
  let tgt = null, tense = 1;
  for (const v of VICTIMS) { if (sf < VEND[v]) { const cut = sf >= VSTART[v] ? api.cutOf(v) : null; if (cut) tgt = cut.toArray(); else if (v === 'bakery') { const p = api.wpos(api.board); tgt = [p.x, p.y, p.z]; tense = 0.4; } else { tense = 0.6; const e = api.ents[v]; const p = e.center.clone().applyMatrix4(e.group.matrixWorld); tgt = [p.x, p.y, p.z]; } break; } }
  if (!tgt) return;
  const b = api.ballPos(api.cast.raka); const a = [b.x, b.y, b.z];
  const pts = []; const N = 14; const dist = Math.hypot(tgt[0] - a[0], tgt[2] - a[2]);
  for (let i = 0; i <= N; i++) { const k = i / N; const p = L3(a, tgt, k); p[1] -= Math.sin(k * PI) * Math.min(3, dist * 0.06) * (1 - tense * 0.7); p[0] += Math.sin(k * PI * 3 + f * 0.4) * 0.05 * (1 - k); pts.push(p); }
  api.thread('main', pts, '#e8404a', 0.045);
}
// Raka turns toward the thread target once he is being pulled
function faceTarget(api, sf) {
  if (sf < F.but) return 0;
  for (const v of VICTIMS) if (sf < VEND[v]) { const e = api.ents[v]; const p = e.center.clone().applyMatrix4(e.group.matrixWorld); return Math.atan2(p.x - RAKA[0], p.z - RAKA[2]); }
  return 0;
}

const S = (id, a, setup, cam, dof = 0, extra = {}) => ({ id, a, setup, cam, dof, ...extra });
const std = (o = {}) => (api, lf, f, sf) => { paradePoses(api, sf, f); const ry = o.ry !== undefined ? o.ry : faceTarget(api, sf); rakaPose(api, sf, f, { ry, lean: ry ? -0.15 : 0, ...(o.raka ? o.raka(sf, f) : {}) }); mainThread(api, sf, f); if (o.more) o.more(api, lf, f, sf); };
const R = RAKA;
const SHOTDEFS = [
  // ---------------------------------------------------------------- IMAGE FIRST (flash-forward to the end)
  S(1, 0, std({ ry: 0, raka: () => ({ expr: 'shock', arms: 'hold', blink: false }) }), G([1.2, 2.6, 9.8], [0, 1.9, 4], [0.9, 2.5, 8.6], [0, 1.9, 4], 70, 38, 3), 8, { sf: F.justme + 30 }),
  // ---------------------------------------------------------------- RULE
  S(2, F.rule - 4, std({ ry: 0, raka: () => ({ expr: 'smile', arms: 'down', ball: 0 }) }), G([3, 18, 34], [0, 5, -4], [1.5, 8.5, 22], [0, 6.2, -2], 70, 42, -3), 0),
  // ---------------------------------------------------------------- PROOF
  S(3, F.knit - 4, std({ ry: 0 }), G([-30, 14, 26], [-10, 6, -40], [-14, 11, 22], [10, 8, -50], 50, 44, 3), 0),
  S(4, F.bread - 4, std({ ry: 0 }), G([-6.2, 1.5, 0.8], [-6.6, 1.2, -3.4], [-5.6, 2.3, 0.4], [-5.0, 3.0, -3.6], 40, 42, -3), 10),
  S(5, F.sun - 4, std({ ry: 0 }), G([8, 2, 6], [40, 100, -200], [8, 2, 6], [50, 112, -215], 40, 34, 3), 0),
  S(6, F.gruff - 4, std({ ry: 0, more: (api, lf, f, sf) => {
    const P = api.cast.gruff; const pull = ramp(sf, F.pulled, F.pulled + 10);
    poseDoll(P, { pos: GRUFF, ry: -0.5, expr: sf > F.pulled + 8 ? 'shock' : 'stern', arms: 'tug', tugK: pull, lean: 0.15 * pull, blink: blink(f) }, f);
    const c = api.cutOf('sock'); if (c && sf < F.pulled + 26) { const h = api.handPos(P); api.thread('sock', [h.toArray(), [(h.x + c.x) / 2, Math.min(h.y, c.y) - 0.2, (h.z + c.z) / 2], c.toArray()], '#d8343c', 0.03); }
  } }), G([23.6, 1.6, 9.4], [21, 1.0, 3], [23.0, 1.5, 8.2], [21, 1.0, 3], 60, 38, -3), 8),
  S(7, F.hops - 2, std({ ry: 0, more: (api, lf, f, sf) => {
    const P = api.cast.gruff; const hop = Math.abs(Math.sin(f * 0.32)) * 0.7;
    poseDoll(P, { pos: [GRUFF[0] - lf * 0.04, 0, GRUFF[2] + lf * 0.02], ry: -0.9, expr: 'stern', hop, liftLeg: 1, arms: 'up', blink: blink(f) }, f);
  } }), G([26, 1.8, 9.5], [20.5, 1.3, 3], [25, 2.0, 10], [20, 1.3, 3.4], 40, 42, 3), 4),
  S(8, F.girl - 4, std({ ry: 0, more: (api, lf, f, sf) => {
    const P = api.cast.mia; const pull = ramp(sf, F.tugged, F.tugged + 8);
    poseDoll(P, { pos: MIA, ry: 0.6, expr: sf > F.tugged + 6 ? 'shock' : 'happy', arms: 'kite', lean: 0.12 * pull, blink: blink(f) }, f);
    const h = api.handPos(P); const c = api.cutOf('kite') || api.wpos(api.kite); if (sf < F.tugged + 26) api.thread('kite', [h.toArray(), [(h.x + c.x) / 2, (h.y + c.y) / 2 - 0.6, (h.z + c.z) / 2], c.toArray()], '#f6e7c8', 0.025);
  } }), G([-16.6, 1.3, 25.8], [-18.6, 3.4, 20.5], [-16.3, 1.4, 25.2], [-18.3, 4.2, 20], 40, 54, -3), 0),
  S(9, F.rained - 2, std({ ry: 0, more: (api, lf, f, sf) => {
    const P = api.cast.mia; poseDoll(P, { pos: MIA, ry: 0.2, expr: 'shock', arms: 'up', blink: false }, f);
    api.kiteFrame.visible = true; api.kiteFrame.position.set(MIA[0] + 0.6, 3.1, MIA[2] + 0.4); api.kiteFrame.rotation.set(0.2, 0.3, 0.3);
    api.rain.visible = true; api.rain.children.forEach((m, i) => { const sx = ((i * 37) % 23) / 23 - 0.5, sz = ((i * 53) % 19) / 19 - 0.5; const y = 9 - (((f * 0.12 + i * 0.37) % 1) * 9); m.position.set(MIA[0] + sx * 7, y, MIA[2] + sz * 5); m.rotation.set(i, f * 0.05 + i, 0); });
  } }), G([-16.2, 1.8, 28], [-19, 1.8, 22], [-16.8, 2.0, 27.0], [-19, 2.0, 22], 40, 44, 3), 6),
  // ---------------------------------------------------------------- ME
  S(10, F.raka - 4, std({ ry: 0, raka: (sf, f) => ({ expr: 'happy', arms: 'wave', step: f * 0.32 }) }), G([0.6, 2.3, 7.6], [0, 2.1, 4], [0.5, 2.25, 7.0], [0, 2.2, 4], 50, 38, -3), 10),
  S(11, F.today - 2, std({ ry: 0, raka: (sf, f) => ({ expr: 'smile', arms: 'march', step: f * 0.32 }) }), G([9, 3.4, 18], [0, 1.6, 6], [7.5, 3.0, 16.5], [0, 1.8, 6.5], 70, 40, 3), 0),
  // ---------------------------------------------------------------- THE LOOSE THREAD (clue 1)
  S(12, F.see - 4, std({ ry: 0, raka: (sf, f) => ({ expr: 'shock', arms: 'down', headX: 0.35, blink: false }) }), G([0.6, 2.3, 7.4], [0, 2.0, 4], [0.5, 2.2, 6.8], [0, 1.9, 4], 40, 36, -3), 10),
  S(13, F.one - 3, std({ ry: 0, raka: () => ({ expr: 'shock', arms: 'down', headX: 0.35 }) }), G([0.75, 0.42, 5.55], [0.3, 0.32, 4.45], [0.7, 0.38, 5.3], [0.32, 0.3, 4.45], 60, 36, 3), 22),
  S(14, F.tug - 4, std({ ry: 0, raka: (sf) => { const k = ramp(sf, F.tugW, F.tugW + 6); return { expr: 'smile', arms: 'tug', tugK: k, headX: 0.3 }; } , more: (api, lf, f, sf) => {
    const P = api.cast.raka; const h = api.handPos(P); const end = [R[0] + 0.42, 0.28, R[2] + 0.55]; api.thread('scarfend', [end, [(end[0] + h.x) / 2, Math.min(end[1], h.y) - 0.05, (end[2] + h.z) / 2 + 0.05], h.toArray()], '#e8404a', 0.016);
  } }), G([1.9, 1.0, 6.6], [0.4, 0.55, 4.3], [1.6, 0.9, 6.0], [0.4, 0.55, 4.3], 40, 36, -3), 16),
  S(15, F.gone - 6, std({ ry: 0, raka: () => ({ expr: 'shock', arms: 'tug', tugK: 1, blink: false }), more: (api, lf, f, sf) => {
    const P = api.cast.raka; const c = api.cutOf('scarf'); const h = api.handPos(P); if (c) api.thread('scarfend', [c.toArray(), [(c.x + h.x) / 2, Math.min(c.y, h.y) - 0.15, (c.z + h.z) / 2 + 0.1], h.toArray()], '#e8404a', 0.02);
  } }), G([0.4, 2.0, 8.4], [0, 1.6, 4], [0.5, 1.9, 7.6], [0, 1.7, 4], 40, 38, 3), 8),
  S(16, F.but - 3, std({ ry: -2.6 }), G([3.4, 1.0, 9.0], [-3, 1.2, -2], [2.2, 1.5, 7.2], [-5, 2.4, -4], 70, 46, -3), 0),
  S(17, F.across - 3, std({}), G([1.0, 0.8, 1.5], [-4, 2.4, -3.8], [-2.0, 2.6, -1.0], [-3.8, 3.3, -3.6], 60, 42, 3), 0),
  S(18, F.signW - 2, std({}), G([-1.4, 3.3, 0.2], [-3.6, 3.4, -3.6], [-2.0, 3.4, -0.9], [-3.62, 3.4, -3.5], 70, 40, -3), 14),
  // ---------------------------------------------------------------- ESCALATION
  S(19, F.zip - 4, std({}), G([-5.6, 2.4, 2.6], [-7.2, 2.6, -5.6], [-5.2, 3.0, 3.8], [-7.2, 2.3, -5.6], 50, 48, 3), 0),
  S(20, F.forty - 3, std({}), G([-3.6, 0.7, 0.6], [-6.2, 0.6, -2.8], [-4.2, 0.8, 0.1], [-6.2, 0.4, -2.9], 50, 40, -3), 12),
  S(21, F.granny - 4, std({}), G([3.6, 2.0, 3.4], [6.0, 1.9, 0.6], [3.9, 2.0, 2.9], [6.0, 1.95, 0.6], 40, 36, 3), 12),
  S(22, F.needles - 4, std({}), G([3.9, 2.0, 3.2], [5.7, 1.6, 0.9], [4.1, 1.9, 2.9], [5.7, 1.55, 0.9], 70, 40, -3), 14),
  S(23, F.cant - 4, std({ raka: () => ({ expr: 'worry', blink: false }) }), G([2.6, 2.3, 1.2], [0, 1.9, 4], [2.2, 2.2, 1.6], [0, 1.9, 4], 30, 38, 3), 10),
  S(24, F.wound - 6, std({ raka: () => ({ expr: 'worry' }) }), G([1.5, 1.8, 1.2], [0.1, 1.1, 3.2], [1.3, 1.7, 1.5], [0.1, 1.1, 3.2], 40, 36, -3), 16),
  S(25, F.bridge - 4, std({}), G([8, 3, -7], [0, 2, -17], [7, 3.5, -8.5], [0, 2, -17], 40, 44, 3), 0),
  S(26, F.river - 2, std({}), G([-10, 9, -4], [2, 0, -17], [-9, 8.5, -5], [5, 0, -17], 40, 46, -3), 0),
  S(27, F.fish - 4, std({}), G([-2, 0.8, -10.5], [0, 0.6, -15.8], [-1.5, 0.7, -11], [0.5, 0.6, -15.8], 40, 40, 3), 12),
  S(28, F.drummers - 4, std({}), G([-4.5, 1.5, 10.6], [0, 1.1, 8.8], [-4.0, 1.6, 10.2], [0, 1.1, 8.8], 40, 42, -3), 6),
  S(29, F.ash - 4, std({}), G([-2.8, 1.3, 10.6], [-0.4, 1.1, 8.8], [-2.4, 1.4, 10.2], [0.6, 1.1, 8.8], 60, 42, 3), 8),
  S(30, F.mayor - 4, std({}), G([0.8, 2.9, 15.4], [0, 3.0, 11.5], [0.7, 3.0, 14.8], [0, 3.2, 11.5], 40, 38, -3), 8),
  S(31, F.cold - 2, std({}), G([0.5, 2.6, 14.4], [0, 2.4, 11.5], [0.4, 2.5, 14.0], [0, 2.45, 11.5], 40, 36, 3), 10),
  S(32, F.newb - 4, std({ more: (api, lf, f, sf) => {
    const P = api.cast.granny; const n = api.wpos(P.needles); const e = api.ents.newbridge; const cut = e.cut || api.wpos(api.newbridge);
    if (sf < F.nine + 26) api.thread('granny', [n.toArray(), [(n.x + cut.x) / 2, 1.2, (n.z + cut.z) / 2], cut.toArray()], '#f2c14e', 0.04);
  } }), G([2.5, 6, 6], [1.5, 1.6, -14], [2.0, 6.4, 4.5], [1.0, 1.8, -15], 60, 55, 3), 0),
  S(33, F.lasts - 4, std({}), G([5, 2.6, -9], [0, 2, -17], [4.4, 2.8, -10], [0, 2, -17], 40, 44, -3), 0),
  S(34, F.hillsR - 4, std({}), G([0, 17, 22], [0, 8, -60], [0, 16, 19], [0, 7, -60], 40, 44, 3), 0),
  S(35, F.pompom - 6, std({}), G([-6, 4, 6], [-24, 4, -14], [-7, 4.4, 4.5], [-24, 4.4, -14], 40, 46, -3), 0),
  S(36, F.whisker - 4, std({ raka: () => ({ expr: 'shock', headX: -0.5 }) }), G([8, 2, 6], [30, 110, -200], [8, 2, 6], [34, 118, -205], 80, 30, 3), 0),
  // ---------------------------------------------------------------- THE BIGGEST IMAGE
  S(37, F.sky - 4, std({ raka: () => ({ expr: 'shock', headX: -0.4 }) }), G([2, 1.5, 14], [0, 60, -120], [3, 2.0, 18], [0, 70, -130], 70, 56, -3), 0),
  S(38, F.justme - 4, std({ ry: 0, raka: () => ({ expr: 'worry', arms: 'hold' }) }), G([5, 3.2, 14], [0, 1.4, 4], [3.6, 2.6, 11.5], [0, 1.4, 4], 70, 40, 3), 6),
  S(39, F.hush - 4, std({ ry: 0, raka: () => ({ expr: 'shock', arms: 'hold', grannyPeek: true, blink: false }) }), G([0.4, 1.5, 8.6], [0.1, 1.3, 6.0], [0.35, 1.45, 8.1], [0.1, 1.3, 6.0], 70, 34, -3), 14),
  // ---------------------------------------------------------------- THE CAT
  S(40, F.blinks - 6, std({ ry: 0, raka: () => ({ expr: 'shock', arms: 'hold', headX: -0.45, blink: false }) }), G([0, 0.7, 10], [0, 30, -91], [0, 0.9, 11], [0, 34, -91], 60, 56, 3), 0),
  S(41, F.cat - 4, std({ ry: 0, raka: () => ({ expr: 'shock', arms: 'hold', headX: -0.55, blink: false }) }), G([2.0, 0.6, 13], [0, 5.5, 3], [2.6, 0.7, 14.5], [0, 6.0, 3], 40, 54, -3), 0),
];
export const SHOTS = SHOTDEFS.map((s, i) => ({ ...s, b: i + 1 < SHOTDEFS.length ? SHOTDEFS[i + 1].a : TOTAL }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const layersAt = (f) => [{ id: shotAt(f).id, alpha: 1 }];
export const dofAt = (id) => ({ cInf: SHOTS[id - 1].dof });
export function poseShot(api, id, f, cam) {
  const s = SHOTS[id - 1]; const lf = f - s.a; const sf = s.sf !== undefined ? s.sf + lf : f;
  // pose first (doll-mounted entities need their world positions), then cut, then pose again with fresh cuts
  state(api, sf, f); s.setup(api, lf, f, sf); state(api, sf, f); api.clearThreads(); s.setup(api, lf, f, sf);
  const c = s.cam(lf); const k = kick(f) * 0.06;
  cam.position.set(c.pos[0], c.pos[1] + k, c.pos[2]); cam.up.set(0, 1, 0); cam.lookAt(c.look[0], c.look[1], c.look[2]);
  cam.rotateZ((c.roll * PI) / 180 * 0.5); cam.fov = c.fov; cam.updateProjectionMatrix();
  return { look: c.look, grade: lightK(sf) > 0.5 ? 'golden' : 'day' };
}
export const EVENTS = { TOTAL, FLASHES, KICKS, F, shots: SHOTS.map((s) => ({ id: s.id, a: s.a, b: s.b })) };
