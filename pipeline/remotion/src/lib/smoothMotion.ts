// Smooth motion for 3D toy figures (Ravin, 10 Dec 2026: "make sure the movement is smooth").
// Everything here is a pure function of the frame number (no state between frames), so multi-tab renders stay
// deterministic. Use it in every episode's stage.ts so no transform ever snaps inside a shot:
//   - poseAt(keys, f): blends numeric pose fields between keyed poses with smootherstep over `blend` frames.
//     Discrete fields (expr, held, arms preset names) switch at the middle of the blend.
//   - walkAt(path, f): position along a path with eased start and stop, stride amplitude that ramps in and out,
//     and a smooth (sin squared) bob instead of an abs(sin) bounce.
//   - turnTo(a0, a1, u): shortest-way yaw turn.
//   - hopAt(f, f0, len): anticipation squash, arc, landing squash.
//   - idle(f, seed): breathing and weight shift so holds are never frozen.
//   - motionPops(sample, f0, f1): QA, lists frames where any tracked value jumps more than its limit.

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** smootherstep: zero velocity and acceleration at both ends */
export const smoother = (x: number) => { const u = clamp01(x); return u * u * u * (u * (u * 6 - 15) + 10); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

export type PoseKey<P> = { f: number; pose: P; blend?: number };

/**
 * The pose at frame f from keyed poses (sorted by f). A key starts blending in at key.f and is fully in at
 * key.f + blend (default 8 frames). Numeric fields blend, missing numeric fields count as 0, other fields switch at
 * the middle of the blend.
 */
export function poseAt<P extends Record<string, unknown>>(keys: PoseKey<P>[], f: number, defBlend = 8): P {
  if (!keys.length) return {} as P;
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].f <= f) i++;
  const cur = keys[i];
  if (i === 0 || f < cur.f) return { ...keys[0].pose };
  // blend from the pose as it was when this key started (the previous blend may not have finished), so a key that
  // interrupts a blend never jumps
  const prev = poseAt(keys.slice(0, i), cur.f, defBlend) as Record<string, unknown>, next = cur.pose, b = Math.max(1, cur.blend ?? defBlend);
  const u = smoother((f - cur.f) / b);
  if (u >= 1) return { ...next };
  const out: Record<string, unknown> = {};
  for (const k of new Set([...Object.keys(prev), ...Object.keys(next)])) {
    const a = prev[k], c = next[k];
    if ((typeof a === "number" || a === undefined) && (typeof c === "number" || c === undefined) && (a !== undefined || c !== undefined)) out[k] = lerp((a as number) ?? 0, (c as number) ?? 0, u);
    else out[k] = u < 0.5 ? a : c;
  }
  return out as P;
}

export type WalkPath = { f0: number; f1: number; from: [number, number, number]; to: [number, number, number]; stride?: number; ramp?: number };
/**
 * Position, yaw and gait for a walk from `from` to `to` between frames f0 and f1. Speed eases in and out, the step
 * phase follows the distance covered (feet never slide), the stride amplitude ramps over `ramp` frames (default 7).
 * `step` counts steps (4 units per cycle, the Figure.pose convention), `amp` 0..1 scales bob, sway and arm swing.
 */
export function walkAt(p: WalkPath, f: number) {
  const len = Math.max(1, p.f1 - p.f0), u = smoother((f - p.f0) / len);
  const x = lerp(p.from[0], p.to[0], u), y = lerp(p.from[1], p.to[1], u), z = lerp(p.from[2], p.to[2], u);
  const dist = Math.hypot(p.to[0] - p.from[0], p.to[2] - p.from[2]);
  const step = ((dist * u) / (p.stride ?? 0.35)) * 2; // 2 units per stride, 4 per cycle
  const r = p.ramp ?? 7, amp = Math.min(smoother((f - p.f0) / r), smoother((p.f1 - f) / r));
  const yaw = Math.atan2(p.to[0] - p.from[0], p.to[2] - p.from[2]);
  return { x, y, z, yaw, step, amp, moving: f > p.f0 && f < p.f1 };
}
/** a smooth gait bob (sin squared, no hard bounce at the ground), height h at mid stride */
export const gaitBob = (step: number, amp: number, h = 0.04) => { const s = Math.sin((step / 4) * Math.PI * 2); return s * s * h * amp; };
export const gaitSway = (step: number, amp: number, a = 0.06) => Math.sin((step / 4) * Math.PI * 2) * a * amp;

/** shortest-way yaw from a0 to a1 at blend u (use smoother(u) or pass an eased value) */
export function turnTo(a0: number, a1: number, u: number) {
  let d = (a1 - a0) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a0 + d * clamp01(u);
}

/** a hop starting at f0, airborne for len frames: 6 frames of anticipation squash, an arc, 8 frames of landing squash.
 *  squash feeds Figure.pose squash (0.3 per frame at most, check it with a 0.3 limit in motionPops) */
export function hopAt(f: number, f0: number, len = 12, height = 0.35) {
  const pre = 6, post = 8, k = f - f0;
  if (k < -pre || k > len + post) return { y: 0, squash: 0 };
  if (k < 0) return { y: 0, squash: Math.sin(((k + pre) / pre) * Math.PI) * 0.5 };
  if (k <= len) { const u = k / len; return { y: 4 * u * (1 - u) * height, squash: -0.25 * Math.sin(u * Math.PI) }; }
  const v = (k - len) / post; return { y: 0, squash: Math.sin(v * Math.PI) * 0.45 * (1 - v) };
}

/** idle life for holds: slow breathing (body scale) and a gentle weight shift (tilt in degrees), per figure seed */
export function idle(f: number, seed = 0, fps = 30) {
  const t = f / fps;
  return { breathe: 0.012 * Math.sin(t * 2.1 + seed * 1.7), tilt: 1.2 * Math.sin(t * 0.7 + seed * 2.3), look: 0.06 * Math.sin(t * 0.45 + seed) };
}

/**
 * Motion QA. `sample(f)` returns named values for a frame (for example `raka.x`, `raka.armL`, `ears.pitch`), `limit`
 * the largest allowed change per frame for each name (default 0.12, in metres or radians). Frames listed in `cuts`
 * (the first frame of each shot after a hard cut) are not checked. Returns every pop found.
 */
export function motionPops(sample: (f: number) => Record<string, number>, f0: number, f1: number, cuts: number[] = [], limit: Record<string, number> = {}, defLimit = 0.12) {
  const cut = new Set(cuts), pops: { f: number; name: string; delta: number }[] = [];
  let prev = sample(f0);
  for (let f = f0 + 1; f <= f1; f++) {
    const cur = sample(f);
    if (!cut.has(f)) for (const k in cur) if (k in prev) { const d = Math.abs(cur[k] - prev[k]); if (d > (limit[k] ?? defLimit)) pops.push({ f, name: k, delta: d }); }
    prev = cur;
  }
  return pops;
}

/** the two key poses around frame f and the eased blend u between them (for fields that need custom blending, such
 *  as arm presets: pass {arms: a.arms, arms2: b.arms, armsK: u} to Figure.pose). Space such keys so each blend
 *  finishes before the next key starts (motionPops catches it if not). */
export function keyBlend<P>(keys: PoseKey<P>[], f: number, defBlend = 8): { a: P; b: P; u: number } {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].f <= f) i++;
  if (i === 0 || f < keys[i].f) return { a: keys[0].pose, b: keys[0].pose, u: 1 };
  return { a: keys[i - 1].pose, b: keys[i].pose, u: smoother((f - keys[i].f) / Math.max(1, keys[i].blend ?? defBlend)) };
}
