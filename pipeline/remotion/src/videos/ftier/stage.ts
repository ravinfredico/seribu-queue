// Per-shot staging: which 2D cast cards stand where, their faces and poses (every line acts), the effect cards,
// the ants (instanced), the ant carpets and the moving props. Pure function of (shot, frame).
import * as THREE from "three";
import { Pen } from "./toon";
import { drawPerson, drawPip, drawDog, Pose, fxGlow, fxBurst, fxFirework, fxSpeed, fxPuff, fxGoo, fxCrack, fxStars, fxBubble, fxCrumb, fxShadow, fxContact } from "./cast";
import { FPS, SHOTS, fa, fe, clamp01, smooth, glide, easeOut, statuePose, BLAZE_AT, HELD, qx, qz, tx, tz, cx, cz, hx, hz } from "./story";
import { V3, BOARD, PLAY_CRACK, SEESAW, ANTHILL, BUS, STAGE, FLOAT_T, SEAT, WALL_CRACK, DESK, DESK_TOP, TOWER_H } from "./sets";

export type Place = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number; scale?: number; mirror?: boolean; size: [number, number, number]; card?: [number, number]; roll?: number; yaw?: number };
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean; glow?: number };
export type AntCmd = { x: number; y: number; z: number; yaw: number; s: number; pitch?: number };
export type Carpet = { x: number; z: number; r: number; y?: number; sx?: number; sz?: number; pillar?: [number, number] };
export type Dyn = { busY: number; busTilt: number; melt: number; tableBob: number; pencil: V3 | null; pencilYaw: number; crumbs: number; seesaw: number; board: number;
  statue: { pos: V3; tilt: number; yaw: number }; statueGlow: number; trayHide: boolean };
export type Stage = { places: Place[]; fx: FxPlace[]; ants: AntCmd[]; carpets: Carpet[]; dyn: Dyn };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sunDir: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const tmp = new THREE.Vector3();
const tier = (d: number): [number, number, number] => (d < 2.2 ? [1800, 3000, 3.0] : d < 5 ? [1080, 1800, 1.8] : d < 14 ? [540, 900, 0.9] : [240, 400, 0.4]);
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
/** eyelid 0..1: blinks every 0.5-2.3 s (4-frame half/shut/shut/half), plus a blink on every expression swap */
const LID = [0.5, 1, 1, 0.5];
const lidAt = (f: number, i: number, swaps: number[] = []) => {
  for (const s of swaps) { const k = f - s + 1; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 600; n++) { const k = f - s; if (k >= 0 && k < 4) return LID[k]; s += Math.round(15 + 54 * hh(i * 31 + n, 13)); }
  return 0;
};
const WHO_I: Record<string, number> = { raka: 1, blaze: 2, nova: 3, strand: 4, mia: 5, theo: 6 };

export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const s = SHOTS[id - 1], t = f / FPS;
  const places: Place[] = [], fx: FxPlace[] = [], ants: AntCmd[] = [], carpets: Carpet[] = [];
  const dyn: Dyn = { busY: 0, busTilt: 0, melt: 0, tableBob: 0.08 * Math.sin(t * 1.6), pencil: null, pencilYaw: 0.4, crumbs: 14, seesaw: 0, board: 0,
    statue: statuePose(f), statueGlow: 0, trayHide: false };
  const sunTail = new THREE.Vector3(-cam.sunDir.x, 0, -cam.sunDir.z).normalize();
  const sunEl = Math.asin(Math.min(0.99, Math.max(0.1, cam.sunDir.y)));
  /** a person card at (x, y, z), feet on y; kids are 0.78 of the card scale */
  const person = (who: string, x: number, y: number, z: number, pose: Pose, o: { scale?: number; swaps?: number[]; shadow?: boolean; mirror?: boolean; roll?: number } = {}) => {
    const kid = ["raka", "nova", "mia", "kid0", "kid1", "kid2", "kid3", "kid4", "kid5"].includes(who), base = (kid ? 0.82 : 1) * (o.scale ?? 1);
    const d = cam.pos.distanceTo(tmp.set(x, y + 1.0 * base, z)) / base;
    const [w, h, k] = tier(d);
    const i = WHO_I[who] ?? (who.length * 7 + Math.round(x * 3 + z));
    const p2: Pose = { ...pose, blink: pose.blink ?? lidAt(f, i, o.swaps) };
    places.push({ key: `P|${who}|${fkey(p2)}`, draw: (p) => drawPerson(p, who, p2), x, y, z, scale: base, size: [w, h, k], mirror: o.mirror, roll: o.roll });
    if (o.shadow !== false && y < 0.2) shadow(x, y, z, base);
  };
  const shadow = (x: number, y: number, z: number, sc = 1, k = 1) => {
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(sunEl))) * sc, hgt = len + 0.55 * sc, c = 0.3 * hgt, rot = Math.atan2(-sunTail.x, -sunTail.z);
    fx.push({ key: `blob|shadow|${k}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, k < 1 ? "#a3a6c4" : "#6b6e9c"), x: x + sunTail.x * c, y: y + 0.02, z: z + sunTail.z * c, w: 0.7 * sc, h: hgt, flat: true, rot });
    fx.push({ key: `blob|contact|${k}`, cw: 128, ch: 128, draw: (p) => fxContact(p, "#4a4d7a"), x, y: y + 0.024, z, w: 0.55 * sc, h: 0.42 * sc, flat: true, rot });
  };
  const pip = (x: number, y: number, z: number, o: { wave?: number; look?: number; happy?: boolean }, size = 0.07, mirror = false) => {
    const d = cam.pos.distanceTo(tmp.set(x, y, z)), res = d < 0.6 ? 1.6 : d < 2 ? 1.0 : 0.5, bl = lidAt(f, 77);
    places.push({ key: `PIP|${fkey({ ...o, bl })}|${res}`, draw: (p) => drawPip(p, { ...o, blink: bl }), x, y, z, scale: size / 1.3, size: [Math.round(600 * res), Math.round(600 * res), res], card: [600, 600], mirror });
  };
  const bubble = (kind: "heart" | "thumb" | "dots" | "bang", x: number, y: number, z: number, w: number, f0: number) => {
    const pop = clamp01((f - f0) / 5); if (pop <= 0) return;
    fx.push({ key: "bub" + kind, cw: 400, ch: 400, draw: (p) => fxBubble(p, kind), x, y, z, w: w * (0.6 + 0.4 * easeOut(pop)), h: w * (0.6 + 0.4 * easeOut(pop)) });
  };
  /** ants marching along a polyline (closed = false), n ants spaced along it, moving at v m/s */
  const trail = (pts: V3[], n: number, v: number, size: number, phase = 0, from = 0, to = 1) => {
    const seg: number[] = [0]; for (let i = 1; i < pts.length; i++) seg.push(seg[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
    const L = seg[seg.length - 1];
    for (let k = 0; k < n; k++) {
      const u = (((k / n) * L + t * v + phase) % L + L) % L; if (u / L < from || u / L > to) continue;
      let i = 1; while (i < seg.length - 1 && seg[i] < u) i++;
      const a = pts[i - 1], b = pts[i], w = (u - seg[i - 1]) / Math.max(1e-6, seg[i] - seg[i - 1]);
      const wob = 0.12 * size * Math.sin(k * 3.1 + t * 9);
      const dx = b[0] - a[0], dz = b[2] - a[2], nl = Math.hypot(dx, dz) || 1;
      ants.push({ x: a[0] + dx * w - (dz / nl) * wob, y: a[1] + (b[1] - a[1]) * w, z: a[2] + dz * w + (dx / nl) * wob, yaw: Math.atan2(-dz, dx), s: size * (0.85 + 0.3 * hh(k, 3)), pitch: Math.atan2(b[1] - a[1], nl) });
    }
  };
  /** ants spreading out of a source point: radius grows with time, density n */
  const spread = (x: number, z: number, r: number, n: number, size: number, y = 0.02, seed = 1) => {
    for (let k = 0; k < n; k++) {
      const a = hh(k, seed) * Math.PI * 2, rr = r * Math.sqrt(hh(k, seed + 1)), wig = 0.25 * Math.sin(t * 3 + k);
      const px = x + Math.cos(a) * rr, pz = z + Math.sin(a) * rr;
      ants.push({ x: px, y, z: pz, yaw: -a + wig + Math.PI, s: size * (0.8 + 0.4 * hh(k, seed + 2)) });
    }
  };
  /** the square crowd on Hero Day (kids and adults in hero outfits) */
  const CROWD: [string, number, number][] = [];
  for (let i = 0; i < 44; i++) {
    const who = i % 3 === 2 ? `adult${i % 4}` : `kid${i % 6}`;
    const a = hh(i, 21) * Math.PI * 2, rr = 4 + 15 * Math.sqrt(hh(i, 22));
    const x = qx + Math.cos(a) * rr, z = qz + 2 + Math.sin(a) * rr * 0.8;
    if (Math.hypot(x - STAGE[0], z - STAGE[2]) < 4.8 || Math.hypot(x - BLAZE_AT[0], z - BLAZE_AT[2] - 0.5) < 3.4 || Math.abs(x - tx) < 4 && z > tz - 5 || Math.hypot(x - (qx - 4.5), z - (qz + 0.2)) < 2.4) continue;
    CROWD.push([who, x, z]);
  }
  const crowd = (mode: "cheer" | "watch" | "panic" | "awe" | "frozen", f0 = s.a) => {
    CROWD.forEach(([who, x, z], i) => {
      const dc = cam.pos.distanceTo(tmp.set(x, 1, z)); if (dc > 60 || dc < 3.2) return;
      let px = x, pz = z, pose: Pose;
      if (mode === "panic") { const run = (f - f0) / FPS; const dir = Math.atan2(z - qz, x - qx); px = x + Math.cos(dir) * run * 1.6; pz = z + Math.sin(dir) * run * 1.2; pose = { expr: i % 2 ? "shock" : "worried", arms: "up", step: Math.floor(f / 4 + i) % 4, look: i % 3 - 1 }; }
      else if (mode === "cheer") pose = { expr: i % 3 ? "happy" : "laugh", arms: i % 2 ? "wave" : "down", wave: Math.sin(t * 6 + i) * 0.5 + 0.5 };
      else if (mode === "awe") pose = { expr: i % 2 ? "shock" : "relief", look: i % 3 - 1 };
      else if (mode === "frozen") pose = { expr: "shock", arms: i % 2 ? "up" : "down" };
      else pose = { expr: i % 4 ? "neutral" : "smile", look: hh(i, 5) > 0.5 ? 1 : -1 };
      person(who, px, 0, pz, pose);
    });
  };
  const L = (n: number, ph?: string, occ = 0) => fa(n, ph, occ);
  switch (s.key) {
    // ---------------- 0 hook: flash-forward (ants hold the statue over the square) ----------------
    case "hook": {
      dyn.statue = { pos: [HELD[0], HELD[1], HELD[2] + 1.2], tilt: 1.35 + 0.02 * Math.sin(t * 3), yaw: -0.25 };
      carpets.push({ x: BLAZE_AT[0], z: BLAZE_AT[2] + 0.5, r: 9, pillar: [0, 0] }, { x: HELD[0] + 0.5, z: HELD[2] + 1.2, r: 0.9, pillar: [0, HELD[1]] }, { x: HELD[0] - 1.3, z: HELD[2] - 3.6, r: 0.8, pillar: [0, HELD[1] - 0.2] });
      spread(BLAZE_AT[0], BLAZE_AT[2] + 0.5, 9, 3000, 0.14, 0.07, 3);
      person("blaze", BLAZE_AT[0], 0.03, BLAZE_AT[2], { expr: "shock", arms: "up", look: 1 }, { shadow: false });
      person("raka", qx - 1.0, 0.03, qz + 0.2, { expr: "proud", arms: "down" }, { shadow: false });
      crowd("awe");
      break;
    }
    case "board": { dyn.board = f >= L(0, "dead") ? 2 : 0; break; }
    // ---------------- 1-3 proof ----------------
    case "mia": {
      const u = (f - s.a) / (s.b - s.a), mz = 11 - u * 9;
      person("mia", 0.4, 3.7 + 0.15 * Math.sin(t * 4), mz, { expr: "happy", arms: "up", fly: true, tilt: -14 }, { shadow: false });
      fx.push({ key: "speed", cw: 400, ch: 240, draw: fxSpeed, x: 0.6, y: 4.6, z: mz + 1.2, w: 1.4, h: 0.8, soft: true });
      const dz = mz + 2.6 + 0.3 * Math.sin(t * 3);
      if (f >= L(1, "Her") - 6) places.push({ key: `DOG|${q((t * 12) % (Math.PI * 2), 8)}`, draw: (p) => drawDog(p, t), x: -0.3, y: 3.2 + 0.2 * Math.sin(t * 5), z: dz, scale: 0.7, size: [600, 500, 1], card: [600, 500], mirror: true });
      shadow(0.4, 0.0, mz, 0.8, 0.6);
      ["kid1", "kid3", "kid4"].forEach((k, i) => person(k, -5.3 + i * 0.8, 0.12, 4 + i * 2.5, { expr: i === 1 ? "neutral" : "smile", step: Math.floor(f / 5 + i) % 4 }));
      person("adult0", 5.4, 0.12, 8, { expr: "neutral", arms: "wave", wave: Math.sin(t * 5) });
      break;
    }
    case "theo": {
      const lift = easeOut((f - s.a) / 14);
      dyn.busY = 0.9 * lift; dyn.busTilt = -0.5 * lift;
      person("theo", BUS[0] - 2.7, 0, BUS[2] + 1.2, { expr: f > L(2, "flat") ? "proud" : "happy", arms: "up" }, { scale: 1.12, swaps: [L(2, "flat")] });
      if (f > L(2, "flat")) bubble("bang", BUS[0] - 1.6, 1.0, BUS[2] + 4.4, 0.45, L(2, "flat"));
      person("kid0", BUS[0] - 3.4, 0.12, BUS[2] + 1.0, { expr: "smile" }); person("kid2", BUS[0] - 3.0, 0.12, BUS[2] - 1.6, { expr: "neutral", look: 1 });
      fx.push({ key: `puff${q(clamp01((f - s.a) / 18), 20)}`, cw: 400, ch: 400, draw: (p) => fxPuff(p, q(clamp01((f - s.a) / 18), 20)), x: BUS[0] - 2.2, y: 0.3, z: BUS[2] + 1.6, w: 1.6, h: 1.6, soft: true });
      break;
    }
    case "trays": {
      const m = clamp01((f - L(3, "melts")) / 30);
      dyn.melt = m;
      const forFun = f >= L(3, "For");
      person("blaze", cx - 5.0, 0, cz - 2.0, { expr: forFun ? "smug" : "stern", arms: forFun ? "wave" : "palms", wave: 0.3, glow: forFun ? 0.5 : 1.0 }, { swaps: [L(3, "For")] });
      fx.push({ key: `goo${q(m, 20)}`, cw: 400, ch: 400, draw: (p) => fxGoo(p, q(m, 20)), x: cx - 5.0, y: 0.805, z: cz - 1.15, w: 0.5 * (0.5 + m), h: 0.5 * (0.5 + m), flat: true });
      fx.push({ key: "glowT", cw: 256, ch: 256, draw: (p) => fxGlow(p), x: cx - 5.0, y: 0.95, z: cz - 1.3, w: 0.8, h: 0.8, soft: true, glow: 1.3 });
      person("kid4", cx - 2.6, 0, cz - 2.2, { expr: "worried", look: -1 }); person("kid1", cx - 7.4, 0, cz - 2.0, { expr: forFun ? "shock" : "neutral", look: 1 });
      break;
    }
    case "rank": {
      dyn.board = f >= L(4, "number") ? 2 : 0;
      person("raka", BOARD[0] + 1.0, 0, BOARD[2] + 2.4, { expr: f >= L(4, "Out") ? "sad" : "neutral", look: -1 }, { swaps: [L(4, "Out")] });
      person("kid1", BOARD[0] - 2.4, 0, BOARD[2] + 4.2, { expr: "laugh", step: Math.floor(f / 5) % 4 });
      break;
    }
    case "crack": {
      person("raka", PLAY_CRACK[0] - 0.6, 0.04, PLAY_CRACK[2] - 0.5, { expr: f >= L(5, "talk") ? "smile" : "neutral", mode: "sit" }, { swaps: [L(5, "talk")] });
      trail([[PLAY_CRACK[0] + 0.1, 0.05, PLAY_CRACK[2] + 0.05], [PLAY_CRACK[0] + 0.9, 0.05, PLAY_CRACK[2] + 0.5], [PLAY_CRACK[0] + 2.2, 0.05, PLAY_CRACK[2] + 0.4]], 22, 0.15, 0.06);
      ["kid0", "kid5"].forEach((k, i) => person(k, PLAY_CRACK[0] + 3 + i * 1.5, 0.04, PLAY_CRACK[2] - 6 - i, { expr: "laugh", step: Math.floor(f / 5 + i) % 4 }));
      break;
    }
    case "pip": {
      const wave = f >= L(7, "She") ? 0.5 + 0.5 * Math.sin((f - L(7, "She")) * 0.5) : 0;
      pip(PLAY_CRACK[0] + 0.08, 0.045, PLAY_CRACK[2] + 0.02, { wave: f >= L(7, "That's") ? 0 : wave, look: 0.6, happy: true }, 0.075);
      trail([[PLAY_CRACK[0] + 0.3, 0.05, PLAY_CRACK[2] - 0.1], [PLAY_CRACK[0] + 0.7, 0.05, PLAY_CRACK[2] + 0.3]], 7, 0.05, 0.03);
      person("raka", PLAY_CRACK[0] - 0.3, 0.04, PLAY_CRACK[2] - 0.9, { expr: f >= L(7, "That's") ? "neutral" : "smile", mode: "sit", look: 1 }, { swaps: [L(7, "That's")] });
      break;
    }
    // ---------------- 8-10 the hurt ----------------
    case "cafewide": case "taunt": {
      // floating table: four S-tier kids sitting on top (Blaze leans over the edge in the taunt)
      const ty = FLOAT_T[1] + dyn.tableBob;
      const tk = ["kid2", "kid4", "kid0"]; tk.forEach((k, i) => person(k, FLOAT_T[0] - 1.6 + i * 1.6, ty + 0.06, FLOAT_T[2] - 0.35, { expr: i === 1 ? "laugh" : "smile", mode: "sit" }, { shadow: false }));
      const taunt = s.key === "taunt";
      person("blaze", FLOAT_T[0] + 2.0, ty + 0.06, FLOAT_T[2] + 0.2, { expr: taunt ? "laugh" : "smug", mode: taunt ? "stand" : "sit", arms: taunt ? "point" : "down", look: taunt ? -1 : 0 }, { shadow: false, roll: taunt ? -0.25 : 0 });
      person("raka", SEAT[0], 0, SEAT[2] - 0.05, { expr: taunt ? "sad" : "neutral", mode: "sit", look: taunt ? 1 : 0 });
      for (const [k, x, z] of [["kid1", cx - 7, cz + 2.6], ["kid3", cx + 2, cz + 2.6], ["kid5", cx - 4, cz + 6.2], ["adult1", cx - 11.6, cz - 3.0]] as const) person(k, x, 0, z, { expr: "neutral", mode: k === "adult1" ? "stand" : "sit" });
      if (taunt) fx.push({ key: "tray", cw: 400, ch: 400, draw: (p) => fxBubble(p, "dots"), x: FLOAT_T[0] + 2.6, y: ty + 1.9, z: FLOAT_T[2] + 0.3, w: 0.5, h: 0.5 });
      break;
    }
    case "nova": {
      const u = (f - s.a) / (s.b - s.a), rz = -38.5 - u * 4.5;
      person("raka", -0.35, 0.12, rz, { expr: f > L(10, "She's") ? "smile" : "neutral", step: Math.floor(f / 5) % 4 }, { swaps: [L(10, "She's")] });
      person("nova", 0.75, 0.55 + 0.08 * Math.sin(t * 5), rz - 1.1, { expr: "happy", arms: "wave", wave: Math.sin(t * 7), fly: true, tilt: -6 }, { shadow: false });
      shadow(0.75, 0.12, rz - 1.1, 0.8, 0.6);
      person("kid2", -1.4, 0.12, -47.0, { expr: "neutral" }); person("kid3", 2.4, 0.12, -47.6, { expr: "smile", step: Math.floor(f / 5) % 4 });
      break;
    }
    case "weird": {
      person("raka", hx - 0.4, 0, hz + 4.0 - (f - s.a) / FPS * 0.7, { expr: "worried", step: Math.floor(f / 5) % 4, look: -1 });
      trail([[hx - 1.94, 0.02, hz + 12], [hx - 1.94, 0.02, hz - 6]], 50, 0.25, 0.05);
      person("kid0", hx + 1.3, 0, hz - 3, { expr: "neutral" });
      break;
    }
    // ---------------- 12-15 clues ----------------
    case "pencil": {
      dyn.pencil = [DESK[0] + 0.1, DESK_TOP + 0.013, DESK[2] + 0.05];
      trail([[DESK[0] + 0.22, DESK_TOP + 0.002, DESK[2] + 0.12], [DESK[0] + 0.5, DESK_TOP + 0.002, DESK[2] + 0.36], [DESK[0] + 0.56, DESK_TOP - 0.05, DESK[2] + 0.38], [DESK[0] + 0.56, 0.0, DESK[2] + 0.36], [DESK[0] + 1.2, 0.002, DESK[2] + 0.9]], 34, 0.06, 0.02, 0, 0.0, 1);
      if (f > L(12, "Next")) bubble("dots", DESK[0] + 0.55, DESK_TOP + 0.35, DESK[2] + 0.05, 0.16, L(12, "Next") + 6);
      break;
    }
    case "lockers": {
      const trip = f >= L(13, "trips");
      person("raka", hx - 1.3, 0, hz - 7.6, { expr: trip ? "shock" : "worried", look: 1 }, { swaps: [L(13, "trips")] });
      if (!trip) person("blaze", hx + 0.2, 0, hz - 6.3, { expr: "smug", arms: "point" });
      else person("blaze", hx + 0.2, 0.02, hz - 6.3, { expr: "shock", mode: "fall", laces: true }, { roll: 0.5 * Math.min(1, (f - L(13, "trips")) / 6) });
      if (trip) { fx.push({ key: `stars${q((t * 0.9) % 1, 30)}`, cw: 420, ch: 210, draw: (p) => fxStars(p, q((t * 0.9) % 1, 30)), x: hx + 0.5, y: 0.9, z: hz - 6.2, w: 0.75, h: 0.38 }); spread(hx + 0.2, hz - 6.1, 0.2 + (f - L(13, "trips")) / FPS * 0.6, 16, 0.04, 0.01, 7); }
      break;
    }
    case "crumbs": {
      const k = clamp01((f - L(14, "crumbs") - 6) / 60);
      dyn.crumbs = Math.round(14 * (1 - k));
      person("raka", SEAT[0], 0, SEAT[2] - 0.05, { expr: "neutral", mode: "sit", look: 1 });
      // a neat dotted line of crumbs heading for the crack (the ants are too small to notice yet)
      for (let i = 0; i < 9; i++) { const u = ((i / 9 + (f - s.a) / FPS * 0.08) % 1), x = SEAT[0] + 0.4 + (WALL_CRACK[0] - SEAT[0] - 0.4) * u, z = SEAT[2] + 0.3 + (WALL_CRACK[2] - SEAT[2] - 0.3) * u; if (u * 9 < k * 12) fx.push({ key: "crumb", cw: 160, ch: 120, draw: fxCrumb, x, y: 0.035, z, w: 0.07, h: 0.05 }); }
      trail([[SEAT[0] + 0.4, 0.004, SEAT[2] + 0.3], [WALL_CRACK[0] - 0.05, 0.004, WALL_CRACK[2]]], 30, 0.25, 0.02);
      break;
    }
    case "anthill": {
      person("raka", ANTHILL[0] - 1.9, 0.02, ANTHILL[2] + 0.7, { expr: f >= L(15, "thumbs") ? "shock" : "neutral", look: 1 }, { swaps: [L(15, "thumbs")] });
      trail([[ANTHILL[0] + 2.5, 0.03, ANTHILL[2] + 1.5], [ANTHILL[0] + 0.6, 0.03, ANTHILL[2] + 0.4], [ANTHILL[0] + 0.2, 0.5, ANTHILL[2] + 0.05]], 36, 0.1, 0.05);
      break;
    }
    case "wait": {
      person("raka", ANTHILL[0] - 1.9, 0.02, ANTHILL[2] + 0.7, { expr: f >= L(16, "Who") ? "worried" : "shock", look: -1 }, { swaps: [L(16, "Who")] });
      bubble("dots", ANTHILL[0] - 1.4, 2.2, ANTHILL[2] + 0.7, 0.55, L(16, "Who"));
      break;
    }
    case "nobody": {
      person("raka", 22, 0.72, -57.9, { expr: f >= L(17, "Nobody", 1) ? "sad" : "neutral", mode: "sit" }, { shadow: false, swaps: [L(17, "Nobody", 1)] });
      ["kid1", "kid2", "kid5"].forEach((k, i) => person(k, 32 + i * 1.6, 0.04, -44 - i * 0.8, { expr: "laugh", arms: i === 1 ? "wave" : "down", wave: Math.sin(t * 6) }));
      break;
    }
    // ---------------- 18-23 Hero Day crisis ----------------
    case "heroday": {
      crowd("cheer");
      person("strand", STAGE[0] + 1.2, 1.0, STAGE[2] + 0.4, { expr: "smile" }, { shadow: false });
      person("blaze", STAGE[0] - 1.2, 1.0, STAGE[2] + 0.2, { expr: "smug" }, { shadow: false });
      person("raka", qx - 4.5, 0.04, qz + 0.2, { expr: "neutral" });
      for (let i = 0; i < 6; i++) { const u = ((t * 0.3 + i / 6) % 1); fx.push({ key: `fw${i % 3}${q(u, 20)}`, cw: 400, ch: 400, draw: (p) => fxFirework(p, q(u, 20), ["#ffd23f", "#e8432e", "#22b3c7"][i % 3]), x: qx - 14 + i * 5.5, y: 18 + i % 2 * 4, z: tz + 6, w: 4.5 * (0.6 + u), h: 4.5 * (0.6 + u), soft: true, glow: 1.6 }); }
      break;
    }
    case "strand": {
      const nk = 40 + 420 * glide((f - s.a) / 40);
      person("strand", STAGE[0] + 0.2, 1.0, STAGE[2] + 0.2, { expr: "happy", neck: nk }, { shadow: false, scale: 1 + nk / 900 });
      person("blaze", STAGE[0] - 1.6, 1.0, STAGE[2], { expr: "smug" }, { shadow: false });
      crowd("watch");
      break;
    }
    case "bow": {
      const fw = f >= L(21, "Fireworks");
      person("blaze", STAGE[0] - 1.0, 1.0, STAGE[2], { expr: fw ? "laugh" : "smug", arms: fw ? "up" : "bow", glow: fw ? 1.2 : 0 }, { shadow: false, swaps: [L(21, "Fireworks")] });
      person("strand", STAGE[0] + 1.7, 1.0, STAGE[2] + 0.5, { expr: "smile", neck: 60 }, { shadow: false, scale: 1.07 });
      crowd("cheer");
      if (fw) for (let i = 0; i < 5; i++) { const u = clamp01((f - L(21, "Fireworks") - i * 5) / 26); if (u <= 0) continue; fx.push({ key: `fw${i % 3}${q(u, 20)}`, cw: 400, ch: 400, draw: (p) => fxFirework(p, q(u, 20), ["#ffd23f", "#e8432e", "#22b3c7"][i % 3]), x: STAGE[0] - 3 + i * 1.6 - 4 * u, y: 3 + u * (6 + i), z: STAGE[2] + 2 + u * 6, w: 2.2 * (0.4 + u), h: 2.2 * (0.4 + u), soft: true, glow: 1.8 }); }
      break;
    }
    case "spark": {
      const u = clamp01((f - s.a) / Math.max(1, L(22, "crack") - s.a));
      fx.push({ key: "spark", cw: 256, ch: 256, draw: (p) => fxGlow(p, "255,200,80"), x: STAGE[0] - 4 + (tx - STAGE[0] + 4) * u, y: 6 + (TOWER_H + 0.6 - 6) * u, z: STAGE[2] + (tz - 3 - STAGE[2]) * u, w: 1.2, h: 1.2, soft: true, glow: 3 });
      if (f >= L(22, "crack")) { const k = clamp01((f - L(22, "crack")) / 8); fx.push({ key: `crack${q(k, 10)}`, cw: 400, ch: 400, draw: (p) => fxCrack(p, q(k, 10)), x: tx, y: TOWER_H + 0.9, z: tz - 1.75, w: 2.2, h: 2.2 }); fx.push({ key: `burst${q(k, 10)}`, cw: 400, ch: 400, draw: (p) => fxBurst(p, q(k, 10), "#ffd23f", 12), x: tx, y: TOWER_H + 0.6, z: tz - 1.8, w: 3.2, h: 3.2 }); }
      break;
    }
    case "fall": {
      crowd("frozen");
      person("blaze", BLAZE_AT[0], 0.04, BLAZE_AT[2], { expr: "shock", arms: "up", look: 1 });
      person("raka", qx - 4.5, 0.04, qz + 0.2, { expr: "shock", look: 1 });
      break;
    }
    case "luckily": {
      person("theo", qx - 1.2, 0.04, qz + 2.0, { expr: "proud", arms: "up" }, { scale: 1.12 });
      person("mia", qx + 1.4, 1.2 + 0.1 * Math.sin(t * 4), qz + 2.6, { expr: "happy", arms: "up", fly: true }, { shadow: false });
      person("blaze", BLAZE_AT[0], 0.04, BLAZE_AT[2], { expr: "smug", arms: "palms", glow: 1 });
      person("nova", qx - 3.0, 0.9, qz + 3.0, { expr: "happy", arms: "wave", wave: 1, fly: true }, { shadow: false });
      crowd("watch");
      break;
    }
    case "unluckily": {
      crowd("panic", s.a);
      const run = (f - s.a) / FPS;
      person("theo", qx - 1.2 - run, 0.04, qz + 2.0, { expr: "shock", arms: "up", step: Math.floor(f / 4) % 4 }, { scale: 1.12 });
      person("mia", qx + 1.4 + run * 1.5, 1.2, qz + 2.6 - run, { expr: "shock", arms: "up", fly: true, tilt: 20 }, { shadow: false });
      person("blaze", BLAZE_AT[0], 0.04, BLAZE_AT[2], { expr: "shock", arms: "up" });
      fx.push({ key: "bubbang", cw: 400, ch: 400, draw: (p) => fxBubble(p, "bang"), x: qx + 0.5, y: 3.4, z: qz + 2, w: 1.0, h: 1.0 });
      break;
    }
    case "sink": {
      const sinkK = clamp01((f - s.a - 8) / 24);
      person("theo", BLAZE_AT[0] - 1.6, -0.9 * sinkK, BLAZE_AT[2] + 0.2, { expr: "pained", arms: "up" }, { scale: 1.12, shadow: false });
      fx.push({ key: "potholes", cw: 400, ch: 400, draw: (p) => fxCrack(p, 1), x: BLAZE_AT[0] - 1.6, y: 0.06, z: BLAZE_AT[2] + 0.2, w: 2.2 * sinkK + 0.01, h: 2.2 * sinkK + 0.01, flat: true });
      const fire = f >= L(26, "Blaze's");
      person("blaze", BLAZE_AT[0] + 1.0, 0.04, BLAZE_AT[2] - 0.2, { expr: fire ? "worried" : "stern", arms: "palms", glow: fire ? 1.4 : 0.6 }, { swaps: [L(26, "Blaze's")] });
      dyn.statueGlow = fire ? clamp01((f - L(26, "Blaze's")) / 20) : 0;
      if (fire) fx.push({ key: "heatglow", cw: 256, ch: 256, draw: (p) => fxGlow(p, "255,120,40"), x: HELD[0], y: 5.5, z: HELD[2], w: 4, h: 4, soft: true, glow: 1.6 });
      break;
    }
    case "grab": {
      person("raka", qx - 4.5, 0.04, qz + 0.2, { expr: "shock", arms: "reach" });
      person("nova", qx - 3.6, 0.35 + 0.1 * Math.sin(t * 8), qz + 0.6, { expr: "worried", arms: "reach", fly: true, tilt: 22 }, { shadow: false, mirror: true });
      crowd("panic", SHOTS.find((x) => x.key === "unluckily")!.a);
      break;
    }
    case "shoe": {
      const tap = f >= L(28, "taps") && f < L(28, "taps") + 10;
      pip(qx - 4.42, 0.04, qz + 0.08, { wave: tap ? 1 : 0, look: f >= L(28, "Looking") ? 1 : 0.2 }, 0.06);
      person("raka", qx - 4.5, 0.04, qz + 0.2, { expr: "worried", look: 0 }, { shadow: true });
      break;
    }
    case "please": {
      person("raka", qx - 4.5, 0.04, qz + 0.2, { expr: f >= fe(29) ? "soft" : "worried", look: 0 });
      break;
    }
    // ---------------- 30-34 the turn and the payoff ----------------
    case "black": {
      const k = clamp01((f - s.a) / 34);
      carpets.push({ x: qx, z: qz + 2, r: 1 + 28 * easeOut(k) });
      crowd("frozen");
      person("blaze", BLAZE_AT[0], 0.04, BLAZE_AT[2], { expr: "shock", arms: "up", look: 1 });
      break;
    }
    case "pour": {
      const k = clamp01((f - s.a) / 50);
      for (const [x, z] of [[-8, 92], [-14, 100], [4, 96], [7, 88]]) { spread(qx + x, z, 0.4 + 2.6 * k, 500, 0.08, 0.08, x * 3 + z); }
      trail([[qx - 7.2, 0.08, 92.2], [qx - 7.8, 0.08, 92.0], [qx - 8.3, 0.08, 91.7]], 60, 0.4, 0.07);
      carpets.push({ x: qx, z: qz + 2, r: 4 + 26 * k });
      carpets.push({ x: -17, z: 88, r: 3.5 * k + 0.2, y: 0.1 });
      crowd("awe");
      break;
    }
    case "stop": case "lower": case "listen": {
      carpets.push({ x: qx, z: qz + 2, r: 30 });
      spread(BLAZE_AT[0] - 1, BLAZE_AT[2], 6, 1800, 0.1, 0.07, 11);
      const lowerK = s.key === "stop" ? 0 : s.key === "lower" ? glide((f - fa(33, "slowly")) / Math.max(1, fe(33, "walks") - fa(33, "slowly"))) : 1;
      const st = dyn.statue;
      if (lowerK < 1) { carpets.push({ x: st.pos[0], z: st.pos[2], r: 0.9, pillar: [0, Math.max(0.1, st.pos[1])] }, { x: st.pos[0] - 1.3, z: st.pos[2] - 4.2 * (1 - lowerK), r: 0.8, pillar: [0, Math.max(0.1, st.pos[1] - 0.2)] }); }
      person("blaze", BLAZE_AT[0], 0.05, BLAZE_AT[2], { expr: s.key === "stop" ? "shock" : "relief", arms: s.key === "stop" ? "up" : "down", look: s.key === "stop" ? 1 : 0 }, { shadow: false });
      person("raka", qx - 4.5, 0.05, qz + 0.2, { expr: s.key === "listen" ? "soft" : "shock" }, { shadow: false });
      if (s.key === "listen") pip(qx - 4.3, 0.06, qz + 0.0, { look: 1, happy: true }, 0.06);
      crowd("awe");
      break;
    }
    // ---------------- 35-37 You see ----------------
    case "count": {
      dyn.board = f >= fa(35, "Two") ? 110 : 100 + Math.min(10, Math.floor((f - s.a) / Math.max(1, (fa(35, "ants") - s.a) / 10)));
      trail([[BOARD[0] - 2.0, 0.02, BOARD[2] + 0.6], [BOARD[0] + 2.0, 0.02, BOARD[2] + 0.6], [BOARD[0] + 4.0, 0.02, BOARD[2] + 3.0]], 120, 0.2, 0.08);
      break;
    }
    case "scale": {
      dyn.seesaw = -0.2 * smooth((f - s.a - 10) / 24); // the ant end (+x) goes down: ants outweigh birds + mammals
      const sx = SEESAW[0], sz = SEESAW[2], tilt = dyn.seesaw;
      const endY = (dx: number) => 1.05 + 0.12 + Math.sin(-tilt) * -dx;
      // birds and mammals on the -x end (comic cards, original drawings: lion-ish cat, elephant-ish, birds)
      // wild mammals on the -x end (original comic cards: an elephant, a deer, a bear)
      ([[0, -3.0, -0.15, 0.9], [1, -2.1, 0.2, 0.7], [2, -1.4, -0.1, 0.62]] as const).forEach(([k, dx, dz, sc]) => {
        const sh = f > fa(36, "Combined") ? 1 : 0;
        places.push({ key: `MAM|${k}|${sh}`, draw: (p) => mammalCard(p, k, sh), x: sx + dx, y: endY(dx), z: sz + dz, scale: sc, size: [900, 900, 1.5], card: [600, 600] });
      });
      for (let i = 0; i < 6; i++) fx.push({ key: `bird${i % 2}`, cw: 300, ch: 200, draw: (p) => birdCard(p, i % 2), x: sx - 3.2 + (i % 3) * 0.5, y: endY(-3) + 1.2 + Math.floor(i / 3) * 0.35 + 0.05 * Math.sin(t * 8 + i), z: sz + 0.1, w: 0.42, h: 0.28 });
      carpets.push({ x: sx + 2.8, z: sz, r: 0.7, y: endY(2.8) + 0.02, pillar: [endY(2.8), endY(2.8) + 0.55] });
      spread(sx + 2.8, sz, 0.8, 160, 0.08, endY(2.8) + 0.05, 13);
      break;
    }
    case "share": {
      // rivers of ants running down the street toward the square
      for (let r2 = 0; r2 < 4; r2++) trail([[-3 + r2 * 2, 0.15, -40], [-3 + r2 * 2, 0.15, 74], [-3 + r2 * 2.5, 0.06, 90]], 900, 3.5, 0.3, r2 * 7);
      carpets.push({ x: qx, z: qz + 2, r: 26 }, { x: 0, z: 20, r: 4, sx: 1, sz: 14 });
      break;
    }
    // ---------------- 38-41 replays with the ants visible ----------------
    case "rpencil": {
      const u = clamp01((f - s.a) / (s.b - s.a));
      dyn.pencil = [DESK[0] + 0.6 - 0.5 * u, DESK_TOP + 0.03, DESK[2] + 0.4 - 0.35 * u]; dyn.pencilYaw = 0.6;
      for (let i = 0; i < 10; i++) { const k = (i - 4.5) / 4.5; ants.push({ x: dyn.pencil[0] + k * 0.08 * Math.cos(0.6), y: DESK_TOP + 0.002, z: dyn.pencil[2] - k * 0.08 * Math.sin(0.6) + (i % 2 ? 0.015 : -0.015), yaw: Math.atan2(0.35, -0.5) + Math.PI, s: 0.014 }); }
      trail([[DESK[0] + 0.9, DESK_TOP + 0.002, DESK[2] + 0.6], [DESK[0] + 0.6, DESK_TOP + 0.002, DESK[2] + 0.4]], 14, 0.05, 0.013);
      break;
    }
    case "rlaces": {
      // Blaze's sneakers by his locker overnight: ants tying the laces together (tiny hard-hat crew)
      fx.push({ key: "sneakers", cw: 600, ch: 300, draw: (p) => sneakers(p, clamp01((f - s.a) / (s.b - s.a))), x: hx - 1.3, y: 0.11, z: hz - 6.9, w: 0.42, h: 0.21 });
      spread(hx - 1.3, hz - 6.85, 0.16, 22, 0.012, 0.004, 17);
      trail([[hx - 1.9, 0.004, hz - 6.2], [hx - 1.35, 0.004, hz - 6.8]], 16, 0.06, 0.012);
      break;
    }
    case "rcrumbs": {
      trail([[SEAT[0] + 0.4, 0.004, SEAT[2] + 0.3], [WALL_CRACK[0] - 0.05, 0.004, WALL_CRACK[2]]], 36, 0.25, 0.022);
      for (let i = 0; i < 8; i++) { const u = ((i / 8 + (f - s.a) / FPS * 0.08) % 1); const x = SEAT[0] + 0.4 + (WALL_CRACK[0] - SEAT[0] - 0.4) * u, z = SEAT[2] + 0.3 + (WALL_CRACK[2] - SEAT[2] - 0.3) * u; fx.push({ key: "crumb", cw: 160, ch: 120, draw: fxCrumb, x, y: 0.05, z, w: 0.06, h: 0.045 }); }
      if (f >= fa(40, "payday")) pip(WALL_CRACK[0] - 0.35, 0.004, WALL_CRACK[2] + 0.12, { wave: 0.5 + 0.5 * Math.sin(t * 9), happy: true }, 0.05);
      dyn.crumbs = 0;
      break;
    }
    case "rhill": {
      person("raka", ANTHILL[0] - 1.9, 0.02, ANTHILL[2] + 0.7, { expr: "soft", look: 1 });
      spread(ANTHILL[0], ANTHILL[2], 1.0, 260, 0.05, 0.05, 19);
      for (let i = 0; i < 70; i++) { const a = hh(i, 4) * Math.PI * 2, y = 0.2 + hh(i, 5) * 0.95; ants.push({ x: ANTHILL[0] - 0.18 + Math.cos(a) * 0.2, y, z: ANTHILL[2] + Math.sin(a) * 0.2, yaw: a, s: 0.045, pitch: 1.4 }); }
      bubble("thumb", ANTHILL[0] + 0.5, 1.7, ANTHILL[2], 0.5, fa(41, "fine") - 8);
      break;
    }
    // ---------------- 42-46 the ending ----------------
    case "thanks": {
      carpets.push({ x: qx, z: qz + 2, r: 30 });
      spread(BLAZE_AT[0], BLAZE_AT[2], 2.5, 600, 0.08, 0.07, 23);
      const look = f >= fa(42, "Then") ? "shoes" : "ants";
      person("blaze", BLAZE_AT[0], 0.05, BLAZE_AT[2], { expr: f >= fa(43) ? "soft" : look === "shoes" ? "worried" : "shock", look: look === "shoes" ? 0 : -1 }, { shadow: false, swaps: [fa(42, "Then"), fa(43)] });
      for (let i = 0; i < 8; i++) ants.push({ x: BLAZE_AT[0] - 0.08 + (i % 4) * 0.05, y: 0.08, z: BLAZE_AT[2] + 0.02 + Math.floor(i / 4) * 0.04, yaw: i, s: 0.03 });
      person("raka", BLAZE_AT[0] - 1.7, 0.05, BLAZE_AT[2] + 0.5, { expr: f >= fa(43, "Thanks") ? "smile" : "neutral" }, { shadow: false });
      break;
    }
    case "morning": case "final": {
      dyn.board = 0;
      const fin = s.key === "final";
      const climb = fin ? clamp01((f - s.a) / Math.max(1, fa(45, "badge") + 4 - s.a)) : 0;
      person("raka", BOARD[0] + 1.3, 0, BOARD[2] + 1.6, { expr: fin && f >= fa(46, "Twenty") ? "proud" : "smile" }, { swaps: fin ? [fa(46, "Twenty")] : [] });
      // Queen Pip climbs from his shoe up the cape to the F badge (badge at the chest, left of centre on the card)
      const kidH = 0.82 * 0.00216;
      const badge: V3 = [BOARD[0] + 1.3 - 0.0, 0 + (975 - 590) * kidH, BOARD[2] + 1.62];
      if (fin) { const y = 0.05 + (badge[1] - 0.05) * smooth(climb); pip(badge[0] + (1 - climb) * 0.15 - 0.08, y, badge[2] + 0.02, { look: climb > 0.9 ? 1 : 0.3, happy: climb > 0.9, wave: climb > 0.95 ? 0.6 : 0 }, 0.075); }
      ["kid0", "kid3"].forEach((k, i) => person(k, BOARD[0] - 2 + i * 5, 0, BOARD[2] + 5.0 + i, { expr: "smile", arms: i ? "wave" : "down", wave: Math.sin(t * 5) }));
      trail([[BOARD[0] - 2.2, 0.02, BOARD[2] + 0.4], [BOARD[0] + 2.2, 0.02, BOARD[2] + 0.4]], 30, 0.15, 0.06);
      break;
    }
  }
  return { places, fx, ants, carpets, dyn };
};

/** little comic bird card (original) */
const birdCard = (p: Pen, k: number) => {
  const g = p.g as CanvasRenderingContext2D;
  g.fillStyle = k ? "#22b3c7" : "#e8432e"; g.strokeStyle = "#241726"; g.lineWidth = 8;
  g.beginPath(); g.ellipse(150, 110, 80, 55, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(225, 80, 40, 36, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#ffd23f"; g.beginPath(); g.moveTo(260, 75); g.lineTo(295, 88); g.lineTo(258, 96); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#241726"; g.beginPath(); g.arc(232, 72, 7, 0, 7); g.fill();
  g.fillStyle = k ? "#1d8a9a" : "#b8321f"; g.beginPath(); g.moveTo(120, 100); g.quadraticCurveTo(150, 20, 200, 90); g.closePath(); g.fill(); g.stroke();
};
/** Blaze's sneakers, laces tied together a bit more each frame (u 0..1) */
const sneakers = (p: Pen, u: number) => {
  const g = p.g as CanvasRenderingContext2D;
  for (const x of [150, 420]) { g.fillStyle = "#e8432e"; g.strokeStyle = "#241726"; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 110, 230); g.quadraticCurveTo(x - 100, 120, x, 110); g.quadraticCurveTo(x + 80, 120, x + 120, 200); g.lineTo(x + 120, 240); g.lineTo(x - 110, 240); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#ffffff"; g.fillRect(x - 112, 228, 234, 24); g.strokeRect(x - 112, 228, 234, 24); }
  g.strokeStyle = "#ffffff"; g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.moveTo(170, 140); g.bezierCurveTo(260, 90 - 40 * u, 320, 190, 400, 140); g.stroke(); g.lineWidth = 3; g.strokeStyle = "#241726"; g.stroke();
  if (u > 0.5) { g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(285, 140, 24, 16, 0, 0, 7); g.fill(); g.stroke(); }
};

/** original comic mammal cards, 600 x 600, feet at the bottom: 0 elephant, 1 deer, 2 bear (shock = wide eyes) */
const mammalCard = (p: Pen, k: number, shock: number) => {
  const g = p.g as CanvasRenderingContext2D, INKC = "#241726";
  const e = (x: number, y: number, rx: number, ry: number, c: string, lw = 9) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = lw; g.strokeStyle = INKC; g.stroke(); };
  const leg = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x - w / 2, y, w, h); g.lineWidth = 8; g.strokeStyle = INKC; g.strokeRect(x - w / 2, y, w, h); };
  const eyes = (x: number, y: number, r: number) => { for (const dx of [-r * 1.4, r * 1.4]) { e(x + dx, y, r * (shock ? 1.2 : 0.9), r * (shock ? 1.3 : 0.9), "#ffffff", 5); e(x + dx, y + 2, r * 0.45, r * 0.5, INKC, 0); } };
  if (k === 0) { const c = "#9aa3b5"; for (const x of [170, 250, 360, 430]) leg(x, 400, 60, 190, c); e(300, 330, 190, 130, c); e(150, 250, 110, 100, c); e(205, 230, 70, 95, "#b8c0cf", 7); g.beginPath(); g.moveTo(90, 300); g.quadraticCurveTo(40, 420, 90, 500); g.lineWidth = 46; g.strokeStyle = INKC; g.stroke(); g.lineWidth = 32; g.strokeStyle = c; g.stroke(); eyes(140, 230, 14); }
  if (k === 1) { const c = "#c98f55"; for (const x of [200, 250, 380, 420]) leg(x, 380, 34, 215, c); e(310, 330, 150, 80, c); e(180, 210, 70, 60, c); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(180 + s * 30, 160); g.lineTo(180 + s * 70, 70); g.lineTo(180 + s * 100, 90); g.moveTo(180 + s * 60, 100); g.lineTo(180 + s * 30, 60); g.lineWidth = 12; g.strokeStyle = "#6e4b33"; g.stroke(); } e(140, 230, 22, 16, "#3a2a24", 0); eyes(180, 200, 12); }
  if (k === 2) { const c = "#7a4f33"; for (const x of [200, 400]) leg(x, 430, 80, 160, c); e(300, 340, 170, 150, c); e(300, 175, 100, 90, c); for (const s of [-1, 1]) e(300 + s * 75, 105, 32, 32, c, 8); e(300, 205, 45, 32, "#c98f55", 6); e(300, 192, 14, 10, INKC, 0); eyes(300, 160, 12); }
};
