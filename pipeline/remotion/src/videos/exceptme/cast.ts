// "In This Town: Except Me" cast, mromidev cartoon-3d-short look: flat 2D cartoon cards (the skill's toon.ts bean
// bodies, stick limbs, plum ink, two-tone painted fills) standing in the 3D world. Everyone is new except Raka.
//   raka            Raka (12), the newcomer, striped orange tee, holds the butter knife (motif)
//   baker           the baker, chef hat, apron, moustache, a bread knife taller than he is (card "baker")
//   okafor          Mrs. Okafor, sweet granny with a headwrap, cardigan, glasses and a shovel
//   mailman         the mailman, navy cap and uniform, mail bag, blank stare, "already inside"
//   mayor           the mayor, top hat, red sash, pale and sweaty, faints
//   mum / dad / kid the too-perfect new family in matching pastels (the last chill)
//   walk0..5        townsfolk for the picnic table and the street
// Every card is drawn on its own design canvas (CARD_SIZE), feet at y = 975.
import { Pen, bodyFront, headBlob, Outfit, Expr, INK, townsfolk } from "./toon";

type G = CanvasRenderingContext2D;
export type Pose = { expr?: string; arms?: string; blink?: boolean; step?: number; wave?: number; mode?: string; look?: number; t?: number;
  who?: string; prop?: string; shake?: number };
/** baker is 1500 tall: same 975 feet line shifted down by 500, so the knife can tower over him */
export const CARD_SIZE: Record<string, [number, number]> = { person: [600, 1000], baker: [800, 1500], head: [400, 400], snake: [900, 700] };
const EXPR: Record<string, Expr> = { happy: "grin", smile: "smile", shock: "shock", neutral: "neutral", laugh: "laugh", worried: "nervous",
  proud: "relief", stare: "neutral", stern: "stern", perfect: "relief", faint: "dazed", sleep: "smile_closed", whisper: "whistle",
  bored: "neutral", scared: "shock", sweat: "nervous", talk: "relief_open", grin: "grin", pained: "pained" };
const SK = { raka: "#c98c5e", baker: "#e8b48c", okafor: "#7a4a32", mail: "#f0c8a4", mayor: "#f3dccd", fam: "#f6d2b4" };
export const OUTFITS: Record<string, Outfit & { seed: number; extra?: string[]; prop?: string }> = {
  raka: { jacket: "#f2a33a", pants: "#3b4f8a", boots: "#f4f1ea", hat: "hair", hair: "#1e1720", skin: SK.raka, build: "kid", seed: 21, extra: ["stripes"], prop: "butterknife" },
  baker: { jacket: "#fbf6ee", pants: "#5a5f78", boots: "#3a2c34", hat: "hair", hair: "#3a2a24", skin: SK.baker, moustache: "#3a2a24", build: "stout", seed: 63, extra: ["chef", "apron", "flour"], prop: "breadknife" },
  okafor: { jacket: "#d9a441", pants: "#4f7f5a", boots: "#3a2c34", hat: "hair", hair: "#d9d4d2", skin: SK.okafor, dress: "#4f7f5a", seed: 54, extra: ["wrap", "glasses", "gloves"], prop: "shovel" },
  mailman: { jacket: "#2f4a7a", pants: "#24304f", boots: "#1a1420", hat: "cap", cap: "#2f4a7a", skin: SK.mail, seed: 33, extra: ["bag"] },
  mayor: { jacket: "#3b3f78", pants: "#2c2f52", boots: "#1a1420", hat: "tophat", skin: SK.mayor, sash: "#c0353a", moustache: "#5b4a44", build: "stout", buttons: "#f2c14e", seed: 71 },
  mum: { jacket: "#f6b8c8", pants: "#c8c0e8", boots: "#ffffff", hat: "hair", hair: "#e8c56a", skin: SK.fam, dress: "#f6b8c8", seed: 85, extra: ["long", "pearls"] },
  dad: { jacket: "#a8d8c8", pants: "#c8c0e8", boots: "#ffffff", hat: "hair", hair: "#e8c56a", skin: SK.fam, seed: 87, extra: ["tie"] },
  kid: { jacket: "#c8c0e8", pants: "#a8d8c8", boots: "#ffffff", hat: "hair", hair: "#e8c56a", skin: SK.fam, build: "kid", seed: 89, extra: ["bow"] },
  walk0: { ...townsfolk(0), seed: 101 }, walk1: { ...townsfolk(1), seed: 102 }, walk2: { ...townsfolk(2), seed: 103 },
  walk3: { ...townsfolk(3), seed: 104 }, walk4: { ...townsfolk(4), seed: 105 }, walk5: { ...townsfolk(5), seed: 106 },
  // neighbours in everyday clothes (modern town, no bonnets) and the kids who cross the street
  n0: { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#3a2a24", skin: "#f5c9a0", seed: 111 },
  n1: { jacket: "#c25a7a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#8a4b2a", skin: "#c99067", dress: "#c25a7a", seed: 112, extra: ["long"] },
  n2: { jacket: "#5d7a3a", pants: "#5a4a3a", boots: "#2a201a", hat: "cap", cap: "#e2453c", skin: "#8d5a3c", moustache: "#2a201a", build: "stout", seed: 113 },
  n3: { jacket: "#7b5ac9", pants: "#2f3a5a", boots: "#4a3426", hat: "hair", hair: "#d9d4d2", skin: "#ecd0b6", seed: 114, extra: ["glasses"] },
  n4: { jacket: "#2f8a8a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#1e1720", skin: "#ffe2c2", dress: "#2f8a8a", seed: 115, extra: ["bun"] },
  n5: { jacket: "#b5653f", pants: "#394a6d", boots: "#2a201a", hat: "hair", hair: "#5a3b2a", skin: "#a8704a", seed: 116 },
  kid1: { jacket: "#4cb5e0", pants: "#3b4f8a", boots: "#ffffff", hat: "cap", cap: "#f2c14e", skin: "#f5c9a0", build: "kid", seed: 121 },
  kid2: { jacket: "#e85a8a", pants: "#5a4a8a", boots: "#ffffff", hat: "hair", hair: "#3a2a24", skin: "#8d5a3c", build: "kid", seed: 122, extra: ["pony"] },
  kidTough: { jacket: "#2a2a3a", pants: "#3a3a4a", boots: "#1a1420", hat: "hair", hair: "#1e1720", skin: "#ecd0b6", build: "kid", seed: 123, extra: ["spiky", "studs"] },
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

// ---------- props (drawn in card units at the hand) ----------
function butterKnife(g: G, x: number, y: number, s = 1, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  // short, wide, round-ended blade: it has to read as harmless at a glance
  g.beginPath(); g.roundRect(-10, -4, 20, 58, 9); fs(g, "#f1e6cf", 6); // handle
  g.beginPath(); g.moveTo(-14, -4); g.lineTo(-15, -58); g.arc(0, -58, 15, Math.PI, 0); g.lineTo(14, -4); g.closePath(); fs(g, "#d9dde4", 6);
  ln(g, [[-6, -14], [-6, -60]], 4, "#ffffff");
  g.restore();
}
function breadKnife(g: G, x: number, y: number, len: number) {
  // giant serrated bread knife, handle at (x, y), blade straight up to y - len
  g.save(); g.translate(x, y);
  g.beginPath(); g.roundRect(-20, -10, 40, 150, 14); fs(g, "#7a4b2a", 8);
  for (const k of [30, 70, 110]) ell(g, 0, k, 6, 6, "#d9dde4", 4);
  g.beginPath(); g.moveTo(-26, -14); g.lineTo(26, -14); g.lineTo(26, -len + 70);
  for (let i = 0; i < 26; i++) { const yy = -14 - (i * (len - 84)) / 26; g.lineTo(i % 2 ? 26 : 36, yy); } // serrations on the right edge
  g.quadraticCurveTo(20, -len, -26, -len + 20); g.closePath(); fs(g, "#cfd5dd", 8);
  ln(g, [[-12, -40], [-12, -len + 60]], 7, "#f4f7fa");
  g.beginPath(); g.roundRect(-34, -22, 68, 16, 6); fs(g, "#8d949c", 6); // bolster
  g.restore();
}
function shovel(g: G, x: number, y: number) {
  ln(g, [[x, y - 210], [x, 900]], 22); ln(g, [[x, y - 210], [x, 900]], 12, "#9a6a3e");
  g.beginPath(); g.roundRect(x - 34, y - 250, 68, 34, 12); fs(g, "#9a6a3e", 7);
  path(g, [[x - 44, 890], [x + 44, 890], [x + 40, 950], [x, 985], [x - 40, 950]]); fs(g, "#8d949c", 8);
  ell(g, x - 6, 905, 30, 10, "#6b4630", 0); // soil on the blade
}
function casserole(g: G, cx: number, cy: number) {
  ell(g, cx, cy + 10, 110, 46, "#d9573a", 9);
  ell(g, cx, cy - 8, 100, 34, "#f08a5a", 8);
  ell(g, cx, cy - 26, 22, 12, "#c4462e", 6);
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 118, cy + 6, 18, 12, 0, 0, Math.PI * 2); fs(g, "#d9573a", 7); }
  for (const s of [-1, 0, 1]) ln(g, [[cx + s * 40, cy - 60], [cx + s * 40 + 10, cy - 90], [cx + s * 40 - 4, cy - 118]], 6, "rgba(255,255,255,.7)");
}
function salt(g: G, x: number, y: number) {
  g.beginPath(); g.roundRect(x - 18, y - 40, 36, 50, 8); fs(g, "#f7f4ee", 6);
  ell(g, x, y - 44, 18, 9, "#c9ccd2", 5);
}
function dinnerKnife(g: G, x: number, y: number, s = 1, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.beginPath(); g.roundRect(-10, -4, 20, 58, 6); fs(g, "#3a3352", 6);
  g.beginPath(); g.moveTo(-12, -4); g.lineTo(-12, -100); g.lineTo(0, -132); g.quadraticCurveTo(14, -90, 12, -4); g.closePath(); fs(g, "#dfe4ea", 6);
  ln(g, [[-5, -14], [-5, -100]], 4, "#ffffff");
  g.restore();
}
export const PROPS = { butterKnife, breadKnife, shovel, casserole, salt, dinnerKnife };

// a cartoon rattlesnake ("You see," line): S-curve body with diamond back, rattle, head. t sways it; rear lifts it.
function snake(g: G, pose: Pose) {
  const t = pose.t ?? 0, rear = pose.wave ?? 0, col = pose.who === "b" ? "#b8925a" : "#c9a46a", dark = pose.who === "b" ? "#6b4a2a" : "#7a5a32";
  const pts: number[][] = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40, x = 90 + u * 560, y = 640 - 30 * Math.sin(u * 9 + t) * (1 - u) - rear * Math.max(0, u - 0.45) ** 1.4 * 900;
    pts.push([x, y]);
  }
  const head = pts[40];
  ln(g, pts, 74); ln(g, pts, 60, col);
  for (let i = 3; i < 39; i += 3) { const [x, y] = pts[i]; g.save(); g.translate(x, y); path(g, [[0, -14], [12, 0], [0, 14], [-12, 0]]); fs(g, dark, 0); g.restore(); }
  for (let i = 0; i < 4; i++) ell(g, 70 - i * 22, 650 - i * 4, 16, 20, "#e8d6a0", 6); // rattle
  g.save(); g.translate(head[0], head[1]); g.rotate(-0.25 - rear * 0.5);
  g.beginPath(); g.ellipse(40, 0, 70, 46, 0, 0, Math.PI * 2); fs(g, col, 10);
  ell(g, 55, -16, 15, 17, "#fffaf0", 6); ell(g, 59, -14, 6, 8, INK, 0);
  ln(g, [[38, -38], [72, -30]], 8); // angry brow
  ln(g, [[100, 6], [130, 8], [142, -2]], 6, "#d9433a"); ln(g, [[130, 8], [144, 16]], 6, "#d9433a"); // tongue
  g.restore();
}

// person on the skill's bean body, with this episode's overlays and props
function person(g: G, who: string, pose: Pose) {
  const o = OUTFITS[who] ?? OUTFITS.raka; const x = o.extra ?? [];
  const prop = pose.prop ?? o.prop;
  const arms = pose.arms || (prop === "butterknife" || prop === "breadknife" ? "hold" : "down");
  const mode = (pose.mode as "sit" | "stand" | "stroll") || (pose.step !== undefined ? "stroll" : "stand");
  const wave = arms === "wave" ? 0.5 + 0.5 * (pose.wave ?? 0) : arms === "up" || arms === "point" ? 1 : arms === "hold" ? 0 : undefined;
  const G0 = geom(o, mode); const cx = 300;
  const k = x.includes("chef") || o.hat === "tophat" || x.includes("wrap") ? 0.82 : 1; g.save(); g.translate(300 * (1 - k), 975 * (1 - k)); g.scale(k, k);
  if (x.includes("pony")) { g.beginPath(); g.moveTo(cx + G0.a * 0.6, G0.hc - G0.b * 0.4); g.quadraticCurveTo(cx + G0.a * 1.7, G0.hc - G0.b * 0.1, cx + G0.a * 1.2, G0.hc + G0.b * 1.4); g.quadraticCurveTo(cx + G0.a * 1.0, G0.hc + G0.b * 0.5, cx + G0.a * 0.7, G0.hc + G0.b * 0.1); g.closePath(); fs(g, o.hair!, 9); }
  if (x.includes("bun")) ell(g, cx, G0.crown - 6, G0.a * 0.42, G0.a * 0.38, o.hair!, 9);
  if (x.includes("long")) { g.beginPath(); g.moveTo(cx - G0.a * 1.05, G0.hc - 10); g.quadraticCurveTo(cx - G0.a * 1.3, G0.hc + G0.b * 2.2, cx - G0.a * 0.4, G0.hc + G0.b * 2.1); g.lineTo(cx + G0.a * 0.4, G0.hc + G0.b * 2.1); g.quadraticCurveTo(cx + G0.a * 1.3, G0.hc + G0.b * 2.2, cx + G0.a * 1.05, G0.hc - 10); g.closePath(); fs(g, o.hair!, 9); }
  if (prop === "shovel") shovel(g, G0.handDown[0] + 6, G0.handDown[1]);
  const p = new Pen(g);
  bodyFront(p, o, { mode, phase: pose.step !== undefined ? (pose.step + 1) / 4 : 0, expr: EXPR[pose.expr || "neutral"] ?? (pose.expr as Expr) ?? "neutral",
    blink: !!pose.blink || pose.expr === "sleep", seed: o.seed, wave, look: pose.look ?? 0 });
  const u = G0.u;
  // clothing details on top of the torso
  if (x.includes("stripes")) for (let i = 0; i < 4; i++) ln(g, [[cx - G0.a * 0.55, G0.chin + 26 + i * 26], [cx + G0.a * 0.55, G0.chin + 26 + i * 26]], 7, "rgba(255,255,255,.55)");
  if (x.includes("apron")) { path(g, [[cx - 46, G0.chin + 30], [cx + 46, G0.chin + 30], [cx + 62, G0.torsoBot + 50], [cx - 62, G0.torsoBot + 50]]); fs(g, "#ffffff", 7); }
  if (x.includes("flour")) for (let i = 0; i < 9; i++) ell(g, cx - 40 + ((i * 37) % 90), G0.chin + 60 + ((i * 53) % 130), 7 + (i % 3) * 3, 5 + (i % 2) * 3, "rgba(230,225,214,.9)", 0);
  if (x.includes("pearls")) for (let i = 0; i < 9; i++) ell(g, cx - 40 + i * 10, G0.chin + 14 + 10 * Math.sin((i / 8) * Math.PI), 6, 6, "#fffaf0", 3);
  if (x.includes("tie")) { path(g, [[cx - 10, G0.chin + 6], [cx + 10, G0.chin + 6], [cx + 14, G0.chin + 110], [cx, G0.chin + 130], [cx - 14, G0.chin + 110]]); fs(g, "#f6b8c8", 5); }
  if (x.includes("bag")) {
    ln(g, [[cx - G0.Ta * 0.8, G0.chin + 8], [cx + G0.Ta * 0.7, G0.torsoBot - 30]], 14, "#6b4630");
    g.beginPath(); g.roundRect(cx + G0.Ta * 0.3, G0.torsoBot - 50, 120, 96, 14); fs(g, "#8a5a34", 8);
    path(g, [[cx + G0.Ta * 0.3 + 18, G0.torsoBot - 50], [cx + G0.Ta * 0.3 + 30, G0.torsoBot - 92], [cx + G0.Ta * 0.3 + 92, G0.torsoBot - 82], [cx + G0.Ta * 0.3 + 84, G0.torsoBot - 50]]); fs(g, "#fbf6ee", 6);
  }
  // on the head
  if (x.includes("wrap")) { // a tall knotted headwrap with a dotted print
    g.save(); g.translate(cx, G0.crown + G0.b * 0.42);
    g.beginPath(); g.moveTo(-G0.a * 1.02, 0); g.bezierCurveTo(-G0.a * 1.25, -G0.b * 0.9, -G0.a * 0.5, -G0.b * 1.55, 0, -G0.b * 1.25);
    g.bezierCurveTo(G0.a * 0.55, -G0.b * 1.7, G0.a * 1.35, -G0.b * 0.95, G0.a * 1.02, 0); g.closePath(); fs(g, "#d6577a", 9);
    ln(g, [[-G0.a * 0.8, -G0.b * 0.45], [G0.a * 0.3, -G0.b * 1.05]], 6); ln(g, [[G0.a * 0.8, -G0.b * 0.4], [-G0.a * 0.1, -G0.b * 1.1]], 6);
    for (let i = 0; i < 14; i++) ell(g, -G0.a * 0.7 + (i % 5) * G0.a * 0.35, -G0.b * (0.2 + Math.floor(i / 5) * 0.35), 7, 7, "#f2c14e", 0);
    g.restore();
  }
  if (x.includes("spiky")) { g.save(); g.translate(cx, G0.crown + G0.b * 0.35); path(g, [[-G0.a, 0], [-G0.a * 1.25, -G0.b * 0.7], [-G0.a * 0.55, -G0.b * 0.55], [-G0.a * 0.6, -G0.b * 1.25], [-G0.a * 0.05, -G0.b * 0.7], [G0.a * 0.25, -G0.b * 1.35], [G0.a * 0.45, -G0.b * 0.62], [G0.a * 1.15, -G0.b * 0.95], [G0.a * 0.9, -G0.b * 0.35], [G0.a, 0]]); fs(g, o.hair!, 9); g.restore(); }
  if (x.includes("studs")) for (let i = 0; i < 5; i++) ell(g, cx - 36 + i * 18, G0.chin + 30, 5, 5, "#d9dde4", 3);
  if (x.includes("glasses")) { for (const s of [-1, 1]) ell(g, cx + s * 0.13 * G0.W, G0.hc - 0.02 * G0.W, 0.11 * G0.W, 0.1 * G0.W, "rgba(255,255,255,.25)", 6); ln(g, [[cx - 0.03 * G0.W, G0.hc - 0.03 * G0.W], [cx + 0.03 * G0.W, G0.hc - 0.03 * G0.W]], 6); }
  if (x.includes("bow")) { for (const s of [-1, 1]) { path(g, [[cx + G0.a * 0.45, G0.crown + 30], [cx + G0.a * 0.45 + s * 55, G0.crown + 30 - 28], [cx + G0.a * 0.45 + s * 55, G0.crown + 30 + 28]]); fs(g, "#f6b8c8", 6); } ell(g, cx + G0.a * 0.45, G0.crown + 30, 14, 14, "#f6b8c8", 6); }
  if (x.includes("chef")) { g.save(); g.translate(cx, G0.crown + G0.b * 0.25); g.beginPath(); g.moveTo(-G0.a * 0.75, 10); g.lineTo(-G0.a * 0.75, -G0.b * 0.4); g.bezierCurveTo(-G0.a * 1.35, -G0.b * 0.7, -G0.a * 0.8, -G0.b * 1.5, -G0.a * 0.2, -G0.b * 1.2); g.bezierCurveTo(0, -G0.b * 1.75, G0.a * 0.8, -G0.b * 1.6, G0.a * 0.6, -G0.b * 1.05); g.bezierCurveTo(G0.a * 1.3, -G0.b * 1.0, G0.a * 1.1, -G0.b * 0.4, G0.a * 0.75, -G0.b * 0.4); g.lineTo(G0.a * 0.75, 10); g.closePath(); fs(g, "#fbf6ee", 9); g.restore(); }
  if (pose.expr === "faint" || who === "mayor") for (const [dx, dy, r] of [[0.55, -0.15, 1], [0.78, 0.25, 0.75], [-0.6, 0.05, 0.85]]) { // sweat drops on the face
    const sx = cx + dx * G0.a, sy = G0.hc + dy * G0.b, rr = 13 * r;
    g.beginPath(); g.moveTo(sx, sy - rr * 2); g.quadraticCurveTo(sx + rr * 1.1, sy - rr * 0.2, sx, sy + rr); g.quadraticCurveTo(sx - rr * 1.1, sy - rr * 0.2, sx, sy - rr * 2); fs(g, "#9fd4ff", 4);
  }
  // props in the hands
  if (prop === "butterknife") butterKnife(g, G0.handUp[0], G0.handUp[1] + 6, 1.1, 0.12 * Math.sin((pose.shake ?? 0) * 2.3));
  if (prop === "casserole") { casserole(g, cx, G0.chin + 0.62 * G0.HH); for (const s of [-1, 1]) ell(g, cx + s * 120, G0.chin + 0.62 * G0.HH + 6, 6 * u, 6 * u, INK, 0); }
  if (prop === "salt") salt(g, G0.handUp[0], G0.handUp[1]);
  if (prop === "knife") dinnerKnife(g, G0.handUp[0], G0.handUp[1] + 6, 1.1, 0.1 * Math.sin((pose.shake ?? 0) * 2.3));
  if (prop === "letter") { g.save(); g.translate(G0.handUp[0], G0.handUp[1] - 10); g.rotate(-0.15); g.beginPath(); g.rect(-50, -34, 100, 68); fs(g, "#fbf6ee", 6); ln(g, [[-50, -34], [0, 4], [50, -34]], 5); g.restore(); }
  if (x.includes("gloves") && prop === "shovel") ell(g, G0.handDown[0], G0.handDown[1], 7 * u, 7 * u, "#7fb069", 6);
  g.restore();
  return G0;
}

// the baker card: the baker beside his bread knife, which is taller than he is
function baker(g: G, pose: Pose) {
  const tmp = document.createElement("canvas"); tmp.width = 600; tmp.height = 1000;
  const G0 = person(tmp.getContext("2d")!, "baker", { ...pose, prop: "none", arms: "hold" });
  // chef-hat cards are drawn at 0.82 inside person(), so scale the baker back up to everyone's height
  const s = 1 / 0.82, ox = -40, oy = 500 + 975 - 975 * s;
  g.drawImage(tmp, ox, oy, 600 * s, 1000 * s);
  const hx = ox + (G0.handUp[0] * 0.82 + 300 * 0.18) * s, hy = oy + (G0.handUp[1] * 0.82 + 975 * 0.18) * s;
  breadKnife(g, hx + 4, hy + 10, hy + 10 - 8);
  g.beginPath(); g.arc(hx, hy, 18, 0, 7); g.fillStyle = INK; g.fill();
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
  else if (kind === "baker") baker(g, pose);
  else if (kind === "snake") snake(g, pose);
  else if (kind === "head") drawHead(c, pose.who || "raka", pose.expr || "smile");
}

// cast sheet for review: [card kind, who, pose, label]
export const CAST_SHEET: [string, string, Pose, string][] = [
  ["person", "raka", { expr: "worried", prop: "butterknife", shake: 0.4 }, "Raka (the newcomer)"],
  ["baker", "baker", { expr: "smile" }, "The baker"],
  ["person", "okafor", { expr: "smile" }, "Mrs. Okafor"],
  ["person", "mailman", { expr: "stare" }, "The mailman"],
  ["person", "mayor", { expr: "worried" }, "The mayor"],
  ["person", "mum", { expr: "perfect", arms: "wave", wave: 0.6 }, "New family: mum"],
  ["person", "dad", { expr: "perfect", arms: "wave", wave: 0.2 }, "New family: dad"],
  ["person", "kid", { expr: "perfect", arms: "wave", wave: 0.9 }, "New family: kid"],
  ["person", "raka", { expr: "happy", prop: "casserole" }, "Raka, final line"],
  ["person", "raka", { expr: "stern", prop: "butterknife" }, "Raka, scary stare"],
  ["person", "mayor", { expr: "faint" }, "The mayor, fainting"],
  ["person", "walk1", { expr: "stare", prop: "butterknife" }, "Townsfolk at the picnic"],
];
