// "In This Town: F Tier" shot plan. Every shot, camera key, flash, kick and beat is anchored to a WORD of the voice
// (line, phrase, occurrence) and resolved from words.json (inkbeat SKILL.md section 2: never a typed time), so a voice
// re-take moves the whole picture with it. Camera grammar from cartoon-3d-short story.ts: hard cuts only on big jumps
// in place or time, smootherstep glides of 18-40 f, every hold creeps in (0.15-0.35 %/f, ~0.6 %/f on punch words),
// flip kicks decaying over 7 f, 4-5 degree rolls, foreground props in about 1 in 3 shots, reactions 0-3 f early.
import words from "./words.json";
import { V3, BOARD, PLAY_CRACK, SEESAW, ANTHILL, BUS, SQUARE, TOWER, TOWER_H, STAGE, CAFE, FLOAT_T, BINS, SEAT, WALL_CRACK, HALL, DESK, DESK_TOP, SHED } from "./sets";
import type { LightName } from "./lights";

export const FPS = 30;
export const D0 = 0;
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
/** frame of a word anchor (minus the lead) */
export const fa = (line: number, phrase?: string, occ = 0) => Math.max(0, Math.round(wt(line, phrase, occ) * FPS) - LEAD);
export const fe = (line: number, phrase?: string, occ = 0) => Math.round(wt(line, phrase, occ, true) * FPS);
const lastW = WD[WD.length - 1];
export const TOTAL = Math.round((lastW.e + 0.45) * FPS);

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;

// ---------------- shots ----------------
export type SetName = "out" | "cafe" | "hall" | "class";
export type ShotDef = { id: number; key: string; set: SetName; light: LightName; a: number; b: number };
type Plan = { key: string; set: SetName; light: LightName; at: number };
const P = (key: string, set: SetName, light: LightName, at: number): Plan => ({ key, set, light, at });
const PLAN: Plan[] = [
  P("hook", "out", "golden", 0),                          // 0  flash-forward: the ant pillar holding the statue over the square
  P("board", "out", "day", fa(0, "Mine")),                // 0  the Power Ranking board, F at the very bottom
  P("mia", "out", "day", fa(1)),                          // 1  Mia flies to school, her dog flies after her
  P("theo", "out", "day", fa(2)),                         // 2  Big Theo lifts the bus at the flat
  P("trays", "cafe", "indoor", fa(3)),                    // 3  Blaze melts lunch trays. For fun.
  P("rank", "out", "day", fa(4)),                         // 4  412 out of 412
  P("crack", "out", "day", fa(5)),                        // 5  I can talk to ants
  P("pip", "out", "day", fa(6)),                          // 6-7 Morning, Queen Pip. She waves one leg.
  P("cafewide", "cafe", "indoor", fa(8)),                 // 8  the floating S-tier table, me by the bins
  P("taunt", "cafe", "indoor", fa(9)),                    // 9  Blaze: Ant Boy!
  P("nova", "out", "day", fa(10)),                        // 10 Nova flies low
  P("weird", "hall", "indoor", fa(11)),                   // 11 weird little things
  P("pencil", "class", "indoor", fa(12)),                 // 12 CLUE 1 the pencil back on the desk
  P("lockers", "hall", "indoor", fa(13)),                 // 13 CLUE 2 Blaze trips, laces tied
  P("crumbs", "cafe", "indoor", fa(14)),                  // 14 CLUE 3 crumbs vanish in a line
  P("anthill", "out", "day", fa(15)),                     // 15 CLUE 4 the thumbs-up anthill
  P("wait", "out", "day", fa(16)),                        // 16 mystery beat
  P("nobody", "out", "day", fa(17)),                      // 17 Nobody helps an F.
  P("heroday", "out", "golden", fa(18)),                  // 18-19 Hero Day, the square, the statue
  P("strand", "out", "golden", fa(20)),                   // 20 Principal Strand's neck
  P("bow", "out", "golden", fa(21)),                      // 21 Blaze bows, fireworks
  P("spark", "out", "golden", fa(22)),                    // 22 spark hits the tower, crack
  P("fall", "out", "golden", fa(23)),                     // 23 the statue falls at the crowd
  P("luckily", "out", "golden", fa(24)),                  // 24 Luckily, full of heroes
  P("unluckily", "out", "golden", fa(25)),                // 25 Unluckily, they all panic
  P("sink", "out", "golden", fa(26)),                     // 26 Theo sinks, Blaze's fire just makes it hot
  P("grab", "out", "golden", fa(27)),                     // 27 Nova grabs my hand
  P("shoe", "out", "golden", fa(28)),                     // 28 something taps my shoe
  P("please", "out", "golden", fa(29)),                   // 29 "Please." + silence beat
  P("black", "out", "golden", fa(30)),                    // 30 the ground turns black (gold flash)
  P("pour", "out", "golden", fa(31)),                     // 31 out of every crack, drain, lawn
  P("stop", "out", "golden", fa(32)),                     // 32 stops right above Blaze's head
  P("lower", "out", "golden", fa(33)),                    // 33 floats down on a black carpet that walks
  P("listen", "out", "golden", fa(34)),                   // 34 nobody had ever asked
  P("count", "out", "day", fa(35)),                       // 35 You see: twenty quadrillion (the board as counter)
  P("scale", "out", "day", fa(36)),                       // 36 outweigh every wild bird and mammal (the seesaw)
  P("share", "out", "golden", fa(37)),                    // 37 this town's share, rivers of ants
  P("rpencil", "class", "night", fa(38)),                 // 38 replay 1: they carried it home
  P("rlaces", "hall", "night", fa(39)),                   // 39 replay 2: the night shift
  P("rcrumbs", "cafe", "indoor", fa(40)),                 // 40 replay 3: payday
  P("rhill", "out", "day", fa(41)),                       // 41 replay 4: the anthill, telling me I was doing fine
  P("thanks", "out", "golden", fa(42)),                   // 42-43 Blaze looks at the ants, then his shoes. Thanks.
  P("morning", "out", "day", fa(44)),                     // 44 next morning, the board still says F
  P("final", "out", "day", fa(45)),                       // 45-46 Queen Pip on my badge. F tier. Twenty quadrillion friends.
];
export const SHOTS: ShotDef[] = PLAN.map((p, i) => ({ id: i + 1, key: p.key, set: p.set, light: p.light, a: p.at, b: i + 1 < PLAN.length ? PLAN[i + 1].at : TOTAL }));
export const SHOT: Record<string, ShotDef> = Object.fromEntries(SHOTS.map((s) => [s.key, s]));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** crossfades (frames) at time jumps: into Hero Day, into the "You see" insert, out of it, into the replays, next morning */
export const XFADE: Record<string, number> = { heroday: 10, count: 8, share: 8, rpencil: 8, thanks: 8, morning: 10 };
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.key];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
/** white flash + music button right after the hook (line 0), gold flash when the ground turns black (line 30) */
export const FLASHES: [number, string][] = [[fa(1) - 2, "#ffffff"], [fa(30), "#ffe7a0"]];
export const FLASH_AT = FLASHES[0][0];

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
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixC(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
/** push-in factor since f0 (subject grows ~rate per frame), punch raises it for n frames with soft edges */
const pushK = (f: number, f0: number, rate: number, punch = 0, pf = -1, n = 30) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate && pf >= 0) { const y = f - pf; for (let i = 0; i < Math.min(Math.max(0, y), n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8)); }
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** a creeping hold on one framing (the default for every shot): dolly in at `rate` per frame, optional punch */
const hold = (s: ShotDef, pos: V3, look: V3, rate = 0.0022, rest: Partial<Cam> = {}, punch?: [number, number]) => (f: number) =>
  dolly(pos, look, pushK(f, s.a, rate, punch?.[1] ?? 0, punch?.[0] ?? -1), rest);
const S = SHOT;
const [qx, , qz] = SQUARE, [tx, , tz] = TOWER, [cx, , cz] = CAFE, [hx, , hz] = HALL;
/** where the statue is held above Blaze (line 32) and where it lands (line 33) */
export const BLAZE_AT: V3 = [3.4, 0, 100.4];
export const HELD: V3 = [3.4, 3.15, 100.9];

const CAMS: Record<string, Key[]> = {
  hook: [
    { f: 0, s: hold(S.hook, [17.0, 3.4, 81.0], [2.0, 3.4, 99.5], 0.0024, { fov: 44, roll: 0.06 }) },
    { f: fa(0, "superpower"), dur: 30, s: hold(S.hook, [10.5, 1.5, 89.0], [2.6, 2.9, 99.6], 0.0026, { fov: 46, roll: 0.03 }) },
  ],
  board: [
    { f: S.board.a, s: (f) => ({ ...hold(S.board, [BOARD[0] + 1.2, 4.6, BOARD[2] + 5.6], [BOARD[0], 4.4, BOARD[2]], 0.002)(f), fov: 38 }) },
    { f: fa(0, "dead"), dur: 22, s: hold(S.board, [BOARD[0] + 0.4, 2.0, BOARD[2] + 3.4], [BOARD[0], 1.55, BOARD[2]], 0.004, { fov: 36, roll: -0.05 }, [fa(0, "last"), 0.006]) },
  ],
  mia: [
    { f: S.mia.a, s: (f) => { const u = (f - S.mia.a) / (S.mia.b - S.mia.a); return { pos: [-2.4, 1.5, -6 + u * 7], look: [0.2, 3.6, 12 - u * 4], fov: 44 }; } },
  ],
  theo: [
    { f: S.theo.a, s: hold(S.theo, [BUS[0] - 9.5, 1.3, BUS[2] + 9.0], [BUS[0] - 1.0, 1.9, BUS[2] + 0.8], 0.0022, { fov: 44 }) },
    { f: fa(2, "flat"), dur: 20, s: hold(S.theo, [BUS[0] - 5.2, 0.6, BUS[2] + 7.4], [BUS[0] - 1.4, 0.8, BUS[2] + 3.4], 0.0035, { fov: 40 }) },
  ],
  trays: [
    { f: S.trays.a, s: hold(S.trays, [cx - 4.6, 1.45, cz + 2.0], [cx - 5.0, 1.1, cz - 1.4], 0.003, { fov: 40 }) },
    { f: fa(3, "For"), dur: 18, s: hold(S.trays, [cx - 4.9, 1.75, cz + 0.6], [cx - 5.0, 1.75, cz - 1.9], 0.003, { fov: 38, roll: 0.07 }, [fa(3, "fun"), 0.007]) },
  ],
  rank: [
    { f: S.rank.a, s: hold(S.rank, [BOARD[0] + 3.4, 1.2, BOARD[2] + 6.5], [BOARD[0] - 0.2, 3.4, BOARD[2]], 0.0018, { fov: 46 }) },
    { f: fa(4, "number"), dur: 30, s: hold(S.rank, [BOARD[0] + 1.0, 1.3, BOARD[2] + 3.3], [BOARD[0] + 0.1, 1.55, BOARD[2]], 0.0025, { fov: 38 }) },
    { f: fa(4, "Out"), dur: 20, s: hold(S.rank, [BOARD[0] + 0.3, 1.25, BOARD[2] + 2.1], [BOARD[0], 1.22, BOARD[2]], 0.003, { fov: 36, roll: 0.05 }, [fa(4, "Out"), 0.006]) },
  ],
  crack: [
    { f: S.crack.a, s: hold(S.crack, [PLAY_CRACK[0] - 3.2, 1.0, PLAY_CRACK[2] + 3.6], [PLAY_CRACK[0] - 0.3, 0.6, PLAY_CRACK[2] - 0.2], 0.0028, { fov: 40 }) },
    { f: fa(5, "talk"), dur: 22, s: hold(S.crack, [PLAY_CRACK[0] - 1.5, 0.45, PLAY_CRACK[2] + 1.8], [PLAY_CRACK[0] - 0.2, 0.35, PLAY_CRACK[2] - 0.1], 0.003, { fov: 38 }, [fa(5, "ants"), 0.006]) },
  ],
  pip: [
    { f: S.pip.a, s: hold(S.pip, [PLAY_CRACK[0] + 0.05, 0.09, PLAY_CRACK[2] + 0.62], [PLAY_CRACK[0] + 0.08, 0.08, PLAY_CRACK[2] + 0.02], 0.0025, { fov: 38 }) },
    { f: fa(7, "That's"), dur: 26, s: hold(S.pip, [PLAY_CRACK[0] + 0.1, 0.5, PLAY_CRACK[2] + 1.9], [PLAY_CRACK[0] + 0.0, 0.25, PLAY_CRACK[2]], 0.002, { fov: 40 }) },
  ],
  cafewide: [
    { f: S.cafewide.a, s: hold(S.cafewide, [cx + 6.0, 1.3, cz + 8.2], [cx - 1.0, 3.6, cz - 3.0], 0.0015, { fov: 52 }) },
    { f: fa(8, "I"), dur: 30, s: hold(S.cafewide, [cx + 5.0, 1.25, cz + 2.4], [SEAT[0] + 0.6, 0.9, SEAT[2] + 0.6], 0.003, { fov: 42 }) },
  ],
  taunt: [
    { f: S.taunt.a, s: hold(S.taunt, [FLOAT_T[0] + 1.8, 2.0, FLOAT_T[2] + 4.2], [FLOAT_T[0] + 0.6, 4.8, FLOAT_T[2] + 0.3], 0.003, { fov: 42, roll: -0.07 }, [fa(9, "Ant"), 0.006]) },
  ],
  nova: [
    { f: S.nova.a, s: (f) => { const u = (f - S.nova.a) / (S.nova.b - S.nova.a); return { pos: [2.4 - u * 0.4, 1.3, -34.2 - u * 4.5], look: [0.15, 1.0, -39.2 - u * 4.5], fov: 42 }; } },
  ],
  weird: [
    { f: S.weird.a, s: hold(S.weird, [hx + 1.4, 1.2, hz + 9.0], [hx - 0.6, 0.9, hz + 2.0], 0.002, { fov: 44, roll: 0.06 }) },
  ],
  pencil: [
    { f: S.pencil.a, s: hold(S.pencil, [DESK[0] + 0.85, DESK_TOP + 0.38, DESK[2] + 0.9], [DESK[0] + 0.12, DESK_TOP + 0.02, DESK[2] + 0.04], 0.0028, { fov: 36 }) },
    { f: fa(12, "Next"), dur: 22, s: hold(S.pencil, [DESK[0] + 0.62, DESK_TOP + 0.2, DESK[2] + 0.5], [DESK[0] + 0.25, DESK_TOP - 0.05, DESK[2] + 0.1], 0.003, { fov: 36 }) },
  ],
  lockers: [
    { f: S.lockers.a, s: hold(S.lockers, [hx + 1.3, 1.45, hz - 1.2], [hx - 0.4, 1.0, hz - 7.0], 0.0022, { fov: 44 }) },
    { f: fa(13, "trips"), dur: 18, s: hold(S.lockers, [hx + 1.3, 1.0, hz - 1.9], [hx - 0.4, 0.55, hz - 7.0], 0.003, { fov: 44, roll: 0.08 }, [fa(13, "tied"), 0.006]) },
  ],
  crumbs: [
    { f: S.crumbs.a, s: hold(S.crumbs, [SEAT[0] - 0.6, 0.55, SEAT[2] + 0.9], [SEAT[0] + 1.6, 0.1, SEAT[2] + 0.9], 0.003, { fov: 40 }) },
    { f: fa(14, "one"), dur: 24, s: hold(S.crumbs, [SEAT[0] + 0.6, 0.38, SEAT[2] + 2.2], [WALL_CRACK[0] - 0.5, 0.2, WALL_CRACK[2]], 0.003, { fov: 40 }) },
  ],
  anthill: [
    { f: S.anthill.a, s: hold(S.anthill, [ANTHILL[0] + 2.4, 1.4, ANTHILL[2] + 4.4], [ANTHILL[0], 0.6, ANTHILL[2]], 0.0025, { fov: 40 }) },
    { f: fa(15, "tiny"), dur: 24, s: hold(S.anthill, [ANTHILL[0] + 0.6, 0.9, ANTHILL[2] + 2.5], [ANTHILL[0] - 0.05, 0.75, ANTHILL[2]], 0.003, { fov: 38, roll: -0.04 }, [fa(15, "thumbs"), 0.006]) },
  ],
  wait: [
    { f: S.wait.a, s: hold(S.wait, [ANTHILL[0] - 1.0, 1.15, ANTHILL[2] + 3.4], [ANTHILL[0] - 1.8, 1.05, ANTHILL[2] + 1.0], 0.003, { fov: 38, roll: 0.07 }, [fa(16, "Who"), 0.006]) },
  ],
  nobody: [
    { f: S.nobody.a, s: hold(S.nobody, [27.5, 1.4, -48.5], [22, 1.0, -57.6], 0.0015, { fov: 44 }) },
  ],
  heroday: [
    { f: S.heroday.a, s: (f) => { const u = glide((f - S.heroday.a) / (fa(19) - S.heroday.a + 20)); return { pos: [qx - 4 + u * 2, 12 - u * 7, qz - 34 + u * 10], look: [qx, 9 - u * 2, tz], fov: 46 }; } },
    { f: fa(19, "giant"), dur: 36, s: hold(S.heroday, [qx - 1.0, 2.0, qz - 13], [tx, 15.5, tz], 0.002, { fov: 40, roll: -0.04 }) },
  ],
  strand: [
    { f: S.strand.a, s: (f) => { const u = glide((f - S.strand.a) / 40); return { pos: [STAGE[0] - 3.3, 1.7, STAGE[2] - 4.9], look: [STAGE[0] + 0.1, 2.0 + u * 2.3, STAGE[2] + 0.2], fov: 48 }; } },
  ],
  bow: [
    { f: S.bow.a, s: hold(S.bow, [STAGE[0] - 3.0, 2.0, STAGE[2] - 6.0], [STAGE[0] - 1.0, 2.6, STAGE[2]], 0.0022, { fov: 44 }) },
    { f: fa(21, "Fireworks"), dur: 26, s: hold(S.bow, [STAGE[0] - 4.0, 1.6, STAGE[2] - 8.0], [STAGE[0] - 1.6, 6.0, STAGE[2] + 2], 0.002, { fov: 50, roll: 0.05 }) },
  ],
  spark: [
    { f: S.spark.a, s: hold(S.spark, [tx + 4, 9.0, tz - 14], [tx, 15.5, tz], 0.002, { fov: 38 }) },
    { f: fa(22, "crack"), dur: 10, s: hold(S.spark, [tx + 1.8, 13.5, tz - 6.5], [tx, 16.7, tz], 0.004, { fov: 36, roll: 0.08 }, [fa(22, "crack"), 0.008]) },
  ],
  fall: [
    { f: S.fall.a, s: hold(S.fall, [BLAZE_AT[0] - 2.5, 0.6, BLAZE_AT[2] - 6.5], [tx + 1.2, 11, tz], 0.003, { fov: 52, roll: -0.08 }) },
  ],
  luckily: [
    { f: S.luckily.a, s: hold(S.luckily, [qx - 4, 1.0, qz - 9], [qx + 1, 1.8, qz + 2], 0.0025, { fov: 44, roll: 0.03 }) },
  ],
  unluckily: [
    { f: S.unluckily.a, s: hold(S.unluckily, [qx + 2, 7.5, qz - 15], [qx + 1, 0.8, qz + 1], 0.002, { fov: 46 }) },
  ],
  sink: [
    { f: S.sink.a, s: hold(S.sink, [BLAZE_AT[0] - 5.0, 1.2, BLAZE_AT[2] - 5.0], [BLAZE_AT[0] - 1.2, 1.6, BLAZE_AT[2] + 0.4], 0.0025, { fov: 44 }) },
    { f: fa(26, "Blaze's"), dur: 22, s: hold(S.sink, [BLAZE_AT[0] + 3.2, 1.4, BLAZE_AT[2] - 5.0], [BLAZE_AT[0] + 0.6, 2.4, BLAZE_AT[2] + 0.6], 0.0025, { fov: 44 }) },
  ],
  grab: [
    { f: S.grab.a, s: hold(S.grab, [qx - 6.6, 1.15, qz - 2.6], [qx - 4.6, 1.15, qz + 0.2], 0.003, { fov: 40, roll: -0.05 }) },
  ],
  shoe: [
    { f: S.shoe.a, s: hold(S.shoe, [qx - 4.85, 0.12, qz - 0.55], [qx - 4.5, 0.06, qz + 0.2], 0.0025, { fov: 38 }) },
    { f: fa(28, "Looking"), dur: 20, s: hold(S.shoe, [qx - 4.7, 0.1, qz - 0.2], [qx - 4.45, 0.12, qz + 0.22], 0.0025, { fov: 36 }) },
  ],
  please: [
    { f: S.please.a, s: hold(S.please, [qx - 5.05, 1.0, qz - 1.25], [qx - 4.5, 0.98, qz + 0.2], 0.0035, { fov: 36 }) },
  ],
  black: [
    { f: S.black.a, s: hold(S.black, [qx - 9, 9, qz - 17], [qx + 1, 1.5, qz + 4], 0.0018, { fov: 50 }) },
  ],
  pour: [
    { f: S.pour.a, s: hold(S.pour, [qx - 9.5, 0.35, 90.0], [qx - 7.8, 0.15, 92.0], 0.003, { fov: 44 }) },
    { f: fa(31, "Ants"), dur: 30, s: hold(S.pour, [qx - 12, 3.5, 84], [qx + 1, 1.0, qz + 2], 0.002, { fov: 48, roll: 0.04 }) },
  ],
  stop: [
    { f: S.stop.a, s: hold(S.stop, [BLAZE_AT[0] + 8.5, 0.8, BLAZE_AT[2] - 1.2], [HELD[0], 2.1, HELD[2] - 1.4], 0.003, { fov: 50, roll: -0.06 }, [fa(32, "right"), 0.006]) },
  ],
  lower: [
    { f: S.lower.a, s: hold(S.lower, [qx - 7, 5.0, qz - 13], [HELD[0], 1.4, HELD[2]], 0.0018, { fov: 46 }) },
  ],
  listen: [
    { f: S.listen.a, s: hold(S.listen, [qx - 5.0, 1.2, qz - 2.6], [qx - 4.5, 1.05, qz + 0.2], 0.0025, { fov: 40 }) },
  ],
  count: [
    { f: S.count.a, s: hold(S.count, [BOARD[0] + 1.3, 3.8, BOARD[2] + 6.4], [BOARD[0], 3.8, BOARD[2]], 0.0022, { fov: 44 }) },
    { f: fa(35, "Two"), dur: 24, s: hold(S.count, [BOARD[0] + 0.6, 2.4, BOARD[2] + 4.6], [BOARD[0], 2.3, BOARD[2]], 0.0025, { fov: 42 }) },
  ],
  scale: [
    { f: S.scale.a, s: hold(S.scale, [SEESAW[0] - 4.0, 2.4, SEESAW[2] + 12.5], [SEESAW[0] + 0.4, 1.4, SEESAW[2]], 0.0015, { fov: 50 }) },
    { f: fa(36, "Combined"), dur: 14, s: hold(S.scale, [SEESAW[0] + 1.6, 0.9, SEESAW[2] + 4.2], [SEESAW[0] + 2.8, 0.75, SEESAW[2]], 0.004, { fov: 40, roll: 0.07 }, [fa(36, "Combined"), 0.007]) },
  ],
  share: [
    { f: S.share.a, s: (f) => { const u = (f - S.share.a) / (S.share.b - S.share.a); return { pos: [-14 + u * 4, 34 - u * 4, 30 + u * 14], look: [0, 0, 70 + u * 8], fov: 50 }; } },
  ],
  rpencil: [
    { f: S.rpencil.a, s: hold(S.rpencil, [DESK[0] + 0.7, DESK_TOP + 0.24, DESK[2] + 0.62], [DESK[0] + 0.05, DESK_TOP + 0.02, DESK[2] + 0.05], 0.0028, { fov: 38 }) },
  ],
  rlaces: [
    { f: S.rlaces.a, s: hold(S.rlaces, [hx - 0.3, 0.35, hz - 5.2], [hx - 1.3, 0.12, hz - 6.9], 0.003, { fov: 40 }, [fa(39, "night"), 0.006]) },
  ],
  rcrumbs: [
    { f: S.rcrumbs.a, s: hold(S.rcrumbs, [SEAT[0] + 1.2, 0.35, SEAT[2] + 2.4], [WALL_CRACK[0] - 0.4, 0.15, WALL_CRACK[2] + 0.2], 0.003, { fov: 40 }, [fa(40, "payday"), 0.006]) },
  ],
  rhill: [
    { f: S.rhill.a, s: hold(S.rhill, [ANTHILL[0] + 1.4, 1.1, ANTHILL[2] + 3.2], [ANTHILL[0] - 0.4, 0.8, ANTHILL[2]], 0.0022, { fov: 40 }) },
  ],
  thanks: [
    { f: S.thanks.a, s: hold(S.thanks, [BLAZE_AT[0] - 1.0, 1.4, BLAZE_AT[2] - 3.6], [BLAZE_AT[0] + 0.1, 1.2, BLAZE_AT[2]], 0.0025, { fov: 40 }) },
    { f: fa(42, "Then"), dur: 18, s: hold(S.thanks, [BLAZE_AT[0] - 0.4, 0.8, BLAZE_AT[2] - 2.6], [BLAZE_AT[0] + 0.05, 0.2, BLAZE_AT[2]], 0.003, { fov: 40 }) },
    { f: fa(43), dur: 26, s: hold(S.thanks, [BLAZE_AT[0] - 2.4, 1.3, BLAZE_AT[2] - 3.2], [BLAZE_AT[0] - 1.6, 1.25, BLAZE_AT[2] + 0.4], 0.0025, { fov: 40 }) },
  ],
  morning: [
    { f: S.morning.a, s: hold(S.morning, [BOARD[0] + 2.6, 1.2, BOARD[2] + 6.0], [BOARD[0] + 0.4, 2.2, BOARD[2]], 0.002, { fov: 44 }) },
  ],
  final: [
    { f: S.final.a, s: hold(S.final, [BOARD[0] + 1.6, 1.0, BOARD[2] + 3.3], [BOARD[0] + 1.3, 0.85, BOARD[2] + 1.6], 0.0025, { fov: 38 }) },
    { f: fa(46), dur: 24, s: hold(S.final, [BOARD[0] + 1.5, 0.95, BOARD[2] + 2.6], [BOARD[0] + 1.3, 0.92, BOARD[2] + 1.6], 0.0035, { fov: 36 }, [fa(46, "Twenty"), 0.006]) },
  ],
};

// impact kicks: the image offset flips sign every frame, decays over 7 f
const KICKS: [number, number][] = [[fa(22, "crack") + 2, 1.2], [fa(23, "snaps") + 2, 1.0], [fa(32, "stops") + 2, 1.4], [fa(30, "black") + 2, 0.8], [fa(13, "trips") + 2, 0.6], [fa(3, "melts") + 2, 0.4]];
export const kickAt = (f: number) => {
  let a = 0;
  for (const [f0, g] of KICKS) { const n = f - f0; if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5; }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1];
  const c = run(CAMS[s.key], f), a = kickAt(f);
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens blur per shot (cInf px at 1080x1920; 0 = wides sharp) ----------------
const DOFK: Record<string, number> = {
  hook: 0, board: 8, mia: 0, theo: 7, trays: 12, rank: 6, crack: 10, pip: 15, cafewide: 0, taunt: 9, nova: 10, weird: 8, pencil: 14, lockers: 10,
  crumbs: 14, anthill: 11, wait: 12, nobody: 6, heroday: 0, strand: 9, bow: 8, spark: 7, fall: 5, luckily: 9, unluckily: 0, sink: 8, grab: 11,
  shoe: 15, please: 14, black: 0, pour: 12, stop: 8, lower: 0, listen: 12, count: 6, scale: 6, share: 0, rpencil: 14, rlaces: 14, rcrumbs: 14,
  rhill: 11, thanks: 10, morning: 7, final: 13,
};
export const dofAt = (id: number) => ({ cInf: DOFK[SHOTS[id - 1].key] ?? 0 });

// ---------------- statue motion (lines 22-33) ----------------
/** statue pose: position of its base and its forward tilt (rad, + falls toward -z) */
export const statuePose = (f: number): { pos: V3; tilt: number; yaw: number } => {
  const top: V3 = [tx, TOWER_H, tz];
  const fs = fa(23, "snaps"), ff = fa(23, "falling"), fstop = fa(32, "stops"), fl0 = fa(33, "slowly"), fl1 = fe(33, "walks");
  if (f < fs) return { pos: top, tilt: f >= fa(22, "crack") ? 0.03 * Math.sin((f - fa(22, "crack")) * 2.2) : 0, yaw: 0 };
  // fall: tips off the tower, drops on an arc toward the crowd, stops above Blaze (held), then lowers upright
  const held: V3 = [HELD[0], HELD[1], HELD[2] + 1.2];
  if (f < fstop) {
    const u = clamp01((f - fs) / Math.max(1, fstop - fs)), k = u * u;
    const ease = f < ff ? 0.12 * clamp01((f - fs) / Math.max(1, ff - fs)) : 0.12 + 0.88 * clamp01((f - ff) / Math.max(1, fstop - ff)) ** 1.6;
    const pos: V3 = [top[0] + (held[0] - top[0]) * ease, top[1] + (held[1] - top[1]) * (ease * ease * 0.6 + ease * 0.4), top[2] + (held[2] - top[2]) * ease];
    return { pos, tilt: 1.35 * Math.min(1, ease * 1.2) + 0.0 * k, yaw: -0.25 * ease };
  }
  // held: a small wobble as the ants take the weight
  const w = Math.max(0, 1 - (f - fstop) / 20) * 0.06 * Math.sin((f - fstop) * 1.3);
  if (f < fl0) return { pos: held, tilt: 1.35 + w, yaw: -0.25 };
  const v = glide((f - fl0) / Math.max(1, fl1 - fl0));
  return { pos: [held[0] - 0.4 * v, held[1] * (1 - v) + 0.05 * v, held[2] + 1.6 * v], tilt: 1.35 * (1 - v), yaw: -0.25 * (1 - v) };
};
export { qx, qz, tx, tz, cx, cz, hx, hz, add, BINS, SHED };

/** event table for the sound (scripts/ft_events.mjs writes it to pipeline/f-tier/events.json) */
export const EVENTS = {
  TOTAL, FPS,
  shots: SHOTS.map((s) => ({ id: s.id, key: s.key, set: s.set, light: s.light, a: s.a, b: s.b, xfade: XFADE[s.key] ?? 0 })),
  F: {
    flash: FLASHES[0][0], goldFlash: FLASHES[1][0],
    silence0: fe(29) + 3, silence1: fa(30),
    melts: fa(3, "melts"), forFun: fa(3, "For"), wave: fa(7, "She"), ant: fa(9, "Ant"), pencil: fa(12, "back"), trips: fa(13, "trips"), crumbs: fa(14, "vanish"),
    thumbs: fa(15, "thumbs"), wait: fa(16, "Wait"), heroday: fa(18, "Hero"), neck: fa(20, "stretches"), bow: fa(21, "bow"), fireworks: fa(21, "Fireworks"),
    spark: fa(22, "spark"), crack: fa(22, "crack"), snaps: fa(23, "snaps"), falling: fa(23, "falling"), panic: fa(25, "panic"), sinks: fa(26, "sinks"), hot: fa(26, "hot"),
    grab: fa(27, "grabs"), taps: fa(28, "taps"), please: fa(29), black: fa(30, "black"), billions: fa(31, "Billions"), stops: fa(32, "stops"), floats: fa(33, "floats"),
    lands: fe(33, "walks"), counted: fa(35, "counted"), combined: fa(36, "Combined"), carried: fa(38, "carried"), nightShift: fa(39, "night"), payday: fa(40, "payday"),
    fine: fa(41, "fine"), thanks: fa(43, "Thanks"), board: fa(44, "F"), badge: fa(45, "badge"), final: fa(46), finalEnd: fe(46),
    flap: fa(1, "Her"), lift: fa(2, "lifts"), flat: fa(2, "flat"),
  },
};
