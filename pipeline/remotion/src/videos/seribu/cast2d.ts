// Seribu cast drawn with the skill's own 2D character code (toon.ts bodyFront) on 600x1000 design cards, soles at
// y = 975, plus our small props drawn in front of the chest. Expressions map onto the skill's Expr set.
import { Pen, bodyFront, headBlob, Outfit, Expr, INK } from "./toon";

const RAKA: Outfit = { jacket: "#f2c14e", pants: "#3b5ba5", boots: "#5a3b2a", hat: "hair", hair: "#6b4a32" };
export const OUTFITS: Record<string, { o: Outfit; seed: number }> = {
  raka: { o: RAKA, seed: 21 },
  rich: { o: { jacket: "#2a2f45", pants: "#2a2f45", boots: INK, hat: "hair", hair: "#6b4a32", buttons: "#e8c45a", build: "stout" }, seed: 21 },
  kakek: { o: { ...RAKA, hair: "#e9e6e0", moustache: "#e9e6e0", skin: "#ecd0b6" }, seed: 27 },
  ibu: { o: { jacket: "#c4508a", pants: "#3b3f52", boots: "#5a3b2a", hat: "hijab", cap: "#2f7d6e", dress: "#c4508a", skin: "#f5c9a0" }, seed: 23 },
  sales: { o: { jacket: "#f4f4f4", pants: "#2a2f45", boots: INK, hat: "hair", hair: INK, buttons: "#c7343a" }, seed: 25 },
};
const EXPR: Record<string, Expr> = { happy: "grin", smug: "smile", shock: "shock", angry: "stern", neutral: "neutral", laugh: "laugh" };

export type Pose = { expr?: string; arms?: string; prop?: string | null; blink?: boolean; step?: number; wave?: number };

const ell = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill: string, lw = 7) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); };

export function drawCard(c: HTMLCanvasElement, kind: string, pose: Pose) {
  const g = c.getContext("2d")!; g.clearRect(0, 0, c.width, c.height);
  const { o, seed } = OUTFITS[kind];
  const arms = pose.arms || "down";
  const wave = arms === "wave" ? 0.5 + 0.5 * (pose.wave ?? 0) : arms === "up" ? 1 : undefined;
  const p = new Pen(g);
  bodyFront(p, o, { mode: pose.step ? "stroll" : "stand", phase: pose.step ? (pose.step + 1) / 4 : 0, expr: EXPR[pose.expr || "neutral"] ?? "neutral", blink: !!pose.blink, seed, wave });
  // chest position for props (same proportions as bodyFront's adult build)
  const H = headBlob(seed, o.build === "stout" ? 118 : 118, 0), HH = 2 * H.b;
  const legs = o.build === "stout" ? 1.32 : 1.4, torso = o.build === "stout" ? 1.15 : 1.1;
  const torsoBot = 975 - legs * HH, chin = torsoBot - torso * HH, cy = chin + 0.5 * torso * HH, cx = 300;
  const pr = pose.prop;
  if (pr === "coin") { ell(g, cx, cy, 44, 44, "#c9ced6"); ell(g, cx, cy, 27, 27, "#e3b341", 5); g.fillStyle = "#6a4a0a"; g.font = "900 22px DejaVu Sans"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("1000", cx, cy + 1); }
  if (pr === "tahu") { g.beginPath(); g.moveTo(cx - 70, cy + 40); g.lineTo(cx, cy - 45); g.lineTo(cx + 70, cy + 40); g.closePath(); g.fillStyle = "#b8742e"; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.fillStyle = "#7fb04a"; g.fillRect(cx - 26, cy + 8, 52, 12); }
  if (pr === "nasi") { g.beginPath(); g.moveTo(cx - 100, cy - 5); g.lineTo(cx + 100, cy - 5); g.lineTo(cx + 75, cy + 70); g.lineTo(cx - 75, cy + 70); g.closePath(); g.fillStyle = "#a8c97a"; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); ell(g, cx, cy - 8, 90, 38, "#fbfaf3", 6); ell(g, cx + 30, cy - 18, 26, 18, "#ffffff", 4); g.beginPath(); g.arc(cx + 30, cy - 18, 11, 0, 7); g.fillStyle = "#f2b51e"; g.fill(); }
  if (pr === "cash") for (let i = 0; i < 5; i++) { g.save(); g.translate(cx + (i - 2) * 24, cy + 10); g.rotate((i - 2) * 0.22); g.beginPath(); g.rect(-42, -85, 84, 145); g.fillStyle = i % 2 ? "#e8826b" : "#ec7aa0"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.arc(0, -15, 22, 0, 7); g.fill(); g.restore(); }
  if (pr === "cane") { g.lineCap = "round"; g.strokeStyle = "#6b4a2e"; g.lineWidth = 12; g.beginPath(); g.moveTo(cx + 120, torsoBot - 10); g.lineTo(cx + 135, 960); g.stroke(); g.beginPath(); g.moveTo(cx + 120, torsoBot - 10); g.quadraticCurveTo(cx + 100, torsoBot - 40, cx + 85, torsoBot - 15); g.stroke(); }
}
