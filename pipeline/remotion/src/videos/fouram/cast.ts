// "In This Town: The 4 A.M. Bell" cast, mromidev cartoon-3d-short look: flat 2D cartoon cards (skill toon.ts bean
// bodies, plum ink, two-tone painted fills) standing in the 3D world. Everyone is new for this episode except Raka.
//   raka / rakaPj   Raka (12), orange tee by day, striped pyjamas at night
//   mama / mamaHome Mama, light-blue work uniform in Hong Kong, pink Lebaran dress at home
//   grandma         Grandma, batik dress, grey bun, round glasses
//   ujang           Pak Ujang the baker, chef hat, apron, moustache
//   mayor           the jingling mayor, top hat and sash
//   lady / guy      the bus couple
//   star            the pop star who cannot sleep (spiky purple hair, shades, star shirt)
//   walk0..3        townsfolk
//   rakabed         Raka in bed (sit / lie), starbed the pop star in bed, mat = last Lebaran seen from above
//   cat, ghost      the mosque cat, the imagined ghost
// Every card is drawn on its own design canvas (CARD_SIZE), feet or base at the bottom margin.
import { Pen, bodyFront, headBlob, Outfit, Expr, INK, townsfolk } from "./toon";

type G = CanvasRenderingContext2D;
export type Pose = { expr?: string; arms?: string; blink?: boolean; step?: number; wave?: number; mode?: string; look?: number; t?: number; who?: string; veil?: boolean };
export const CARD_SIZE: Record<string, [number, number]> = {
  person: [600, 1000], rakabed: [1000, 800], starbed: [1000, 800], mat: [1000, 1000], cat: [700, 700], ghost: [600, 800], head: [400, 400],
};
const EXPR: Record<string, Expr> = { happy: "grin", smile: "smile", shock: "shock", neutral: "neutral", laugh: "laugh", sleep: "smile_closed", tired: "dazed", worried: "nervous", proud: "relief", stare: "shock", stern: "stern" };
const SK = { raka: "#c98c5e", mama: "#c48a62", grandma: "#b9805a", ujang: "#d39b72", star: "#ecd0b6", lady: "#f5c9a0", guy: "#8d5a3c", mayor: "#e2b08a" };
export const OUTFITS: Record<string, Outfit & { seed: number; extra?: string[] }> = {
  raka: { jacket: "#f2a33a", pants: "#3b4f8a", boots: "#f4f1ea", hat: "hair", hair: "#1e1720", skin: SK.raka, build: "kid", seed: 21 },
  rakaPj: { jacket: "#7fa6dd", pants: "#5d79b8", boots: "#c98c5e", hat: "hair", hair: "#1e1720", skin: SK.raka, build: "kid", seed: 21, extra: ["stripes"] },
  mama: { jacket: "#8ec5d6", pants: "#5a6a8a", boots: "#3a2c34", hat: "hair", hair: "#231a22", skin: SK.mama, dress: "#8ec5d6", seed: 44, extra: ["pony", "collar"] },
  mamaHome: { jacket: "#d6577a", pants: "#7a4e8f", boots: "#3a2c34", hat: "hair", hair: "#231a22", skin: SK.mama, dress: "#d6577a", seed: 44, extra: ["pony"] },
  grandma: { jacket: "#b8743a", pants: "#6e3f2a", boots: "#3a2c34", hat: "hair", hair: "#d9d4d2", skin: SK.grandma, dress: "#b8743a", seed: 52, extra: ["bun", "glasses", "batik"] },
  ujang: { jacket: "#fbf6ee", pants: "#5a5f78", boots: "#3a2c34", hat: "hair", hair: "#3a2a24", skin: SK.ujang, moustache: "#3a2a24", build: "stout", seed: 61, extra: ["chef", "apron"] },
  mayor: { jacket: "#3b3f78", pants: "#2c2f52", boots: "#1a1420", hat: "tophat", skin: SK.mayor, sash: "#f2c14e", moustache: "#5b4a44", build: "stout", buttons: "#f2c14e", seed: 71 },
  lady: { jacket: "#3fb58a", pants: "#2f5f7a", boots: "#3a2c34", hat: "hair", hair: "#8a4b2a", skin: SK.lady, dress: "#3fb58a", seed: 81, extra: ["long"] },
  guy: { jacket: "#f2c14e", pants: "#394a6d", boots: "#3a2c34", hat: "hair", hair: "#1e1720", skin: SK.guy, seed: 83 },
  star: { jacket: "#ff4f8b", pants: "#2b2d42", boots: "#ffffff", hat: "hair", hair: "#9b5de5", skin: SK.star, seed: 91, extra: ["spiky", "shades", "stars"] },
  walk0: { ...townsfolk(0), seed: 101 }, walk1: { ...townsfolk(1), seed: 102 }, walk2: { ...townsfolk(2), seed: 103 }, walk3: { ...townsfolk(3), seed: 104 },
};

const path = (g: G, pts: number[][], close = true) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
const fs = (g: G, fill: string | null, lw = 9) => { if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); } };
const ell = (g: G, x: number, y: number, rx: number, ry: number, fill: string | null, lw = 9, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); fs(g, fill, lw); };
const ln = (g: G, pts: number[][], w: number, col = INK) => { path(g, pts, false); g.lineWidth = w; g.strokeStyle = col; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(); };

const BUILD_K: Record<string, { a: number; torso: number; legs: number }> = { adult: { a: 118, torso: 1.1, legs: 1.4 }, stout: { a: 118, torso: 1.15, legs: 1.32 }, kid: { a: 112, torso: 0.85, legs: 1.0 } };
const geom = (o: Outfit & { seed: number }, mode: string) => {
  const Bd = BUILD_K[o.build ?? "adult"], H = headBlob(o.seed, Bd.a, 0), W = 2 * H.a, HH = 2 * H.b;
  const torsoBot = mode === "sit" ? 975 - 0.2 * HH : 975 - Bd.legs * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b;
  return { W, HH, hc, crown: hc - H.b, chin, torsoBot, a: H.a, b: H.b };
};

// person on the skill's bean body, with this episode's overlays (hair shapes, glasses, chef hat, apron, collar)
function person(g: G, who: string, pose: Pose) {
  const o = OUTFITS[who] ?? OUTFITS.raka; const x = o.extra ?? [];
  const arms = pose.arms || "down";
  const mode = (pose.mode as "sit" | "stand" | "stroll") || (pose.step !== undefined ? "stroll" : "stand");
  const wave = arms === "wave" ? 0.5 + 0.5 * (pose.wave ?? 0) : arms === "up" || arms === "point" ? 1 : undefined;
  const G0 = geom(o, mode); const cx = 300;
  const k = x.includes("chef") || o.hat === "tophat" ? 0.8 : 1; g.save(); g.translate(300 * (1 - k), 975 * (1 - k)); g.scale(k, k);
  // behind the body: long hair, pony tail, bun
  if (x.includes("long")) { g.beginPath(); g.moveTo(cx - G0.a * 1.05, G0.hc - 10); g.quadraticCurveTo(cx - G0.a * 1.3, G0.hc + G0.b * 2.2, cx - G0.a * 0.4, G0.hc + G0.b * 2.1); g.lineTo(cx + G0.a * 0.4, G0.hc + G0.b * 2.1); g.quadraticCurveTo(cx + G0.a * 1.3, G0.hc + G0.b * 2.2, cx + G0.a * 1.05, G0.hc - 10); g.closePath(); fs(g, o.hair!, 9); }
  if (x.includes("pony")) { g.beginPath(); g.moveTo(cx + G0.a * 0.6, G0.hc - G0.b * 0.4); g.quadraticCurveTo(cx + G0.a * 1.7, G0.hc - G0.b * 0.1, cx + G0.a * 1.2, G0.hc + G0.b * 1.4); g.quadraticCurveTo(cx + G0.a * 1.0, G0.hc + G0.b * 0.5, cx + G0.a * 0.7, G0.hc + G0.b * 0.1); g.closePath(); fs(g, o.hair!, 9); }
  if (x.includes("bun")) ell(g, cx, G0.crown - 6, G0.a * 0.42, G0.a * 0.38, o.hair!, 9);
  const p = new Pen(g);
  bodyFront(p, o, { mode, phase: pose.step !== undefined ? (pose.step + 1) / 4 : 0, expr: EXPR[pose.expr || "neutral"] ?? (pose.expr as Expr) ?? "neutral", blink: !!pose.blink || pose.expr === "sleep", seed: o.seed, wave, look: pose.look ?? 0 });
  const u = G0.W / 100;
  // clothing details on top of the torso
  if (x.includes("stripes")) for (let i = 0; i < 4; i++) ln(g, [[cx - G0.a * 0.62, G0.chin + 26 + i * 30], [cx + G0.a * 0.62, G0.chin + 26 + i * 30]], 7, "rgba(255,255,255,.55)");
  if (x.includes("stars")) for (let i = 0; i < 5; i++) { const sx = cx - 50 + (i % 3) * 50, sy = G0.chin + 40 + Math.floor(i / 3) * 55; g.save(); g.translate(sx, sy); path(g, [[0, -16], [5, -5], [16, -5], [7, 3], [10, 15], [0, 8], [-10, 15], [-7, 3], [-16, -5], [-5, -5]]); fs(g, "#ffe066", 0); g.restore(); }
  if (x.includes("batik")) for (let i = 0; i < 18; i++) { const bx = cx - 70 + (i % 6) * 28, by = G0.chin + 40 + Math.floor(i / 6) * 70 + (i % 2) * 20; ell(g, bx, by, 8, 8, null, 4); g.strokeStyle = "#5a2f1c"; ell(g, bx, by, 3, 3, "#f2c14e", 0); }
  if (x.includes("collar")) { path(g, [[cx - 34, G0.chin + 4], [cx, G0.chin + 40], [cx + 34, G0.chin + 4], [cx + 14, G0.chin], [cx, G0.chin + 16], [cx - 14, G0.chin]]); fs(g, "#ffffff", 6); }
  if (x.includes("apron")) { path(g, [[cx - 46, G0.chin + 30], [cx + 46, G0.chin + 30], [cx + 62, G0.torsoBot + 50], [cx - 62, G0.torsoBot + 50]]); fs(g, "#ffffff", 7); }
  // on the head
  if (x.includes("spiky")) { g.save(); g.translate(cx, G0.crown + G0.b * 0.35); path(g, [[-G0.a, 0], [-G0.a * 1.25, -G0.b * 0.7], [-G0.a * 0.55, -G0.b * 0.55], [-G0.a * 0.6, -G0.b * 1.25], [-G0.a * 0.05, -G0.b * 0.7], [G0.a * 0.25, -G0.b * 1.35], [G0.a * 0.45, -G0.b * 0.62], [G0.a * 1.15, -G0.b * 0.95], [G0.a * 0.9, -G0.b * 0.35], [G0.a, 0]]); fs(g, o.hair!, 9); g.restore(); }
  if (x.includes("glasses")) { for (const s of [-1, 1]) ell(g, cx + s * 0.13 * G0.W, G0.hc - 0.02 * G0.W, 0.11 * G0.W, 0.1 * G0.W, "rgba(255,255,255,.25)", 6); ln(g, [[cx - 0.03 * G0.W, G0.hc - 0.03 * G0.W], [cx + 0.03 * G0.W, G0.hc - 0.03 * G0.W]], 6); }
  if (x.includes("shades")) for (const s of [-1, 1]) { path(g, [[cx + s * 0.03 * G0.W, G0.hc - 0.08 * G0.W], [cx + s * 0.27 * G0.W, G0.hc - 0.08 * G0.W], [cx + s * 0.24 * G0.W, G0.hc + 0.06 * G0.W], [cx + s * 0.06 * G0.W, G0.hc + 0.06 * G0.W]]); fs(g, INK, 4); }
  if (x.includes("chef")) { g.save(); g.translate(cx, G0.crown + G0.b * 0.25); path(g, [[-G0.a * 0.75, 0], [-G0.a * 0.75, -G0.b * 0.35]]); g.beginPath(); g.moveTo(-G0.a * 0.75, 10); g.lineTo(-G0.a * 0.75, -G0.b * 0.4); g.bezierCurveTo(-G0.a * 1.35, -G0.b * 0.7, -G0.a * 0.8, -G0.b * 1.5, -G0.a * 0.2, -G0.b * 1.2); g.bezierCurveTo(0, -G0.b * 1.75, G0.a * 0.8, -G0.b * 1.6, G0.a * 0.6, -G0.b * 1.05); g.bezierCurveTo(G0.a * 1.3, -G0.b * 1.0, G0.a * 1.1, -G0.b * 0.4, G0.a * 0.75, -G0.b * 0.4); g.lineTo(G0.a * 0.75, 10); g.closePath(); fs(g, "#fbf6ee", 9); g.restore(); }
  if (pose.veil) { g.save(); g.globalAlpha = 0.85; g.beginPath(); g.moveTo(cx - G0.a * 0.7, G0.crown + 20); g.quadraticCurveTo(cx, G0.crown - 30, cx + G0.a * 0.7, G0.crown + 20); g.quadraticCurveTo(cx + G0.a * 1.6, G0.hc + G0.b * 2, cx + G0.a * 1.3, G0.chin + 260); g.lineTo(cx + G0.a * 0.9, G0.hc); g.quadraticCurveTo(cx, G0.crown + 40, cx - G0.a * 0.9, G0.hc); g.lineTo(cx - G0.a * 1.3, G0.chin + 260); g.quadraticCurveTo(cx - G0.a * 1.6, G0.hc + G0.b * 2, cx - G0.a * 0.7, G0.crown + 20); g.closePath(); fs(g, "#ffffff", 5); g.restore(); }
  // hands over the ears (the pop star)
  if (arms === "ears") for (const s of [-1, 1]) { ln(g, [[cx + s * G0.a * 0.9, G0.chin + 30], [cx + s * G0.a * 1.25, G0.chin - 10], [cx + s * G0.a * 1.02, G0.hc + 4]], 9 * u + 8); ln(g, [[cx + s * G0.a * 0.9, G0.chin + 30], [cx + s * G0.a * 1.25, G0.chin - 10], [cx + s * G0.a * 1.02, G0.hc + 4]], 9 * u, o.jacket); ell(g, cx + s * G0.a * 1.02, G0.hc, 22, 26, o.skin!, 7); }
  g.restore();
  return G0;
}

// just the head of someone (thought bubbles, the photo on Mama's wall)
export function drawHead(c: HTMLCanvasElement, who: string, expr: string) {
  const tmp = document.createElement("canvas"); tmp.width = 600; tmp.height = 1000;
  const G0 = person(tmp.getContext("2d")!, who, { expr });
  const g = c.getContext("2d")!; const s = (G0.W * 1.7);
  g.drawImage(tmp, 300 - s / 2, G0.hc - s * 0.55, s, s, 0, 0, c.width, c.height);
}

function rakabed(g: G, pose: Pose) {
  const lie = pose.mode === "lie";
  if (lie) ell(g, 250, 470, 160, 50, "#fbfaf3", 8);
  const tmp = document.createElement("canvas"); tmp.width = 600; tmp.height = 1000;
  const G0 = person(tmp.getContext("2d")!, pose.who || "rakaPj", { ...pose, mode: "sit" });
  if (lie) { g.save(); g.translate(250, 440); g.rotate(-1.35); g.drawImage(tmp, 300 - 260, G0.hc - 200, 520, 520, -260, -200, 520, 520); g.restore(); }
  else g.drawImage(tmp, 200, -330);
  g.beginPath(); g.moveTo(60, lie ? 500 : 620); g.quadraticCurveTo(520, lie ? 430 : 560, 940, lie ? 520 : 620); g.lineTo(940, 720); g.lineTo(60, 720); g.closePath(); fs(g, "#5d79b8", 11);
  for (let i = 0; i < 6; i++) ln(g, [[150 + i * 130, lie ? 520 : 615], [170 + i * 130, 715]], 6, "#7fa6dd");
}
function starbed(g: G, pose: Pose) {
  g.beginPath(); g.roundRect(40, 260, 920, 420, 200); fs(g, "#ff4f8b", 11);
  const tmp = document.createElement("canvas"); tmp.width = 600; tmp.height = 1000;
  person(tmp.getContext("2d")!, "star", { ...pose, mode: "sit", arms: "ears" });
  g.drawImage(tmp, 200, -330);
  g.beginPath(); g.moveTo(40, 620); g.quadraticCurveTo(500, 550, 960, 620); g.lineTo(960, 720); g.lineTo(40, 720); g.closePath(); fs(g, "#ffd1e3", 11);
  for (let i = 0; i < 8; i++) { g.save(); g.translate(110 + i * 110, 665); path(g, [[0, -18], [6, -6], [18, -6], [8, 3], [12, 16], [0, 9], [-12, 16], [-8, 3], [-18, -6], [-6, -6]]); fs(g, "#ffb703", 4); g.restore(); }
  g.beginPath(); g.rect(30, 715, 940, 60); fs(g, "#7a3fa0", 11);
}
// last Lebaran, seen from above: the mat, the blanket, Raka awake next to Mama asleep
function mat(g: G, pose: Pose) {
  g.beginPath(); g.roundRect(40, 40, 920, 920, 26); fs(g, "#e8c46a", 11);
  for (let i = 0; i < 9; i++) ln(g, [[40, 120 + i * 95], [960, 120 + i * 95]], 7, "#c9a04a");
  for (const [x, rot, who, expr] of [[320, 0.12, "rakaPj", pose.expr || "smile"], [680, -0.15, "mamaHome", "sleep"]] as const) {
    ell(g, x, 250, 160, 85, "#fffaf0", 8);
    const h = document.createElement("canvas"); h.width = 400; h.height = 400; drawHead(h, who, expr);
    g.save(); g.translate(x, 245); g.rotate(rot); g.drawImage(h, -150, -150, 300, 300); g.restore();
  }
  g.beginPath(); g.moveTo(130, 380); g.quadraticCurveTo(500, 330, 870, 380); g.lineTo(900, 900); g.quadraticCurveTo(500, 940, 100, 900); g.closePath(); fs(g, "#d6577a", 11);
  g.beginPath(); g.moveTo(130, 380); g.quadraticCurveTo(500, 330, 870, 380); g.lineTo(875, 470); g.quadraticCurveTo(500, 430, 125, 470); g.closePath(); fs(g, "#f08ba5", 9);
  for (let i = 0; i < 12; i++) ell(g, 200 + (i % 4) * 200, 560 + Math.floor(i / 4) * 120, 22, 22, "#f2c14e", 0);
}
function cat(g: G, pose: Pose) {
  const stare = pose.t ?? 1;
  g.save(); g.translate(350, 680);
  ln(g, [[70, -10], [170, -30], [180, -150], [130, -200]], 34); ln(g, [[70, -10], [170, -30], [180, -150], [130, -200]], 22, "#e8973e");
  g.beginPath(); g.moveTo(-110, 0); g.bezierCurveTo(-125, -150, -80, -230, 0, -230); g.bezierCurveTo(80, -230, 125, -150, 110, 0); g.closePath(); fs(g, "#e8973e", 10);
  for (const dx of [-40, 0, 40]) ln(g, [[dx, -200], [dx * 0.6, -160]], 9, "#b86a24");
  g.translate(0, -300);
  for (const s of [-1, 1]) { path(g, [[s * 105, -30], [s * 95, -140], [s * 30, -80]]); fs(g, "#e8973e", 9); }
  ell(g, 0, 0, 120, 100, "#f0a84e", 10);
  for (const s of [-1, 1]) { ell(g, s * 44, -8, 32, 34, "#e9f27a", 7); ell(g, s * 44, -8, 8 + 8 * stare, 26, INK, 0); }
  path(g, [[-12, 28], [12, 28], [0, 40]]); fs(g, "#d45a6a", 5);
  ln(g, [[0, 40], [-16, 52]], 6); ln(g, [[0, 40], [16, 52]], 6);
  for (const s of [-1, 1]) { ln(g, [[s * 60, 30], [s * 140, 22]], 4); ln(g, [[s * 60, 44], [s * 135, 60]], 4); }
  g.restore();
}
function ghost(g: G, pose: Pose) {
  const w = Math.sin((pose.t ?? 0) * 0.3);
  g.save(); g.translate(300, 760);
  g.beginPath(); g.moveTo(-200, -60); g.bezierCurveTo(-215, -420, -130, -640, 0, -640); g.bezierCurveTo(130, -640, 215, -420, 200, -60);
  for (let i = 0; i < 5; i++) { const x0 = 200 - i * 80; g.quadraticCurveTo(x0 - 20, -60 + (i % 2 ? -30 : 30) * w, x0 - 40, -60); g.quadraticCurveTo(x0 - 60, -60 + (i % 2 ? 30 : -30) * w, x0 - 80, -60); }
  g.closePath(); fs(g, "#f4f1fb", 10);
  for (const s of [-1, 1]) ell(g, s * 62, -420, 28, 44, INK, 0);
  ell(g, 0, -320, 32, 40, INK, 0);
  g.restore();
}

export function drawCard(c: HTMLCanvasElement, kind: string, pose: Pose) {
  const g = c.getContext("2d")!; g.clearRect(0, 0, c.width, c.height);
  if (kind === "person") person(g, pose.who || "raka", pose);
  else if (kind === "rakabed") rakabed(g, pose);
  else if (kind === "starbed") starbed(g, pose);
  else if (kind === "mat") mat(g, pose);
  else if (kind === "cat") cat(g, pose);
  else if (kind === "ghost") ghost(g, pose);
  else if (kind === "head") drawHead(c, pose.who || "raka", pose.expr || "smile");
}

// ---------- effect cards: the magic bell, ding rings, a heart, thought bubbles, zzz
export function drawBell(c: HTMLCanvasElement, ghostly = false) {
  const g = c.getContext("2d")!; g.clearRect(0, 0, c.width, c.height); g.save(); g.translate(256, 270); g.scale(2.6, 2.6);
  const body = new Path2D("M0,-60 C34,-60 40,-20 42,10 C44,30 56,38 60,46 L-60,46 C-56,38 -44,30 -42,10 C-40,-20 -34,-60 0,-60 Z");
  if (ghostly) { g.setLineDash([14, 10]); g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = "rgba(255,255,255,.35)"; g.fill(body); g.stroke(body); g.restore(); return; }
  g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.arc(0, -70, 13, 0, 7); g.stroke();
  g.beginPath(); g.arc(0, 54, 14, 0, 7); g.fillStyle = "#b8901f"; g.fill(); g.stroke();
  g.fillStyle = "#d9a420"; g.fill(body);
  g.save(); g.clip(body); g.fillStyle = "#f6c443"; g.fillRect(-70, -70, 95, 130); g.restore();
  g.strokeStyle = "#fff6d0"; g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); g.moveTo(-24, -36); g.bezierCurveTo(-30, -10, -30, 10, -30, 22); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 6; g.stroke(body);
  g.beginPath(); g.roundRect(-62, 42, 124, 12, 6); g.fillStyle = "#b8901f"; g.fill(); g.stroke();
  g.restore();
}
export function drawRing(c: HTMLCanvasElement) {
  const g = c.getContext("2d")!; g.clearRect(0, 0, c.width, c.height); g.lineCap = "round";
  for (const [r, w, a] of [[150, 16, 1], [200, 12, 0.7]] as const) for (const s of [-1, 1]) { g.strokeStyle = `rgba(255,243,176,${a})`; g.lineWidth = w; g.beginPath(); g.arc(256, 256, r, s > 0 ? -0.6 : Math.PI - 0.6, s > 0 ? 0.6 : Math.PI + 0.6); g.stroke(); }
}
export function drawGlow(c: HTMLCanvasElement, col: string) {
  const g = c.getContext("2d")!; const gr = g.createRadialGradient(256, 256, 0, 256, 256, 256);
  gr.addColorStop(0, col); gr.addColorStop(0.45, col.replace(/[\d.]+\)$/, "0.25)")); gr.addColorStop(1, col.replace(/[\d.]+\)$/, "0)")); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
}
export function drawHeart(c: HTMLCanvasElement) {
  const g = c.getContext("2d")!; g.save(); g.translate(256, 290); g.scale(3, 3);
  const h = new Path2D("M0,22 C-30,0 -62,-8 -62,-34 C-62,-56 -34,-62 -16,-46 L0,-32 L16,-46 C34,-62 62,-56 62,-34 C62,-8 30,0 0,22 Z");
  g.fillStyle = "#ff5c8a"; g.fill(h); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(h); g.restore();
}
export function drawThought(c: HTMLCanvasElement, who: string, expr: string) {
  const g = c.getContext("2d")!; g.clearRect(0, 0, c.width, c.height); g.save(); g.translate(300, 260); g.scale(1.25, 1.25);
  const cloud = new Path2D("M-120,-70 C-170,-140 -60,-190 -20,-150 C10,-210 120,-190 120,-130 C190,-120 190,-20 140,0 C180,60 100,130 40,100 C0,150 -100,140 -110,90 C-190,90 -200,-20 -140,-30 C-170,-50 -150,-80 -120,-70 Z");
  g.fillStyle = "#fff"; g.fill(cloud); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(cloud);
  for (const [x, y, r] of [[-150, 190, 20], [-205, 255, 12]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); }
  g.restore();
  const h = document.createElement("canvas"); h.width = 400; h.height = 400; drawHead(h, who, expr);
  g.drawImage(h, 170, 120, 260, 260);
}
