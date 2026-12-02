// Timeline of "Same Money, Smaller" (Seribu Stories #2), timed to the voice words (words.json). Same grammar as
// the Seribu short: cuts on big jumps, smootherstep glides, every hold creeps, flip kicks over 7 f on impacts,
// 4-4.6 deg rolls, DOF per beat, reactions land 0-3 frames before their word. No captions (the rate board is a
// sign inside the world).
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
const flyUp = (cx, cy, cz, lf, n = 10, spread = 3) => Array.from({ length: n }, (_, i) => ({ kind: 'money', pos: [cx + ((i * 37) % 17 - 8) / 8 * spread, cy + ((lf / 5 + i * 1.3) % 7), cz + ((i * 13) % 5) / 3 - 0.6], size: 0.9, rot: lf / 12 + i }));
const rain = (cx, cy, cz, lf, n = 18, spread = 6) => Array.from({ length: n }, (_, i) => ({ kind: 'money', pos: [cx + ((i * 37) % 17 - 8) / 8 * spread, cy - ((lf / 6 + i * 1.7) % 12), cz + ((i * 13) % 5) - 2], size: 1.2, rot: lf / 15 + i }));
const cal = (cx, cy, cz, lf, n = 8) => Array.from({ length: n }, (_, i) => ({ kind: 'cal', pos: [cx + (i % 2 ? 1 : -1) * (2.3 + (i % 3) * 0.7), cy + ((lf / 10 + i * 1.3) % 6), cz], size: 1.0, rot: lf / 15 + i }));
const SY = 0.3; // sidewalk top
const BX = 40, BZ = -6.5; // money changer booth

const F = {
  forty: W(0, /forty/), saved: W(1, /saved/), exactly: W(1, /Exactly/), collapses: W(2, /collapses/), panic: W(2, /panic/),
  jan: lineStart(3), ten: W(3, /^ten/, 1), two: W(3, /^two/), jun: lineStart(4), sixteen: W(4, /sixteen/, 1), one143: W(4, /^One/),
  same: lineStart(5), smaller: W(5, /smaller/, 1), luckily: lineStart(6), takes: W(6, /takes/), unluckily: lineStart(7), double: W(7, /double/, 1),
  yousee: lineStart(8), rushed: W(8, /rushed/), once: W(8, /once/, 1), like: lineStart(9), price: W(9, /price/), worse: W(9, /worse/, 1),
  today: lineStart(10), eighteen: W(10, /eighteen/, 1), worst: W(10, /worst/), took: lineStart(11), thisTime: W(11, /This/, 1),
  still: lineStart(12), thirty: W(12, /thirty/),
};
export const FLASH_AT = lineStart(1) - 3;
export const KICKS = [F.collapses, F.ten, F.sixteen, F.double, F.once, F.worse];
const kick = (f) => { for (const k of KICKS) { const d = f - k; if (d >= 0 && d < 7) return (d % 2 ? -1 : 1) * (1 - d / 7); } return 0; };
const rateAt = (f) => (f >= F.today ? '18.275' : f >= F.sixteen ? '16.800' : f >= F.ten ? '10.000' : '2.400');

const S = (id, a, light, setup, cam, dof = 0, extra = {}) => ({ id, a, light, setup, cam, dof, ...extra });
const SHOTDEFS = [
  // hook: the thousand dollars that shrank
  S(1, 0, 'day', (api, lf, f) => {
    const shock = f > F.forty;
    api.chars([{ kind: 'raka', pos: [-2, 0, -0.5], h: 4.4, pose: { expr: shock ? 'shock' : 'happy', arms: shock ? 'up' : 'hold', prop: shock ? null : 'cash', blink: blink(f) } }]);
    api.fx(shock ? flyUp(-2, 2.6, -0.2, f - F.forty, 12, 2.5) : [{ kind: 'sparkle', pos: [-1.4, 2.8, 0.6], size: 0.7 + 0.2 * Math.sin(f / 2.5), rot: f / 15 }]);
  }, (lf) => glide([{ f: 0, pos: [6, 9, 22], look: [-1, 3, -4], fov: 44 }, { f: 40, pos: [-1.2, 3.3, 9], look: [-2, 2.8, -0.5], fov: 40, roll: -4 }], lf), 12),
  // July 1997: wide street
  S(2, lineStart(1), 'day', (api, lf, f) => {
    api.chars([{ kind: 'raka', pos: [-1.5 + lf / 30 * 0.9, 0, 1.2], h: 4.4, pose: { expr: 'happy', arms: 'hold', prop: 'cash', step: walk(f), blink: blink(f) } }, { kind: 'ibu', pos: [-11.4, SY, -3.9], h: 4.2, pose: { expr: 'happy', arms: 'down', blink: blink(f, 1) } }]); api.fx([]);
  }, (lf) => glide([{ f: 0, pos: [8, 14, 30], look: [-4, 3, -6], fov: 46 }, { f: 40, pos: [5, 9, 22], look: [-3, 3, -5], fov: 46, roll: 4 }], lf), 0),
  // saved in the celengan
  S(3, F.saved, 'day', (api, lf, f) => {
    api.celengan.visible = true; api.celengan.position.set(3.0, 1.55, -4.4); api.celengan.rotation.y = -0.35; api.celengan.scale.setScalar(0.62);
    api.chars([{ kind: 'raka', pos: [1.1, SY, -3.4], h: 4.4, pose: { expr: 'happy', arms: 'hold', prop: 'cash', blink: blink(f) } }]);
    api.fx([{ kind: 'sparkle', pos: [3.4, 3.4, -4.2], size: 0.8 + 0.2 * Math.sin(f / 3), rot: f / 10 }]);
  }, (lf) => glide([{ f: 0, pos: [2.2, 3.1, 7.4], look: [1.9, 2.4, -4], fov: 42 }, { f: 40, pos: [2.1, 2.9, 6.2], look: [1.95, 2.4, -4], fov: 42, roll: 4 }], lf), 12),
  // exactly one thousand dollars: the booth, board at 2.400
  S(4, F.exactly, 'day', (api, lf, f) => {
    api.chars([{ kind: 'raka', pos: [BX + 2.3, SY, -3.6], h: 4.4, pose: { expr: 'happy', arms: 'thumb', blink: blink(f) } }, { kind: 'sales', pos: [BX - 2.7, SY, -4.6], h: 4.3, pose: { expr: 'happy', arms: 'point', blink: blink(f, 0.6) } }]);
    api.fx([{ kind: 'sparkle', pos: [BX + 1.9, 4.4, -5.8], size: 0.9 + 0.2 * Math.sin(f / 3), rot: f / 20 }]);
  }, (lf) => glide([{ f: 0, pos: [BX + 2, 4.4, 9], look: [BX + 0.8, 2.9, -5], fov: 44 }, { f: 30, pos: [BX + 1.6, 4.1, 7.5], look: [BX + 0.8, 2.9, -5], fov: 44, roll: -4 }], lf), 8),
  // Thailand's currency collapses: dusk, the money changer panics
  S(5, lineStart(2), 'dusk', (api, lf, f) => {
    const boom = f > F.collapses; const q = f > F.panic;
    api.chars([{ kind: 'raka', pos: [BX + 2.2, SY, -3.4], h: 4.4, pose: { expr: q ? 'shock' : 'neutral', arms: 'down', blink: blink(f) } }, { kind: 'sales', pos: [BX - 2.7, SY, -4.6], h: 4.3, pose: { expr: boom ? 'shock' : 'neutral', arms: boom ? 'up' : 'down', blink: false } }]);
    const fx = []; if (boom && f - F.collapses < 24) fx.push({ kind: 'boom', pos: [BX - 0.2, 4.6, -5.4], size: 2.2 + 0.4 * Math.sin((f - F.collapses) / 3), rot: 0.1 });
    if (q) fx.push({ kind: 'question', pos: [BX + 3.4, 4.8, -3.2], size: 1.3 + 0.1 * Math.sin(f / 2.5) });
    api.fx(fx);
  }, (lf) => glide([{ f: 0, pos: [BX - 6, 6, 13], look: [BX, 2.8, -5], fov: 46 }, { f: 60, pos: [BX - 2, 4.4, 10], look: [BX + 0.4, 2.8, -5], fov: 44, roll: 4 }], lf), 0, { xfade: 8 }),
  // January: board to 10.000, Raka's dollars to 240
  S(6, F.jan, 'day', (api, lf, f) => {
    const sh = f > F.two;
    api.chars([{ kind: 'raka', pos: [BX + 2.7, SY, -3.5], h: 4.4, pose: { expr: sh ? 'shock' : 'neutral', arms: sh ? 'up' : 'hold', prop: sh ? null : 'cash', blink: blink(f) } }]);
    api.fx(lf < 30 ? cal(BX + 0.5, 1.2, -3.8, lf) : f > F.ten && f - F.ten < 30 ? [{ kind: 'sparkle', pos: [BX + 1.7, 4.3, -5.8], size: 1.0, rot: f / 10 }] : []);
  }, (lf) => glide([{ f: 0, pos: [BX + 3.2, 3.6, 6.4], look: [BX + 1.0, 3.0, -5], fov: 42, roll: -4 }, { f: 40, pos: [BX + 2.8, 3.4, 5.4], look: [BX + 1.0, 3.0, -5], fov: 42, roll: -4.4 }], lf), 10, { xfade: 8 }),
  // June: 16.800, $143
  S(7, F.jun, 'day', (api, lf, f) => {
    const down = f > F.one143;
    api.chars([{ kind: 'raka', pos: [BX + 2.3, SY, -3.5], h: 4.4, pose: { expr: f > F.sixteen ? 'angry' : 'neutral', arms: down ? 'down' : 'hold', prop: down ? null : 'cash', blink: blink(f) } }]);
    api.fx(lf < 30 ? cal(BX - 0.5, 1.2, -3.8, lf) : []);
  }, (lf) => glide([{ f: 0, pos: [BX - 1.0, 3.9, 9.0], look: [BX + 0.6, 3.0, -5], fov: 44, roll: 4 }, { f: 40, pos: [BX - 0.8, 3.7, 7.8], look: [BX + 0.6, 3.0, -5], fov: 44, roll: 4.4 }], lf), 10, { xfade: 8 }),
  // same notes, same piggy bank, just smaller
  S(8, F.same, 'day', (api, lf, f) => {
    const k = sm((f - F.smaller) / 6);
    api.celengan.visible = true; api.celengan.position.set(2.2, 1.55 - 0.5 * k, -4.4); api.celengan.rotation.y = -0.35 + lf / 200; api.celengan.scale.setScalar(0.62 - 0.3 * k);
    api.chars([]); api.fx(f > F.smaller ? [{ kind: 'smoke', pos: [2.2, 1.6, -4.0], size: 1.2 * (1 - Math.min(1, (f - F.smaller) / 20)) + 0.01 }] : []);
  }, (lf) => glide([{ f: 0, pos: [2.4, 2.6, 2.2], look: [2.2, 1.9, -4.4], fov: 40 }, { f: 40, pos: [2.3, 2.5, 1.2], look: [2.2, 1.6, -4.4], fov: 40, roll: 4 }], lf), 14),
  // luckily Bu Sri still takes rupiah
  S(9, F.luckily, 'day', (api, lf, f) => {
    const got = f > F.takes;
    api.chars([{ kind: 'raka', pos: [-6.2, 0, -1.8], h: 4.4, pose: { expr: got ? 'happy' : 'neutral', arms: 'hold', prop: got ? 'tahu' : 'cash', blink: blink(f) } },
      { kind: 'ibu', pos: [-10.6, SY, -3.9], h: 4.2, pose: { expr: 'happy', arms: got ? 'hold' : 'down', blink: blink(f, 1) } }]); api.fx([]);
  }, (lf) => glide([{ f: 0, pos: [-8.3, 4, 14.5], look: [-8.4, 2.4, -3], fov: 44 }, { f: 30, pos: [-8.4, 3.8, 13.2], look: [-8.4, 2.4, -3], fov: 44, roll: 4 }], lf), 11),
  // unluckily food prices more than double
  S(10, F.unluckily, 'day', (api, lf, f) => {
    const d = f > F.double;
    api.chars([{ kind: 'raka', pos: [1.6, SY, -3.6], h: 4.4, pose: { expr: d ? 'shock' : 'angry', arms: 'hold', prop: 'nasi', blink: blink(f) } }, { kind: 'ibu', pos: [-2.2, 0.3, -7.6], h: 4.2, pose: { expr: 'neutral', arms: 'down', blink: blink(f, 1) } }]);
    api.fx(d ? flyUp(1.6, 3.2, -3.2, f - F.double, 8, 1.8) : []);
  }, (lf) => glide([{ f: 0, pos: [3.4, 3.8, 6.8], look: [0.6, 2.8, -4.5], fov: 42, roll: -4 }, { f: 30, pos: [2.8, 3.6, 5.8], look: [0.6, 2.8, -4.5], fov: 42, roll: -4.4 }], lf), 13),
  // companies borrowed in dollars
  S(11, F.yousee, 'day', (api, lf, f) => {
    api.chars([{ kind: 'rich', pos: [175, 0, -1.5], h: 4.6, pose: { expr: 'smug', arms: 'hold', prop: 'cash', blink: blink(f) } }]); api.fx(rain(175, 12, -3, lf, 22, 7));
  }, (lf) => glide([{ f: 0, pos: [175, 4.6, 15.5], look: [175, 6, -10], fov: 46 }, { f: 40, pos: [175.3, 4, 10.5], look: [175, 5, -10], fov: 46, roll: -4 }], lf), 6, { xfade: 8 }),
  // they all rushed to buy dollars at once
  S(12, F.rushed, 'dusk', (api, lf, f) => {
    const run = (x0, dir, off) => ({ kind: 'rich', pos: [x0 + dir * Math.min(1, lf / 40) * 2.4, 0, -1.4 + off], h: 4.6, flip: dir < 0, pose: { expr: 'shock', arms: 'up', step: walk(f + off * 7, 0.5), blink: false } });
    api.chars([run(BX - 5.5, 1, 0), run(BX + 5.5, -1, 0.6), run(BX - 7, 1, 1.6), run(BX + 7.2, -1, 2.0), { kind: 'sales', pos: [BX - 2.7, SY, -4.6], h: 4.3, pose: { expr: 'shock', arms: 'up', blink: false } }]);
    api.fx(f > F.once && f - F.once < 22 ? [{ kind: 'boom', pos: [BX, 4.8, -5.2], size: 2.4, rot: -0.1 }] : []);
  }, (lf) => glide([{ f: 0, pos: [BX + 1, 7, 18], look: [BX, 2.6, -4], fov: 46 }, { f: 40, pos: [BX + 0.6, 6, 15.5], look: [BX, 2.6, -4], fov: 46, roll: -4 }], lf), 0, { xfade: 8 }),
  // one bakwan left and fifty hungry people
  S(13, F.like, 'day', (api, lf, f) => {
    const up = f > F.price; const jig = (i) => (up ? Math.abs(Math.sin((f + i * 5) / 4)) * 0.25 : 0);
    const crowd = [['raka', -5.6, -1.0], ['rich', -10.4, -1.2], ['sales', -4.2, -2.4], ['rich', -11.8, -2.5], ['raka', -7.0, -0.2], ['sales', -9.2, -0.4]];
    api.chars([{ kind: 'ibu', pos: [-8, SY, -6.2], h: 4.2, pose: { expr: up ? 'smug' : 'neutral', arms: 'down', blink: blink(f, 1) } },
      ...crowd.map(([k, x, z], i) => ({ kind: k, pos: [x, jig(i), z], h: k === 'rich' ? 4.6 : 4.4, flip: x > -8, pose: { expr: up ? 'shock' : 'happy', arms: up ? 'up' : 'point', blink: blink(f, i) } }))]);
    const fx = up ? flyUp(-8, 3.6, -3.6, f - F.price, 10, 2.2) : [];
    if (f > F.worse && f - F.worse < 22) fx.push({ kind: 'boom', pos: [-8, 5.4, -3.4], size: 2.2, rot: 0.15 });
    api.fx(fx);
  }, (lf) => glide([{ f: 0, pos: [-7.6, 5.2, 11.5], look: [-8, 2.6, -3.5], fov: 44 }, { f: 50, pos: [-7.9, 4.6, 9.4], look: [-8, 2.7, -3.5], fov: 44, roll: 4 }], lf), 7),
  // today: over eighteen thousand (golden, Raka 29 years later)
  S(14, F.today, 'golden', (api, lf, f) => {
    const sh = f > F.worst;
    api.chars([{ kind: 'kakek', pos: [BX + 2.2, SY, -3.6], h: 4.1, pose: { expr: sh ? 'shock' : 'neutral', arms: 'down', prop: 'cane', blink: blink(f) } }, { kind: 'sales', pos: [BX - 2.7, SY, -4.6], h: 4.3, pose: { expr: 'neutral', arms: 'down', blink: blink(f, 0.6) } }]);
    api.fx(f > F.eighteen && f - F.eighteen < 36 ? [{ kind: 'sparkle', pos: [BX + 1.7, 4.3, -5.8], size: 1.0, rot: f / 10 }] : []);
  }, (lf) => glide([{ f: 0, pos: [BX + 2.4, 4.2, 9.2], look: [BX + 0.9, 2.9, -5], fov: 44 }, { f: 50, pos: [BX + 2, 3.9, 7.4], look: [BX + 0.9, 2.9, -5], fov: 44, roll: 4 }], lf), 8, { xfade: 10 }),
  // eleven months vs decades: the staircase
  S(15, F.took, 'day', (api, lf, f) => {
    const sx = -62, sz = -6;
    if (f < F.thisTime) { const step = Math.min(29, Math.floor(lf / 2.2));
      api.chars([{ kind: 'raka', pos: [sx, 0.9 + step * 0.9, sz - step * 1.6], h: 4.0, pose: { expr: 'shock', arms: 'up', step: walk(f, 0.9) } }]); }
    else { const step = Math.min(29, Math.floor((f - F.thisTime) / 9));
      api.chars([{ kind: 'kakek', pos: [sx + 0.6, 0.9 + step * 0.9, sz - step * 1.6], h: 3.8, pose: { expr: 'neutral', arms: 'down', prop: 'cane', step: walk(f, 0.2) } }]); }
    api.fx([]);
  }, (lf, f) => f < F.thisTime ? glide([{ f: 0, pos: [-52, 10, 18], look: [-62, 12, -20], fov: 50 }, { f: 40, pos: [-50, 16, 12], look: [-62, 20, -34], fov: 50, roll: 4 }], lf)
    : glide([{ f: 0, pos: [-57, 4.5, 8], look: [-61.4, 3.2, -8], fov: 44, roll: -4 }, { f: 40, pos: [-57.4, 4.8, 6.4], look: [-61.4, 3.8, -9], fov: 44, roll: -4 }], f - F.thisTime), 0),
  // the piggy bank today
  S(16, F.still, 'golden', (api, lf, f) => {
    const grin = f > F.thirty;
    api.celengan.visible = true; api.celengan.position.set(2.4, 1.15, -4.4); api.celengan.rotation.y = -0.35 + lf / 400; api.celengan.scale.setScalar(0.32);
    api.chars([{ kind: 'kakek', pos: [1.2, SY, -3.8], h: 4.1, pose: { expr: grin ? 'happy' : 'neutral', arms: 'down', prop: 'cane', blink: blink(f) } }]); api.fx([]);
  }, (lf) => glide([{ f: 0, pos: [2.6, 3.3, 7.2], look: [1.4, 2.4, -4], fov: 42 }, { f: 60, pos: [2.2, 3.2, 5.8], look: [1.4, 2.4, -4], fov: 42, roll: -4 }], lf), 13, { xfade: 10 }),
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
  api.vault.visible = true; api.celengan.visible = false; api.coin3d.visible = false;
  api.setRate(rateAt(Math.max(f, s.a)));
  const c = s.cam(lf, f);
  cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.fov = c.fov || 40;
  if (c.roll) cam.rotateZ(c.roll * Math.PI / 180);
  const k = kick(f); if (k) { cam.position.x += k * 0.22; cam.rotateZ(k * 0.012); }
  cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix();
  s.setup(api, lf, f);
  api.setLight(s.light, c.look);
  return c.look;
}

export const EVENTS = { TOTAL, FLASH_AT, KICKS, F, shots: SHOTS.map((s) => ({ id: s.id, a: s.a, b: s.b, light: s.light, xfade: s.xfade || 0 })) };
