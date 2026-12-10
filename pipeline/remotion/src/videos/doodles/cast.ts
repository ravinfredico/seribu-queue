// "In This Town: Midnight Doodles" people, mromidev cartoon-3d-short look: flat 2D cartoon cards (the skill's toon.ts
// bean bodies, stick limbs, plum ink, two-tone painted fills) standing in the 3D toon town. The doodles are a different
// drawing style on purpose (crayon, doodle.ts), so 2D toon people, 2D crayon doodles and the 3D town all clash.
//   raka       Raka (11), worst drawer in Class 4B: green hoodie, pencil behind his ear (motif)
//   rakaPJ     Raka at midnight in striped pyjamas, pencil still behind his ear
//   priya      Priya, best drawer in class: two long braids, yellow cardigan, a perfect sketchbook
//   ben        Ben, race-car fan: red cap backwards, racing jacket
//   mayor      Mayor Plum: round, plum suit, gold chain and sash, tiny moustache
//   teacher    Mr. Osei, the teacher: glasses, bow tie, cardigan, on a tiny bicycle
//   artist     an 18th-century artist for the "You see," line: smock, beret, a chunk of bread
//   n0..n5, kid1, kid2  townsfolk and classmates in everyday clothes
import { Pen, bodyFront, headBlob, Outfit, Expr, INK } from "./toon";

type G = CanvasRenderingContext2D;
export type Pose = { expr?: string; arms?: string; blink?: boolean; step?: number; wave?: number; mode?: string; look?: number; t?: number;
  who?: string; prop?: string; shake?: number };
export const CARD_SIZE: Record<string, [number, number]> = { person: [600, 1000], head: [400, 400] };
const EXPR: Record<string, Expr> = { happy: "grin", smile: "smile", shock: "shock", neutral: "neutral", laugh: "laugh", worried: "nervous",
  proud: "relief", stare: "neutral", stern: "stern", perfect: "relief", faint: "dazed", sleep: "smile_closed", whisper: "whistle",
  bored: "neutral", scared: "shock", sweat: "nervous", talk: "relief_open", grin: "grin", pained: "pained", lick: "lick" };
export const OUTFITS: Record<string, Outfit & { seed: number; extra?: string[]; prop?: string }> = {
  raka: { jacket: "#4cae6a", pants: "#3b4f8a", boots: "#f4f1ea", hat: "hair", hair: "#1e1720", skin: "#c98c5e", build: "kid", seed: 21, extra: ["hood", "pencilEar"] },
  rakaPJ: { jacket: "#86b6e8", pants: "#86b6e8", boots: "#f4f1ea", hat: "hair", hair: "#1e1720", skin: "#c98c5e", build: "kid", seed: 21, extra: ["stripes", "pencilEar"] },
  priya: { jacket: "#f2c14e", pants: "#7b5ac9", boots: "#c0353a", hat: "hair", hair: "#1e1720", skin: "#a8704a", build: "kid", seed: 41, dress: "#7b5ac9", extra: ["braids"], prop: "sketchbook" },
  ben: { jacket: "#e2453c", pants: "#2f3a5a", boots: "#ffffff", hat: "cap", cap: "#e2453c", skin: "#f5c9a0", build: "kid", seed: 44, extra: ["racing"] },
  mayor: { jacket: "#7a3b78", pants: "#4a2448", boots: "#1a1420", hat: "hair", hair: "#e8e0d8", skin: "#f3dccd", sash: "#f2c14e", moustache: "#8a7a70", build: "stout", buttons: "#f2c14e", seed: 71, extra: ["chain"] },
  teacher: { jacket: "#8a6a4a", pants: "#3b3f52", boots: "#3a2c34", hat: "hair", hair: "#2a201a", skin: "#7a4a32", seed: 52, extra: ["glasses", "bowtie"] },
  artist: { jacket: "#e8dcc4", pants: "#5a4a3a", boots: "#3a2c34", hat: "hair", hair: "#d9d4d2", skin: "#f0c8a4", seed: 61, extra: ["beret", "smock"], prop: "breadchunk" },
  n0: { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#3a2a24", skin: "#f5c9a0", seed: 111 },
  n1: { jacket: "#c25a7a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#8a4b2a", skin: "#c99067", dress: "#c25a7a", seed: 112, extra: ["long"] },
  n2: { jacket: "#5d7a3a", pants: "#5a4a3a", boots: "#2a201a", hat: "cap", cap: "#f2c14e", skin: "#8d5a3c", moustache: "#2a201a", build: "stout", seed: 113 },
  n3: { jacket: "#7b5ac9", pants: "#2f3a5a", boots: "#4a3426", hat: "hair", hair: "#d9d4d2", skin: "#ecd0b6", seed: 114, extra: ["glasses"] },
  n4: { jacket: "#2f8a8a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#1e1720", skin: "#ffe2c2", dress: "#2f8a8a", seed: 115, extra: ["bun"] },
  n5: { jacket: "#b5653f", pants: "#394a6d", boots: "#2a201a", hat: "hair", hair: "#5a3b2a", skin: "#a8704a", seed: 116 },
  kid1: { jacket: "#4cb5e0", pants: "#3b4f8a", boots: "#ffffff", hat: "cap", cap: "#f2c14e", skin: "#f5c9a0", build: "kid", seed: 121 },
  kid2: { jacket: "#e85a8a", pants: "#5a4a8a", boots: "#ffffff", hat: "hair", hair: "#3a2a24", skin: "#8d5a3c", build: "kid", seed: 122, extra: ["pony"] },
};

const path = (g: G, pts: number[][], close = true) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
const fs = (g: G, fill: string | null, lw = 9) => { if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); } };
const ell = (g: G, x: number, y: number, rx: number, ry: number, fill: string | null, lw = 9, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); fs(g, fill, lw); };
const ln = (g: G, pts: number[][], w: number, col = INK) => { path(g, pts, false); g.lineWidth = w; g.strokeStyle = col; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(); };

const BUILD_K: Record<string, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 }, stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 }, kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 } };
const geom = (o: Outfit & { seed: number }, mode: string) => {
  const Bd = BUILD_K[o.build ?? "adult"], H = headBlob(o.seed, Bd.a, 0), W = 2 * H.a, HH = 2 * H.b;
  const torsoBot = mode === "sit" ? 975 - 0.2 * HH : 975 - Bd.legs * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b;
  const Ta = ((Bd.tw / 2) * W) / 1.06, u = W / 100, S1: [number, number] = [300 + 0.85 * Ta, chin + 0.12 * HH];
  return { W, HH, hc, crown: hc - H.b, chin, torsoBot, a: H.a, b: H.b, Ta, u,
    handUp: [300 + 1.18 * Ta + 16 * u, S1[1] - 0.6 * HH] as [number, number],
    handDown: [300 + 1.12 * Ta + 7 * u, chin + 1.04 * HH] as [number, number] };
};

// ---------- props (drawn in card units at the hand)
function pencil(g: G, x: number, y: number, s = 1, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.beginPath(); g.rect(-11, -90, 22, 120); fs(g, "#f2c14e", 6); ln(g, [[0, -88], [0, 28]], 3, "#d9a400");
  g.beginPath(); g.rect(-11, 30, 22, 18); fs(g, "#c9ccd2", 5); g.beginPath(); g.roundRect(-11, 48, 22, 20, 6); fs(g, "#f28ab0", 5);
  path(g, [[-11, -90], [11, -90], [0, -128]]); fs(g, "#f4dcb0", 5); path(g, [[-4, -116], [4, -116], [0, -128]]); fs(g, INK, 0);
  g.restore();
}
function pen(g: G, x: number, y: number, s = 1, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.beginPath(); g.roundRect(-12, -100, 24, 150, 10); fs(g, "#2f5f8a", 6); g.beginPath(); g.rect(10, -96, 8, 60); fs(g, "#d9dde4", 4);
  path(g, [[-12, -100], [12, -100], [0, -132]]); fs(g, "#c9ccd2", 5); ell(g, 0, 52, 8, 6, "#d9dde4", 4);
  g.restore();
}
function sketchbook(g: G, x: number, y: number, open = 1) {
  g.save(); g.translate(x, y); g.rotate(-0.08);
  g.beginPath(); g.rect(-95, -70, 190, 140); fs(g, "#fbf6ee", 7); ln(g, [[0, -70], [0, 70]], 5);
  // a tidy little horse sketch on the right page, a sun on the left
  ell(g, -48, -10, 22, 22, "#ffd84a", 4); ell(g, 48, 8, 34, 16, null, 4); ln(g, [[26, 20], [24, 46]], 4); ln(g, [[70, 20], [72, 46]], 4); ln(g, [[78, 0], [92, -24]], 4);
  g.restore(); void open;
}
function breadChunk(g: G, x: number, y: number) {
  g.save(); g.translate(x, y); g.rotate(-0.2);
  g.beginPath(); g.ellipse(0, 0, 52, 34, 0, 0, Math.PI * 2); fs(g, "#e0a24a", 7); ell(g, 6, 4, 30, 18, "#f6e2b8", 0);
  for (let i = 0; i < 6; i++) ell(g, -14 + (i % 3) * 14, -2 + Math.floor(i / 3) * 12, 3, 3, "#c9925a", 0);
  g.restore();
}
export const PROPS = { pencil, pen, sketchbook, breadChunk };

// person on the skill's bean body, with this episode's overlays and props
function person(g: G, who: string, pose: Pose) {
  const o = OUTFITS[who] ?? OUTFITS.raka; const x = o.extra ?? [];
  const prop = pose.prop ?? o.prop;
  const arms = pose.arms || (prop && prop !== "none" ? "hold" : "down");
  const mode = (pose.mode as "sit" | "stand" | "stroll") || (pose.step !== undefined ? "stroll" : "stand");
  const wave = arms === "wave" ? 0.5 + 0.5 * (pose.wave ?? 0) : arms === "up" || arms === "point" ? 1 : arms === "hold" ? 0 : undefined;
  const G0 = geom(o, mode); const cx = 300;
  const k = x.includes("beret") ? 0.9 : 1; g.save(); g.translate(300 * (1 - k), 975 * (1 - k)); g.scale(k, k);
  if (x.includes("pony")) { g.beginPath(); g.moveTo(cx + G0.a * 0.6, G0.hc - G0.b * 0.4); g.quadraticCurveTo(cx + G0.a * 1.7, G0.hc - G0.b * 0.1, cx + G0.a * 1.2, G0.hc + G0.b * 1.4); g.quadraticCurveTo(cx + G0.a * 1.0, G0.hc + G0.b * 0.5, cx + G0.a * 0.7, G0.hc + G0.b * 0.1); g.closePath(); fs(g, o.hair!, 9); }
  if (x.includes("bun")) ell(g, cx, G0.crown - 6, G0.a * 0.42, G0.a * 0.38, o.hair!, 9);
  if (x.includes("long")) { g.beginPath(); g.moveTo(cx - G0.a * 1.05, G0.hc - 10); g.quadraticCurveTo(cx - G0.a * 1.3, G0.hc + G0.b * 2.2, cx - G0.a * 0.4, G0.hc + G0.b * 2.1); g.lineTo(cx + G0.a * 0.4, G0.hc + G0.b * 2.1); g.quadraticCurveTo(cx + G0.a * 1.3, G0.hc + G0.b * 2.2, cx + G0.a * 1.05, G0.hc - 10); g.closePath(); fs(g, o.hair!, 9); }
  if (x.includes("braids")) for (const s of [-1, 1]) { const bx = cx + s * G0.a * 0.95; for (let i = 0; i < 6; i++) ell(g, bx + s * 4, G0.hc + G0.b * 0.1 + i * 34, 20 - i * 1.2, 22, o.hair!, 7); ell(g, bx + s * 4, G0.hc + G0.b * 0.1 + 6 * 34, 12, 9, "#e85a8a", 5); }
  const p = new Pen(g);
  bodyFront(p, o, { mode, phase: pose.step !== undefined ? (pose.step + 1) / 4 : 0, expr: EXPR[pose.expr || "neutral"] ?? (pose.expr as Expr) ?? "neutral",
    blink: !!pose.blink || pose.expr === "sleep", seed: o.seed, wave, look: pose.look ?? 0 });
  void G0.u;
  // clothing details on top of the torso
  if (x.includes("stripes")) for (let i = 0; i < 5; i++) ln(g, [[cx - G0.a * 0.55, G0.chin + 22 + i * 24], [cx + G0.a * 0.55, G0.chin + 22 + i * 24]], 7, "rgba(255,255,255,.6)");
  if (x.includes("hood")) { ln(g, [[cx - G0.a * 0.7, G0.chin + 8], [cx - G0.a * 0.2, G0.chin + 40], [cx + G0.a * 0.2, G0.chin + 40], [cx + G0.a * 0.7, G0.chin + 8]], 12, "#3a8a52"); ln(g, [[cx - 14, G0.chin + 40], [cx - 16, G0.chin + 90]], 5, "#f4f1ea"); ln(g, [[cx + 14, G0.chin + 40], [cx + 16, G0.chin + 90]], 5, "#f4f1ea"); g.beginPath(); g.roundRect(cx - 40, G0.chin + 100, 80, 34, 10); fs(g, "#3a8a52", 5); }
  if (x.includes("racing")) { ln(g, [[cx - G0.a * 0.5, G0.chin + 20], [cx - G0.a * 0.5, G0.torsoBot - 6]], 14, "#ffffff"); ln(g, [[cx + G0.a * 0.5, G0.chin + 20], [cx + G0.a * 0.5, G0.torsoBot - 6]], 14, "#ffffff"); ell(g, cx, G0.chin + 70, 26, 26, "#ffffff", 5); ln(g, [[cx - 10, G0.chin + 58], [cx + 12, G0.chin + 58], [cx - 2, G0.chin + 86]], 6); }
  if (x.includes("chain")) { for (let i = 0; i < 11; i++) ell(g, cx - 50 + i * 10, G0.chin + 16 + 22 * Math.sin((i / 10) * Math.PI), 6, 6, "#f2c14e", 3); ell(g, cx, G0.chin + 50, 16, 16, "#f2c14e", 5); }
  if (x.includes("bowtie")) { path(g, [[cx, G0.chin + 14], [cx - 30, G0.chin], [cx - 30, G0.chin + 28]]); fs(g, "#c0353a", 5); path(g, [[cx, G0.chin + 14], [cx + 30, G0.chin], [cx + 30, G0.chin + 28]]); fs(g, "#c0353a", 5); }
  if (x.includes("smock")) { path(g, [[cx - 50, G0.chin + 20], [cx + 50, G0.chin + 20], [cx + 70, G0.torsoBot + 60], [cx - 70, G0.torsoBot + 60]]); fs(g, "#f4ecd8", 7); for (const [px, py, c] of [[-20, 60, "#c0353a"], [24, 96, "#2f5f8a"], [-8, 130, "#f2c14e"]] as [number, number, string][]) ell(g, cx + px, G0.chin + py, 9, 7, c, 0); }
  // on the head
  if (x.includes("spiky")) { g.save(); g.translate(cx, G0.crown + G0.b * 0.35); path(g, [[-G0.a, 0], [-G0.a * 1.25, -G0.b * 0.7], [-G0.a * 0.55, -G0.b * 0.55], [-G0.a * 0.6, -G0.b * 1.25], [-G0.a * 0.05, -G0.b * 0.7], [G0.a * 0.25, -G0.b * 1.35], [G0.a * 0.45, -G0.b * 0.62], [G0.a * 1.15, -G0.b * 0.95], [G0.a * 0.9, -G0.b * 0.35], [G0.a, 0]]); fs(g, o.hair!, 9); g.restore(); }
  if (x.includes("studs")) for (let i = 0; i < 5; i++) ell(g, cx - 36 + i * 18, G0.chin + 30, 5, 5, "#d9dde4", 3);
  if (x.includes("glasses")) { for (const s of [-1, 1]) ell(g, cx + s * 0.13 * G0.W, G0.hc - 0.02 * G0.W, 0.11 * G0.W, 0.1 * G0.W, "rgba(255,255,255,.25)", 6); ln(g, [[cx - 0.03 * G0.W, G0.hc - 0.03 * G0.W], [cx + 0.03 * G0.W, G0.hc - 0.03 * G0.W]], 6); }
  if (x.includes("bow")) { for (const s of [-1, 1]) { path(g, [[cx + G0.a * 0.45, G0.crown + 30], [cx + G0.a * 0.45 + s * 55, G0.crown + 30 - 28], [cx + G0.a * 0.45 + s * 55, G0.crown + 30 + 28]]); fs(g, "#f6b8c8", 6); } ell(g, cx + G0.a * 0.45, G0.crown + 30, 14, 14, "#f6b8c8", 6); }
  if (x.includes("beret")) { g.beginPath(); g.ellipse(cx - 10, G0.crown + G0.b * 0.12, G0.a * 1.0, G0.b * 0.32, -0.12, 0, Math.PI * 2); fs(g, "#7a2a3a", 9); ln(g, [[cx - 10, G0.crown - G0.b * 0.2], [cx - 4, G0.crown - G0.b * 0.36]], 8); }
  if (x.includes("pencilEar") && prop !== "pencil") pencil(g, cx + G0.a * 0.98, G0.hc - G0.b * 0.25, 0.75, 1.15);
  if (pose.expr === "faint" || who === "mayor") for (const [dx, dy, r] of [[0.55, -0.15, 1], [0.78, 0.25, 0.75], [-0.6, 0.05, 0.85]]) { // sweat drops on the face
    const sx = cx + dx * G0.a, sy = G0.hc + dy * G0.b, rr = 13 * r;
    g.beginPath(); g.moveTo(sx, sy - rr * 2); g.quadraticCurveTo(sx + rr * 1.1, sy - rr * 0.2, sx, sy + rr); g.quadraticCurveTo(sx - rr * 1.1, sy - rr * 0.2, sx, sy - rr * 2); fs(g, "#9fd4ff", 4);
  }
  // props in the hands
  if (prop === "pencil") pencil(g, G0.handUp[0], G0.handUp[1] + 10, 1.1, 0.35 + 0.15 * Math.sin((pose.shake ?? 0) * 2.3));
  if (prop === "pen") pen(g, G0.handUp[0], G0.handUp[1] + 10, 1.1, 0.25 + 0.1 * Math.sin((pose.shake ?? 0) * 2.3));
  if (prop === "sketchbook") sketchbook(g, cx, G0.chin + 0.58 * G0.HH);
  if (prop === "breadchunk") breadChunk(g, G0.handUp[0], G0.handUp[1]);
  g.restore();
  return G0;
}

export function drawHead(c: HTMLCanvasElement, who: string, expr: string) {
  const tmp = document.createElement("canvas"); tmp.width = 600; tmp.height = 1000;
  const G0 = person(tmp.getContext("2d")!, who, { expr, prop: "none" });
  const g = c.getContext("2d")!; const s = G0.W * 1.7;
  g.drawImage(tmp, 300 - s / 2, G0.hc - s * 0.55, s, s, 0, 0, c.width, c.height);
}

export function drawCard(c: HTMLCanvasElement, kind: string, pose: Pose) {
  const g = c.getContext("2d")!; g.clearRect(0, 0, c.width, c.height);
  if (kind === "person") person(g, pose.who || "raka", pose);
  else if (kind === "head") drawHead(c, pose.who || "raka", pose.expr || "smile");
}

// cast sheet for review: [card kind, who, pose, label]
export const CAST_SHEET: [string, string, Pose, string][] = [
  ["person", "raka", { expr: "worried", prop: "pencil" }, "Raka (worst drawer in Class 4B)"],
  ["person", "rakaPJ", { expr: "shock" }, "Raka at midnight"],
  ["person", "priya", { expr: "proud" }, "Priya (best drawer)"],
  ["person", "ben", { expr: "happy", arms: "up" }, "Ben (race-car fan)"],
  ["person", "mayor", { expr: "stern", arms: "point" }, "Mayor Plum"],
  ["person", "teacher", { expr: "shock" }, "Mr. Osei, the teacher"],
  ["person", "artist", { expr: "smile" }, "The 18th-century artist"],
];
