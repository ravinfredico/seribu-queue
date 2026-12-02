// Timeline of the Seribu short, timed to the voice words (words.json). Skill grammar: cuts on big jumps,
// smootherstep glides, every hold creeps, flip kicks over 7 f on impacts, 4-4.6 deg rolls, DOF per beat,
// every visual reaction lands 0-3 frames before its word. No captions or labels (skill rule).
import WORDS from './words.json';

export const FPS = 30;
export const TOTAL = Math.round(WORDS.dur * FPS);
const words = WORDS.words;
const lineStart = (li) => Math.round(words.find((w) => w.line === li).s * FPS);
/** frame of a word (first match in a line), minus `lead` frames so the reaction lands just before it */
export const W = (li, re, lead = 2) => { const w = words.find((x) => x.line === li && re.test(x.w)); return Math.round((w ? w.s : words.find((x) => x.line === li).s) * FPS) - lead; };

// ---------- helpers
const sm = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k;
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
/** keys {f (shot-local frame), pos, look, fov, roll}; smootherstep between keys, then a creeping push-in on holds */
function glide(keys, lf, creep = 0.0022) {
  let i = 0; while (i < keys.length - 1 && lf > keys[i + 1].f) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)]; const k = b === a ? 0 : sm((lf - a.f) / (b.f - a.f));
  let pos = L3(a.pos, b.pos, k); const look = L3(a.look, b.look, k);
  const hold = Math.max(0, lf - keys[keys.length - 1].f); pos = L3(pos, look, Math.min(0.25, hold * creep)); // holds keep creeping
  return { pos, look, fov: lerp(a.fov || 40, b.fov || 40, k), roll: lerp(a.roll || 0, b.roll || 0, k) };
}
const blink = (f, off = 0) => ((f + off * 30) % 63) < 4; // 4-frame blinks every ~2.1 s
const walk = (f, speed = 0.24) => Math.round(Math.sin(f * speed) * 4) / 4;
const rain = (cx, cy, cz, lf, n = 18, kind = 'money', spread = 6) => Array.from({ length: n }, (_, i) => ({ kind, pos: [cx + ((i * 37) % 17 - 8) / 8 * spread, cy - ((lf / 6 + i * 1.7) % 12), cz + ((i * 13) % 5) - 2], size: 1.2, rot: lf / 15 + i }));
const SY = 0.3; // sidewalk top

// ---------- key frames from the words
const F = {
  trillionaire: W(0, /trillionaire/), dayOne: lineStart(1), buys: W(1, /buys/),
  dayFour: lineStart(2), dayTen: lineStart(3), still: W(3, /still/), eleven: lineStart(4), are: W(4, /are/, 1),
  fourteen: lineStart(5), sixteen: W(5, /sixteen/, 4), nineteen: lineStart(6), twentyOne: W(6, /twenty-one/, 4),
  thirtyOne: lineStart(7), trillion: W(7, /trillion/), wake: W(7, /wake/, 1),
  luckily: lineStart(8), unluckily: lineStart(9), yousee: lineStart(10), staircase: W(10, /staircase/), so: lineStart(11),
  hundred: W(11, /hundred/), which: lineStart(12), today: W(12, /today/, 1),
};
export const FLASH_AT = F.dayOne - 3;
export const KICKS = [F.are, F.trillion, F.wake, F.today];
const kick = (f) => { for (const k of KICKS) { const d = f - k; if (d >= 0 && d < 7) return (d % 2 ? -1 : 1) * (1 - d / 7); } return 0; };

// ---------- shots (a/b frames, light, cast + fx setup, camera keys, dof cInf px at 1080)
const S = (id, a, light, setup, cam, dof = 0, extra = {}) => ({ id, a, light, setup, cam, dof, ...extra });
const SHOTDEFS = [
  S(1, 0, 'day', (api, lf, f) => {
    const shock = f > F.trillionaire;
    api.chars([{ kind: 'raka', pos: [-2, 0, -0.5], h: 4.4, pose: { expr: shock ? 'shock' : 'happy', arms: shock ? 'up' : 'hold', prop: shock ? null : 'coin', blink: blink(f) } }]);
    api.fx(shock ? [{ kind: 'sparkle', pos: [-3.8, 4.6, -0.2], size: 1 + 0.15 * Math.sin(f / 3), rot: f / 20 }, { kind: 'sparkle', pos: [-0.2, 4.8, -0.2], size: 0.9, rot: -f / 20 }] : [{ kind: 'sparkle', pos: [-1.6, 2.6, 0.6], size: 0.7 + 0.2 * Math.sin(f / 2.5), rot: f / 15 }]);
  }, (lf) => glide([{ f: 0, pos: [6, 9, 22], look: [-1, 3, -4], fov: 44 }, { f: 40, pos: [-1.2, 3.3, 9], look: [-2, 2.8, -0.5], fov: 40, roll: -4 }], lf), 12),
  S(2, F.dayOne, 'day', (api, lf, f) => {
    api.chars([{ kind: 'raka', pos: [-1.5, 0, 1.2], h: 4.4, pose: { expr: 'happy', arms: 'hold', prop: 'coin', step: walk(f), blink: blink(f) } }, { kind: 'ibu', pos: [-11.4, SY, -3.9], h: 4.2, pose: { expr: 'happy', arms: 'down', blink: blink(f, 1) } }]); api.fx([]);
  }, (lf) => glide([{ f: 0, pos: [8, 14, 30], look: [-4, 3, -6], fov: 46 }, { f: 40, pos: [5, 9, 22], look: [-4, 3, -5], fov: 46, roll: 4 }], lf), 0),
  S(3, F.buys, 'day', (api, lf, f) => {
    const got = lf > 25;
    api.chars([{ kind: 'raka', pos: [-6.2, 0, -1.8], h: 4.4, pose: { expr: got ? 'happy' : 'neutral', arms: 'hold', prop: got ? 'tahu' : 'coin', blink: blink(f) } },
      { kind: 'ibu', pos: [-10.6, SY, -3.9], h: 4.2, pose: { expr: 'happy', arms: got ? 'hold' : 'down', blink: blink(f, 1) } }]); api.fx([]);
  }, (lf) => glide([{ f: 0, pos: [-8.3, 4, 14.5], look: [-8.4, 2.4, -3], fov: 44 }, { f: 30, pos: [-8.4, 3.8, 13.2], look: [-8.4, 2.4, -3], fov: 44, roll: 4 }], lf), 11),
  S(4, F.dayFour, 'day', (api, lf, f) => {
    api.chars([{ kind: 'raka', pos: [1.6, SY, -3.6], h: 4.4, pose: { expr: 'happy', arms: 'hold', prop: 'nasi', blink: blink(f) } }, { kind: 'ibu', pos: [-2.2, 0.3, -7.6], h: 4.2, pose: { expr: 'happy', arms: 'down', blink: blink(f, 1) } }]);
    api.fx([{ kind: 'sparkle', pos: [3.4, 3.4, -3.3], size: 0.7, rot: f / 10 }]);
  }, (lf) => glide([{ f: 0, pos: [3.4, 3.8, 6.8], look: [0.6, 2.8, -4.5], fov: 42, roll: -4 }, { f: 30, pos: [2.8, 3.6, 5.8], look: [0.6, 2.8, -4.5], fov: 42, roll: -4.4 }], lf), 13),
  S(5, F.dayTen, 'day', (api, lf, f) => {
    const stop = f > F.still; const x = 12 + Math.min(lf, F.still - F.dayTen) / 30 * 1.1;
    api.chars([{ kind: 'raka', pos: [x, 0, -1], h: 4.4, pose: { expr: stop ? 'angry' : 'neutral', arms: 'down', step: stop ? 0 : walk(f), blink: blink(f) } }]);
    api.fx(stop ? [{ kind: 'question', pos: [x + 1.3, 4.5, -0.6], size: 1.3 + 0.1 * Math.sin(f / 2.5) }] : []);
  }, (lf) => glide([{ f: 0, pos: [10.5, 4.2, 10.5], look: [12.8, 2.5, -1], fov: 44 }, { f: 100, pos: [14.2, 4, 9.6], look: [15.6, 2.5, -1], fov: 44, roll: 4 }], lf), 10),
  S(6, F.eleven, 'day', (api, lf, f) => {
    const j = f > F.are; api.chars([{ kind: 'raka', pos: [22, j ? Math.abs(Math.sin((f - F.are) / 4.5)) * 0.8 : 0, -1], h: 4.4, pose: { expr: j ? 'happy' : 'neutral', arms: j ? 'up' : 'down', blink: false } }]);
    api.fx(j ? rain(22, 9, -1.5, f - F.are, 16, 'money', 5) : []);
  }, (lf) => glide([{ f: 0, pos: [22, 3.2, 10.5], look: [22, 2.6, -1], fov: 42 }, { f: 30, pos: [22.3, 3, 8.8], look: [22, 2.8, -1], fov: 42, roll: -4.6 }], lf), 12),
  S(7, F.fourteen, 'day', (api, lf, f) => {
    api.setBars(sm(lf / 45));
    api.chars([{ kind: 'raka', pos: [37.4, 0, -1.2], h: 4.4, pose: { expr: 'smug', arms: 'point', blink: blink(f) } }]); api.fx([]);
  }, (lf) => glide([{ f: 0, pos: [39.3, 4.6, 15.5], look: [39.5, 3.2, -4.6], fov: 44 }, { f: 40, pos: [39.3, 4.3, 14], look: [39.5, 3.2, -4.6], fov: 44, roll: 4 }], lf), 7),
  S(8, F.sixteen, 'day', (api, lf, f) => {
    api.heroScooter.rotation.y = 0.9 + lf / 120;
    api.chars([{ kind: 'raka', pos: [91, 0.4, -6.4], h: 4.4, pose: { expr: 'happy', arms: 'thumb', blink: blink(f) } }, { kind: 'sales', pos: [85, 0.4, -6.4], h: 4.4, pose: { expr: 'happy', arms: 'point', blink: blink(f, 0.6) } }]);
    api.fx([{ kind: 'sparkle', pos: [88, 3.6, -7.6], size: 1 + 0.2 * Math.sin(f / 3), rot: f / 30 }]);
  }, (lf) => glide([{ f: 0, pos: [88.2, 5.2, 12.5], look: [88, 2.6, -7], fov: 44 }, { f: 40, pos: [88.1, 4.8, 10.5], look: [88, 2.6, -7], fov: 44, roll: -4 }], lf), 10),
  S(9, F.nineteen, 'day', (api, lf, f) => {
    api.chars([{ kind: 'raka', pos: [126.4, 0, -1.2], h: 4.4, pose: { expr: 'happy', arms: 'wave', wave: Math.sin(f / 3), blink: blink(f) } }]);
    api.fx([{ kind: 'sparkle', pos: [131, 4.5, -3], size: 1 + 0.2 * Math.sin(f / 3), rot: f / 30 }]);
  }, (lf) => glide([{ f: 0, pos: [124, 4.6, 12.5], look: [129, 2.4, -3], fov: 44 }, { f: 40, pos: [125, 4.2, 10], look: [128.5, 2.4, -3], fov: 44, roll: 4 }], lf), 10),
  S(10, F.twentyOne, 'day', (api, lf, f) => {
    api.chars([{ kind: 'rich', pos: [175, 0, -1.5], h: 4.6, pose: { expr: 'smug', arms: 'hold', prop: 'cash', blink: blink(f) } }]); api.fx(rain(175, 12, -3, lf, 22, 'money', 7));
  }, (lf) => glide([{ f: 0, pos: [175, 4.6, 15.5], look: [175, 6, -10], fov: 46 }, { f: 40, pos: [175.3, 4, 10.5], look: [175, 5, -10], fov: 46, roll: -4 }], lf), 6, { xfade: 8 }),
  S(11, F.thirtyOne, 'golden', (api, lf, f) => {
    const j = f > F.trillion;
    api.chars([{ kind: 'rich', pos: [240, 12.4, -10], h: 4.6, pose: { expr: 'happy', arms: j ? 'up' : 'hold', prop: j ? null : 'cash', blink: false } }]); api.fx(j ? rain(240, 26, -10, f - F.trillion, 30, 'money', 12) : []);
  }, (lf) => { const a = 0.4 + lf / 250; return { pos: [240 + Math.sin(a) * 40, 24 - lf / 15, -10 + Math.cos(a) * 40], look: [240, 11, -10], fov: 46, roll: 4 }; }, 0, { xfade: 10 }),
  S(12, F.wake, 'golden', (api, lf, f) => {
    api.chars([{ kind: 'raka', pos: [1.4, SY, -3.8], h: 4.4, pose: { expr: 'shock', arms: 'up', blink: false } }]); api.fx([]);
  }, (lf) => glide([{ f: 0, pos: [2.2, 3.4, 6.5], look: [1.2, 2.7, -4], fov: 42, roll: -4.6 }, { f: 20, pos: [2, 3.3, 5.6], look: [1.2, 2.7, -4], fov: 42, roll: -4.6 }], lf), 13),
  S(13, F.luckily, 'day', (api, lf, f) => {
    api.celengan.visible = true; api.celengan.position.set(2.2, 1.55, -4.4); api.celengan.rotation.y = -0.35 + lf / 200; api.celengan.scale.setScalar(0.62);
    api.chars([]); api.fx([{ kind: 'sparkle', pos: [2.8, 3.4, -4], size: 0.9 + 0.2 * Math.sin(f / 3), rot: f / 20 }]);
  }, (lf) => glide([{ f: 0, pos: [2.4, 2.6, 2.2], look: [2.2, 1.9, -4.4], fov: 40 }, { f: 40, pos: [2.3, 2.5, 1.2], look: [2.2, 1.9, -4.4], fov: 40, roll: 4 }], lf), 14),
  S(14, F.unluckily, 'day', (api, lf, f) => {
    api.chars([{ kind: 'raka', pos: [-19, 0, 0], h: 4.4, pose: { expr: 'angry', arms: 'hold', prop: 'coin', blink: blink(f) } }]);
    api.fx(Array.from({ length: 8 }, (_, i) => ({ kind: 'cal', pos: [-19 + (i % 2 ? 1 : -1) * (2.3 + (i % 3) * 0.6), 0.5 + ((lf / 12 + i * 1.3) % 8), -0.6], size: 1.0, rot: lf / 15 + i })));
  }, (lf) => glide([{ f: 0, pos: [-19, 3.4, 10.5], look: [-19, 3, -1], fov: 44 }, { f: 40, pos: [-18.6, 3.2, 9], look: [-19, 3, -1], fov: 44, roll: 4 }], lf), 11),
  S(15, F.yousee, 'day', (api, lf, f) => {
    const step = Math.min(29, Math.floor(lf / 7)); const sx = -62, sz = -6;
    api.chars([{ kind: 'raka', pos: [sx, 0.9 + step * 0.9, sz - step * 1.6], h: 4.0, yaw: Math.PI, face: 0, pose: { expr: 'neutral', arms: 'down', step: walk(f, 0.45) } }]); api.fx([]);
  }, (lf) => glide([{ f: 0, pos: [-56, 6, 14], look: [-62, 6, -10], fov: 46 }, { f: 160, pos: [-52, 14, 6], look: [-62, 22, -40], fov: 50, roll: 4 }], lf), 0, { xfade: 8 }),
  S(16, F.so, 'golden', (api, lf, f) => {
    const grin = f > F.hundred;
    api.chars([{ kind: 'kakek', pos: [1.2, SY, -3.8], h: 4.1, pose: { expr: grin ? 'happy' : 'neutral', arms: 'down', prop: 'cane', blink: blink(f) } }]); api.fx([]);
  }, (lf) => glide([{ f: 0, pos: [2.6, 3.3, 7.2], look: [0.8, 2.6, -4], fov: 42 }, { f: 60, pos: [2.2, 3.2, 5.8], look: [0.8, 2.6, -4], fov: 42, roll: -4 }], lf), 13, { xfade: 10 }),
  S(17, F.which, 'day', (api, lf, f) => {
    api.celengan.visible = true; api.celengan.position.set(3.0, 1.55, -4.4); api.celengan.rotation.y = -0.35; api.celengan.scale.setScalar(0.62);
    const d = f - F.today; api.coin3d.visible = d < 15; api.coin3d.position.set(2.97, d < 0 ? 3.2 : 3.2 - Math.min(1, d / 10) * 1.05, -4.4); api.coin3d.rotation.set(0, -0.5, d / 5);
    api.chars([{ kind: 'raka', pos: [1.1, SY, -3.4], h: 4.4, pose: { expr: 'happy', arms: d > 0 ? 'thumb' : 'hold', blink: blink(f) } }]);
    api.fx(d > 8 && d < 45 ? [{ kind: 'sparkle', pos: [3.4, 3.6, -4.2], size: 1.0, rot: f / 10 }] : []);
  }, (lf) => glide([{ f: 0, pos: [2.2, 3.1, 7.4], look: [1.9, 2.4, -4], fov: 42 }, { f: 60, pos: [2.1, 2.9, 6.2], look: [1.95, 2.4, -4], fov: 42, roll: 4 }], lf), 12, { xfade: 8 }),
];
export const SHOTS = SHOTDEFS.map((s, i) => ({ ...s, b: i + 1 < SHOTDEFS.length ? SHOTDEFS[i + 1].a : TOTAL }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
/** crossfade layers: [base] or [prev, next with alpha] during an xfade at a place/time change */
export const layersAt = (f) => {
  for (const s of SHOTS) { const x = s.xfade; if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }]; }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
export const dofAt = (id) => ({ cInf: SHOTS[id - 1].dof });

/** pose the world for shot `id` at global frame f; returns the camera look target */
export function poseShot(api, id, f, cam) {
  const s = SHOTS[id - 1]; const lf = f - s.a;
  api.vault.visible = true; api.celengan.visible = false; api.coin3d.visible = false; if (id !== 7) api.setBars(id > 7 ? 1 : 0);
  const c = s.cam(lf, f);
  cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.fov = c.fov || 40;
  if (c.roll) cam.rotateZ(c.roll * Math.PI / 180);
  const k = kick(f); if (k) { cam.position.x += k * 0.22; cam.rotateZ(k * 0.012); }
  cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix();
  s.setup(api, lf, f);
  api.setLight(s.light, c.look);
  return c.look;
}
