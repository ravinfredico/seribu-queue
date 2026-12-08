// Per-shot staging for "The Cats Choose": which toy figures stand where and how they act (every line acts), the cat
// crowd (instanced toy cats) and its choreography, Ears, effect cards and moving props. Pure function of (shot, frame).
import * as THREE from "three";
import { Pen } from "./toon";
import { fxGlow, fxBurst, fxStars, fxBubble, fxSmell, fxFly, fxScrollPage, fxGrowl, fxSpark, fxDrop } from "./cast";
import { Pose } from "./figures";
import type { CatCmd } from "./figures";
import { FPS, SHOTS, fa, fe, clamp01, smooth, glide, easeOut, AT, hx, mx, mz, sx, sz, tx, ty, tz, STAIR0, STAIR1, STAIR_H } from "./story";
import { V3, RSTALL, PYLON, DAIS_Z0, DAIS_Z1, DAIS_H, PILLAR } from "./sets";

export type FigCmd = { who: string; id: string; x: number; y: number; z: number; yaw: number; pose: Pose };
export type EarsCmd = { x: number; y: number; z: number; yaw: number; mode: "sit" | "walk" | "bow" | "rub" | "eat" | "jump"; glow: number; jump?: number; s?: number };
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean; glow?: number };
export type Dyn = { tubOn: boolean; throneGlow: number; shafts: number };
export type Stage = { figs: FigCmd[]; cats: CatCmd[]; ears: EarsCmd | null; fx: FxPlace[]; dyn: Dyn };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const LID = [0.5, 1, 1, 0.5];
const lidAt = (f: number, i: number) => { let s = Math.round(-60 * hh(i, 9)); for (let n = 0; s <= f && n < 600; n++) { const k = f - s; if (k >= 0 && k < 4) return LID[k]; s += Math.round(15 + 54 * hh(i * 31 + n, 13)); } return 0; };
const yawTo = (x: number, z: number, tx2: number, tz2: number) => Math.atan2(tx2 - x, tz2 - z);
const R = AT.rBack;

// ---------------- the hall cat crowd: each cat has a front seat (facing the throne) and a seat at Raka's feet ----------------
type HallCat = { fx: number; fz: number; bx: number; bz: number; coat: number; s: number; d0: number; d1: number; ex: number };
const HALL_CATS: HallCat[] = (() => {
  const out: HallCat[] = []; let i = 0;
  const colOK = (x: number, z: number) => [8, 3.8, -0.4, -4.6, -8.8].every((cz2) => Math.hypot(Math.abs(x - hx) - 5.2, z - cz2) > 0.9) && Math.hypot(x - AT.kFront[0], z - AT.kFront[2]) > 1.3 && Math.hypot(x - AT.sFront[0], z - AT.sFront[2]) > 1.1;
  for (let z = DAIS_Z0 + 1.3; z < 4.5; z += 0.42) for (let x = hx - 10.6; x <= hx + 10.6; x += 0.42) {
    const jx = x + (hh(i, 1) - 0.5) * 0.16, jz = z + (hh(i, 2) - 0.5) * 0.16;
    if (!colOK(jx, jz) || Math.abs(jx - hx) > 8.6 && jz < DAIS_Z0 + 2.5) { i++; continue; }
    // seat near Raka: rings around him, in front of him (toward -z) and to the sides, behind the pillar line too
    const k = out.length, ring = Math.floor(Math.sqrt(k / 3.2)), a = (k * 2.399) % (Math.PI * 2), rr = 0.62 + ring * 0.36;
    let bx = R[0] + Math.cos(a) * rr * 1.25, bz = R[2] - 0.2 + Math.sin(a) * rr * 0.9;
    bx = Math.min(hx + 11.5, Math.max(hx - 11.5, bx)); bz = Math.min(15.6, bz);
    if (Math.hypot(bx - PILLAR[0], bz - PILLAR[2]) < 0.9) bz += 1.0;
    out.push({ fx: jx, fz: jz, bx, bz, coat: Math.floor(hh(i, 3) * 10), s: 0.85 + 0.3 * hh(i, 4), d0: hh(i, 5), d1: hh(i, 6), ex: hh(i, 7) });
    i++;
  }
  return out;
})();
export const HALL_CAT_COUNT = HALL_CATS.length;
const CAT_STEP = (t: number, k: number) => Math.abs(Math.sin(t * 10 + k * 7)) * 0.025;

export const stage = (id: number, f: number, cam: { pos: THREE.Vector3 }): Stage => {
  const s = SHOTS[id - 1], t = f / FPS;
  const figs: FigCmd[] = [], cats: CatCmd[] = [], fx: FxPlace[] = [];
  let ears: EarsCmd | null = null;
  const dyn: Dyn = { tubOn: false, throneGlow: 0, shafts: 1 };
  const fig = (who: string, x: number, y: number, z: number, yaw: number, pose: Pose, idk = who) => figs.push({ who, id: idk, x, y, z, yaw, pose: { ...pose, blink: pose.blink ?? lidAt(f, who.length * 13 + Math.round(x * 3)) } });
  const card = (key: string, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h = w, o: Partial<FxPlace> = {}) => fx.push({ key, cw: o.cw ?? 400, ch: o.ch ?? 400, draw, x, y, z, w, h, ...o });
  const bubble = (kind: "heart" | "fish" | "dots" | "bang" | "q", x: number, y: number, z: number, w: number, f0: number) => { const pop = clamp01((f - f0) / 5); if (pop > 0) card("bub" + kind, (p) => fxBubble(p, kind), x, y, z, w * (0.6 + 0.4 * easeOut(pop))); };
  const smell = (x: number, y: number, z: number, w: number, col: string) => card(`smell|${col}|${Math.floor(t * 8) % 8}`, (p) => fxSmell(p, Math.floor(t * 8) / 8, col), x, y, z, w, w * 1.1, { soft: true });
  const fly = (x: number, y: number, z: number, k: number) => card(`fly|${f % 2}`, (p) => fxFly(p, f % 2 ? 0.02 : 0), x + 0.25 * Math.sin(t * 5 + k), y + 0.12 * Math.sin(t * 7 + k * 2), z + 0.2 * Math.cos(t * 4 + k), 0.09, 0.09, { cw: 128, ch: 128 });
  const people = (mode: "watch" | "awe" | "cheer" | "shock") => { // town folk and priests along the hall sides near the front
    const P: [string, number, number][] = [["p0", hx + 7.0, DAIS_Z0 + 0.6], ["p1", hx - 6.8, DAIS_Z0 + 0.9], ["v1", hx - 7.4, -2.2], ["v3", hx - 7.9, 0.8], ["v0", hx + 7.6, -1.4], ["v2", hx + 8.1, 1.6], ["v5", hx - 8.2, 4.4], ["v4", hx + 7.3, 4.9], ["mum", hx - 9.0, -5.0], ["dad", hx + 9.0, -5.2], ["trav", hx - 9.6, 7.6], ["kid", hx + 9.4, 7.9]];
    P.forEach(([who, x, z], i) => fig(who, x, 0, z, yawTo(x, z, hx, DAIS_Z0 + 2), { expr: mode === "awe" ? "awe" : mode === "shock" ? "shock" : mode === "cheer" ? "happy" : (i % 3 ? "neutral" : "smug"), look: Math.sin(t * 0.7 + i) * 0.4, arms: mode === "cheer" && i % 2 ? "wave" : "down", wave: (t * 2 + i) % 1 }, who + "h"));
  };
  const L = (n: number, ph?: string, occ = 0) => fa(n, ph, occ);
  // hall cats: phase helpers
  const enter = L(13, "pour"), past = L(15), turn = L(19, "can"), go = L(20, "turn"), bowF = L(23, "bows"), lickF = L(29);
  const hallCats = (mode: "enter" | "front" | "turn" | "toRaka" | "atRaka" | "bow" | "hook", max = HALL_CATS.length) => {
    const n = Math.min(max, HALL_CATS.length);
    for (let i = 0; i < n; i++) {
      const c = HALL_CATS[i];
      if (cam.pos.distanceTo(new THREE.Vector3(c.fx, 0.3, c.fz)) > 40 && mode !== "atRaka" && mode !== "hook") continue;
      let x = c.fx, z = c.fz, yaw = Math.PI, bob = 0, pitch = 0;
      if (mode === "enter" || mode === "front") {
        // stream down the aisle from the door (z 16) and spread to the front seats
        const u = mode === "front" ? 1 : clamp01((f - enter - c.d0 * 60) / 70);
        const ax = hx + (c.fx - hx) * 0.25, az = 16 - u * (16 - c.fz);
        x = u < 0.7 ? ax + (c.fx - ax) * (u / 0.7) ** 2 : c.fx; z = az; yaw = Math.PI + (u < 1 ? 0.2 * Math.sin(i) : 0);
        if (u < 1) bob = CAT_STEP(t, i); if (u <= 0) continue;
      } else if (mode === "turn") { yaw = Math.PI + Math.PI * smooth((f - turn - c.ex * 10) / 8); }
      else if (mode === "toRaka" || mode === "atRaka" || mode === "hook" || mode === "bow") {
        const u = mode === "toRaka" ? clamp01((f - go - c.d1 * 75) / 45) : 1;
        x = c.fx + (c.bx - c.fx) * glide(u); z = c.fz + (c.bz - c.fz) * glide(u);
        yaw = u >= 1 ? yawTo(c.bx, c.bz, R[0], R[2]) : yawTo(c.fx, c.fz, c.bx, c.bz); if (u > 0 && u < 1) bob = CAT_STEP(t, i);
        if (mode === "bow") { yaw = yawTo(x, z, tx, tz); pitch = 0.45 * smooth((f - bowF - c.ex * 8) / 8); }
      }
      cats.push({ x, y: 0, z, yaw, coat: c.coat, s: c.s, pitch, bob });
    }
  };
  switch (s.key) {
    // ---------------- 0 hook (flash-forward): every cat facing the back pillar ----------------
    case "hook": {
      hallCats("hook"); people("shock");
      fig("raka", R[0], 0, R[2], yawTo(R[0], R[2], hx, 0), { expr: "shock", arms: "palms", held: "none" });
      fig("sennu", AT.sFront[0], 0, AT.sFront[2], yawTo(AT.sFront[0], AT.sFront[2], R[0], R[2]), { expr: "shout", arms: "up" });
      fig("kamose", AT.kFront[0], 0, AT.kFront[2], yawTo(AT.kFront[0], AT.kFront[2], R[0], R[2]), { expr: "miserable" });
      break;
    }
    // ---------------- 1 every cat walks to the temple ----------------
    case "stream": {
      for (let i = 0; i < 900; i++) {
        const lane = (hh(i, 1) - 0.5) * 6.0, v = 1.1 + 0.4 * hh(i, 2), z = 12 - (((t * v + hh(i, 3) * 90) % 90));
        let y = 0; if (z < STAIR0) { if (z < STAIR1) continue; y = ((STAIR0 - z) / (STAIR0 - STAIR1)) * STAIR_H; }
        if (cam.pos.distanceTo(new THREE.Vector3(lane, y, z)) > 70) continue;
        cats.push({ x: lane + 0.15 * Math.sin(t * 2 + i), y, z, yaw: Math.PI, coat: Math.floor(hh(i, 4) * 10), s: 0.85 + 0.3 * hh(i, 5), bob: CAT_STEP(t, i) });
      }
      for (let i = 0; i < 6; i++) { const x = (i % 2 ? 1 : -1) * (4.6 + (i >> 1) * 0.4), z = -14 - i * 7; fig(["v0", "v1", "v2", "v3", "v4", "v5"][i], x, 0, z, yawTo(x, z, 0, z), { expr: i % 2 ? "awe" : "happy", look: 0.2 * Math.sin(t + i) }); }
      break;
    }
    // ---------------- 2 the baker pharaoh (flashback) ----------------
    case "baker": {
      fig("baker", tx, ty + 0.85, tz + 0.15, 0, { expr: f >= L(2, "He", 1) ? "proud" : "happy", held: "loaf", arms: "down", look: Math.sin(t * 1.2) * 0.3 });
      if (f >= L(2, "smelled")) { smell(tx - 0.5, ty + 2.6, tz + 0.3, 0.8, "#f7e6b0"); smell(tx + 0.6, ty + 2.4, tz + 0.2, 0.7, "#f7e6b0"); }
      for (let i = 0; i < 160; i++) { const a = (i / 160) * Math.PI * 1.0 + Math.PI * 0.0, rr = 1.8 + (i % 8) * 0.45, x = tx + Math.cos(a) * rr * 1.4, z = tz + 2.4 + Math.sin(a) * rr; if (z < DAIS_Z1 + 0.3 && Math.abs(x - tx) < 4) continue; const onDais = z < DAIS_Z1; cats.push({ x, y: onDais ? DAIS_H : 0, z, yaw: yawTo(x, z, tx, tz), coat: i % 10, s: 0.9, pitch: f >= L(2, "amazing") ? -0.25 : 0 }); }
      break;
    }
    // ---------------- 3 the eyebrow family ----------------
    case "family": {
      const shaved = f >= L(3, "shaves");
      fig("dad", AT.dad[0], 0, AT.dad[2], 0.15, { expr: shaved ? "sad" : "worried", held: shaved ? "razor" : "none", arms: shaved ? "hold" : "down" });
      fig("mum", AT.mum[0], 0, AT.mum[2], 0, { expr: shaved ? "miserable" : "sad", tilt: -4 });
      fig("kid", AT.kid[0], 0, AT.kid[2], -0.2, { expr: shaved ? "shock" : "sad", look: shaved ? -0.6 : 0 });
      if (f >= L(3, "eyebrows")) for (let k = 0; k < 3; k++) { const u = (f - L(3, "eyebrows")) / 30 - k * 0.15; if (u > 0 && u < 1) card(`brow${k}`, (p) => { const g = p.g; g.fillStyle = "#1e1418"; g.beginPath(); g.ellipse(64, 64, 50, 14, 0.3, 0, 7); g.fill(); }, AT.dad[0] - 0.1 + k * 1.15, 2.0 - u * 1.9, AT.dad[2] + 0.35, 0.16, 0.16, { cw: 128, ch: 128, rot: u * 6 }); }
      break;
    }
    // ---------------- 4 Herodotus wrote it down ----------------
    case "trav": {
      fig("trav", AT.trav[0], 0, AT.trav[2], -0.9, { expr: f >= L(4, "wrote") ? "grin" : "smug", held: "scroll", arms: "hold", look: -0.5 });
      fig("dad", AT.dad[0], 0, AT.dad[2], 0.6, { expr: "sad" }); fig("mum", AT.mum[0], 0, AT.mum[2], 0.4, { expr: "miserable" }); fig("kid", AT.kid[0], 0, AT.kid[2], 0.8, { expr: "shock" });
      const k = clamp01((f - L(4, "wrote")) / 24);
      if (k > 0.05) card(`scroll|${Math.round(k * 9)}`, (p) => fxScrollPage(p, k), AT.trav[0] + 0.62, 1.05, AT.trav[2] + 0.35, 0.56, 0.35, { cw: 1024, ch: 640 });
      break;
    }
    // ---------------- 5 Raka sells fish by the Nile ----------------
    case "market": {
      fig("raka", RSTALL[0], 0, RSTALL[2], Math.PI + 0.5, { expr: f >= L(5, "lucky") ? "grin" : "happy", held: "basket", arms: "wave", wave: t * 1.5 });
      const sellers: [string, number, number][] = [["v1", -9, 15.3], ["v2", -5, 14.4], ["v5", 5, 14.3], ["v3", 9.5, 15.3], ["v0", -6.2, 22.8], ["v4", 2.0, 18.5]];
      sellers.forEach(([w, x, z], i) => fig(w, mx + x, 0, z, yawTo(x, z, 0, 18), { expr: i % 2 ? "happy" : "neutral", arms: i === 3 ? "wave" : "down", wave: t + i }));
      for (let i = 0; i < 14; i++) { const a = hh(i, 8) * 6.28, d = 3 + 7 * hh(i, 9), x = mx + Math.cos(a) * d, z = mz + Math.sin(a) * d * 0.5; cats.push({ x, y: 0, z, yaw: a + t * 0.2, coat: i % 10, s: 0.9 }); }
      break;
    }
    // ---------------- 6-7 every evening: the last fish to Ears ----------------
    case "evening": {
      const give = L(6, "last"), u = clamp01((f - give) / 18);
      fig("raka", AT.rakaSteps[0], 0, AT.rakaSteps[2], 1.2, { expr: f >= L(7) ? "happy" : "soft", held: u < 1 ? "fish" : "basketEmpty", arms: "hold", look: 0.4 });
      ears = { x: AT.earsSteps[0], y: 0, z: AT.earsSteps[2], yaw: yawTo(AT.earsSteps[0], AT.earsSteps[2], AT.rakaSteps[0], AT.rakaSteps[2]), mode: u >= 1 ? "eat" : "sit", glow: 0 };
      if (f >= L(7)) bubble("heart", AT.earsSteps[0] + 0.15, 0.85, AT.earsSteps[2], 0.3, L(7, "Ears"));
      break;
    }
    // ---------------- 8 CLUE: market cats step aside for Ears ----------------
    case "aside": {
      const u = clamp01((f - s.a) / (L(8, "Raka") - s.a + 10)), ex = mx - 3 + u * 5.5, ez = mz + 1 + u * 2.6;
      ears = { x: ex, y: 0, z: ez, yaw: Math.atan2(5.5, 2.6), mode: u < 1 ? "walk" : "sit", glow: 0 };
      for (let i = 0; i < 12; i++) { const k = i / 11, px2 = mx - 2.4 + k * 5.6, pz2 = mz + 1.2 + k * 2.7, side = i % 2 ? 1 : -1, near = clamp01(1 - Math.hypot(px2 - ex, pz2 - ez) / 1.6), passed = (k * 5.5 < u * 5.5) ? 1 : near; const off = 0.25 + 0.55 * smooth(Math.max(near, passed * 0.9)); cats.push({ x: px2 - side * off * 0.43, y: 0, z: pz2 + side * off * 0.9, yaw: yawTo(px2, pz2, ex, ez), coat: i % 10, s: 0.9, pitch: near > 0.3 ? 0.25 : 0 }); }
      fig("raka", RSTALL[0], 0, RSTALL[2], Math.PI + 0.3, { expr: f >= L(8, "grumpy") ? "smug" : "neutral", held: "basket", arms: "hold", look: -0.5 });
      if (f >= L(8, "grumpy")) bubble("q", RSTALL[0] + 0.3, 1.7, RSTALL[2], 0.35, L(8, "grumpy"));
      break;
    }
    // ---------------- 9-12 the priest's plan ----------------
    case "sennu": {
      fig("sennu", AT.sennu[0], 0, AT.sennu[2], 0.6, { expr: "smug", held: "jar", arms: "hold", look: 0.5 });
      fig("kamose", AT.kamose[0], 0, AT.kamose[2], -0.4, { expr: "worried", oil: 0, look: -0.3 });
      break;
    }
    case "bath": case "harbour": case "pharaoh": {
      dyn.tubOn = true;
      const pour = s.key === "bath" && f >= L(10, "bathes"), k = s.key === "bath" ? clamp01((f - L(10, "bathes")) / 20) : 1;
      fig("kamose", AT.tub[0], 0.12, AT.tub[2], 0.3, { expr: s.key === "harbour" ? "miserable" : s.key === "pharaoh" ? "sad" : "worried", oil: k, arms: s.key === "harbour" ? "out" : "down", tilt: s.key === "harbour" ? 6 : 0 });
      fig("sennu", AT.tub[0] - 1.25, 0, AT.tub[2] + 0.3, 1.0, { expr: s.key === "pharaoh" ? "proud" : "smug", held: "jar", arms: pour ? "hold" : "down", lean: pour ? 0.15 : 0, nod: s.key === "pharaoh" ? 0.3 : 0 });
      if (pour) for (let d = 0; d < 6; d++) { const y = 1.6 - ((t * 2.2 + d / 6) % 1) * 0.9; card("drop", (p) => fxDrop(p), AT.tub[0] - 0.35, y, AT.tub[2] + 0.25, 0.06, 0.06, { cw: 128, ch: 128 }); }
      if (s.key === "bath" && f >= L(10, "Three")) for (let k2 = 0; k2 < 3; k2++) { const on = f >= L(10, "Three") + k2 * 6; if (on) card(`three${k2}`, (p) => fxBurst(p, 0.2, "#f5ba1f", 10), AT.tub[0] - 0.9 + k2 * 0.9, 2.2, AT.tub[2], 0.3); }
      if (s.key !== "bath") { smell(AT.tub[0] + 0.1, 1.7, AT.tub[2], 0.55, "#c8d8a0"); for (let k3 = 0; k3 < 4; k3++) fly(AT.tub[0] + 0.1, 1.35, AT.tub[2] + 0.1, k3); }
      break;
    }
    // ---------------- 13 Choosing Day: cats pour through the gates ----------------
    case "gates": {
      for (let i = 0; i < 1400; i++) {
        const lane = (hh(i, 1) - 0.5) * (i % 3 ? 5.4 : 14), v = 1.6 + 0.6 * hh(i, 2), z = STAIR0 + 14 - (((t * v + hh(i, 3) * 40) % 40));
        let y = 0, x = lane; if (z < STAIR0) { y = Math.min(STAIR_H, ((STAIR0 - z) / (STAIR0 - STAIR1)) * STAIR_H); if (z < STAIR1) { x = lane * Math.max(0.4, 1 - (STAIR1 - z) / 6); } }
        if (z < PYLON[2] + 1) continue;
        cats.push({ x, y, z, yaw: Math.PI + (x - lane) * 0.05, coat: Math.floor(hh(i, 4) * 10), s: 0.85 + 0.3 * hh(i, 5), bob: CAT_STEP(t, i) });
      }
      break;
    }
    // ---------------- 14-16 inside: past Kamose ----------------
    case "front": case "past": case "wait": {
      hallCats(f < past ? "enter" : "front"); people("watch");
      if (s.key !== "front" || f >= enter) { /* the stream keeps coming for the "past" shot */ }
      if (s.key === "past") for (let i = 0; i < 70; i++) { const u = ((t * 0.9 + hh(i, 2)) % 1), x = AT.kFront[0] + (hh(i, 1) - 0.5) * 2.4, z = AT.kFront[2] + 3.5 - u * 5; if (Math.abs(x - AT.kFront[0]) < 0.45) continue; cats.push({ x, y: 0, z, yaw: Math.PI, coat: i % 10, s: 0.9, bob: CAT_STEP(t, i) }); }
      fig("kamose", AT.kFront[0], 0, AT.kFront[2], 0, { expr: s.key === "past" ? "shock" : s.key === "wait" ? "miserable" : "smug", arms: s.key === "past" ? "out" : "down", look: s.key === "past" ? Math.sin(t * 3) * 0.7 : 0 });
      fig("sennu", AT.sFront[0], 0, AT.sFront[2], 0.5, { expr: s.key === "wait" ? "worried" : "proud", arms: s.key === "wait" ? "palms" : "down", look: s.key === "wait" ? Math.sin(t * 2) * 0.6 : 0 });
      fig("raka", R[0], 0, R[2], Math.PI * 0.9, { expr: "neutral", held: "basketEmpty", arms: "hold" });
      if (s.key === "wait") bubble("q", AT.sFront[0] + 0.35, 2.2, AT.sFront[2], 0.4, L(16, "who"));
      for (let k = 0; k < 2; k++) fly(AT.kFront[0], 1.2, AT.kFront[2] + 0.1, k);
      break;
    }
    // ---------------- 17-21 Raka at the back, the turn ----------------
    case "back": case "pillar": case "eyes": case "sit": case "impossible": {
      const mode = s.key === "sit" || s.key === "impossible" ? (f < go ? "turn" : "toRaka") : s.key === "eyes" ? "turn" : "front";
      hallCats(mode); people(s.key === "impossible" || s.key === "sit" ? "shock" : "watch");
      const atFeet = mode === "toRaka" && f > go + 60;
      fig("raka", R[0], 0, R[2], s.key === "eyes" || s.key === "sit" ? yawTo(R[0], R[2], hx, 0) : Math.PI * 0.9, { expr: s.key === "back" ? (f >= L(17, "empty") ? "sad" : "neutral") : s.key === "pillar" ? "soft" : atFeet ? "awe" : "shock", held: "basketEmpty", arms: s.key === "back" && f >= L(17, "hands") ? "palms" : "hold", look: s.key === "pillar" ? -0.4 : 0 });
      fig("kamose", AT.kFront[0], 0, AT.kFront[2], 0, { expr: "miserable" });
      fig("sennu", AT.sFront[0], 0, AT.sFront[2], s.key === "impossible" ? yawTo(AT.sFront[0], AT.sFront[2], R[0], R[2]) : 0.5, { expr: s.key === "impossible" ? "shout" : s.key === "sit" ? "shock" : "proud", arms: s.key === "impossible" ? "up" : "down", lean: s.key === "impossible" ? -0.1 : 0 });
      if (s.key === "impossible") bubble("bang", AT.sFront[0] + 0.4, 2.6, AT.sFront[2], 0.5, L(21));
      if (s.key === "eyes") for (let k = 0; k < 8; k++) { if (f < turn + k * 2) continue; card(`spark${k % 3}`, (p) => fxSpark(p, k), R[0] + (hh(k, 1) - 0.5) * 6, 0.45, R[2] - 2.5 - hh(k, 2) * 4, 0.12, 0.12, { cw: 256, ch: 256, glow: 1.6 }); } // eye glints as they turn
      break;
    }
    // ---------------- 22-24 Ears takes the throne ----------------
    case "steps": case "bow": case "queen": {
      hallCats(s.key === "bow" ? "bow" : "atRaka"); people(s.key === "bow" ? "awe" : "awe");
      const f0 = s.key === "steps" ? s.a : -1e9, u = clamp01((f - f0) / Math.max(1, L(22, "throne") - f0));
      let ex: number, ey: number, ez: number, mode: EarsCmd["mode"] = "walk";
      if (u < 0.35) { const k = u / 0.35; ex = hx; ez = DAIS_Z0 + 2.2 - k * 2.2; ey = 0; }
      else if (u < 0.85) { const k = (u - 0.35) / 0.5; ex = hx; ez = DAIS_Z0 - k * (DAIS_Z0 - DAIS_Z1); ey = k * DAIS_H; }
      else { const k = (u - 0.85) / 0.15; ex = hx; ez = DAIS_Z1 - k * (DAIS_Z1 - (tz + 0.1)); ey = DAIS_H + Math.sin(Math.PI * k) * 0.6 + k * 1.0; mode = k < 1 ? "jump" : "sit"; }
      if (u >= 1) { ex = tx; ey = ty + 1.0; ez = tz + 0.1; mode = "sit"; }
      const glow = s.key === "steps" ? clamp01((f - L(22, "throne")) / 10) : 1;
      ears = { x: ex, y: ey, z: ez, yaw: u >= 1 ? 0 : Math.PI, mode, glow, jump: mode === "jump" ? (u - 0.85) / 0.15 : 0, s: 1.25 };
      dyn.throneGlow = glow * (s.key === "queen" ? 1.2 : 1);
      fig("raka", R[0], 0, R[2], yawTo(R[0], R[2], tx, tz), { expr: "awe", held: "basketEmpty", arms: "hold" });
      fig("sennu", AT.sFront[0], 0, AT.sFront[2], yawTo(AT.sFront[0], AT.sFront[2], tx, tz), { expr: "shock", arms: "down" });
      if (s.key !== "bow") fig("kamose", AT.kFront[0], 0, AT.kFront[2], Math.PI, { expr: "shock" });
      if (s.key === "queen") { card("crownglow", (p) => fxGlow(p, "255,210,110"), tx, ty + 1.55, tz + 0.05, 1.3, 1.3, { soft: true, glow: 1.4, cw: 256, ch: 256 }); card(`stars|${Math.floor(t * 6) % 6}`, (p) => fxStars(p, Math.floor(t * 6) / 6), tx, ty + 1.8, tz + 0.2, 0.7, 0.7); }
      break;
    }
    // ---------------- 25-26 replays ----------------
    case "watched": {
      ears = { x: AT.roof[0], y: AT.roof[1], z: AT.roof[2], yaw: yawTo(AT.roof[0], AT.roof[2], RSTALL[0], RSTALL[2] + 1), mode: "sit", glow: 0.25 };
      fig("raka", RSTALL[0] + 1, 0, RSTALL[2] + 1, -0.6, { expr: "soft", held: "fish", arms: "hold", look: -0.3 });
      for (let i = 0; i < 3; i++) cats.push({ x: RSTALL[0] + 1.6 + i * 0.5, y: 0, z: RSTALL[2] + 1.6, yaw: -2.2, coat: [2, 5, 0][i], s: 0.8 });
      card("glowEye", (p) => fxGlow(p, "255,200,90"), AT.roof[0], AT.roof[1] + 0.47, AT.roof[2] + 0.2, 0.35, 0.35, { soft: true, glow: 0.8, cw: 256, ch: 256 });
      break;
    }
    case "hungry": {
      const give = L(26, "last"), u = clamp01((f - give) / 16);
      fig("raka", AT.hut[0], 0, AT.hut[2], 0.9, { expr: f >= L(26, "hungry") ? "sad" : "soft", held: u < 1 ? "fish" : "none", arms: "hold", look: 0.3 });
      ears = { x: AT.hut[0] + 0.6, y: 0, z: AT.hut[2] + 0.5, yaw: -1.6, mode: u >= 1 ? "eat" : "sit", glow: 0.15 };
      if (f >= L(26, "hungry")) card(`growl|${f % 4 < 2 ? 0 : 1}`, (p) => fxGrowl(p), AT.hut[0] + 0.05, 0.72, AT.hut[2] + 0.4, 0.4, 0.3, { cw: 400, ch: 300 });
      card("lampglow", (p) => fxGlow(p, "255,190,90"), AT.hut[0] - 1.4, 0.8, AT.hut[2] - 0.2, 1.4, 1.4, { soft: true, glow: 1.0, cw: 256, ch: 256 });
      break;
    }
    // ---------------- 27-31 ending ----------------
    case "rub": case "tomorrow": case "crown": case "final": {
      hallCats("atRaka"); people("cheer");
      const j = s.key === "rub" ? clamp01((f - L(27, "jumps")) / 16) : 1;
      const ex = R[0] - 0.65, ez = R[2] - 0.15; // on Raka's far side from the lens, never over his body
      ears = j < 1 ? { x: tx + (ex - tx) * j, y: (ty + 1.0) * (1 - j) + Math.sin(Math.PI * j) * 1.2, z: tz + (ez - tz) * j, yaw: yawTo(tx, tz, ex, ez), mode: "jump", glow: 1, jump: j, s: 1.25 }
        : { x: ex + 0.08 * Math.sin(t * 3), y: 0, z: ez, yaw: yawTo(ex, ez, R[0], R[2]) + 0.6 * Math.sin(t * 3), mode: s.key === "rub" ? "rub" : "sit", glow: 1, s: 1.25 };
      const cr = s.key === "crown" ? clamp01((f - L(30, "crown")) / 14) : s.key === "final" ? 1 : 0;
      fig("raka", R[0], 0, R[2], yawTo(R[0], R[2], hx - 1, -4), { expr: s.key === "tomorrow" ? "happy" : s.key === "crown" ? (cr >= 1 ? "grin" : "awe") : s.key === "final" ? "soft" : "happy", arms: s.key === "final" ? "down" : "palms", crown: cr, look: s.key === "rub" ? 0.5 : 0, held: "none" });
      if (s.key === "rub" && f > L(27, "rubs")) bubble("heart", ex + 0.1, 0.9, ez, 0.3, L(27, "rubs"));
      if (s.key === "crown" && cr > 0.9) card(`crownburst|${Math.floor(t * 8) % 4}`, (p) => fxBurst(p, (Math.floor(t * 8) % 4) / 4, "#f5ba1f", 12), R[0], 1.75, R[2] + 0.1, 1.0, 1.0, { soft: true });
      dyn.throneGlow = 0.7;
      break;
    }
    case "lick": {
      people("cheer");
      fig("kamose", AT.kFront[0], 0, AT.kFront[2], 0, { expr: f > lickF + 20 ? "grumpy" : "shock", arms: "out", oil: 1, tilt: 4 * Math.sin(t * 6) });
      for (let i = 0; i < 260; i++) { const a = hh(i, 1) * Math.PI * 2, rr = 0.42 + Math.sqrt(hh(i, 2)) * 2.2, x = AT.kFront[0] + Math.cos(a) * rr, z = AT.kFront[2] + Math.sin(a) * rr; const near = rr < 0.75; cats.push({ x, y: near && i % 3 === 0 ? 0.35 + 0.2 * hh(i, 3) : 0, z, yaw: yawTo(x, z, AT.kFront[0], AT.kFront[2]), coat: i % 10, s: 0.9, pitch: near ? 0.35 + 0.15 * Math.sin(t * 9 + i) : 0, bob: near ? 0.02 * Math.sin(t * 12 + i) : 0 }); }
      fig("sennu", AT.sFront[0], 0, AT.sFront[2], 0.5, { expr: "worried", arms: "palms" });
      break;
    }
  }
  void fe; void sx; void sz; void V3_; return { figs, cats, ears, fx, dyn };
};
const V3_ = 0 as unknown as V3;
