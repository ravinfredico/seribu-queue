// "In This Town: The Cats Choose" cast. Characters are ALWAYS flat 2D cards (in-this-town 0.14): the skill's toon.ts
// bean bodies, plum ink and painted crescents, on camera-facing billboards lit by cardshade.ts, standing in the 3D
// clay Egypt. The idea's "3D clay" style sets their outfits: museum-figurine palette (sand, turquoise, lapis, gold),
// white linen, broad collars, black bob wigs.
//   raka     fish boy by the Nile: off-white linen tunic and kilt, fish basket, black hair
//   sennu    high priest: tall, shaved head, leopard-spot sash, perfume jar
//   kamose   priest's son: shaved head with the sidelock of youth, gold collar, dripping fish oil, miserable
//   baker    the last chosen pharaoh (flashback): round, blue-gold striped headcloth, a loaf
//   dad/mum/kid  the family that shaved off their eyebrows (no brows)
//   trav     a Greek traveller with a sun hat and a scroll (a generic figure, not a likeness)
//   v0..v5   market and town folk, p0..p1 temple priests
//   ears     a skinny grey one-eared cat with a faint gold forehead mark (her own card, drawCat)
// Pool / Actor / Fx / blobs are the skill's cast.ts machinery (one canvas per distinct drawing, cards on NOINK).
import * as THREE from "three";
import { Pen, bodyFront, headBlob, Outfit, Expr, INK, mix, shade, FACE_OPT } from "./toon";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool (skill cast.ts) ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m (adult). Kids are drawn on the same card, shorter.
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);

/** lit flat character (cardShade, no emissive), on NOINK, drawn after contact blobs */
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(BODY, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
/** unlit effect card: hard cut-out, soft see-through, or a multiply ground blob */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean, glow = 1) { this.mesh.material = soft ? this.soft : this.mat; (this.mesh.material as THREE.MeshBasicMaterial).color.setScalar(glow); }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    } else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 2; }
  }
}

// ---------------- outfits ----------------
type Extra = "cape" | "bigcape" | "badge" | "spiky" | "goggles" | "scarf" | "pony" | "mask" | "flame" | "clip" | "glasses" | "muscle" | "tie" | "bun" | "emblem";
export type Look = Outfit & { seed: number; x?: Extra[]; capeCol?: string; mask?: string };

// ---------------- outfits ----------------
type Extra = "kilt" | "collar" | "gold" | "leopard" | "wig" | "sidelock" | "nemes" | "khepresh" | "drip" | "nobrows" | "petasos" | "chiton" | "belt" | "headband";
export type Held = "basket" | "basketEmpty" | "jar" | "loaf" | "fish" | "scroll" | "razor" | "none";
export type Look = Outfit & { seed: number; x?: Extra[]; kid?: boolean };
const LINEN = "#f1e9d6", LINEN2 = "#e6dcc4", GOLD = "#e8b13a", LAPIS = "#2f56a6", TURQ = "#2fb3a6";
export const LOOKS: Record<string, Look> = {
  raka: { jacket: LINEN, pants: "#d9cdb2", boots: "#a0683c", hat: "hair", hair: "#1e1720", skin: "#b07850", build: "kid", seed: 21, x: ["kilt", "belt"], kid: true },
  sennu: { jacket: LINEN, pants: "#d9cdb2", boots: "#7a4a2a", hat: null, skin: "#a86e48", build: "adult", seed: 37, x: ["kilt", "leopard", "collar"] },
  kamose: { jacket: "#c98a5a", pants: LINEN, boots: "#7a4a2a", hat: null, skin: "#c98a5a", build: "kid", seed: 46, x: ["kilt", "gold", "sidelock", "drip"], kid: true },
  baker: { jacket: LINEN, pants: "#d9cdb2", boots: "#7a4a2a", hat: null, skin: "#b9805a", build: "stout", seed: 55, x: ["kilt", "nemes", "collar"] },
  dad: { jacket: "#b9805a", pants: LINEN, boots: "#7a4a2a", hat: null, skin: "#b9805a", build: "adult", seed: 61, x: ["kilt", "nobrows"] },
  mum: { jacket: LINEN, pants: LINEN, boots: "#7a4a2a", hat: "hair", hair: "#16121a", skin: "#c58e62", dress: LINEN, build: "adult", seed: 62, x: ["wig", "nobrows", "headband"] },
  kid: { jacket: "#c58e62", pants: LINEN, boots: "#7a4a2a", hat: null, skin: "#c58e62", build: "kid", seed: 63, x: ["kilt", "sidelock", "nobrows"], kid: true },
  trav: { jacket: "#4f7fc0", pants: "#4f7fc0", boots: "#7a4a2a", hat: "hair", hair: "#5a3b2a", skin: "#f0c8a0", build: "adult", seed: 71, moustache: "#5a3b2a", x: ["chiton", "petasos"] },
  v0: { jacket: "#a86e48", pants: LINEN, boots: "#7a4a2a", hat: "hair", hair: "#1e1720", skin: "#a86e48", build: "adult", seed: 81, x: ["kilt"] },
  v1: { jacket: LINEN, pants: LINEN, boots: "#7a4a2a", hat: "hair", hair: "#16121a", skin: "#c58e62", dress: "#e9dcc0", build: "adult", seed: 82, x: ["wig", "collar"] },
  v2: { jacket: "#8d5a3c", pants: LINEN2, boots: "#7a4a2a", hat: null, skin: "#8d5a3c", build: "stout", seed: 83, x: ["kilt", "headband"] },
  v3: { jacket: LINEN, pants: LINEN, boots: "#7a4a2a", hat: "hair", hair: "#16121a", skin: "#b07850", dress: "#d8ecea", build: "adult", seed: 84, x: ["wig"] },
  v4: { jacket: "#b9805a", pants: LINEN, boots: "#7a4a2a", hat: "hair", hair: "#1e1720", skin: "#b9805a", build: "kid", seed: 85, x: ["kilt"], kid: true },
  v5: { jacket: "#9a6440", pants: LINEN2, boots: "#7a4a2a", hat: "hair", hair: "#2a1a14", skin: "#9a6440", build: "adult", seed: 86, x: ["kilt", "collar"] },
  p0: { jacket: LINEN, pants: LINEN, boots: "#7a4a2a", hat: null, skin: "#a86e48", build: "adult", seed: 91, x: ["kilt", "collar"] },
  p1: { jacket: LINEN, pants: LINEN, boots: "#7a4a2a", hat: null, skin: "#8d5a3c", build: "stout", seed: 92, x: ["kilt"] },
};
export const KIDS = new Set(Object.keys(LOOKS).filter((k) => LOOKS[k].kid));
const EXPR: Record<string, Expr> = { happy: "grin", smile: "smile", shock: "shock", neutral: "neutral", laugh: "laugh", sad: "dazed", worried: "nervous",
  proud: "relief", stern: "stern", smug: "grin", soft: "smile_closed", pained: "pained", whistle: "whistle", relief: "relief_open" };

export type Pose = {
  expr?: string; arms?: "down" | "wave" | "up" | "palms"; wave?: number; blink?: number; step?: number;
  mode?: "stand" | "stroll" | "sit"; look?: number; tilt?: number; facing?: -1 | 0 | 1; held?: Held; crown?: number; oil?: number;
};
const BK: Record<string, { a: number; torso: number; legs: number; tw: number }> = { adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 }, stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 }, kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 } };
const geom = (o: Look, mode: string) => {
  const Bd = BK[o.build ?? "adult"], H = headBlob(o.seed, Bd.a, 0), W = 2 * H.a, HH = 2 * H.b;
  const torsoBot = mode === "sit" ? 975 - 0.2 * HH : 975 - Bd.legs * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b;
  const Ta = ((Bd.tw / 2) * W) / 1.06;
  return { W, HH, hc, crown: hc - H.b, chin, torsoBot, a: H.a, b: H.b, Ta, u: W / 100 };
};
type G = CanvasRenderingContext2D;
const path = (g: G, pts: number[][], close = true) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
const fs = (g: G, fill: string | null, lw = 9, col = INK) => { if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = col; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); } };
const ell = (g: G, x: number, y: number, rx: number, ry: number, fill: string | null, lw = 9, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); fs(g, fill, lw); };
const ln = (g: G, pts: number[][], w: number, col = INK) => { path(g, pts, false); g.lineWidth = w; g.strokeStyle = col; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(); };

/** a fish (side view) centred at x,y, length L, angle a */
const fishAt = (g: G, x: number, y: number, L: number, a = 0, col = "#9fb6c8") => {
  g.save(); g.translate(x, y); g.rotate(a);
  path(g, [[-L * 0.5, 0], [-L * 0.2, -L * 0.2], [L * 0.25, -L * 0.17], [L * 0.38, 0], [L * 0.25, L * 0.17], [-L * 0.2, L * 0.2]]); fs(g, col, 6);
  path(g, [[L * 0.36, 0], [L * 0.56, -L * 0.17], [L * 0.52, 0], [L * 0.56, L * 0.17]]); fs(g, shade(col, 0.8), 6);
  ln(g, [[-L * 0.12, -L * 0.16], [-L * 0.08, L * 0.15]], 4); ell(g, -L * 0.33, -L * 0.04, L * 0.04, L * 0.04, INK, 0);
  ln(g, [[-L * 0.05, -L * 0.02], [L * 0.22, -L * 0.03]], 3, "rgba(255,255,255,.6)");
  g.restore();
};
/** held props in the 600 x 1000 design space at hand point (hx, hy) */
const drawHeld = (g: G, held: Held, hx: number, hy: number, up: boolean) => {
  if (held === "basket" || held === "basketEmpty") {
    const y = hy + 10;
    if (held === "basket") { fishAt(g, hx - 20, y - 6, 90, -0.3); fishAt(g, hx + 26, y - 10, 84, 0.25, "#b9c9d6"); fishAt(g, hx, y - 16, 80, 0.05, "#8fa8bc"); }
    path(g, [[hx - 70, y], [hx + 70, y], [hx + 54, y + 80], [hx - 54, y + 80]]); g.save(); g.clip(); g.fillStyle = "#c99a52"; g.fillRect(hx - 80, y, 160, 90);
    g.strokeStyle = "rgba(90,55,25,.65)"; g.lineWidth = 4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(hx - 80, y + 14 + i * 16); g.lineTo(hx + 80, y + 14 + i * 16); g.stroke(); }
    for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(hx - 70 + i * 18, y); g.lineTo(hx - 60 + i * 16, y + 80); g.stroke(); } g.restore();
    fs(g, null, 7); path(g, [[hx - 70, y], [hx - 30, y - 70], [hx + 30, y - 70], [hx + 70, y]], false); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  } else if (held === "jar") {
    const y = hy - 20; path(g, [[hx - 20, y - 56], [hx + 20, y - 56], [hx + 16, y - 40], [hx + 42, y - 10], [hx + 40, y + 40], [hx + 20, y + 62], [hx - 20, y + 62], [hx - 40, y + 40], [hx - 42, y - 10], [hx - 16, y - 40]]);
    g.save(); g.clip(); g.fillStyle = TURQ; g.fillRect(hx - 50, y - 60, 100, 130); g.fillStyle = GOLD; g.fillRect(hx - 50, y - 4, 100, 14); g.fillStyle = LAPIS; g.fillRect(hx - 50, y + 22, 100, 8); g.restore(); fs(g, null, 7);
  } else if (held === "loaf") {
    ell(g, hx, hy - 10, 66, 40, "#d9963f", 8); for (let i = -1; i <= 1; i++) ln(g, [[hx + i * 26 - 10, hy - 34], [hx + i * 26 + 10, hy + 10]], 5, "#8a5222"); ell(g, hx - 18, hy - 30, 20, 8, "rgba(255,235,190,.6)", 0);
  } else if (held === "fish") fishAt(g, hx + (up ? 0 : 10), hy + (up ? -30 : 30), 110, up ? -1.2 : 1.3);
  else if (held === "scroll") { path(g, [[hx - 50, hy - 40], [hx + 50, hy - 40], [hx + 50, hy + 60], [hx - 50, hy + 60]]); fs(g, "#f3e2b8", 6); for (let i = 0; i < 4; i++) ln(g, [[hx - 34, hy - 18 + i * 20], [hx + 30, hy - 18 + i * 20]], 4, "#7a5a3a"); ell(g, hx, hy - 42, 56, 12, "#e6cf98", 6); ell(g, hx, hy + 62, 56, 12, "#e6cf98", 6); }
  else if (held === "razor") { path(g, [[hx - 6, hy], [hx + 6, hy], [hx + 8, hy - 60], [hx - 8, hy - 60]]); fs(g, "#8a5a32", 5); path(g, [[hx - 8, hy - 60], [hx + 30, hy - 66], [hx + 26, hy - 92], [hx - 8, hy - 84]]); fs(g, "#d8a050", 5); }
};

/** one person card in the 600 x 1000 design space (feet at 975) */
export function drawPerson(p: Pen, who: string, pose: Pose) {
  const g = p.g as G;
  const o = LOOKS[who] ?? LOOKS.raka, x = o.x ?? [];
  const mode = pose.mode ?? (pose.step !== undefined ? "stroll" : "stand");
  const G0 = geom(o, mode), cx = 300, u = G0.u;
  const arms = pose.arms ?? "down";
  const wave = arms === "wave" ? 0.5 + 0.5 * (pose.wave ?? 0) : arms === "up" || arms === "palms" ? 1 : undefined;
  g.save();
  if (pose.tilt) { g.translate(300, 700); g.rotate((pose.tilt * Math.PI) / 180); g.translate(-300, -700); }
  // ---- behind the body: wig drapes, nemes lappets ----
  if (x.includes("wig")) { path(g, [[cx - G0.a * 1.12, G0.hc - G0.b * 0.5], [cx + G0.a * 1.12, G0.hc - G0.b * 0.5], [cx + G0.a * 1.18, G0.chin + 20], [cx - G0.a * 1.18, G0.chin + 20]]); fs(g, o.hair ?? "#16121a", 8); }
  if (x.includes("nemes")) { path(g, [[cx - G0.a * 1.05, G0.hc - G0.b * 0.6], [cx + G0.a * 1.05, G0.hc - G0.b * 0.6], [cx + G0.a * 1.45, G0.chin + 60], [cx - G0.a * 1.45, G0.chin + 60]]); g.save(); g.clip(); for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? GOLD : LAPIS; g.fillRect(0, G0.hc - G0.b * 0.6 + i * 22, 600, 22); } g.restore(); fs(g, null, 8); }
  if (x.includes("chiton")) { path(g, [[cx - G0.Ta * 1.2, G0.chin + 10], [cx + G0.Ta * 1.2, G0.chin + 10], [cx + G0.Ta * 1.5, G0.torsoBot + G0.HH * 0.85], [cx - G0.Ta * 1.5, G0.torsoBot + G0.HH * 0.85]]); fs(g, "#4f7fc0", 8); for (let i = -2; i <= 2; i++) ln(g, [[cx + i * 22, G0.torsoBot - 20], [cx + i * 30, G0.torsoBot + G0.HH * 0.8]], 3, "rgba(30,30,70,.45)"); }
  // ---- body ----
  FACE_OPT.brows = !x.includes("nobrows");
  bodyFront(p, o, { mode, phase: pose.step !== undefined ? (pose.step + 1) / 4 : 0, expr: EXPR[pose.expr ?? "neutral"] ?? "neutral", blink: pose.blink ?? 0, seed: o.seed, wave, look: pose.look ?? 0, facing: pose.facing ?? 0 });
  FACE_OPT.brows = true;
  // ---- kilt, belt, collar, sash over the torso ----
  if (x.includes("kilt") && !o.dress) {
    const y0 = G0.torsoBot - 0.18 * G0.HH, y1 = G0.torsoBot + 0.55 * G0.HH * (mode === "sit" ? 0.4 : 1);
    path(g, [[cx - G0.Ta * 1.02, y0], [cx + G0.Ta * 1.02, y0], [cx + G0.Ta * 1.32, y1], [cx - G0.Ta * 1.32, y1]]); g.save(); g.clip(); g.fillStyle = LINEN; g.fillRect(0, y0, 600, y1 - y0 + 4);
    g.strokeStyle = "rgba(120,100,70,.45)"; g.lineWidth = 3; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(cx + i * 14, y0 + 6); g.lineTo(cx + i * 19, y1); g.stroke(); }
    g.fillStyle = "rgba(150,120,80,.25)"; g.fillRect(cx, y0, G0.Ta * 1.4, y1 - y0); g.restore(); fs(g, null, 7);
    if (x.includes("belt")) { path(g, [[cx - G0.Ta * 1.04, y0 - 2], [cx + G0.Ta * 1.04, y0 - 2], [cx + G0.Ta * 1.06, y0 + 18], [cx - G0.Ta * 1.06, y0 + 18]]); fs(g, "#c9853f", 5); }
    if (x.includes("leopard")) { // leopard-spot sash across the chest, the high priest's mark
      path(g, [[cx - G0.Ta * 1.0, G0.chin + 8], [cx - G0.Ta * 0.55, G0.chin + 2], [cx + G0.Ta * 1.1, y0 + 30], [cx + G0.Ta * 0.7, y1 - 6]]); g.save(); g.clip(); g.fillStyle = "#e7b45a"; g.fillRect(0, G0.chin - 10, 600, y1 - G0.chin + 20);
      for (let i = 0; i < 26; i++) { const sx = cx - G0.Ta + ((i * 37) % 200) * G0.Ta / 100, sy = G0.chin + ((i * 53) % 220) * (y1 - G0.chin) / 220; ell(g, sx, sy, 9, 7, "#6a3a1a", 0); ell(g, sx + 2, sy + 1, 4, 3, "#c98a3a", 0); } g.restore(); fs(g, null, 6);
    }
  }
  if (x.includes("collar") || x.includes("gold")) { // broad usekh collar: bands of gold, turquoise and lapis
    const cy = G0.chin + 4, cols = x.includes("gold") ? [GOLD, "#ffd76a", GOLD, "#c98a20"] : [GOLD, TURQ, LAPIS, GOLD];
    for (let i = 3; i >= 0; i--) { g.beginPath(); g.ellipse(cx, cy, G0.Ta * (0.62 + i * 0.13), 18 + i * 13, 0, 0, Math.PI); fs(g, cols[i], 5); }
  }
  // ---- held props ----
  const handL: [number, number] = [cx - (1.12 * G0.Ta + 7 * u), G0.chin + 1.04 * G0.HH * (mode === "sit" ? 0.8 : 1)];
  const S = G0.chin + 0.12 * G0.HH, handR: [number, number] = [cx + 1.18 * G0.Ta + 16 * u + 12 * u * (wave ?? 0), S - 0.6 * G0.HH];
  if (pose.held && pose.held !== "none") { const up = pose.held === "razor" || (pose.held === "fish" && wave !== undefined) || (pose.held === "jar" && wave !== undefined); const [hx, hy] = up ? handR : handL; drawHeld(g, pose.held, hx, hy, up); }
  if (arms === "palms") for (const [hx, hy] of [handL, handR]) { ell(g, hx, hy, 16, 12, o.skin!, 5); } // empty open hands
  // ---- head pieces ----
  if (x.includes("sidelock")) { path(g, [[cx + G0.a * 0.82, G0.hc - G0.b * 0.6], [cx + G0.a * 1.12, G0.hc - G0.b * 0.2], [cx + G0.a * 1.18, G0.hc + G0.b * 0.9], [cx + G0.a * 0.98, G0.hc + G0.b * 1.05], [cx + G0.a * 0.86, G0.hc]]); fs(g, "#16121a", 7); }
  if (x.includes("headband")) { ln(g, [[cx - G0.a * 0.98, G0.hc - G0.b * 0.45], [cx + G0.a * 0.98, G0.hc - G0.b * 0.45]], 16, INK); ln(g, [[cx - G0.a * 0.96, G0.hc - G0.b * 0.45], [cx + G0.a * 0.96, G0.hc - G0.b * 0.45]], 9, TURQ); }
  if (x.includes("nemes")) { path(g, [[cx - G0.a * 1.06, G0.hc - G0.b * 0.35], [cx - G0.a * 1.0, G0.crown + 4], [cx, G0.crown - 22], [cx + G0.a * 1.0, G0.crown + 4], [cx + G0.a * 1.06, G0.hc - G0.b * 0.35]]); g.save(); g.clip(); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? GOLD : LAPIS; g.fillRect(cx - 200 + i * 26, 0, 26, 1000); } g.restore(); fs(g, null, 8); ln(g, [[cx - G0.a, G0.hc - G0.b * 0.38], [cx + G0.a, G0.hc - G0.b * 0.38]], 10, GOLD); }
  if (x.includes("petasos")) { ell(g, cx, G0.crown + 20, G0.a * 1.6, 26, "#c9a46a", 8); path(g, [[cx - G0.a * 0.7, G0.crown + 20], [cx - G0.a * 0.5, G0.crown - 40], [cx + G0.a * 0.5, G0.crown - 40], [cx + G0.a * 0.7, G0.crown + 20]]); fs(g, "#c9a46a", 8); }
  if ((pose.crown ?? 0) > 0) { // Raka's blue khepresh crown with gold discs (lowers in from above)
    const k = pose.crown!, dy = (1 - k) * -140, by = G0.crown + G0.b * 0.42 + dy;
    path(g, [[cx - G0.a * 0.95, by], [cx - G0.a * 1.05, by - 90], [cx - G0.a * 0.5, by - 170], [cx + G0.a * 0.5, by - 170], [cx + G0.a * 1.05, by - 90], [cx + G0.a * 0.95, by]]);
    g.save(); g.clip(); g.fillStyle = LAPIS; g.fillRect(0, by - 180, 600, 200); for (let i = 0; i < 30; i++) ell(g, cx - 110 + (i % 6) * 44 + ((i / 6) | 0) % 2 * 22, by - 150 + ((i / 6) | 0) * 32, 7, 7, GOLD, 0); g.restore(); fs(g, null, 8);
    ln(g, [[cx - G0.a * 0.95, by - 6], [cx + G0.a * 0.95, by - 6]], 14, GOLD); ell(g, cx, by - 30, 14, 18, GOLD, 5);
  }
  // ---- fish oil: glossy sheen and drips (Kamose) ----
  if (x.includes("drip") || (pose.oil ?? 0) > 0) {
    const k = pose.oil ?? 1;
    g.globalAlpha = 0.55 * k; for (let i = 0; i < 7; i++) ell(g, cx - G0.Ta + i * G0.Ta * 0.33, G0.chin + 40 + (i % 3) * 50, 10, 22, "#f8f2c8", 0); ell(g, cx - G0.a * 0.4, G0.crown + 30, 34, 14, "#fffbe0", 0, -0.4); g.globalAlpha = 1;
    for (let i = 0; i < 6; i++) { const dx = cx - G0.Ta * 1.1 + i * G0.Ta * 0.44, dy = G0.torsoBot + 30 + ((i * 37) % 60); path(g, [[dx - 7, dy], [dx, dy - 26], [dx + 7, dy], [dx, dy + 10]]); fs(g, "#e9d98a", 4); }
    for (let i = 0; i < 3; i++) { const dx = cx - G0.a * 0.7 + i * G0.a * 0.7, dy = G0.chin - 10 + i * 6; path(g, [[dx - 6, dy], [dx, dy - 20], [dx + 6, dy], [dx, dy + 9]]); fs(g, "#e9d98a", 4); }
  }
  g.restore();
}

// ---------------- cats ----------------
export type CatPose = "sit" | "back" | "walkA" | "walkB" | "bow" | "lick" | "eat" | "rub" | "throne" | "lie";
/** a cat card, 600 x 600, paws at y ~570. coat = base colour (crowd cats are drawn light and tinted per instance) */
export function drawCat(p: Pen, o: { pose: CatPose; coat?: string; oneEar?: boolean; mark?: number; blink?: number; look?: number; skinny?: boolean; happy?: boolean; tabby?: boolean }) {
  const g = p.g as G, coat = o.coat ?? "#ece8e2", dark = shade(coat, 0.72), skinny = o.skinny ? 0.82 : 1, bl = o.blink ?? 0, lk = o.look ?? 0;
  const eyes = (hx: number, hy: number, r: number, closed = false) => {
    for (const s of [-1, 1]) {
      if (closed || bl > 0.6) { g.beginPath(); g.arc(hx + s * r * 0.42, hy, r * 0.17, 0.15 * Math.PI, 0.85 * Math.PI); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); continue; }
      ell(g, hx + s * r * 0.42, hy, r * 0.19, r * 0.22 * (1 - bl * 0.8), "#e9d26a", 5); ell(g, hx + s * r * 0.42 + lk * 4, hy + 1, r * 0.06, r * 0.17 * (1 - bl * 0.8), INK, 0);
    }
  };
  const head = (hx: number, hy: number, r: number, earsUp = true) => {
    // ears (Ears has only the right one)
    const earL = [[hx - r * 0.85, hy - r * 0.35], [hx - r * 0.7, hy - r * 1.25], [hx - r * 0.2, hy - r * 0.75]], earR = [[hx + r * 0.85, hy - r * 0.35], [hx + r * 0.7, hy - r * 1.25], [hx + r * 0.2, hy - r * 0.75]];
    if (!o.oneEar) { path(g, earL); fs(g, coat, 8); path(g, [[hx - r * 0.7, hy - r * 0.5], [hx - r * 0.66, hy - r * 1.0], [hx - r * 0.38, hy - r * 0.72]]); fs(g, "#e8a0a0", 0); }
    else { path(g, [[hx - r * 0.85, hy - r * 0.35], [hx - r * 0.72, hy - r * 0.62], [hx - r * 0.52, hy - r * 0.55], [hx - r * 0.4, hy - r * 0.7], [hx - r * 0.2, hy - r * 0.75]]); fs(g, coat, 7); }
    if (earsUp) { path(g, earR); fs(g, coat, 8); path(g, [[hx + r * 0.7, hy - r * 0.5], [hx + r * 0.66, hy - r * 1.0], [hx + r * 0.38, hy - r * 0.72]]); fs(g, "#e8a0a0", 0); }
    ell(g, hx, hy, r, r * 0.86, coat, 9);
    if (o.tabby) for (let i = -1; i <= 1; i++) ln(g, [[hx + i * r * 0.22, hy - r * 0.8], [hx + i * r * 0.18, hy - r * 0.45]], 7, dark);
    ell(g, hx, hy + r * 0.38, r * 0.42, r * 0.28, mix(coat, "#ffffff", 0.45), 0);
    path(g, [[hx - r * 0.1, hy + r * 0.2], [hx + r * 0.1, hy + r * 0.2], [hx, hy + r * 0.32]]); fs(g, "#d87a86", 4);
    g.beginPath(); g.arc(hx - r * 0.1, hy + r * 0.36, r * 0.1, 0, Math.PI * 0.9); g.arc(hx + r * 0.1, hy + r * 0.36, r * 0.1, Math.PI * 0.1, Math.PI); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) ln(g, [[hx + s * r * 0.4, hy + r * (0.3 + k * 0.12)], [hx + s * r * 1.05, hy + r * (0.22 + k * 0.2)]], 3);
    if ((o.mark ?? 0) > 0) { // faint gold mark on the forehead (glows on the throne)
      const m = o.mark!; if (m > 0.5) { const rg = g.createRadialGradient(hx, hy - r * 0.5, 2, hx, hy - r * 0.5, r * 0.9 * m); rg.addColorStop(0, "rgba(255,230,140,.9)"); rg.addColorStop(1, "rgba(255,200,80,0)"); g.fillStyle = rg; g.beginPath(); g.arc(hx, hy - r * 0.5, r * 0.9 * m, 0, 7); g.fill(); }
      path(g, [[hx, hy - r * 0.72], [hx + r * 0.13, hy - r * 0.5], [hx, hy - r * 0.3], [hx - r * 0.13, hy - r * 0.5]]); fs(g, m > 0.5 ? "#ffd84a" : "#d9b45a", 3);
    }
  };
  const tail = (pts: number[][]) => { ln(g, pts, 30 * skinny + 9, INK); ln(g, pts, 30 * skinny, coat); };
  switch (o.pose) {
    case "sit": case "throne": {
      tail([[360, 540], [440, 520], [470, 440], [440, 380]]);
      path(g, [[220, 570], [215, 440], [250, 330], [350, 330], [385, 440], [380, 570]].map(([x, y]) => [300 + (x - 300) * skinny, y])); fs(g, coat, 9);
      ell(g, 300, 470, 46 * skinny, 70, mix(coat, "#ffffff", 0.4), 0);
      for (const s of [-1, 1]) { ell(g, 300 + s * 40 * skinny, 562, 30, 16, coat, 7); ln(g, [[300 + s * 40 * skinny, 470], [300 + s * 40 * skinny, 548]], 4, dark); }
      head(300, 270, 92); eyes(300, 262, 92, o.happy);
      break;
    }
    case "back": { // seen from behind, looking away
      path(g, [[220, 570], [215, 440], [250, 330], [350, 330], [385, 440], [380, 570]].map(([x, y]) => [300 + (x - 300) * skinny, y])); fs(g, coat, 9);
      ln(g, [[300, 350], [300, 540]], 5, dark);
      tail([[300, 560], [230, 575], [170, 560], [150, 520]]);
      for (const s of [-1, 1]) { path(g, [[300 + s * 80, 240], [300 + s * 66, 150], [300 + s * 18, 200]]); fs(g, coat, 8); }
      ell(g, 300, 260, 92, 80, coat, 9); ln(g, [[260, 210], [255, 250]], 6, dark); ln(g, [[340, 210], [345, 250]], 6, dark);
      break;
    }
    case "walkA": case "walkB": { // side view walking right
      const ph = o.pose === "walkA" ? 1 : -1;
      tail([[150, 400], [100, 330], [110, 260], [150, 230]]);
      ell(g, 290, 420, 150 * skinny, 72, coat, 9);
      for (const [lx, s] of [[200, ph], [250, -ph], [350, -ph], [400, ph]]) { const fx = lx + s * 26; ln(g, [[lx, 450], [fx, 570]], 34, INK); ln(g, [[lx, 450], [fx, 570]], 25, coat); }
      ell(g, 290, 445, 100 * skinny, 26, mix(coat, "#ffffff", 0.35), 0);
      head(450, 330, 80); eyes(470, 322, 70, o.happy);
      break;
    }
    case "bow": { // front paws stretched forward, head down, bottom up
      tail([[380, 430], [450, 360], [470, 280], [440, 240]]);
      ell(g, 300, 470, 130 * skinny, 80, coat, 9);
      for (const s of [-1, 1]) ell(g, 300 + s * 60, 565, 34, 16, coat, 7);
      head(300, 470, 84); eyes(300, 470, 84, true);
      break;
    }
    case "lick": case "eat": {
      tail([[360, 540], [440, 520], [470, 440], [440, 380]]);
      path(g, [[220, 570], [215, 440], [250, 330], [350, 330], [385, 440], [380, 570]].map(([x, y]) => [300 + (x - 300) * skinny, y])); fs(g, coat, 9);
      for (const s of [-1, 1]) ell(g, 300 + s * 40 * skinny, 562, 30, 16, coat, 7);
      if (o.pose === "eat") fishAt(g, 240, 548, 130, 0.1);
      head(o.pose === "eat" ? 260 : 300, o.pose === "eat" ? 430 : 270, 88); eyes(o.pose === "eat" ? 260 : 300, o.pose === "eat" ? 422 : 262, 88, true);
      g.fillStyle = "#e86e78"; g.beginPath(); g.ellipse(o.pose === "eat" ? 260 : 300, (o.pose === "eat" ? 430 : 270) + 52, 14, 18, 0, 0, Math.PI); g.fill();
      break;
    }
    case "rub": { // side view, arched back, tail up, eyes shut, rubbing to the right
      tail([[140, 380], [110, 280], [140, 190], [180, 160]]);
      g.beginPath(); g.ellipse(290, 400, 150 * skinny, 92, 0, Math.PI, 0); g.lineTo(440, 450); g.lineTo(140, 450); g.closePath(); fs(g, coat, 9);
      for (const lx of [190, 240, 350, 400]) { ln(g, [[lx, 440], [lx, 570]], 34, INK); ln(g, [[lx, 440], [lx, 570]], 25, coat); }
      head(450, 380, 80); eyes(468, 372, 70, true);
      break;
    }
    case "lie": {
      tail([[150, 540], [90, 520], [80, 470], [110, 450]]);
      ell(g, 300, 510, 170 * skinny, 62, coat, 9);
      head(430, 470, 78); eyes(440, 464, 70, o.happy);
      break;
    }
  }
}

// ---------------- effects ----------------
export const fxGlow = (p: Pen, col = "255,200,90") => { const g = p.g as G, rg = g.createRadialGradient(128, 128, 0, 128, 128, 128); rg.addColorStop(0, `rgba(${col},1)`); rg.addColorStop(0.4, `rgba(${col},.55)`); rg.addColorStop(1, `rgba(${col},0)`); g.fillStyle = rg; g.fillRect(0, 0, 256, 256); };
export const fxBurst = (p: Pen, t: number, col = "#ffd23f", rays = 12) => {
  const g = p.g as G, c = 200;
  for (let i = 0; i < rays; i++) { const a = (i / rays) * Math.PI * 2 + t, r0 = 40 + t * 80, r1 = 120 + t * 80; path(g, [[c + Math.cos(a - 0.08) * r0, c + Math.sin(a - 0.08) * r0], [c + Math.cos(a) * r1, c + Math.sin(a) * r1], [c + Math.cos(a + 0.08) * r0, c + Math.sin(a + 0.08) * r0]]); fs(g, i % 2 ? col : "#ffffff", 6); }
};
export const fxPuff = (p: Pen, t: number) => { const g = p.g as G; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, r = 40 + t * 90; ell(g, 200 + Math.cos(a) * r, 200 + Math.sin(a) * r * 0.6, 50 * (1 - t * 0.7), 40 * (1 - t * 0.7), "#f4e6cc", 6); } };
export const fxStars = (p: Pen, t: number) => { const g = p.g as G; for (let i = 0; i < 3; i++) { const a = t * 6 + (i * Math.PI * 2) / 3, x = 210 + Math.cos(a) * 150, y = 105 + Math.sin(a) * 40; g.save(); g.translate(x, y); path(g, [[0, -26], [8, -8], [26, -8], [12, 4], [17, 24], [0, 13], [-17, 24], [-12, 4], [-26, -8], [-8, -8]]); fs(g, "#ffd23f", 5); g.restore(); } };
export const fxBubble = (p: Pen, kind: "heart" | "fish" | "dots" | "bang" | "q") => {
  const g = p.g as G; ell(g, 200, 170, 170, 130, "#ffffff", 9); path(g, [[120, 270], [80, 360], [180, 290]]); fs(g, "#ffffff", 9); g.fillStyle = "#ffffff"; g.fillRect(118, 268, 60, 16);
  if (kind === "heart") { g.beginPath(); g.moveTo(200, 240); g.bezierCurveTo(90, 160, 140, 80, 200, 130); g.bezierCurveTo(260, 80, 310, 160, 200, 240); fs(g, "#e8432e", 7); }
  if (kind === "fish") fishAt(g, 200, 170, 200, 0);
  if (kind === "dots") for (let i = 0; i < 3; i++) ell(g, 130 + i * 70, 170, 20, 20, INK, 0);
  if (kind === "bang") { ln(g, [[200, 80], [200, 200]], 34); ell(g, 200, 245, 18, 18, INK, 0); }
  if (kind === "q") { g.beginPath(); g.arc(200, 130, 46, Math.PI, Math.PI * 2.3); g.lineTo(200, 200); g.lineWidth = 30; g.strokeStyle = INK; g.lineCap = "round"; g.stroke(); ell(g, 200, 250, 18, 18, INK, 0); }
};
/** wavy smell lines (the baker smelled amazing; Kamose smells like a harbour) */
export const fxSmell = (p: Pen, t: number, col = "#f7e6b0") => { const g = p.g as G; for (let i = 0; i < 3; i++) { const x0 = 90 + i * 110; g.beginPath(); for (let y = 380; y > 40; y -= 8) { const x = x0 + Math.sin(y * 0.03 + t * 5 + i) * 22; if (y === 380) g.moveTo(x, y); else g.lineTo(x, y); } g.lineWidth = 20; g.strokeStyle = INK; g.lineCap = "round"; g.stroke(); g.lineWidth = 12; g.strokeStyle = col; g.stroke(); } };
/** a buzzing fly (tiny, two wings) */
export const fxFly = (p: Pen, t: number) => { const g = p.g as G; ell(g, 64, 70, 18, 14, INK, 0); for (const s of [-1, 1]) ell(g, 64 + s * 18, 52 + Math.sin(t * 40) * 4, 16, 10, "rgba(220,240,255,.85)", 4, s * 0.5); };
export const fxDrop = (p: Pen) => { const g = p.g as G; path(g, [[64, 10], [92, 70], [64, 110], [36, 70]]); fs(g, "#efdf8a", 6); ell(g, 56, 64, 8, 14, "rgba(255,255,255,.7)", 0); };
export const fxSpark = (p: Pen, t: number) => { const g = p.g as G; g.save(); g.translate(128, 128); g.rotate(t); path(g, [[0, -110], [16, -16], [110, 0], [16, 16], [0, 110], [-16, 16], [-110, 0], [-16, -16]]); fs(g, "#fff3b0", 6); g.restore(); };
export const fxTear = (p: Pen) => { const g = p.g as G; path(g, [[64, 10], [90, 72], [64, 110], [38, 72]]); fs(g, "#9fd4ff", 6); };
export const fxGrowl = (p: Pen) => { const g = p.g as G; for (let i = 0; i < 3; i++) { g.beginPath(); for (let x = 30; x < 370; x += 8) { const y = 60 + i * 50 + Math.sin(x * 0.08) * 14; if (x === 30) g.moveTo(x, y); else g.lineTo(x, y); } g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); } };
export const fxShadow = (p: Pen, col: string) => { const g = p.g as G, rg = g.createRadialGradient(64, 128, 4, 64, 128, 64); rg.addColorStop(0, col); rg.addColorStop(1, "#ffffff"); g.fillStyle = "#ffffff"; g.fillRect(0, 0, 128, 256); g.save(); g.scale(1, 2); g.fillStyle = rg; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.restore(); };
export const fxContact = (p: Pen, col: string) => { const g = p.g as G, rg = g.createRadialGradient(64, 64, 2, 64, 64, 62); rg.addColorStop(0, col); rg.addColorStop(0.55, col); rg.addColorStop(1, "#ffffff"); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); };
/** the papyrus scroll insert: a traveller's notes, a little drawing of a face with no eyebrows and a cat */
export const fxScrollPage = (p: Pen, ink: number) => {
  const g = p.g as G; g.fillStyle = "#f1dfb0"; g.fillRect(0, 0, 1024, 640); g.fillStyle = "rgba(150,110,60,.18)"; for (let i = 0; i < 40; i++) g.fillRect(0, i * 16, 1024, 2);
  for (let i = 0; i < 60; i++) g.fillRect((i * 173) % 1024, 0, 2, 640);
  const n = Math.round(ink * 9); g.strokeStyle = "#3a2a1c"; g.lineWidth = 6; g.lineCap = "round";
  for (let l = 0; l < Math.min(n, 6); l++) { g.beginPath(); for (let x = 60; x < 560; x += 18) { const y = 90 + l * 70 + Math.sin(x * 0.2 + l) * 6; if (x === 60) g.moveTo(x, y); else g.lineTo(x, y + ((x / 18) % 3 === 0 ? -8 : 0)); } g.stroke(); }
  if (n >= 7) { ell(g, 790, 260, 140, 160, "#f6e6c0", 7); for (const s of [-1, 1]) { ell(g, 790 + s * 50, 230, 16, 18, "#3a2a1c", 0); } g.beginPath(); g.arc(790, 320, 40, 0.2, Math.PI - 0.2); g.lineWidth = 7; g.stroke(); g.strokeStyle = "#c0352a"; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(790 + s * 80, 175); g.lineTo(790 + s * 20, 195); g.stroke(); } g.beginPath(); g.moveTo(690, 140); g.lineTo(890, 220); g.stroke(); }
  if (n >= 8) { g.strokeStyle = "#3a2a1c"; g.lineWidth = 6; ell(g, 780, 520, 50, 40, null, 6); path(g, [[745, 495], [750, 455], [770, 485]]); fs(g, null, 6); path(g, [[815, 495], [810, 455], [790, 485]]); fs(g, null, 6); }
};
