// "In This Town #1: The Shorter Day" cast. Raka uses the skill's toon.ts bodyFront (bean head, stick limbs, plum ink).
// Everyone else is new for this episode and drawn here on Canvas2D with the same plum ink and flat two-tone fills:
//   tor      Tor, the town clock: a giant Torreites rudist clam (tall pint-glass shell, bear-claw-pastry lid, daily bands)
//   hadi     Hadi, the hadrosaur neighbour who runs the fruit stall (duck bill, orange crest, apron)
//   moon     the Moon, smug, who is slowly backing away
//   sci      a lab scientist 70 million years later (lab coat, goggles, clipboard)
//   longneck a sauropod wading in the warm sea (background extra)
//   bed      Raka sitting up in bed (reef hut or modern bedroom variant)
// Every card is drawn on its own design canvas (CARD_SIZE), feet / base at the bottom margin.
import { Pen, bodyFront, headBlob, Outfit, Expr, INK, shade, mix } from "./toon";

export const RAKA: Outfit = { jacket: "#f2c14e", pants: "#3b5ba5", boots: "#5a3b2a", hat: "hair", hair: "#6b4a32" };
const SCI: Outfit = { jacket: "#f4f6f8", pants: "#4a5368", boots: INK, hat: "hair", hair: "#2b2230", buttons: "#9fb6cc", skin: "#c99067" };
export const CARD_SIZE: Record<string, [number, number]> = {
  raka: [600, 1000], sci: [600, 1000], tor: [700, 1000], hadi: [700, 1000], moon: [800, 800], longneck: [1000, 1000], bed: [1000, 800], bedHome: [1000, 800],
};
const EXPR: Record<string, Expr> = { happy: "grin", smug: "smile", shock: "shock", angry: "stern", neutral: "neutral", laugh: "laugh", sleep: "smile_closed", worried: "nervous", dazed: "dazed" };
export type Pose = { expr?: string; arms?: string; prop?: string | null; blink?: boolean; step?: number; wave?: number; lid?: number; bands?: number; t?: number; mode?: string };

const FONT = "DejaVu Sans, Arial, sans-serif";
type G = CanvasRenderingContext2D;
const path = (g: G, pts: number[][], close = true) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
const fs = (g: G, fill: string | null, lw = 9) => { if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); } };
const ell = (g: G, x: number, y: number, rx: number, ry: number, fill: string | null, lw = 9, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); fs(g, fill, lw); };
const ln = (g: G, pts: number[][], w: number, col = INK) => { path(g, pts, false); g.lineWidth = w; g.strokeStyle = col; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(); };

// ---------- simple critter face: eyes + brows, expression names shared with the bean cast
function critterEyes(g: G, cx: number, cy: number, gap: number, r: number, expr: string, blink: boolean, lidCol = "#d8cdb8") {
  for (const s of [-1, 1]) {
    const x = cx + s * gap;
    if (blink || expr === "sleep") { ln(g, [[x - r, cy], [x + r, cy]], r * 0.45); continue; }
    if (expr === "shock") { ell(g, x, cy, r * 1.35, r * 1.45, "#ffffff", r * 0.3); ell(g, x, cy + r * 0.2, r * 0.42, r * 0.5, INK, 0); ln(g, [[x - r, cy - r * 2.3], [x + r, cy - r * 2.6]], r * 0.4); continue; }
    if (expr === "happy" || expr === "laugh") { g.beginPath(); g.arc(x, cy + r * 0.4, r, Math.PI * 1.1, Math.PI * 1.9); g.lineWidth = r * 0.45; g.strokeStyle = INK; g.lineCap = "round"; g.stroke(); continue; }
    ell(g, x, cy, r * 0.62, r * 0.8, INK, 0);
    if (expr === "angry") ln(g, [[x - s * r * 1.1, cy - r * 1.7], [x + s * r * 1.0, cy - r * 1.1]], r * 0.45);
    else if (expr === "smug" || expr === "neutral") { g.save(); g.beginPath(); g.rect(x - r, cy - r * 1.1, 2 * r, r * 0.9); g.clip(); ell(g, x, cy, r * 0.62, r * 0.8, lidCol, 0); g.restore(); ln(g, [[x - r * 0.8, cy - r * 0.22], [x + r * 0.8, cy - r * 0.22]], r * 0.3); ln(g, [[x - r * 0.9, cy - r * 1.55], [x + r * 0.9, cy - r * 1.7]], r * 0.35); }
    else if (expr === "worried") ln(g, [[x - s * r * 1.0, cy - r * 1.2], [x + s * r * 1.0, cy - r * 1.8]], r * 0.4);
    else ln(g, [[x - r * 0.9, cy - r * 1.55], [x + r * 0.9, cy - r * 1.7]], r * 0.35);
  }
}
function critterMouth(g: G, mx: number, my: number, w: number, expr: string) {
  if (expr === "shock") { ell(g, mx, my + w * 0.1, w * 0.3, w * 0.4, "#5a1e28", w * 0.09); return; }
  if (expr === "happy" || expr === "laugh") { g.beginPath(); g.moveTo(mx - w * 0.6, my - w * 0.1); g.quadraticCurveTo(mx, my + w * 0.9, mx + w * 0.6, my - w * 0.1); g.closePath(); fs(g, "#5a1e28", w * 0.09); return; }
  if (expr === "angry" || expr === "worried") { g.beginPath(); g.arc(mx, my + w * 0.45, w * 0.45, Math.PI * 1.15, Math.PI * 1.85); g.lineWidth = w * 0.1; g.strokeStyle = INK; g.stroke(); return; }
  if (expr === "smug") { g.beginPath(); g.arc(mx + w * 0.1, my - w * 0.3, w * 0.5, Math.PI * 0.15, Math.PI * 0.8); g.lineWidth = w * 0.1; g.strokeStyle = INK; g.stroke(); return; }
  if (expr === "sleep") { ell(g, mx, my, w * 0.14, w * 0.16, "#5a1e28", w * 0.07); return; }
  ln(g, [[mx - w * 0.35, my], [mx + w * 0.35, my - w * 0.04]], w * 0.1);
}

// ---------- props held in front of the chest
function prop(g: G, kind: string, cx: number, cy: number, t = 0) {
  if (kind === "clock") { // red twin-bell alarm clock
    const shake = Math.sin(t * 2.7) * 0.12; g.save(); g.translate(cx, cy); g.rotate(shake);
    for (const s of [-1, 1]) ell(g, s * 44, -62, 26, 20, "#f2c14e", 7, s * 0.5);
    ln(g, [[-34, 52], [-48, 74]], 10); ln(g, [[34, 52], [48, 74]], 10);
    ell(g, 0, 0, 70, 70, "#d8343b", 8); ell(g, 0, 0, 52, 52, "#fbfaf3", 6);
    ln(g, [[0, 0], [0, -36]], 7); ln(g, [[0, 0], [26, 8]], 7); ell(g, 0, 0, 6, 6, INK, 0);
    g.restore();
  }
  if (kind === "bowl") { // breakfast bowl of fern fronds and fruit
    for (const [x, y, c] of [[-40, -18, "#7fb04a"], [0, -34, "#5d9a3a"], [38, -16, "#7fb04a"]] as const) ell(g, cx + x, cy + y, 30, 16, c, 6, x / 100);
    ell(g, cx + 22, cy - 30, 18, 18, "#e8643b", 6);
    g.beginPath(); g.moveTo(cx - 95, cy - 10); g.lineTo(cx + 95, cy - 10); g.quadraticCurveTo(cx + 85, cy + 70, cx, cy + 74); g.quadraticCurveTo(cx - 85, cy + 70, cx - 95, cy - 10); g.closePath(); fs(g, "#c9714a", 8);
    ln(g, [[cx - 80, cy + 12], [cx + 80, cy + 12]], 5, "#f2d3a2");
  }
  if (kind === "clipboard") {
    g.save(); g.translate(cx + 20, cy); g.rotate(-0.12);
    g.beginPath(); g.rect(-60, -80, 120, 160); fs(g, "#b9854f", 7); g.beginPath(); g.rect(-48, -62, 96, 132); fs(g, "#ffffff", 0);
    for (let i = 0; i < 6; i++) ln(g, [[-38, -44 + i * 20], [38 - (i % 3) * 14, -44 + i * 20]], 5, "#7c8aa0");
    g.beginPath(); g.rect(-24, -92, 48, 22); fs(g, "#9aa3ae", 6); g.restore();
  }
  if (kind === "broom") {
    ln(g, [[cx - 70, cy - 170], [cx + 40, cy + 230]], 14, INK); ln(g, [[cx - 70, cy - 170], [cx + 40, cy + 230]], 8, "#b9854f");
    g.beginPath(); g.moveTo(cx + 10, cy + 200); g.lineTo(cx + 80, cy + 190); g.lineTo(cx + 110, cy + 300); g.lineTo(cx - 10, cy + 310); g.closePath(); fs(g, "#e2c36b", 7);
  }
  if (kind === "hand") { // open hand held up, looking at the fingernails
    g.save(); g.translate(cx + 70, cy - 70);
    for (let i = 0; i < 4; i++) { const x = -42 + i * 28; g.beginPath(); g.roundRect(x - 11, -90 - (i === 1 || i === 2 ? 14 : 0), 22, 90, 11); fs(g, "#ffe2c2", 6); ell(g, x, -76 - (i === 1 || i === 2 ? 14 : 0), 7, 9, "#fff6f0", 3); }
    g.beginPath(); g.roundRect(-58, -16, 120, 80, 26); fs(g, "#ffe2c2", 6);
    g.beginPath(); g.roundRect(-82, -6, 22, 60, 11); g.save(); g.translate(-71, 24); g.rotate(-0.6); g.translate(71, -24); fs(g, "#ffe2c2", 6); g.restore();
    g.restore();
  }
}

// ---------- Raka (and the scientist) on the skill's bean body
function bean(g: G, c: HTMLCanvasElement, o: Outfit, seed: number, pose: Pose, scientist = false) {
  const arms = pose.arms || "down";
  const wave = arms === "wave" ? 0.5 + 0.5 * (pose.wave ?? 0) : arms === "up" ? 1 : undefined;
  const mode = (pose.mode as "sit" | "stand" | "stroll") || (pose.step !== undefined ? "stroll" : "stand");
  const p = new Pen(g);
  bodyFront(p, o, { mode, phase: pose.step !== undefined ? (pose.step + 1) / 4 : 0, expr: EXPR[pose.expr || "neutral"] ?? (pose.expr as Expr) ?? "neutral", blink: !!pose.blink || pose.expr === "sleep", seed, wave });
  const H = headBlob(seed, 118, 0), HH = 2 * H.b;
  const torsoBot = mode === "sit" ? 975 - 0.2 * HH : 975 - 1.4 * HH, chin = torsoBot - 1.1 * HH, cy = chin + 0.5 * 1.1 * HH, cx = 300;
  if (scientist) { // goggles pushed up on the forehead
    const hy = chin - H.b - 0.55 * H.b;
    ln(g, [[cx - H.a * 0.98, hy + 6], [cx + H.a * 0.98, hy + 6]], 12, "#3a8fb7");
    for (const s of [-1, 1]) ell(g, cx + s * 34, hy, 30, 24, "#bfe6f5", 8);
  }
  if (pose.prop) prop(g, pose.prop, cx, cy, pose.t || 0);
}

// ---------- Tor: Torreites sanchezi as the town clock
function tor(g: G, pose: Pose) {
  const expr = pose.expr || "neutral", lid = pose.lid ?? 0, bands = pose.bands ?? 14;
  const cx = 350, base = 975, top = 300, rb = 130, rt = 235; // pint glass: narrow foot, wide rim
  const shell: number[][] = [[cx - rb, base], [cx - rt, top], [cx + rt, top], [cx + rb, base]];
  g.save(); path(g, shell); g.clip();
  const lg = g.createLinearGradient(cx - rt, 0, cx + rt, 0); lg.addColorStop(0, "#efe0c4"); lg.addColorStop(0.62, "#e6cfa8"); lg.addColorStop(1, "#b99a78");
  g.fillStyle = lg; g.fillRect(0, 0, 700, 1000);
  for (let i = 0; i < bands; i++) { // daily growth layers: thick bands (day) and thin ones (night)
    const y = base - 18 - i * ((base - top - 30) / bands); g.fillStyle = i % 2 ? "rgba(122,84,52,.28)" : "rgba(122,84,52,.14)";
    g.fillRect(0, y - (i % 2 ? 4 : 9), 700, i % 2 ? 4 : 9);
  }
  g.restore(); path(g, shell); fs(g, null, 11);
  // ribs down the shell
  for (const k of [-0.55, 0, 0.55]) ln(g, [[cx + k * rb, base - 6], [cx + k * rt, top + 8]], 4, "rgba(80,50,30,.35)");
  // lid: a bear-claw pastry (golden lobes along one edge, almond flakes), hinged at the back
  g.save(); g.translate(cx + rt * 0.95, top); g.rotate(lid * 0.9); g.translate(-(cx + rt * 0.95), -top);
  if (lid > 0.05) { ell(g, cx, top + 2, rt * 0.92, 40, "#d9768a", 8); }
  g.beginPath(); g.moveTo(cx - rt - 8, top + 6);
  for (let i = 0; i <= 5; i++) { const x = cx - rt + 15 + i * (2 * rt - 30) / 5; g.quadraticCurveTo(x - 20, top - 95, x + 10, top - 62); }
  g.lineTo(cx + rt + 8, top + 6); g.quadraticCurveTo(cx, top + 34, cx - rt - 8, top + 6); g.closePath(); fs(g, "#d99a4a", 11);
  g.beginPath(); g.moveTo(cx - rt + 30, top - 10); g.quadraticCurveTo(cx, top - 50, cx + rt - 30, top - 10); g.lineWidth = 12; g.strokeStyle = "#f2c27a"; g.stroke();
  for (const [x, y, r] of [[-120, -30, 0.4], [-40, -40, -0.3], [50, -36, 0.5], [130, -26, -0.2], [0, -18, 0.1]]) ell(g, cx + x, top + y, 18, 8, "#f6ead2", 4, r);
  g.restore();
  // face on the shell
  const blink = !!pose.blink;
  critterEyes(g, cx - 8, top + 190, 70, 30, expr, blink, "#e6cfa8");
  critterMouth(g, cx - 8, top + 300, 90, expr);
}

// ---------- Hadi: hadrosaur neighbour (duck bill, crest, apron)
function hadi(g: G, pose: Pose) {
  const expr = pose.expr || "neutral", body = "#4fa58a", belly = "#e9d9a6", dk = shade(body, 0.72);
  const step = pose.step ?? 0, bob = Math.abs(step) * 10;
  // tail
  g.beginPath(); g.moveTo(330, 700 - bob); g.quadraticCurveTo(120, 760, 40, 910); g.quadraticCurveTo(170, 860, 360, 820 - bob); g.closePath(); fs(g, dk, 10);
  // legs
  for (const s of [-1, 1]) { const k = s * step * 22; g.beginPath(); g.moveTo(330 + s * 70 + k, 760 - bob); g.lineTo(325 + s * 80 + k, 950); g.lineTo(325 + s * 80 + k + s * 50, 975); g.lineTo(320 + s * 30 + k, 975); g.lineTo(300 + s * 40 + k, 780 - bob); g.closePath(); fs(g, dk, 9); }
  // body + belly + apron
  ell(g, 345, 650 - bob, 175, 210, body, 11);
  ell(g, 360, 690 - bob, 110, 160, belly, 0);
  g.beginPath(); g.moveTo(265, 600 - bob); g.lineTo(445, 600 - bob); g.lineTo(470, 820 - bob); g.lineTo(240, 820 - bob); g.closePath(); fs(g, "#f4f1ea", 8);
  for (let i = 0; i < 4; i++) ln(g, [[255 + i * 70, 620 - bob], [245 + i * 75, 812 - bob]], 6, "#e2564a");
  ln(g, [[265, 600 - bob], [300, 520 - bob], [420, 520 - bob], [445, 600 - bob]], 6);
  // arms
  const up = pose.arms === "up";
  for (const s of [-1, 1]) ln(g, up ? [[345 + s * 140, 560 - bob], [345 + s * 210, 420 - bob]] : [[345 + s * 150, 570 - bob], [345 + s * 175, 690 - bob]], 22, dk);
  // neck + head with a duck bill and an orange crest
  g.beginPath(); g.moveTo(290, 470 - bob); g.quadraticCurveTo(300, 360, 330, 300 - bob); g.lineTo(420, 320 - bob); g.quadraticCurveTo(410, 420, 420, 480 - bob); g.closePath(); fs(g, body, 10);
  g.beginPath(); g.moveTo(300, 250 - bob); g.quadraticCurveTo(240, 110, 360, 80 - bob); g.quadraticCurveTo(330, 160, 400, 230 - bob); g.closePath(); fs(g, "#e8853b", 10);
  ell(g, 365, 255 - bob, 120, 95, body, 11);
  g.beginPath(); g.moveTo(300, 300 - bob); g.quadraticCurveTo(250, 345, 300, 372 - bob); g.lineTo(470, 360 - bob); g.quadraticCurveTo(520, 330, 470, 296 - bob); g.closePath(); fs(g, "#f0c35a", 9);
  if (expr === "shock" || expr === "happy" || expr === "laugh") { g.beginPath(); g.moveTo(320, 334 - bob); g.quadraticCurveTo(390, 380, 460, 330 - bob); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); }
  else if (expr === "angry") { ln(g, [[320, 340 - bob], [460, 326 - bob]], 7); }
  else ln(g, [[320, 334 - bob], [460, 330 - bob]], 6);
  critterEyes(g, 360, 225 - bob, 50, 17, expr, !!pose.blink, "#4fa58a");
  if (pose.prop) prop(g, pose.prop, 360, 640 - bob, pose.t || 0);
}

// ---------- the Moon
function moon(g: G, pose: Pose) {
  const expr = pose.expr || "smug", cx = 400, cy = 400, r = 300;
  const rg = g.createRadialGradient(cx - 90, cy - 110, 40, cx, cy, r); rg.addColorStop(0, "#f7f4ea"); rg.addColorStop(0.75, "#dcd7cc"); rg.addColorStop(1, "#b8b2c4");
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = rg; g.fill();
  for (const [x, y, rr] of [[-150, -120, 46], [140, -150, 30], [170, 120, 58], [-170, 140, 34], [30, 210, 26], [-30, -230, 20]]) { ell(g, cx + x, cy + y, rr, rr * 0.85, "rgba(150,140,160,.45)", 0); g.beginPath(); g.arc(cx + x, cy + y, rr, Math.PI * 0.9, Math.PI * 1.7); g.lineWidth = 5; g.strokeStyle = "rgba(90,80,100,.5)"; g.stroke(); }
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  critterEyes(g, cx, cy - 30, 95, 30, expr, !!pose.blink, "#d6d0c6");
  critterMouth(g, cx, cy + 100, 110, expr);
  if (pose.arms === "wave") { const a = -0.6 + 0.5 * Math.sin((pose.wave ?? 0) * 3); ln(g, [[cx + r * 0.9, cy + 40], [cx + r * 0.9 + Math.cos(a) * 90, cy + 40 + Math.sin(a) * 120 - 40]], 16); ell(g, cx + r * 0.9 + Math.cos(a) * 90, cy + Math.sin(a) * 120, 16, 16, INK, 0); }
}

// ---------- long-necked sauropod, background extra
function longneck(g: G, pose: Pose) {
  const body = "#7d6fb3", dk = shade(body, 0.72), t = pose.t || 0;
  g.beginPath(); g.moveTo(250, 760); g.quadraticCurveTo(60, 790, 20, 900); g.quadraticCurveTo(140, 850, 260, 830); g.closePath(); fs(g, dk, 10);
  for (const x of [330, 420, 600, 690]) { g.beginPath(); g.rect(x, 780, 62, 195); fs(g, x % 2 ? dk : body, 9); }
  ell(g, 510, 760, 270, 140, body, 11);
  const sway = Math.sin(t / 30) * 20;
  g.beginPath(); g.moveTo(640, 700); g.quadraticCurveTo(770 + sway, 400, 760 + sway, 170); g.lineTo(830 + sway, 170); g.quadraticCurveTo(850 + sway, 420, 740, 780); g.closePath(); fs(g, body, 10);
  ell(g, 820 + sway, 150, 85, 52, body, 10);
  critterEyes(g, 840 + sway, 135, 26, 10, pose.expr || "happy", !!pose.blink);
  ln(g, [[860 + sway, 172], [895 + sway, 168]], 5);
  for (let i = 0; i < 4; i++) ell(g, 450 + i * 70, 690 - Math.sin(i) * 10, 22, 12, mix(body, "#ffffff", 0.3), 0);
}

// ---------- Raka in bed (reef hut leaf bed, or the modern bedroom)
function bed(g: G, c: HTMLCanvasElement, pose: Pose, home: boolean) {
  const tmp = document.createElement("canvas"); tmp.width = 600; tmp.height = 1000;
  bean(tmp.getContext("2d")!, tmp, RAKA, 21, { ...pose, mode: "sit" });
  // headboard behind
  g.beginPath(); g.roundRect(70, 330, 860, 340, 40); fs(g, home ? "#6f8fc8" : "#8c6a45", 11);
  if (!home) for (let i = 0; i < 6; i++) ln(g, [[120 + i * 150, 345], [120 + i * 150, 650]], 6, "#6d4f31");
  ell(g, 500, 470, 150, 44, "#fbfaf3", 8);
  g.drawImage(tmp, 200, -330);
  // blanket + mattress + frame in front
  g.beginPath(); g.moveTo(70, 640); g.quadraticCurveTo(500, 560, 930, 640); g.lineTo(930, 720); g.lineTo(70, 720); g.closePath(); fs(g, home ? "#f2c14e" : "#5d9a3a", 11);
  if (home) for (let i = 0; i < 7; i++) ell(g, 140 + i * 120, 670, 18, 18, "#e8853b", 0);
  else for (let i = 0; i < 9; i++) ln(g, [[110 + i * 95, 610 - Math.sin(i) * 8], [130 + i * 95, 715]], 6, "#3f7a2a");
  g.beginPath(); g.rect(50, 715, 900, 60); fs(g, home ? "#3b5ba5" : "#6d4f31", 11);
  for (const x of [70, 900]) { g.beginPath(); g.rect(x, 770, 34, 50); fs(g, INK, 0); }
}

export function drawCard(c: HTMLCanvasElement, kind: string, pose: Pose) {
  const g = c.getContext("2d")!; g.clearRect(0, 0, c.width, c.height);
  if (kind === "raka") bean(g, c, RAKA, 21, pose);
  else if (kind === "sci") bean(g, c, SCI, 33, pose, true);
  else if (kind === "tor") tor(g, pose);
  else if (kind === "hadi") hadi(g, pose);
  else if (kind === "moon") moon(g, pose);
  else if (kind === "longneck") longneck(g, pose);
  else if (kind === "bed") bed(g, c, pose, false);
  else if (kind === "bedHome") bed(g, c, pose, true);
}
export { FONT };
