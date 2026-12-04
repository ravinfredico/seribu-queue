// "In This Town: F Tier" cast. Characters are ALWAYS flat 2D cards (in-this-town 0.14): the skill's toon.ts bean
// bodies, plum ink and painted crescents, on camera-facing billboards lit by cardshade.ts, standing in the 3D
// comic-book suburb. The idea's style sets their outfits: punchy comic-page primaries, capes, masks and goggles.
//   raka    Raka (F tier): yellow tee, blue shorts, a red cape two sizes too big, round F badge
//   blaze   S-tier bully: tall, spiky orange hair, red hoodie with a flame stripe, glowing palms
//   nova    A-tier flyer, the only kid who says hi: small, teal flight suit, goggles, jet-trail scarf
//   strand  Principal Strand: grey suit, clipboard, a neck that stretches
//   mia     the girl who flies to school (pink suit, purple cape), dog = her flying dog
//   theo    Big Theo who lifts the bus (green tee, huge arms)
//   kid0..5, adult0..3  the town crowd in hero outfits
//   pip     Queen Pip, a thumb-sized glossy ant with a tiny gold crown (drawn as her own card)
// Pool / Actor / Fx / blobs are the skill's cast.ts machinery (one canvas per distinct drawing, cards on NOINK).
import * as THREE from "three";
import { Pen, bodyFront, headBlob, Outfit, Expr, INK, SKINS, mix, shade } from "./toon";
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
const SK = SKINS;
export const LOOKS: Record<string, Look> = {
  raka: { jacket: "#ffd23f", pants: "#2f5fb3", boots: "#e8432e", hat: "hair", hair: "#1e1720", skin: "#c98c5e", build: "kid", seed: 21, x: ["bigcape", "badge"], capeCol: "#e8432e" },
  blaze: { jacket: "#e8432e", pants: "#2b2d42", boots: "#1e1720", hat: "hair", hair: "#ff8a1f", skin: SK[2], build: "adult", seed: 33, x: ["spiky", "flame"] },
  nova: { jacket: "#22b3c7", pants: "#1d6f8a", boots: "#ffffff", hat: "hair", hair: "#3a2430", skin: "#8d5a3c", build: "kid", seed: 44, x: ["goggles", "scarf", "pony"] },
  strand: { jacket: "#5d6782", pants: "#3b3f52", boots: "#1e1720", hat: "hair", hair: "#d9d4d2", skin: SK[1], build: "adult", seed: 52, moustache: "#9a8a84", x: ["glasses", "tie", "clip"] },
  mia: { jacket: "#ff5fa2", pants: "#7b3fb5", boots: "#ffd23f", hat: "hair", hair: "#6a3a1e", skin: SK[0], build: "kid", seed: 61, x: ["cape", "pony", "mask"], capeCol: "#7b3fb5", mask: "#7b3fb5" },
  theo: { jacket: "#3fae49", pants: "#2f3f6a", boots: "#1e1720", hat: "hair", hair: "#3a2a24", skin: "#b9805a", build: "stout", seed: 71, x: ["muscle", "emblem"] },
  kid0: { jacket: "#2f5fb3", pants: "#1e2b52", boots: "#ffd23f", hat: "hair", hair: "#1e1720", skin: SK[3], build: "kid", seed: 81, x: ["cape", "mask"], capeCol: "#ffd23f", mask: "#1e2b52" },
  kid1: { jacket: "#ffd23f", pants: "#e8432e", boots: "#e8432e", hat: "cap", cap: "#e8432e", skin: SK[1], build: "kid", seed: 82, x: ["cape"], capeCol: "#2f5fb3" },
  kid2: { jacket: "#7b3fb5", pants: "#2b2d42", boots: "#ffffff", hat: "hair", hair: "#e8b04a", skin: SK[0], build: "kid", seed: 83, x: ["mask", "cape"], capeCol: "#22b3c7", mask: "#22b3c7" },
  kid3: { jacket: "#e8432e", pants: "#ffd23f", boots: "#2f5fb3", hat: "hair", hair: "#2a1a14", skin: "#8d5a3c", build: "kid", seed: 84, x: ["cape"], capeCol: "#ffd23f" },
  kid4: { jacket: "#22b3c7", pants: "#2f5fb3", boots: "#ffd23f", hat: "hair", hair: "#5a3b2a", skin: SK[2], build: "kid", seed: 85, x: ["goggles"] },
  kid5: { jacket: "#3fae49", pants: "#1e2b52", boots: "#e8432e", hat: "cap", cap: "#2f5fb3", skin: SK[3], build: "kid", seed: 86, x: ["cape"], capeCol: "#e8432e" },
  adult0: { jacket: "#2f5fb3", pants: "#2b2d42", boots: "#1e1720", hat: "hair", hair: "#2a1a14", skin: SK[1], seed: 91, x: ["cape", "emblem"], capeCol: "#e8432e" },
  adult1: { jacket: "#e8432e", pants: "#2b2d42", boots: "#1e1720", hat: "hair", hair: "#8a4b2a", skin: SK[0], dress: "#e8432e", seed: 92, x: ["cape", "bun"], capeCol: "#ffd23f" },
  adult2: { jacket: "#ffd23f", pants: "#2f5fb3", boots: "#1e1720", hat: "tophat", skin: SK[3], seed: 93, moustache: "#2a201a", build: "stout" },
  adult3: { jacket: "#7b3fb5", pants: "#2b2d42", boots: "#1e1720", hat: "hair", hair: "#1e1720", skin: "#8d5a3c", dress: "#7b3fb5", seed: 94, x: ["mask"], mask: "#ffd23f" },
};
const EXPR: Record<string, Expr> = { happy: "grin", smile: "smile", shock: "shock", neutral: "neutral", laugh: "laugh", sad: "dazed", worried: "nervous",
  proud: "relief", stern: "stern", smug: "grin", soft: "smile_closed", pained: "pained", whistle: "whistle", relief: "relief_open" };

export type Pose = {
  expr?: string; arms?: "down" | "wave" | "up" | "point" | "palms" | "bow" | "reach" | "both"; wave?: number; blink?: number; step?: number;
  mode?: "stand" | "stroll" | "sit" | "fall"; look?: number; tilt?: number; neck?: number; glow?: number; laces?: boolean; fly?: boolean; facing?: -1 | 0 | 1;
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
/** comic halftone dots inside the current path (shadow side of capes and clothes) */
const halftone = (g: G, x0: number, y0: number, x1: number, y1: number, col: string, step = 16, r0 = 2, r1 = 6, dir = 1) => {
  g.fillStyle = col;
  for (let y = y0; y < y1; y += step) for (let x = x0 + ((y / step) % 2) * step / 2; x < x1; x += step) {
    const k = dir > 0 ? (x - x0) / Math.max(1, x1 - x0) : 1 - (x - x0) / Math.max(1, x1 - x0);
    const r = r0 + (r1 - r0) * k; if (r < 0.6) continue;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
};

/** one person card in the 600 x 1000 design space (feet at 975) */
export function drawPerson(p: Pen, who: string, pose: Pose) {
  const g = p.g as G;
  const o = LOOKS[who] ?? LOOKS.raka, x = o.x ?? [];
  const mode = pose.mode ?? (pose.step !== undefined ? "stroll" : "stand");
  const G0 = geom(o, mode), cx = 300, u = G0.u;
  const neck = pose.neck ?? 0;
  const arms = pose.arms ?? "down";
  const wave = arms === "wave" ? 0.5 + 0.5 * (pose.wave ?? 0) : arms === "up" || arms === "point" || arms === "palms" || arms === "reach" ? 1 : undefined;
  // whole figure scale so tall necks and big capes stay inside the card
  const ks = neck > 0 ? 1 / (1 + neck / 900) : 1;
  g.save(); g.translate(300 * (1 - ks), 975 * (1 - ks)); g.scale(ks, ks);
  if (pose.tilt) { g.translate(300, 700); g.rotate((pose.tilt * Math.PI) / 180); g.translate(-300, -700); }
  // ---- behind the body: capes, pony tail, scarf ----
  const capeCol = o.capeCol ?? "#e8432e";
  if (x.includes("cape") || x.includes("bigcape")) {
    const big = x.includes("bigcape"), fly = pose.fly ? 1 : 0;
    const top = G0.chin + 10, wTop = G0.Ta * 1.1, wBot = big ? G0.Ta * 2.5 : G0.Ta * 1.7, bot = big ? 985 : G0.torsoBot + G0.HH * 0.7;
    const sway = fly ? 120 : 0;
    path(g, [[cx - wTop, top], [cx + wTop, top], [cx + wBot + sway * 0.6, bot - sway], [cx + wBot * 0.3 + sway, bot + 8 - sway * 0.8], [cx - wBot * 0.3 + sway, bot - 8 - sway * 0.8], [cx - wBot + sway * 0.4, bot - sway]]);
    g.save(); g.clip(); g.fillStyle = capeCol; g.fillRect(0, 0, 600, 1000); halftone(g, cx - wBot - 40, top, cx + wBot + sway + 40, bot + 20, shade(capeCol, 0.62), 15, 0, 6, -1); g.restore();
    fs(g, null, 9);
    if (big) { // the hem drags on the ground: a few folds
      ln(g, [[cx - wBot * 0.55, bot - 70], [cx - wBot * 0.5, bot - 4]], 6); ln(g, [[cx + wBot * 0.5, bot - 80], [cx + wBot * 0.56, bot - 6]], 6);
    }
  }
  if (x.includes("pony")) { path(g, [[cx + G0.a * 0.6, G0.hc - G0.b * 0.4], [cx + G0.a * 1.6, G0.hc - G0.b * 0.1], [cx + G0.a * 1.25, G0.hc + G0.b * 1.3], [cx + G0.a * 0.75, G0.hc + G0.b * 0.1]]); fs(g, o.hair!, 9); }
  if (x.includes("bun")) ell(g, cx, G0.crown - 6 - neck, G0.a * 0.42, G0.a * 0.38, o.hair!, 9);
  if (x.includes("scarf")) { // jet-trail scarf streaming out behind
    path(g, [[cx - 40, G0.chin + 6], [cx + 40, G0.chin + 6], [cx + 230, G0.chin - 30], [cx + 300, G0.chin - 10], [cx + 220, G0.chin + 26], [cx + 40, G0.chin + 36]]);
    g.save(); g.clip(); g.fillStyle = "#e9f6ff"; g.fillRect(0, 0, 600, 1000); g.fillStyle = "#9fd8ff"; for (let i = 0; i < 5; i++) g.fillRect(cx + 60 + i * 50, 0, 18, 1000); g.restore(); fs(g, null, 8);
  }
  // ---- body ----
  if (neck > 0) {
    // stretchy neck: body below the chin as is, head + neck drawn raised
    g.save(); g.beginPath(); g.rect(0, G0.chin - 4, 600, 1000); g.clip();
    bodyFront(p, o, { mode, phase: pose.step !== undefined ? (pose.step + 1) / 4 : 0, expr: EXPR[pose.expr ?? "neutral"] ?? "neutral", blink: pose.blink ?? 0, seed: o.seed, wave, look: pose.look ?? 0, facing: pose.facing ?? 0 });
    g.restore();
    const nw = G0.a * 0.36;
    path(g, [[cx - nw, G0.chin + 6], [cx + nw, G0.chin + 6], [cx + nw, G0.chin - neck - 4], [cx - nw, G0.chin - neck - 4]]); fs(g, o.skin!, 8);
    for (let i = 1; i < 5; i++) ln(g, [[cx - nw * 0.6, G0.chin - (neck * i) / 5], [cx + nw * 0.6, G0.chin - (neck * i) / 5 + 6]], 3, "rgba(36,23,38,.35)");
    g.save(); g.translate(0, -neck); g.beginPath(); g.rect(0, 0, 600, G0.chin + 2); g.clip();
    bodyFront(p, o, { mode, phase: 0, expr: EXPR[pose.expr ?? "neutral"] ?? "neutral", blink: pose.blink ?? 0, seed: o.seed, look: pose.look ?? 0, facing: pose.facing ?? 0 });
    g.restore();
  } else {
    bodyFront(p, o, { mode, phase: pose.step !== undefined ? (pose.step + 1) / 4 : 0, expr: EXPR[pose.expr ?? "neutral"] ?? "neutral", blink: pose.blink ?? 0, seed: o.seed, wave, look: pose.look ?? 0, tilt: arms === "bow" ? 18 : 0, facing: pose.facing ?? 0 });
  }
  const hcN = G0.hc - neck, crownN = G0.crown - neck;
  // ---- on the torso ----
  if (x.includes("badge")) { ell(g, cx - G0.Ta * 0.35, G0.chin + 0.42 * G0.HH, 26, 26, "#ffffff", 7); g.fillStyle = "#e8432e"; g.font = "900 38px DejaVu Sans, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("F", cx - G0.Ta * 0.35, G0.chin + 0.42 * G0.HH + 2); }
  if (x.includes("flame")) { path(g, [[cx - 30, G0.torsoBot - 6], [cx - 40, G0.chin + 60], [cx - 12, G0.chin + 90], [cx - 4, G0.chin + 40], [cx + 18, G0.chin + 80], [cx + 34, G0.chin + 50], [cx + 30, G0.torsoBot - 6]]); fs(g, "#ffd23f", 6); }
  if (x.includes("emblem")) { const ey = G0.chin + 0.45 * G0.HH; path(g, [[cx, ey - 30], [cx + 30, ey - 10], [cx + 18, ey + 28], [cx - 18, ey + 28], [cx - 30, ey - 10]]); fs(g, "#ffd23f", 6); }
  if (x.includes("tie")) { path(g, [[cx - 10, G0.chin + 6], [cx + 10, G0.chin + 6], [cx + 14, G0.chin + 90], [cx, G0.chin + 108], [cx - 14, G0.chin + 90]]); fs(g, "#e8432e", 6); }
  if (x.includes("muscle")) for (const s of [-1, 1]) ell(g, cx + s * (G0.Ta + 12 * u), G0.chin + 0.38 * G0.HH, 30, 40, o.jacket, 8);
  if (x.includes("clip")) { g.save(); g.translate(cx - G0.Ta * 0.1, G0.chin + 0.5 * G0.HH); g.rotate(-0.15); path(g, [[-48, -62], [48, -62], [48, 62], [-48, 62]]); fs(g, "#b8743a", 7); path(g, [[-38, -50], [38, -50], [38, 54], [-38, 54]]); fs(g, "#fffaf0", 0); for (let i = 0; i < 5; i++) ln(g, [[-28, -30 + i * 18], [26, -30 + i * 18]], 4, "#5d6782"); path(g, [[-16, -70], [16, -70], [16, -54], [-16, -54]]); fs(g, "#c9ccd2", 5); g.restore(); }
  // ---- on the head ----
  if (x.includes("spiky")) { g.save(); g.translate(cx, crownN + G0.b * 0.42); path(g, [[-G0.a * 1.02, 0], [-G0.a * 1.3, -G0.b * 0.6], [-G0.a * 0.7, -G0.b * 0.5], [-G0.a * 0.85, -G0.b * 1.25], [-G0.a * 0.2, -G0.b * 0.7], [G0.a * 0.05, -G0.b * 1.45], [G0.a * 0.4, -G0.b * 0.68], [G0.a * 1.0, -G0.b * 1.15], [G0.a * 0.9, -G0.b * 0.45], [G0.a * 1.35, -G0.b * 0.4], [G0.a * 1.02, 0]]); fs(g, o.hair!, 9); g.restore(); }
  if (x.includes("goggles")) { const gy = crownN + G0.b * 0.42; ln(g, [[cx - G0.a * 0.98, gy + 6], [cx + G0.a * 0.98, gy + 6]], 14, "#3a2430"); for (const s of [-1, 1]) { ell(g, cx + s * 0.16 * G0.W, gy, 0.12 * G0.W, 0.09 * G0.W, "#ffb347", 7); ell(g, cx + s * 0.16 * G0.W - 6, gy - 6, 0.04 * G0.W, 0.025 * G0.W, "rgba(255,255,255,.8)", 0); } }
  if (x.includes("mask")) { const my = hcN - 0.03 * G0.W; path(g, [[cx - 0.36 * G0.W, my - 22], [cx + 0.36 * G0.W, my - 22], [cx + 0.33 * G0.W, my + 22], [cx + 0.06 * G0.W, my + 16], [cx, my + 6], [cx - 0.06 * G0.W, my + 16], [cx - 0.33 * G0.W, my + 22]]); fs(g, o.mask ?? "#1e2b52", 6); for (const s of [-1, 1]) ell(g, cx + s * 0.13 * G0.W, my - 2, 0.06 * G0.W, 0.045 * G0.W, "#ffffff", 4); for (const s of [-1, 1]) ell(g, cx + s * 0.13 * G0.W, my - 1, 0.02 * G0.W, 0.024 * G0.W, INK, 0); }
  if (x.includes("glasses")) { for (const s of [-1, 1]) ell(g, cx + s * 0.13 * G0.W, hcN - 0.02 * G0.W, 0.11 * G0.W, 0.1 * G0.W, "rgba(255,255,255,.25)", 6); ln(g, [[cx - 0.03 * G0.W, hcN - 0.03 * G0.W], [cx + 0.03 * G0.W, hcN - 0.03 * G0.W]], 6); }
  // ---- glowing palms (Blaze) ----
  if ((pose.glow ?? 0) > 0) {
    const gl = pose.glow!, S = G0.chin + 0.12 * G0.HH;
    const hands: number[][] = wave !== undefined ? [[cx - (1.12 * G0.Ta + 7 * u), G0.chin + 1.04 * G0.HH], [cx + 1.18 * G0.Ta + 16 * u + 12 * u * wave, S - 0.6 * G0.HH]] : [[cx - (1.12 * G0.Ta + 7 * u), G0.chin + 1.04 * G0.HH], [cx + 1.12 * G0.Ta + 7 * u, G0.chin + 1.04 * G0.HH]];
    for (const [hx, hy] of hands) {
      const rg = g.createRadialGradient(hx, hy, 4, hx, hy, 70 * gl); rg.addColorStop(0, "rgba(255,250,200,1)"); rg.addColorStop(0.35, "rgba(255,170,40,.9)"); rg.addColorStop(1, "rgba(255,90,20,0)");
      g.fillStyle = rg; g.beginPath(); g.arc(hx, hy, 70 * gl, 0, 7); g.fill();
      for (let k = 0; k < 3; k++) { const a = -1.2 - k * 0.4; path(g, [[hx - 10, hy], [hx + Math.cos(a) * 60 * gl, hy + Math.sin(a) * 70 * gl], [hx + 10, hy]]); fs(g, k % 2 ? "#ffd23f" : "#ff8a1f", 4); }
    }
  }
  // ---- knotted shoelaces (clue 2) ----
  if (pose.laces) { const fy = 960; ln(g, [[cx - 40, fy], [cx - 10, fy - 26], [cx + 10, fy + 6], [cx + 40, fy - 4]], 7, "#ffffff"); ln(g, [[cx - 40, fy], [cx - 10, fy - 26], [cx + 10, fy + 6], [cx + 40, fy - 4]], 2.5, INK); ell(g, cx, fy - 8, 12, 9, "#ffffff", 4); }
  g.restore();
  void mix;
}

// ---------------- Queen Pip and the dog ----------------
/** Queen Pip, 600 x 600 card, feet at y ~560, facing screen left. wave = one front leg up (0..1), look = head up (0..1) */
export function drawPip(p: Pen, o: { wave?: number; look?: number; blink?: number; happy?: boolean; crown?: boolean }) {
  const g = p.g as G, w = o.wave ?? 0, lk = o.look ?? 0;
  const BODY = "#1d1820", HI = "rgba(190,200,255,.55)";
  const legs = [[230, 420], [300, 425], [370, 420]];
  for (const [lx, ly] of legs) for (const s of [-1, 1]) { ln(g, [[lx, ly], [lx + s * 55, ly + 60], [lx + s * 70, 560]], 14); }
  // abdomen, thorax, head
  ell(g, 430, 400, 120, 95, BODY, 9, -0.2); ell(g, 395, 360, 50, 26, HI, 0, -0.4);
  ell(g, 290, 405, 62, 48, BODY, 9); ell(g, 280, 385, 26, 12, HI, 0);
  const hx = 175, hy = 360 - lk * 50;
  // waving leg
  ln(g, [[250, 410], [205, 380 - w * 90], [170 - w * 20, 330 - w * 170]], 14);
  ell(g, hx, hy, 82, 74, BODY, 9); ell(g, hx - 20, hy - 34, 34, 14, HI, 0, -0.3);
  // antennae
  ln(g, [[hx - 20, hy - 66], [hx - 50, hy - 140], [hx - 100, hy - 160]], 10); ln(g, [[hx + 20, hy - 66], [hx + 30, hy - 150], [hx + 70, hy - 175]], 10);
  // eyes (big, kind) + smile
  const bl = o.blink ?? 0;
  for (const ex of [hx - 34, hx + 22]) { ell(g, ex, hy - 6, 22, 26 * (1 - bl * 0.9), "#ffffff", 5); if (bl < 0.6) ell(g, ex - 4 + lk * 2, hy - 2 - lk * 6, 10, 12, INK, 0); }
  g.beginPath(); g.arc(hx - 6, hy + 26, 20, 0.15 * Math.PI, (o.happy ? 0.85 : 0.7) * Math.PI); g.lineWidth = 7; g.strokeStyle = "#ffffff"; g.stroke();
  // crown
  if (o.crown !== false) { const cy = hy - 70; path(g, [[hx - 46, cy + 14], [hx - 52, cy - 34], [hx - 26, cy - 8], [hx - 4, cy - 46], [hx + 18, cy - 8], [hx + 44, cy - 34], [hx + 40, cy + 14]]); fs(g, "#ffd23f", 7); for (const cxx of [hx - 52, hx - 4, hx + 44]) ell(g, cxx, cy - 38, 7, 7, "#e8432e", 3); }
}
/** Mia's dog, 600 x 500, a little caped dog flying (legs forward) */
export function drawDog(p: Pen, t: number) {
  const g = p.g as G, f = Math.sin(t * 12) * 18;
  path(g, [[330, 200], [470, 170 + f], [560, 140 + f * 1.5], [500, 260 + f], [360, 260]]); g.save(); g.clip(); g.fillStyle = "#7b3fb5"; g.fillRect(0, 0, 600, 500); halftone(g, 330, 130, 560, 280, "#55288a", 14, 1, 5, 1); g.restore(); fs(g, null, 8);
  ell(g, 280, 260, 150, 80, "#f2b36b", 9); ell(g, 250, 290, 70, 30, "#fbe2bd", 0);
  for (const [lx, s] of [[180, -1], [230, -1], [330, 1], [380, 1]]) ln(g, [[lx, 310], [lx - 50 + s * 10, 360]], 22, "#f2b36b"), ln(g, [[lx, 310], [lx - 50 + s * 10, 360]], 0.1);
  ell(g, 130, 210, 80, 70, "#f2b36b", 9); ell(g, 75, 235, 30, 22, "#fbe2bd", 6); ell(g, 52, 228, 12, 10, INK, 0);
  path(g, [[150, 150], [195, 120 + f * 0.5], [190, 200]]); fs(g, "#a8692e", 8);
  ell(g, 120, 195, 9, 11, INK, 0); g.beginPath(); g.arc(80, 252, 16, 0.1, 1.4); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  path(g, [[420, 240], [480, 200 - f * 0.5], [470, 230]]); fs(g, "#f2b36b", 7);
}

// ---------------- effects ----------------
export const fxGlow = (p: Pen, col = "255,200,90") => { const g = p.g as G, rg = g.createRadialGradient(128, 128, 0, 128, 128, 128); rg.addColorStop(0, `rgba(${col},1)`); rg.addColorStop(0.4, `rgba(${col},.55)`); rg.addColorStop(1, `rgba(${col},0)`); g.fillStyle = rg; g.fillRect(0, 0, 256, 256); };
export const fxBurst = (p: Pen, t: number, col = "#ffd23f", rays = 12) => {
  const g = p.g as G, c = 200;
  for (let i = 0; i < rays; i++) { const a = (i / rays) * Math.PI * 2 + t, r0 = 40 + t * 80, r1 = 120 + t * 80; path(g, [[c + Math.cos(a - 0.08) * r0, c + Math.sin(a - 0.08) * r0], [c + Math.cos(a) * r1, c + Math.sin(a) * r1], [c + Math.cos(a + 0.08) * r0, c + Math.sin(a + 0.08) * r0]]); fs(g, i % 2 ? col : "#ffffff", 6); }
};
/** firework star (palette: comic primaries) */
export const fxFirework = (p: Pen, t: number, col: string) => {
  const g = p.g as G, c = 200, n = 14;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = 30 + t * 150; ell(g, c + Math.cos(a) * r, c + Math.sin(a) * r, 13 * (1 - t * 0.6), 13 * (1 - t * 0.6), i % 2 ? col : "#ffffff", 5); ln(g, [[c + Math.cos(a) * r * 0.5, c + Math.sin(a) * r * 0.5], [c + Math.cos(a) * r * 0.85, c + Math.sin(a) * r * 0.85]], 6, col); }
};
export const fxSpeed = (p: Pen) => { const g = p.g as G; for (let i = 0; i < 7; i++) { const y = 30 + i * 30; ln(g, [[20 + (i % 3) * 30, y], [380 - (i % 2) * 60, y]], 8, "#ffffff"); } };
export const fxPuff = (p: Pen, t: number) => { const g = p.g as G; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, r = 40 + t * 90; ell(g, 200 + Math.cos(a) * r, 200 + Math.sin(a) * r * 0.6, 50 * (1 - t * 0.7), 40 * (1 - t * 0.7), "#f4efe6", 6); } };
export const fxGoo = (p: Pen, t: number) => { // a melted-tray puddle seen from above: silver blob with a bright rim and bubbles
  const g = p.g as G, n = 14, pts: number[][] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = (70 + 50 * t) * (1 + 0.22 * Math.sin(i * 2.7) + 0.12 * Math.sin(i * 5.1)); pts.push([200 + Math.cos(a) * r, 200 + Math.sin(a) * r * 0.9]); }
  path(g, pts); fs(g, "#b9c0cc", 8); ell(g, 185, 185, 40 + 30 * t, 18 + 10 * t, "rgba(255,255,255,.65)", 0, -0.3);
  for (let i = 0; i < 4; i++) ell(g, 150 + i * 30, 230 - (i % 2) * 30, 8, 8, "rgba(255,255,255,.8)", 3);
  ell(g, 250, 210, 34 * (1 - t * 0.6), 22 * (1 - t * 0.6), "#2fa8bd", 6); // what is left of the tray
};
export const fxCrack = (p: Pen, t: number) => { const g = p.g as G; const segs = [[200, 20], [180, 90], [215, 150], [170, 230], [205, 300], [185, 380]]; const n = Math.max(2, Math.round(segs.length * Math.min(1, t))); ln(g, segs.slice(0, n), 14, "#ffffff"); ln(g, segs.slice(0, n), 7, INK); if (t > 0.5) { ln(g, [[215, 150], [270, 180], [300, 240]], 10, INK); ln(g, [[170, 230], [110, 260]], 9, INK); } };
export const fxStars = (p: Pen, t: number) => { const g = p.g as G; for (let i = 0; i < 3; i++) { const a = t * 6 + (i * Math.PI * 2) / 3, x = 210 + Math.cos(a) * 150, y = 105 + Math.sin(a) * 40; g.save(); g.translate(x, y); path(g, [[0, -26], [8, -8], [26, -8], [12, 4], [17, 24], [0, 13], [-17, 24], [-12, 4], [-26, -8], [-8, -8]]); fs(g, "#ffd23f", 5); g.restore(); } };
export const fxBubble = (p: Pen, kind: "heart" | "thumb" | "dots" | "bang") => {
  const g = p.g as G; ell(g, 200, 170, 170, 130, "#ffffff", 9); path(g, [[120, 270], [80, 360], [180, 290]]); fs(g, "#ffffff", 9); g.fillStyle = "#ffffff"; g.fillRect(118, 268, 60, 16);
  if (kind === "heart") { g.beginPath(); g.moveTo(200, 240); g.bezierCurveTo(90, 160, 140, 80, 200, 130); g.bezierCurveTo(260, 80, 310, 160, 200, 240); fs(g, "#e8432e", 7); }
  if (kind === "thumb") { path(g, [[140, 230], [140, 150], [180, 150], [205, 80], [235, 90], [225, 150], [270, 150], [265, 230]]); fs(g, "#ffd23f", 7); }
  if (kind === "dots") for (let i = 0; i < 3; i++) ell(g, 130 + i * 70, 170, 20, 20, INK, 0);
  if (kind === "bang") { ln(g, [[200, 80], [200, 200]], 34); ell(g, 200, 245, 18, 18, INK, 0); }
};
export const fxCrumb = (p: Pen) => { const g = p.g as G; path(g, [[40, 70], [70, 30], [110, 40], [120, 80], [80, 100]]); fs(g, "#e2a85a", 6); };
export const fxShadow = (p: Pen, col: string) => { const g = p.g as G, rg = g.createRadialGradient(64, 128, 4, 64, 128, 64); rg.addColorStop(0, col); rg.addColorStop(1, "#ffffff"); g.fillStyle = "#ffffff"; g.fillRect(0, 0, 128, 256); g.save(); g.scale(1, 2); g.fillStyle = rg; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.restore(); };
export const fxContact = (p: Pen, col: string) => { const g = p.g as G, rg = g.createRadialGradient(64, 64, 2, 64, 64, 62); rg.addColorStop(0, col); rg.addColorStop(0.55, col); rg.addColorStop(1, "#ffffff"); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); };
