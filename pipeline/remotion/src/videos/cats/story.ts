// "In This Town: The Cats Choose" shot plan. Every shot, camera key, flash, kick and beat is anchored to a WORD of the
// voice (line, phrase, occurrence) and resolved from words.json (inkbeat SKILL.md section 2: never a typed time), so a
// voice re-take moves the whole picture with it. Camera grammar from cartoon-3d-short story.ts: hard cuts only on big
// jumps in place or time, smootherstep glides of 18-40 f, every hold creeps in (0.15-0.35 %/f, ~0.6 %/f on punch
// words), flip kicks decaying over 7 f, 4-5 degree rolls, foreground props in about 1 in 3 shots, reactions 0-3 f early.
// PLAN.md (pipeline/cats-choose/PLAN.md) is the readable version of this table.
import words from "./words.json";
import { V3, MARKET, RSTALL, STEPS, HUT, FAMILY, COURT, POOL, PYLON, STAIR0, STAIR1, STAIR_H, HALL, THRONE, DAIS_Z0, DAIS_H, PILLAR } from "./sets";
import type { LightName } from "./lights";

export const FPS = 30;
type Wd = { w: string; s: number; e: number; line: number };
const WD = (words as { words: Wd[] }).words;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
/** time (s) of the first word of `phrase` in script line `line` (occurrence occ), or of the line's first word */
export const wt = (line: number, phrase?: string, occ = 0, end = false) => {
  const L = WD.filter((w) => w.line === line);
  if (!L.length) throw new Error("no line " + line);
  if (!phrase) return end ? L[L.length - 1].e : L[0].s;
  const p = phrase.split(/\s+/).map(norm);
  let n = 0;
  for (let i = 0; i + p.length <= L.length; i++) if (p.every((x, k) => norm(L[i + k].w) === x)) { if (n++ === occ) return end ? L[i + p.length - 1].e : L[i].s; }
  throw new Error(`phrase "${phrase}" not in line ${line}`);
};
const LEAD = 2; // visual reactions land 2 frames before their word
export const fa = (line: number, phrase?: string, occ = 0) => Math.max(0, Math.round(wt(line, phrase, occ) * FPS) - LEAD);
export const fe = (line: number, phrase?: string, occ = 0) => Math.round(wt(line, phrase, occ, true) * FPS);
const lastW = WD[WD.length - 1];
export const TOTAL = Math.round((lastW.e + 0.6) * FPS);

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;

// ---------------- shots ----------------
export type SetName = "out" | "hall";
export type ShotDef = { id: number; key: string; set: SetName; light: LightName; a: number; b: number };
type Plan = { key: string; set: SetName; light: LightName; at: number };
const P = (key: string, set: SetName, light: LightName, at: number): Plan => ({ key, set, light, at });
const PLAN: Plan[] = [
  P("hook", "hall", "indoor", 0),               // 0  flash-forward: ten thousand cats facing the back of the hall
  P("stream", "out", "day", fa(1)),             // 1  every cat in the kingdom walks to the temple
  P("baker", "hall", "indoor", fa(2)),          // 2  last time: a baker. He also smelled amazing.
  P("family", "out", "day", fa(3)),             // 3  the eyebrow family (real fact)
  P("trav", "out", "day", fa(4)),               // 4  Herodotus wrote it down
  P("market", "out", "day", fa(5)),             // 5  Raka sells fish by the Nile
  P("evening", "out", "golden", fa(6)),         // 6-7 the last fish to Ears. Same time tomorrow, Ears.
  P("aside", "out", "day", fa(8)),              // 8  CLUE: market cats step aside for Ears
  P("sennu", "out", "day", fa(9)),              // 9  the high priest and his son
  P("bath", "out", "day", fa(10)),              // 10 fish oil, three times a day
  P("harbour", "out", "day", fa(11)),           // 11 Kamose: I smell like a harbour
  P("pharaoh", "out", "day", fa(12)),           // 12 Sennu: You smell like a pharaoh
  P("gates", "out", "day", fa(13)),             // 13 Choosing Day: cats pour through the gates
  P("front", "hall", "indoor", fa(14)),         // 14 Kamose at the front, dripping
  P("past", "hall", "indoor", fa(15)),          // 15 the cats walk straight past him
  P("wait", "hall", "indoor", fa(16)),          // 16 mystery beat
  P("back", "hall", "indoor", fa(17)),          // 17 Raka at the back, hands empty
  P("pillar", "hall", "indoor", fa(18)),        // 18 Luckily, behind a pillar
  P("eyes", "hall", "indoor", fa(19)),          // 19 Unluckily, ten thousand cats can
  P("sit", "hall", "indoor", fa(20)),           // 20 they turn and sit at his feet
  P("impossible", "hall", "indoor", fa(21)),    // 21 Sennu: Impossible! + silence beat
  P("steps", "hall", "indoor", fa(22)),         // 22 Ears walks up the steps onto the throne (gold flash)
  P("bow", "hall", "indoor", fa(23)),           // 23 every cat bows
  P("queen", "hall", "indoor", fa(24)),         // 24 she's the queen
  P("watched", "out", "golden", fa(25)),        // 25 replay: watching from the roof
  P("hungry", "out", "night", fa(26)),          // 26 replay: the last fish, even hungry
  P("rub", "hall", "indoor", fa(27)),           // 27 Ears rubs his legs
  P("tomorrow", "hall", "indoor", fa(28)),      // 28 Same time tomorrow?
  P("lick", "hall", "indoor", fa(29)),          // 29 Kamose gets licked
  P("crown", "hall", "indoor", fa(30)),         // 30 Raka gets a crown
  P("final", "hall", "indoor", fa(31)),         // 31 Not the fish. The friend.
];
export const SHOTS: ShotDef[] = PLAN.map((p, i) => ({ id: i + 1, key: p.key, set: p.set, light: p.light, a: p.at, b: i + 1 < PLAN.length ? PLAN[i + 1].at : TOTAL }));
export const SHOT: Record<string, ShotDef> = Object.fromEntries(SHOTS.map((s) => [s.key, s]));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** crossfades (frames) at time jumps: into the flashback, back out, into the evening, Choosing Day, the replays */
export const XFADE: Record<string, number> = { baker: 10, family: 8, evening: 10, gates: 10, watched: 10, hungry: 8, rub: 10 };
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.key];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
/** white flash + music button right after the hook (line 0), gold flash as Ears lands on the throne (line 22) */
export const FLASHES: [number, string][] = [[fa(1) - 2, "#ffffff"], [fa(22, "throne"), "#ffe7a0"]];

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
const mixC = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) { const k = keys[i]; if (f < k.f) break; cur = k.cut ? full(k.s(f)) : mixC(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24))); }
  return cur;
};
const pushK = (f: number, f0: number, rate: number, punch = 0, pf = -1, n = 30) => {
  const x = Math.max(0, f - f0); let s = rate * x;
  if (punch > rate && pf >= 0) { const y = f - pf; for (let i = 0; i < Math.min(Math.max(0, y), n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8)); }
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot => ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const hold = (s: ShotDef, pos: V3, look: V3, rate = 0.0022, rest: Partial<Cam> = {}, punch?: [number, number]) => (f: number) => dolly(pos, look, pushK(f, s.a, rate, punch?.[1] ?? 0, punch?.[0] ?? -1), rest);
const S = SHOT;
const [hx, , hz] = HALL, [mx, , mz] = MARKET, [fx, , fz] = FAMILY, [cx, , cz] = COURT, [px, , pz] = POOL, [sx, , sz] = STEPS, [tx, ty, tz] = THRONE, [qx, , qz] = PILLAR;
/** where people stand (feet) */
export const AT = {
  raka: RSTALL, rakaSteps: [sx - 0.6, 0, sz - 0.5] as V3, earsSteps: [sx + 0.5, 0, sz - 0.2] as V3,
  sennu: [cx - 3.0, 0, cz + 4.0] as V3, kamose: [cx - 1.6, 0, cz + 4.4] as V3, tub: [px + 3.4, 0, pz + 2.6] as V3,
  kFront: [hx, 0, DAIS_Z0 + 2.6] as V3, sFront: [hx - 3.2, 0, DAIS_Z0 + 1.6] as V3, rBack: [qx + 1.5, 0, qz + 1.1] as V3,
  dad: [fx - 1.2, 0, fz + 0.4] as V3, mum: [fx + 0.1, 0, fz + 0.8] as V3, kid: [fx + 1.2, 0, fz + 0.5] as V3, trav: [fx + 4.6, 0, fz + 0.3] as V3,
  roof: [9.0, 3.66, 18.4] as V3, hut: [HUT[0] + 0.3, 0, HUT[2] + 2.4] as V3, throne: [tx, ty + 0.9, tz + 0.1] as V3,
};
const R = AT.rBack;
/** camera at distance d from Raka, height h, angle a (rad from -z toward +x), looking at height lh */
const rc = (d: number, h: number, lh: number, a = 0.55): [V3, V3] => [[R[0] + Math.sin(a) * d, h, R[2] - Math.cos(a) * d], [R[0], lh, R[2]]];
const CAMS: Record<string, Key[]> = {
  hook: [
    { f: 0, s: hold(S.hook, ...rc(6.0, 2.2, 0.55, 0.3), 0.0022, { fov: 44, roll: 0.05 }) },
    { f: fa(0, "pharaoh"), dur: 22, s: hold(S.hook, ...rc(3.4, 1.0, 0.75), 0.003, { fov: 40 }, [fa(0, "pharaoh"), 0.006]) },
  ],
  stream: [
    { f: S.stream.a, s: (f) => { const u = glide((f - S.stream.a) / (S.stream.b - S.stream.a)); return { pos: [-2.8 + u * 1.2, 1.2 + u * 1.6, -20 - u * 18], look: [0.4, 1.0 + u * 2.5, -44 - u * 16], fov: 46 }; } },
    { f: fa(1, "sits"), dur: 30, s: hold(S.stream, [-3.5, 2.4, STAIR0 + 3.5], [0, STAIR_H * 0.6, STAIR0 - 3], 0.002, { fov: 44 }) },
  ],
  baker: [
    { f: S.baker.a, s: hold(S.baker, [tx + 2.4, ty + 1.9, tz + 5.4], [tx, ty + 1.45, tz], 0.0022, { fov: 40 }) },
    { f: fa(2, "He", 1), dur: 18, s: hold(S.baker, [tx + 1.4, ty + 2.2, tz + 4.6], [tx, ty + 1.75, tz], 0.003, { fov: 40, roll: -0.06 }, [fa(2, "amazing"), 0.007]) },
  ],
  family: [
    { f: S.family.a, s: hold(S.family, [fx + 1.0, 1.3, fz + 5.6], [fx, 0.9, fz], 0.0022, { fov: 46 }) }, // starts inside the courtyard wall line (z +6)
    { f: fa(3, "eyebrows"), dur: 18, s: hold(S.family, [fx + 0.1, 1.5, fz + 5.2], [fx, 1.1, fz + 0.5], 0.0035, { fov: 44 }, [fa(3, "eyebrows"), 0.007]) },
  ],
  trav: [
    { f: S.trav.a, s: hold(S.trav, [fx + 0.6, 1.5, fz + 3.1], [AT.trav[0] - 0.2, 1.0, AT.trav[2]], 0.0025, { fov: 42, roll: 0.04 }) },
    { f: fa(4, "wrote"), dur: 20, s: hold(S.trav, [AT.trav[0] - 1.4, 1.35, AT.trav[2] + 2.9], [AT.trav[0] - 0.1, 1.05, AT.trav[2] + 0.2], 0.003, { fov: 40 }) },
  ],
  market: [
    { f: S.market.a, s: hold(S.market, [mx - 3.4, 1.7, mz - 4.2], [RSTALL[0], 0.75, RSTALL[2]], 0.0018, { fov: 46 }) },
    { f: fa(5, "Twelve"), dur: 26, s: hold(S.market, [RSTALL[0] - 1.6, 0.9, RSTALL[2] - 3.0], [RSTALL[0], 0.75, RSTALL[2]], 0.0028, { fov: 40 }, [fa(5, "lucky"), 0.006]) },
  ],
  evening: [
    { f: S.evening.a, s: hold(S.evening, [sx - 4.0, 1.4, sz - 4.2], [sx, 0.6, sz], 0.002, { fov: 44 }) },
    { f: fa(7), dur: 22, s: hold(S.evening, [AT.rakaSteps[0] - 2.2, 0.95, AT.rakaSteps[2] - 2.4], [AT.rakaSteps[0] + 0.5, 0.6, AT.rakaSteps[2] + 0.2], 0.003, { fov: 40 }) },
  ],
  aside: [
    { f: S.aside.a, s: hold(S.aside, [mx - 1.4, 0.9, mz - 1.8], [mx + 1.8, 0.4, mz + 2.8], 0.0025, { fov: 42, roll: 0.04 }) },
    { f: fa(8, "Raka"), dur: 22, s: hold(S.aside, [RSTALL[0] - 1.6, 1.5, RSTALL[2] - 2.8], [RSTALL[0], 0.6, RSTALL[2]], 0.003, { fov: 40 }) },
  ],
  sennu: [
    { f: S.sennu.a, s: hold(S.sennu, [cx + 0.6, 1.7, cz + 8.6], [cx - 2.2, 1.0, cz + 3.6], 0.002, { fov: 44 }) },
    { f: fa(9, "Kamose"), dur: 22, s: hold(S.sennu, [cx + 0.2, 1.1, cz + 7.0], [AT.kamose[0], 0.8, AT.kamose[2]], 0.003, { fov: 40 }) },
  ],
  bath: [
    { f: S.bath.a, s: hold(S.bath, [AT.tub[0] - 0.6, 1.8, AT.tub[2] + 4.4], [AT.tub[0] - 0.7, 0.9, AT.tub[2] + 0.1], 0.0025, { fov: 42 }) },
    { f: fa(10, "Three"), dur: 14, s: hold(S.bath, [AT.tub[0] - 1.0, 1.7, AT.tub[2] + 3.4], [AT.tub[0], 1.0, AT.tub[2]], 0.004, { fov: 38, roll: 0.07 }, [fa(10, "day"), 0.007]) },
  ],
  harbour: [{ f: S.harbour.a, s: hold(S.harbour, [AT.tub[0] - 0.9, 2.3, AT.tub[2] + 3.8], [AT.tub[0], 1.0, AT.tub[2]], 0.003, { fov: 42, roll: -0.05 }, [fa(11, "harbour"), 0.006]) }],
  pharaoh: [{ f: S.pharaoh.a, s: hold(S.pharaoh, [AT.tub[0] - 2.0, 1.5, AT.tub[2] + 2.9], [AT.tub[0] - 1.25, 1.35, AT.tub[2] + 0.3], 0.003, { fov: 40, roll: 0.06 }, [fa(12, "pharaoh"), 0.006]) }],
  gates: [
    { f: S.gates.a, s: hold(S.gates, [PYLON[0] + 8, 2.0, STAIR0 + 14], [PYLON[0], STAIR_H + 4, PYLON[2] + 4], 0.0016, { fov: 50, roll: -0.04 }) },
    { f: fa(13, "pour"), dur: 30, s: hold(S.gates, [PYLON[0] + 3, STAIR_H + 0.5, PYLON[2] + 14], [PYLON[0], STAIR_H + 1.2, PYLON[2] + 2], 0.002, { fov: 46 }) },
  ],
  front: [{ f: S.front.a, s: hold(S.front, [AT.kFront[0] + 0.9, 1.0, AT.kFront[2] + 3.2], [AT.kFront[0], 0.75, AT.kFront[2]], 0.0028, { fov: 40 }, [fa(14, "dripping"), 0.006]) }],
  past: [{ f: S.past.a, s: hold(S.past, [AT.kFront[0] - 2.6, 1.3, AT.kFront[2] + 3.6], [AT.kFront[0] + 0.2, 0.6, AT.kFront[2] - 0.2], 0.0025, { fov: 44, roll: 0.05 }) }],
  wait: [{ f: S.wait.a, s: hold(S.wait, [AT.sFront[0] - 0.4, 1.7, AT.sFront[2] + 3.4], [AT.sFront[0], 1.45, AT.sFront[2]], 0.003, { fov: 38, roll: -0.07 }, [fa(16, "who"), 0.006]) }],
  back: [
    { f: S.back.a, s: hold(S.back, ...rc(7.5, 2.6, 0.7, 0.35), 0.0015, { fov: 44 }) },
    { f: fa(17, "Today"), dur: 26, s: hold(S.back, ...rc(2.8, 1.0, 0.7), 0.003, { fov: 38 }, [fa(17, "empty"), 0.006]) },
  ],
  pillar: [{ f: S.pillar.a, s: hold(S.pillar, [hx + 8.6, 1.7, qz - 6.5], [qx + 0.9, 1.0, qz + 0.9], 0.002, { fov: 44 }) }],
  eyes: [{ f: S.eyes.a, s: hold(S.eyes, ...rc(5.0, 0.55, 0.95, 0.3), 0.003, { fov: 46, roll: 0.06 }, [fa(19, "can"), 0.007]) }],
  sit: [{ f: S.sit.a, s: hold(S.sit, ...rc(5.5, 2.6, 0.4, 0.6), 0.002, { fov: 48 }) }],
  impossible: [{ f: S.impossible.a, s: hold(S.impossible, [AT.sFront[0] + 2.3, 1.9, AT.sFront[2] + 3.7], [AT.sFront[0], 1.25, AT.sFront[2]], 0.004, { fov: 42, roll: 0.08 }, [fa(21, "Impossible"), 0.008]) }],
  steps: [
    { f: S.steps.a, s: hold(S.steps, [hx - 2.6, 2.6, DAIS_Z0 + 3.0], [hx, 1.3, DAIS_Z0 - 1.5], 0.0022, { fov: 44 }) },
    { f: fa(22, "onto"), dur: 30, s: hold(S.steps, [tx + 0.9, ty + 1.6, tz + 5.4], [tx, ty + 1.45, tz], 0.003, { fov: 42 }) },
  ],
  bow: [{ f: S.bow.a, s: hold(S.bow, [tx + 2.4, ty + 4.2, tz + 2.6], [hx, 0.3, hz + 3], 0.0018, { fov: 52 }) }],
  queen: [{ f: S.queen.a, s: hold(S.queen, [tx + 0.6, ty + 1.9, tz + 5.2], [tx, ty + 1.55, tz], 0.003, { fov: 42 }, [fa(24, "queen"), 0.007]) }],
  watched: [{ f: S.watched.a, s: hold(S.watched, [RSTALL[0] - 1.0, 1.4, RSTALL[2] + 4.3], [AT.roof[0] - 3.4, 1.15, AT.roof[2] + 3.2], 0.002, { fov: 48 }) }],
  hungry: [{ f: S.hungry.a, s: hold(S.hungry, [AT.hut[0] - 2.0, 1.3, AT.hut[2] + 3.6], [AT.hut[0] + 0.1, 0.7, AT.hut[2]], 0.0025, { fov: 42 }, [fa(26, "hungry"), 0.006]) }],
  rub: [{ f: S.rub.a, s: hold(S.rub, ...rc(2.6, 0.7, 0.45, 0.75), 0.003, { fov: 40 }) }],
  tomorrow: [{ f: S.tomorrow.a, s: hold(S.tomorrow, ...rc(2.4, 1.0, 0.85, 0.45), 0.003, { fov: 38 }) }],
  lick: [{ f: S.lick.a, s: hold(S.lick, [AT.kFront[0] - 1.4, 1.9, AT.kFront[2] + 2.8], [AT.kFront[0], 0.75, AT.kFront[2]], 0.0025, { fov: 44, roll: -0.05 }) }],
  crown: [{ f: S.crown.a, s: hold(S.crown, ...rc(2.6, 1.4, 0.85, 0.5), 0.003, { fov: 38 }, [fa(30, "crown"), 0.007]) }],
  final: [
    { f: S.final.a, s: hold(S.final, ...rc(3.0, 1.6, 0.7, 0.6), 0.0025, { fov: 40 }) },
    { f: fa(31, "The", 1), dur: 24, s: hold(S.final, ...rc(2.2, 1.3, 0.75, 0.7), 0.0035, { fov: 38 }, [fa(31, "friend"), 0.006]) },
  ],
};
const KICKS: [number, number][] = [[fa(21, "Impossible") + 2, 1.2], [fa(13, "pour") + 2, 0.6], [fa(10, "Three") + 2, 0.5], [fa(22, "throne") + 2, 0.9], [fa(19, "can") + 2, 0.7]];
export const kickAt = (f: number) => { let a = 0; for (const [f0, g] of KICKS) { const n = f - f0; if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5; } return a; };
export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1]; const c = run(CAMS[s.key], f), a = kickAt(f);
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1, m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
// lens blur per shot (cInf px at 1080x1920; 0 = wides sharp)
const DOFK: Record<string, number> = {
  hook: 6, stream: 0, baker: 10, family: 8, trav: 11, market: 4, evening: 5, aside: 10, sennu: 7, bath: 9, harbour: 14, pharaoh: 13, gates: 0, front: 11,
  past: 10, wait: 13, back: 6, pillar: 5, eyes: 10, sit: 5, impossible: 14, steps: 8, bow: 0, queen: 15, watched: 3, hungry: 10, rub: 13, tomorrow: 14, lick: 9, crown: 13, final: 12,
};
export const dofAt = (id: number) => ({ cInf: DOFK[SHOTS[id - 1].key] ?? 0 });
/** foreground framing props (about 1 in 3 shots): kind + position, culled from nothing (meant to sit before the lens) */
export const FOREGROUND: Record<string, { kind: "jar" | "basket" | "column" | "palm" | "catEar"; at: V3; s: number }> = {
  market: { kind: "basket", at: [mx - 2.6, 0, mz - 2.4], s: 1.2 }, aside: { kind: "basket", at: [mx - 1.6, 0, mz - 3.0], s: 1.2 }, evening: { kind: "jar", at: [sx - 3.6, 0, sz - 2.4], s: 0.8 }, sennu: { kind: "jar", at: [cx - 3.4, 0, cz + 5.6], s: 1.0 },
  back: { kind: "basket", at: [R[0] + Math.sin(0.55) * 2.0 + 0.5, 0, R[2] - Math.cos(0.55) * 2.0 + 0.2], s: 1.0 }, pillar: { kind: "jar", at: [hx + 7.6, 0, qz - 4.6], s: 0.8 }, eyes: { kind: "catEar", at: [R[0] + Math.sin(0.3) * 4.2 - 0.4, 0, R[2] - Math.cos(0.3) * 4.2], s: 1.4 },
   watched: { kind: "jar", at: [AT.roof[0] + 1.0, AT.roof[1], AT.roof[2] - 0.9], s: 0.7 }, hungry: { kind: "basket", at: [AT.hut[0] - 1.7, 0, AT.hut[2] + 1.5], s: 1.0 },
  bath: { kind: "jar", at: [AT.tub[0] - 2.2, 0, AT.tub[2] + 2.3], s: 0.9 }, final: { kind: "jar", at: [R[0] + Math.sin(0.6) * 2.4 - 0.9, 0, R[2] - Math.cos(0.6) * 2.4], s: 0.7 },
};
export { hx, hz, mx, mz, fx, fz, cx, cz, px, pz, sx, sz, tx, ty, tz, qx, qz, STAIR0, STAIR1, STAIR_H, DAIS_H };

/** event table for the sound (scripts/cc_events.mjs writes it to pipeline/cats-choose/events.json) */
export const EVENTS = {
  TOTAL, FPS,
  shots: SHOTS.map((s) => ({ id: s.id, key: s.key, set: s.set, light: s.light, a: s.a, b: s.b, xfade: XFADE[s.key] ?? 0 })),
  F: {
    flash: FLASHES[0][0], goldFlash: FLASHES[1][0], silence0: fe(21) + 3, silence1: fa(22),
    walks: fa(1, "walks"), sits: fa(1, "sits"), baker: fa(2, "baker"), amazing: fa(2, "amazing"), eyebrows: fa(3, "eyebrows"), real: fa(4, "real"), wrote: fa(4, "wrote"),
    fish5: fa(5, "fish"), lucky: fa(5, "lucky"), gives: fa(6, "gives"), ears7: fa(7, "Ears"), aside: fa(8, "aside"), grumpy: fa(8, "grumpy"), plan: fa(10, "plan"),
    bathes: fa(10, "bathes"), three: fa(10, "Three"), harbour: fa(11, "harbour"), pharaoh12: fa(12, "pharaoh"), choosing: fa(13), pour: fa(13, "pour"),
    dripping: fa(14, "dripping"), past: fa(15, "past"), wait: fa(16), empty: fa(17, "empty"), luckily: fa(18), unluckily: fa(19), can: fa(19, "can"),
    turn: fa(20, "turn"), sitDown: fa(20, "sit"), impossible: fa(21), steps: fa(22, "steps"), throne: fa(22, "throne"), bows: fa(23, "bows"), queen: fa(24, "queen"),
    watched: fa(25, "watched"), hungry: fa(26, "hungry"), jumps: fa(27, "jumps"), rubs: fa(27, "rubs"), tomorrow: fa(28), licking: fa(29, "licking"), crown: fa(30, "crown"),
    final: fa(31), friend: fa(31, "friend"), finalEnd: fe(31),
  },
};
export const D0 = 0;
