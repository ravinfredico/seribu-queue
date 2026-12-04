// "In This Town: F Tier" sets, built with the skill's world machinery (build.ts Batch / house / prop / lam two-tone
// materials, paint.ts HD painted textures, sight-line culling) in the comic-book 3D toon style: punchy primaries, bold
// world ink, halftone dots in the shade (shade.ts), painted surfaces everywhere.
// Exterior (one town, ground y = 0):
//   street   z -40..75 along x = 0: asphalt with dashes, kerbs, sidewalks, lawns, picket fences, gabled houses,
//            lamp posts, mailboxes, hydrants, trees, hedges, parked bikes, the school bus (Theo)
//   school   facade at z = -52, gate at z = -48.5, the Power Ranking board left of the gate (BOARD)
//   play     playground east of the school: rubber surface with cracks (Queen Pip's crack), swings (two ropes each),
//            slide, the big seesaw (the "You see" scale), climbing frame, fence
//   shed     bike shed behind the playground, bikes, the thumbs-up anthill (clue 4)
//   square   Hero Day square at z 96: cobbles, clock tower (z 112) with the stone hero statue, stage, stalls, bunting,
//            balloons, benches, lamp posts, drains, shops around it
// Interiors (far away, x 1000+): cafe (floating S-tier table, bins, wall crack), hall (lockers), class (Raka's desk)
import * as THREE from "three";
import { Batch, quad, tri, house, prop, lam, V, Kit, Ray, setSight, blocked } from "./build";
import { ctex, rep, rng, grassHD, cobbleHD, stoneHD, roofHD, brick, facadeHD, planksHD, beamHD } from "./paint";
import { twoTone } from "./shade";
import { NOINK } from "./ink";

export type V3 = [number, number, number];
export const BOARD: V3 = [-8.5, 0, -47];      // board centre at ground, face toward +z
export const PLAY_CRACK: V3 = [28, 0, -45];   // Queen Pip's crack in the playground
export const SEESAW: V3 = [35, 0, -55];
export const SHED: V3 = [31, 0, -71];
export const ANTHILL: V3 = [31, 0, -65.5];
export const BUS: V3 = [2.2, 0, 16];
export const SQUARE: V3 = [0, 0, 96];
export const TOWER: V3 = [0, 0, 113];
export const TOWER_H = 16;
export const STAGE: V3 = [10, 0, 99];
export const CAFE: V3 = [1000, 0, 0];
export const FLOAT_T: V3 = [999, 4.1, -3.5];
export const BINS: V3 = [1010.6, 0, 6.6];
export const SEAT: V3 = [1008.4, 0, 6.0];
export const WALL_CRACK: V3 = [1012.95, 0, 7.4];
export const HALL: V3 = [1100, 0, 0];
export const CLASSR: V3 = [1200, 0, 0];
export const DESK: V3 = [1197.6, 0, -1.4];
export const DESK_TOP = 0.76;

const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) =>
  quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const M4 = (x: number, y: number, z: number, ry = 0, s: V3 = [1, 1, 1]) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(...s));
const UB = new THREE.BoxGeometry(1, 1, 1);
const ub = (b: Batch, m: THREE.Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
  b.add(UB, m, M4((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0, [x1 - x0, y1 - y0, z1 - z0]));
const col = (c: string) => lam("c" + c, () => ({ color: c }));
const cyl = (b: Batch, m: THREE.Material, x: number, y: number, z: number, r0: number, r1: number, h: number, seg = 16) =>
  b.add(new THREE.CylinderGeometry(r0, r1, h, seg), m, M4(x, y + h / 2, z));

// ---------------- painted textures (textures.md: flat colour fields + thin painted seams, never flat colour) ----------------
const U = (r: () => number, a: number, c: number) => a + (c - a) * r();
const asphalt = () => ctex("asphaltFT", 1024, 1024, (g, r) => {
  g.fillStyle = "#59617a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 40; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(20,20,40,0.07)"; g.beginPath(); g.ellipse(U(r, 0, 1024), U(r, 0, 1024), U(r, 40, 160), U(r, 20, 80), r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.12)"; g.fillRect(U(r, 0, 1024), U(r, 0, 1024), 3, 3); }
  for (let i = 0; i < 5; i++) { let x = U(r, 0, 1024), y = U(r, 0, 1024); g.strokeStyle = "rgba(30,25,40,0.5)"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += U(r, -40, 40); y += U(r, 10, 50); g.lineTo(x, y); } g.stroke(); }
});
const roadMarks = () => ctex("roadMarksFT", 256, 1024, (g) => {
  g.fillStyle = "#59617a"; g.fillRect(0, 0, 256, 1024);
  g.fillStyle = "#ffd23f"; g.fillRect(118, 0, 20, 520); // centre dash (12 m period at repeat)
  g.fillStyle = "rgba(255,255,255,.08)"; for (let i = 0; i < 300; i++) g.fillRect((i * 97) % 256, (i * 211) % 1024, 3, 3);
});
const paving = (key: string, base: string, seam: string, n = 8) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = seam; g.fillRect(0, 0, 1024, 1024);
  const c = 1024 / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const v = U(r, -0.06, 0.06); const cc = new THREE.Color(base).offsetHSL(0, 0, v);
    g.fillStyle = "#" + cc.getHexString(); g.fillRect(x * c + 3, y * c + 3, c - 6, c - 6);
    g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(x * c + 6, y * c + 6, c - 12, 4);
  }
});
const rubber = () => ctex("rubberFT", 1024, 1024, (g, r) => {
  g.fillStyle = "#d9533f"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2500; i++) { g.fillStyle = ["rgba(255,255,255,.12)", "rgba(80,20,20,.16)", "rgba(255,210,63,.18)"][i % 3]; g.fillRect(U(r, 0, 1024), U(r, 0, 1024), 3, 3); }
  g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 10; g.beginPath(); g.arc(512, 512, 300, 0, 7); g.stroke(); // hopscotch ring
  for (let i = 0; i < 6; i++) { g.strokeStyle = "#ffffff"; g.lineWidth = 8; g.strokeRect(60 + (i % 2) * 90, 60 + i * 80, 90, 80); }
});
const crackOverlay = () => ctex("crackFT", 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512);
  const seg = (x: number, y: number, n: number, w: number) => { g.strokeStyle = "rgba(30,20,30,0.95)"; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < n; k++) { x += U(r, -40, 40); y += U(r, 18, 46); g.lineTo(x, y); } g.stroke(); };
  seg(256, 10, 10, 9); seg(250, 200, 5, 6); seg(270, 320, 4, 5);
  g.fillStyle = "#1a1418"; g.beginPath(); g.ellipse(262, 262, 26, 16, 0.3, 0, 7); g.fill(); // the ant hole
});
const tilesChecker = (a: string, c: string, key: string) => ctex(key, 1024, 1024, (g, r) => {
  const n = 8, s = 1024 / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = (x + y) % 2 ? a : c; g.fillRect(x * s, y * s, s, s); g.fillStyle = "rgba(0,0,0,.05)"; g.fillRect(x * s + U(r, 10, 60), y * s + U(r, 10, 60), U(r, 20, 50), 4); }
  g.fillStyle = "rgba(40,30,40,.35)"; for (let i = 0; i <= n; i++) { g.fillRect(i * s - 2, 0, 4, 1024); g.fillRect(0, i * s - 2, 1024, 4); }
});
const wallPaint = (base: string, key: string, stripe?: string) => ctex(key, 1024, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 30; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.05)"; g.beginPath(); g.ellipse(U(r, 0, 1024), U(r, 0, 512), U(r, 30, 120), U(r, 20, 60), 0, 0, 7); g.fill(); }
  if (stripe) { g.fillStyle = stripe; g.fillRect(0, 330, 1024, 40); g.fillStyle = "rgba(40,30,40,.4)"; g.fillRect(0, 328, 1024, 3); g.fillRect(0, 370, 1024, 3); }
  g.fillStyle = "rgba(40,30,40,.35)"; g.fillRect(0, 500, 1024, 12);
});
const lockerTex = (c: string) => ctex("locker" + c, 256, 1024, (g) => {
  g.fillStyle = c; g.fillRect(0, 0, 256, 1024);
  g.strokeStyle = "rgba(30,20,40,.7)"; g.lineWidth = 6; g.strokeRect(8, 8, 240, 1008);
  for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(30,20,40,.55)"; g.fillRect(70, 70 + i * 22, 116, 8); }
  g.fillStyle = "#e9e9ef"; g.fillRect(200, 470, 22, 70); g.strokeRect(200, 470, 22, 70);
  g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(20, 20, 14, 980);
});
const woodTex = () => ctex("woodFT", 512, 512, (g, r) => {
  g.fillStyle = "#d9a066"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(120,70,30,${0.08 + (i % 3) * 0.04})`; g.fillRect(0, i * 64, 512, 64); g.fillStyle = "rgba(90,50,20,.7)"; g.fillRect(0, i * 64, 512, 3); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(120,70,30,.25)"; g.lineWidth = 2; g.beginPath(); const y = U(r, 0, 512); g.moveTo(0, y); g.bezierCurveTo(170, y + U(r, -8, 8), 340, y + U(r, -8, 8), 512, y); g.stroke(); }
});
const sandTex = () => ctex("sandFT", 512, 512, (g, r) => {
  g.fillStyle = "#c98f55"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { g.fillStyle = ["rgba(255,230,180,.35)", "rgba(110,60,25,.35)", "rgba(60,30,15,.45)"][i % 3]; const s = U(r, 2, 5); g.fillRect(U(r, 0, 512), U(r, 0, 512), s, s); }
});
const metalTex = (c: string) => ctex("metal" + c, 256, 256, (g) => { g.fillStyle = c; g.fillRect(0, 0, 256, 256); g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(0, 30, 256, 18); g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(0, 200, 256, 30); });
const awningTex = (a: string, c: string) => ctex("awn" + a + c, 512, 256, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : c; g.fillRect(i * 64, 0, 64, 256); } g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(0, 200, 512, 56); g.fillStyle = "rgba(40,30,40,.6)"; for (let i = 0; i <= 8; i++) g.fillRect(i * 64 - 1, 0, 2, 256); });
const posterTex = (seed: number) => ctex("poster" + seed, 256, 360, (g, r) => {
  const pal = ["#ffd23f", "#e8432e", "#2f5fb3", "#22b3c7", "#3fae49", "#7b3fb5"];
  g.fillStyle = pal[seed % 6]; g.fillRect(0, 0, 256, 360);
  for (let i = 0; i < 20; i++) for (let j = 0; j < 28; j++) { g.fillStyle = "rgba(0,0,0,.12)"; g.beginPath(); g.arc(i * 14 + (j % 2) * 7, j * 14, 2 + (i / 20) * 3, 0, 7); g.fill(); }
  // a comic hero silhouette (lightning bolt or star), no text
  g.fillStyle = pal[(seed + 2) % 6]; g.strokeStyle = "#1e1720"; g.lineWidth = 8;
  g.beginPath(); if (seed % 2) { g.moveTo(140, 30); g.lineTo(70, 190); g.lineTo(125, 190); g.lineTo(100, 330); g.lineTo(190, 150); g.lineTo(135, 150); g.lineTo(170, 30); } else { for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? 50 : 120; g.lineTo(128 + Math.cos(a) * rr, 180 + Math.sin(a) * rr); } }
  g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = "#ffffff"; g.lineWidth = 10; g.strokeRect(10, 10, 236, 340); void r;
});
const windowTex = () => ctex("winFT", 256, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#8fd0ff"); gr.addColorStop(1, "#d9f0ff"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.moveTo(30, 256); g.lineTo(120, 0); g.lineTo(160, 0); g.lineTo(70, 256); g.fill();
  g.fillStyle = "#f3efe4"; g.fillRect(0, 0, 256, 14); g.fillRect(0, 242, 256, 14); g.fillRect(0, 0, 14, 256); g.fillRect(242, 0, 14, 256); g.fillRect(121, 0, 14, 256); g.fillRect(0, 121, 256, 14);
});
const chalkTex = () => ctex("chalkFT", 1024, 512, (g) => {
  g.fillStyle = "#2f5a48"; g.fillRect(0, 0, 1024, 512); g.fillStyle = "rgba(255,255,255,.05)"; for (let i = 0; i < 30; i++) g.fillRect(i * 37 % 1024, (i * 91) % 512, 120, 30);
  g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 7; g.lineCap = "round";
  // chalk doodles: a lightning bolt, a cape figure, a star, a little ant
  g.beginPath(); g.moveTo(140, 80); g.lineTo(90, 220); g.lineTo(140, 220); g.lineTo(110, 380); g.lineTo(210, 180); g.lineTo(160, 180); g.lineTo(200, 80); g.closePath(); g.stroke();
  g.beginPath(); g.arc(520, 140, 40, 0, 7); g.stroke(); g.beginPath(); g.moveTo(520, 180); g.lineTo(520, 320); g.moveTo(520, 220); g.lineTo(460, 280); g.moveTo(520, 220); g.lineTo(580, 270); g.moveTo(520, 320); g.lineTo(480, 400); g.moveTo(520, 320); g.lineTo(560, 400); g.stroke();
  g.beginPath(); g.moveTo(500, 190); g.quadraticCurveTo(420, 300, 440, 380); g.stroke();
  for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? 30 : 70; if (k) g.lineTo(820 + Math.cos(a) * rr, 200 + Math.sin(a) * rr); else { g.beginPath(); g.moveTo(820 + Math.cos(a) * rr, 200 + Math.sin(a) * rr); } } g.closePath(); g.stroke();
  for (const [x, rr] of [[760, 16], [790, 12], [815, 20]]) { g.beginPath(); g.arc(x, 420, rr, 0, 7); g.stroke(); }
});
const leafWall = () => ctex("hedgeWallFT", 512, 256, (g, r) => { g.fillStyle = "#4c9a37"; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 300; i++) { g.fillStyle = r() > 0.5 ? "rgba(160,220,100,.35)" : "rgba(20,70,30,.35)"; g.beginPath(); g.arc(U(r, 0, 512), U(r, 0, 256), U(r, 6, 16), 0, 7); g.fill(); } });

// ---------------- the Power Ranking board (unlit painted face, readable in any light) ----------------
const RANKS = ["S", "A", "B", "C", "D", "F"], RCOL = ["#ffd23f", "#e8432e", "#2f5fb3", "#22b3c7", "#3fae49", "#9a8f9e"];
export const boardTex = (stage: number) => ctex("board" + stage, 700, 940, (g) => {
  g.fillStyle = "#1e2b52"; g.fillRect(0, 0, 700, 940);
  for (let i = 0; i < 50; i++) for (let j = 0; j < 68; j++) { g.fillStyle = "rgba(255,255,255,.035)"; g.beginPath(); g.arc(i * 14 + (j % 2) * 7, j * 14, 3, 0, 7); g.fill(); }
  g.strokeStyle = "#ffd23f"; g.lineWidth = 12; g.strokeRect(14, 14, 672, 912);
  // header: a lightning star emblem
  g.fillStyle = "#ffd23f"; g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? 26 : 58; g.lineTo(350 + Math.cos(a) * rr, 80 + Math.sin(a) * rr); } g.closePath(); g.fill();
  g.font = "900 54px DejaVu Sans, Arial, sans-serif"; g.textBaseline = "middle";
  if (stage >= 100) { // "You see": the board becomes a counter
    const k = stage - 100, digits = "20000000000000000", shown = digits.slice(0, Math.max(1, Math.round((k / 10) * digits.length)));
    const s = shown.padEnd(17, "0").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    g.fillStyle = "#ffffff"; g.font = "900 62px DejaVu Sans Mono, monospace"; g.textAlign = "center";
    const half = s.length > 12 ? [s.slice(0, s.indexOf(",", 8) + 1), s.slice(s.indexOf(",", 8) + 1)] : [s, ""];
    g.fillText(half[0], 350, 330); g.fillText(half[1], 350, 420);
    // ant icon row
    for (let i = 0; i < 6; i++) { const x = 130 + i * 88, y = 600; g.fillStyle = "#ffffff"; for (const [dx, rr] of [[-22, 12], [0, 9], [22, 16]]) { g.beginPath(); g.arc(x + dx, y, rr, 0, 7); g.fill(); } }
    g.fillStyle = "#ffd23f"; g.font = "900 70px DejaVu Sans, Arial, sans-serif"; g.fillText("= 1", 350, 760); g.font = "900 46px DejaVu Sans, Arial, sans-serif"; g.fillText("2,500,000 : 1", 350, 850);
    return;
  }
  // rows: rank letter tile + name bar (no words, little portrait dots) + rank number
  const rows = 6;
  for (let i = 0; i < rows; i++) {
    const y = 190 + i * 118;
    g.fillStyle = RCOL[i]; g.fillRect(40, y, 96, 96); g.strokeStyle = "#1e1720"; g.lineWidth = 5; g.strokeRect(40, y, 96, 96);
    g.fillStyle = i === 5 ? "#ffffff" : "#1e1720"; g.textAlign = "center"; g.fillText(RANKS[i], 88, y + 50);
    const me = i === 5;
    g.fillStyle = me ? (stage === 2 ? "#fff6c2" : "#ffffff") : "rgba(255,255,255,.88)"; g.fillRect(156, y + 8, 380, 80);
    g.fillStyle = me ? "#c98c5e" : ["#f5c9a0", "#ecd0b6", "#8d5a3c", "#ffe2c2", "#c99067"][i]; g.beginPath(); g.arc(196, y + 48, 26, 0, 7); g.fill();
    g.fillStyle = "#1e1720"; for (let k = 0; k < 6; k++) g.fillRect(240 + k * 44, y + 40, 32, 14);
    g.textAlign = "right"; g.fillStyle = me ? "#ffd23f" : "#ffffff"; g.font = "900 44px DejaVu Sans, Arial, sans-serif";
    g.fillText(me ? "412" : String([1, 9, 53, 140, 266][i]), 660, y + 50); g.font = "900 54px DejaVu Sans, Arial, sans-serif";
  }
  // "of 412" plate at the bottom
  g.fillStyle = "#ffffff"; g.font = "900 40px DejaVu Sans, Arial, sans-serif"; g.textAlign = "center"; g.fillText("412 / 412", 350, 900);
  if (stage === 2) { g.strokeStyle = "#ffd23f"; g.lineWidth = 9; g.strokeRect(32, 190 + 5 * 118 - 8, 640, 112); }
});

// ---------------- props ----------------
const lampPost = (b: Batch, x: number, z: number) => {
  const m = col("#2b2d42"); cyl(b, m, x, 0, z, 0.09, 0.12, 4.2, 10);
  b.add(new THREE.SphereGeometry(0.34, 16, 12), lam("lampGlass", () => ({ color: "#fff3c4", emissive: "#fff0b0", emissiveIntensity: 0.25 })), M4(x, 4.45, z));
  cyl(b, m, x, 4.15, z, 0.22, 0.16, 0.14, 12);
};
const hydrant = (b: Batch, x: number, z: number) => { const m = col("#e8432e"); cyl(b, m, x, 0, z, 0.17, 0.2, 0.6, 12); b.add(new THREE.SphereGeometry(0.18, 12, 8), m, M4(x, 0.62, z)); b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 8).rotateZ(Math.PI / 2), col("#ffd23f"), M4(x, 0.42, z)); };
const mailbox = (b: Batch, x: number, z: number, c: string) => { cyl(b, col("#6e4b33"), x, 0, z, 0.05, 0.05, 1.0, 8); ub(b, col(c), x - 0.18, x + 0.18, 1.0, 1.3, z - 0.3, z + 0.3); ub(b, col("#e8432e"), x + 0.18, x + 0.2, 1.15, 1.45, z - 0.05, z + 0.02); };
const fence = (b: Batch, x0: number, z0: number, x1: number, z1: number, c = "#f3efe4") => {
  const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.32)), m = col(c);
  for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; ub(b, m, x - 0.05, x + 0.05, 0, 0.95, z - 0.05, z + 0.05); b.add(new THREE.ConeGeometry(0.07, 0.14, 4), m, M4(x, 1.0, z, Math.PI / 4)); }
  const a = Math.atan2(x1 - x0, z1 - z0), L = Math.hypot(x1 - x0, z1 - z0);
  for (const y of [0.3, 0.7]) b.add(UB, m, M4((x0 + x1) / 2, y, (z0 + z1) / 2, a, [0.04, 0.08, L]));
};
const bike = (b: Batch, x: number, z: number, yaw: number, c: string) => {
  const m = col("#2b2d42"), fr = col(c);
  for (const s of [-0.48, 0.48]) b.add(new THREE.TorusGeometry(0.33, 0.04, 6, 20), m, M4(x + Math.sin(yaw) * s, 0.36, z + Math.cos(yaw) * s, yaw + Math.PI / 2));
  b.add(UB, fr, M4(x, 0.6, z, yaw, [0.05, 0.06, 0.95])); b.add(UB, fr, M4(x, 0.82, z, yaw, [0.05, 0.4, 0.05])); b.add(UB, m, M4(x + Math.sin(yaw) * 0.42, 0.98, z + Math.cos(yaw) * 0.42, yaw + Math.PI / 2, [0.05, 0.05, 0.5]));
};
const bench = (b: Batch, x: number, z: number, yaw: number) => {
  const w = lam("benchWood", () => ({ map: woodTex() })), m = col("#2b2d42");
  for (const dz of [-0.16, 0, 0.16]) b.add(UB, w, M4(x + Math.cos(yaw) * dz, 0.46, z - Math.sin(yaw) * dz, yaw, [1.8, 0.05, 0.13]));
  b.add(UB, w, M4(x + Math.cos(yaw) * -0.26, 0.78, z - Math.sin(yaw) * -0.26, yaw, [1.8, 0.28, 0.05]));
  for (const s of [-0.8, 0.8]) b.add(UB, m, M4(x + Math.sin(yaw) * 0 + Math.cos(yaw) * 0 + Math.cos(yaw + Math.PI / 2) * s, 0.23, z - Math.sin(yaw + Math.PI / 2) * s, yaw, [0.06, 0.46, 0.4]));
};
const stall = (b: Batch, x: number, z: number, yaw: number, a: string, c: string) => {
  const w = lam("stallWood", () => ({ map: woodTex() }));
  const R = (dx: number, dz: number) => [x + Math.cos(yaw) * dx + Math.sin(yaw) * dz, z - Math.sin(yaw) * dx + Math.cos(yaw) * dz] as const;
  const [cx, cz] = R(0, 0); b.add(UB, w, M4(cx, 0.5, cz, yaw, [2.4, 1.0, 1.0]));
  for (const [dx, dz] of [[-1.15, -0.45], [1.15, -0.45], [-1.15, 0.45], [1.15, 0.45]]) { const [px, pz] = R(dx, dz); cyl(b, col("#6e4b33"), px, 0, pz, 0.05, 0.05, 2.4, 8); }
  const [ax, az] = R(0, 0.2); b.add(new THREE.PlaneGeometry(2.7, 1.4).rotateX(-Math.PI / 2 + 0.35), lam("awn" + a + c, () => ({ map: awningTex(a, c), side: THREE.DoubleSide })), M4(ax, 2.5, az, yaw));
  for (let i = 0; i < 6; i++) { const [px, pz] = R(-0.9 + i * 0.36, 0.25); b.add(new THREE.SphereGeometry(0.13, 10, 8), col(["#e8432e", "#ffd23f", "#3fae49", "#ef8a52"][i % 4]), M4(px, 1.12, pz)); }
};
const balloons = (b: Batch, x: number, y: number, z: number, seed: number) => {
  const r = rng(seed);
  for (let i = 0; i < 5; i++) { const bx = x + U(r, -0.5, 0.5), by = y + U(r, 0, 0.8), bz = z + U(r, -0.4, 0.4); b.add(new THREE.SphereGeometry(0.32, 14, 10).scale(1, 1.2, 1), col(["#e8432e", "#ffd23f", "#2f5fb3", "#22b3c7", "#7b3fb5"][i]), M4(bx, by, bz)); b.add(new THREE.CylinderGeometry(0.008, 0.008, by - 1.0, 4), col("#f3efe4"), M4((bx + x) / 2, (by + 1.0) / 2, (bz + z) / 2)); }
};
const tree = (b: Batch, kit: Kit, x: number, z: number, h: number, kind = "tree_oak") => prop(b, kit, kind, x, 0, z, h, x * 3.1 + z);

// ---------------- the stone hero statue (a prop, not a character: carved in 3D, stone texture) ----------------
export const buildStatue = () => {
  const g = new THREE.Group(), b = new Batch();
  const st = lam("statueStone", () => ({ map: stoneHD("statueHD", ["#ecdcbc", "#e3d1ae", "#f2e4c8", "#dccaa6"], "#b8a27e") }));
  const cape = lam("statueCape", () => ({ map: stoneHD("statueCapeHD", ["#d9c4a0", "#cfb994", "#e0ccaa", "#c8b18a"], "#a88f68") }));
  ub(b, st, -1.6, 1.6, 0, 0.8, -1.6, 1.6); // plinth
  ub(b, st, -1.3, 1.3, 0.8, 1.1, -1.3, 1.3);
  for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(0.32, 0.38, 2.1, 12), st, M4(s * 0.45, 2.15, 0)); b.add(UB, st, M4(s * 0.45, 1.2, 0.15, 0, [0.55, 0.22, 0.9])); } // legs, boots
  b.add(new THREE.CylinderGeometry(0.85, 0.6, 2.0, 14), st, M4(0, 4.1, 0)); // torso
  b.add(new THREE.SphereGeometry(0.62, 16, 12), st, M4(0, 5.55, 0.05)); // head
  b.add(new THREE.SphereGeometry(0.64, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2.2), st, M4(0, 5.6, 0)); // hair cap
  b.add(new THREE.CylinderGeometry(0.22, 0.26, 1.8, 10), st, new THREE.Matrix4().compose(V(-1.1, 4.9, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.55)), V(1, 1, 1))); // raised arm
  b.add(new THREE.SphereGeometry(0.34, 12, 10), st, M4(-1.6, 5.75, 0)); // fist
  b.add(new THREE.CylinderGeometry(0.22, 0.26, 1.6, 10), st, new THREE.Matrix4().compose(V(1.0, 3.6, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.35)), V(1, 1, 1))); // arm on hip
  // flowing cape behind (curved plate)
  const cg = new THREE.CylinderGeometry(1.25, 1.9, 3.8, 18, 4, true, Math.PI * 0.55, Math.PI * 0.9); cg.translate(0, 3.0, -0.25);
  b.add(cg, cape);
  b.add(new THREE.TorusGeometry(0.5, 0.12, 8, 5, Math.PI * 2), st, M4(0, 4.3, 0.62)); // star emblem ring
  b.build(g);
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.matrixAutoUpdate = true; } });
  return g;
};

// ---------------- the school bus (Theo's) ----------------
export const buildBus = () => {
  const g = new THREE.Group(), b = new Batch();
  const body = lam("busBody", () => ({ map: ctex("busTex", 1024, 256, (gg) => { gg.fillStyle = "#ffc21a"; gg.fillRect(0, 0, 1024, 256); gg.fillStyle = "#1e1720"; gg.fillRect(0, 150, 1024, 14); gg.fillRect(0, 196, 1024, 10); for (let i = 0; i < 7; i++) { gg.fillStyle = "#9fd8ff"; gg.fillRect(60 + i * 132, 30, 100, 90); gg.fillStyle = "rgba(255,255,255,.5)"; gg.fillRect(70 + i * 132, 36, 18, 78); gg.strokeStyle = "#1e1720"; gg.lineWidth = 6; gg.strokeRect(60 + i * 132, 30, 100, 90); } gg.fillStyle = "rgba(0,0,0,.08)"; gg.fillRect(0, 210, 1024, 46); }) }));
  ub(b, body, -1.25, 1.25, 0.55, 3.0, -4.6, 4.6);
  b.add(UB, body, M4(0, 1.3, 5.2, 0, [2.4, 1.5, 1.3]));
  ub(b, col("#2b2d42"), -1.3, 1.3, 0.45, 0.62, -4.7, 5.9);
  b.add(UB, col("#f3efe4"), M4(0, 3.04, 0, 0, [2.3, 0.1, 9.0]));
  for (const s of [-1, 1]) { b.add(UB, col("#e8432e"), M4(s * 0.8, 1.55, 5.86, 0, [0.3, 0.2, 0.05])); b.add(new THREE.SphereGeometry(0.15, 10, 8), col("#fff3c4"), M4(s * 0.85, 1.2, 5.88)); }
  b.build(g);
  const wheels: THREE.Mesh[] = [];
  for (const [x, z] of [[-1.2, -3.2], [1.2, -3.2], [-1.2, 3.6], [1.2, 3.6]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.42, 20).rotateZ(Math.PI / 2), col("#1e1720"));
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.44, 12).rotateZ(Math.PI / 2), col("#c9ccd2"));
    w.position.set(x, 0.55, z); hub.position.copy(w.position); w.castShadow = true; g.add(w, hub); wheels.push(w);
  }
  wheels[2].scale.set(1, 0.72, 1.18); wheels[2].position.y = 0.42; // the flat tyre (front left, toward the lens)
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.matrixAutoUpdate = true; } });
  return g;
};

// ---------------- the thumbs-up anthill (sand mound) ----------------
const anthill = (b: Batch) => {
  const s = lam("sandHD", () => ({ map: rep(sandTex(), 2, 2) }));
  const [x, , z] = ANTHILL;
  b.add(new THREE.SphereGeometry(1, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2), s, M4(x, 0, z, 0, [1.25, 0.5, 0.95])); // base mound
  b.add(new THREE.SphereGeometry(1, 20, 14), s, M4(x, 0.42, z, 0, [0.72, 0.42, 0.55])); // fist
  for (let i = 0; i < 4; i++) b.add(new THREE.SphereGeometry(1, 12, 10), s, M4(x + 0.42, 0.28 + i * 0.13, z + 0.3, 0, [0.2, 0.09, 0.22])); // curled fingers
  b.add(new THREE.CapsuleGeometry(0.17, 0.62, 6, 12), s, new THREE.Matrix4().compose(V(x - 0.18, 1.0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.12)), V(1, 1, 1))); // the thumb
  b.add(new THREE.CircleGeometry(0.07, 12).rotateX(-Math.PI / 2), col("#1a1418"), M4(x + 0.2, 0.51, z + 0.05)); // entrance
};

/** interior ceiling: painted acoustic tiles, never casts a shadow (the sun still reaches the room, cartoon cheat) */
const ceiling = (grp: THREE.Group, x0: number, x1: number, z0: number, z1: number, y: number, c: string) => {
  const m = new THREE.Mesh(quad(V(x0, y, z0), V(x1, y, z0), V(x1, y, z1), V(x0, y, z1), (x1 - x0) / 2, (z1 - z0) / 2), lam("ceil" + c, () => ({ map: paving("ceilT", c, "#d9cbb4", 4) })));
  m.castShadow = false; m.receiveShadow = false; grp.add(m);
};
/** everything built once; the world shows the group of the active set */
export type Sets = { out: THREE.Group; cafe: THREE.Group; hall: THREE.Group; class: THREE.Group; statue: THREE.Group; bus: THREE.Group;
  boardFace: THREE.Mesh; floatTable: THREE.Group; pencil: THREE.Group; trays: THREE.Group; seesaw: THREE.Group; crumbs: THREE.Group };

export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]): Sets => {
  setSight(rays);
  const out = new THREE.Group(), cafe = new THREE.Group(), hall = new THREE.Group(), cls = new THREE.Group();
  root.add(out, cafe, hall, cls);
  const r = rng(5);
  // ================= exterior =================
  let b = new Batch();
  const grassM = lam("grassHD", () => ({ map: rep(grassHD(), 1, 1) }));
  b.add(quadUp(-600, 600, -600, 600, 300, 300, -0.02), grassM);
  const road = lam("roadFT", () => ({ map: roadMarks() })), asph = lam("asphFT", () => ({ map: asphalt() }));
  b.add(quadUp(-4, 4, -46, 74, 1, 10, 0.0), road);
  b.add(quadUp(-60, 60, -50, -44.5, 15, 1.4, 0.0), asph); // cross street in front of the school
  const walk = lam("walkFT", () => ({ map: paving("walkFT", "#e9dfcc", "#a89a86", 8) }));
  for (const s of [-1, 1]) { b.add(quadUp(s < 0 ? -6.6 : 4.2, s < 0 ? -4.2 : 6.6, -44.5, 74, 0.6, 30, 0.12), walk); ub(b, col("#d9d0c0"), s < 0 ? -4.3 : 4.0, s < 0 ? -4.0 : 4.3, 0, 0.14, -44.5, 74); }
  // houses along the street (fronts face the street), lawns, fences, mailboxes, hydrants, lamps, trees
  let k = 0;
  for (const s of [-1, 1]) {
    let z = -38;
    while (z < 66) {
      const w = [8, 9, 10][k % 3], h = [5.6, 7, 8.4][(k * 7) % 3];
      house(b, s * 14.5, z + w / 2, s < 0 ? Math.PI / 2 : -Math.PI / 2, w, 8, h, (k * 5 + (s > 0 ? 3 : 0)) % 8);
      fence(b, s * 8.2, z + 0.4, s * 8.2, z + w / 2 - 1.0); fence(b, s * 8.2, z + w / 2 + 1.0, s * 8.2, z + w - 0.4);
      mailbox(b, s * 7.6, z + w / 2 + 1.6, ["#2f5fb3", "#e8432e", "#3fae49"][k % 3]);
      if (k % 2) tree(b, kit, s * 9.5, z + 1.5, 6 + (k % 3), k % 3 ? "tree_oak" : "tree_fat");
      if (k % 3 === 0) prop(b, kit, "plant_bushLarge", s * 9.0, 0, z + w - 1.5, 1.3);
      z += w + 1.5; k++;
    }
    for (let zz = -36; zz < 70; zz += 14) lampPost(b, s * 5.2, zz);
    for (let zz = -30; zz < 70; zz += 31) hydrant(b, s * 5.6, zz + 6);
  }
  // back rows and the far layer (depth): more houses, trees, hills
  for (const xr of [-30, 30, -46, 46]) { let z = -30; while (z < 90) { house(b, xr, z, xr < 0 ? Math.PI / 2 : -Math.PI / 2, 9, 8, [6, 7.5, 9][Math.floor(r() * 3)], Math.floor(r() * 8)); z += 12 + r() * 4; } }
  for (let i = 0; i < 120; i++) { const x = (r() - 0.5) * 300, z = -140 + r() * 320; if (Math.abs(x) < 24 && z > -60 && z < 130) continue; if (x > 16 && x < 46 && z > -80 && z < -36) continue; tree(b, kit, x, z, 7 + r() * 5, ["tree_oak", "tree_fat", "tree-high-round", "tree_cone"][i % 4]); }
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const hm = [col("#78b257"), col("#6aa24e"), col("#8bbf63")];
  ([[-260, 200, 160, 50, 100], [140, 320, 220, 60, 120], [330, 60, 150, 44, 120], [-330, -160, 170, 40, 130], [-60, -320, 220, 54, 120], [260, -260, 190, 50, 110]] as const)
    .forEach(([x, z, sx, sy, sz], i) => b.add(hill, hm[i % 3], M4(x, -2, z, 0, [sx, sy, sz])));
  // ---- school ----
  const schoolF = lam("schoolF", () => ({ map: facadeHD("schoolF", 36, 10, { wall: "#e8432e", shutter: "#2f5fb3", brick: true, door: true }) }));
  const schoolS = lam("schoolS", () => ({ map: facadeHD("schoolS", 16, 10, { wall: "#e8432e", shutter: "#2f5fb3", brick: true }) }));
  b.add(quad(V(-18, 0, -52), V(18, 0, -52), V(18, 10, -52), V(-18, 10, -52)), schoolF);
  b.add(quad(V(18, 0, -52), V(18, 0, -68), V(18, 10, -68), V(18, 10, -52)), schoolS);
  b.add(quad(V(-18, 0, -68), V(-18, 0, -52), V(-18, 10, -52), V(-18, 10, -68)), schoolS);
  const trim = col("#f3efe4");
  ub(b, trim, -18.3, 18.3, 9.6, 10.4, -68.3, -51.6); ub(b, trim, -18.2, 18.2, 0, 0.6, -52.2, -51.8);
  for (let i = 0; i < 8; i++) ub(b, trim, -16 + i * 4.57 - 0.9, -16 + i * 4.57 + 0.9, 3.3, 3.45, -51.95, -51.6); // sills
  b.add(quadUp(-18.3, 18.3, -68.3, -51.6, 6, 3, 10.4), lam("roofFlat", () => ({ map: rep(roofHD("#2f5fb3", true), 4, 2) })));
  // entrance portico with a star pediment
  for (const s of [-1, 1]) cyl(b, trim, s * 2.6, 0, -50.6, 0.32, 0.36, 5.2, 16);
  ub(b, trim, -3.4, 3.4, 5.2, 5.8, -51.8, -50.0);
  b.add(tri(V(-3.6, 5.8, -50.0), V(3.6, 5.8, -50.0), V(0, 7.6, -50.0)), col("#2f5fb3"));
  for (let i = 0; i < 4; i++) ub(b, col("#d9d0c0"), -3.2 - i * 0.2, 3.2 + i * 0.2, 0, 0.18 * (4 - i), -51.6, -50.6 + i * 0.4);
  // clock on the facade + flagpole with an original lightning flag
  b.add(new THREE.CylinderGeometry(1.0, 1.0, 0.2, 28).rotateX(Math.PI / 2), col("#f3efe4"), M4(0, 8.2, -51.85));
  cyl(b, col("#c9ccd2"), 13, 0, -48.5, 0.07, 0.09, 11, 10);
  b.add(new THREE.PlaneGeometry(2.0, 1.2), lam("schoolFlag", () => ({ side: THREE.DoubleSide, map: ctex("flagBolt", 256, 160, (g) => { g.fillStyle = "#2f5fb3"; g.fillRect(0, 0, 256, 160); g.fillStyle = "#ffd23f"; g.beginPath(); g.moveTo(140, 10); g.lineTo(90, 85); g.lineTo(130, 85); g.lineTo(105, 150); g.lineTo(175, 65); g.lineTo(135, 65); g.lineTo(165, 10); g.fill(); }) })), M4(14.05, 10.2, -48.5));
  // gate: two brick pillars, an iron arch, side railings
  const brickM = lam("brickFT", () => ({ map: rep(brick(), 1, 2) }));
  for (const s of [-1, 1]) { ub(b, brickM, s * 4.2 - 0.5, s * 4.2 + 0.5, 0, 2.8, -48.9, -47.9); b.add(new THREE.SphereGeometry(0.45, 14, 10), trim, M4(s * 4.2, 3.1, -48.4)); }
  const arch = new THREE.TorusGeometry(3.7, 0.08, 8, 30, Math.PI); b.add(arch, col("#2b2d42"), M4(0, 2.8, -48.4));
  for (const [x0, x1] of [[-18, -4.7], [4.7, 18]]) for (let x = x0; x <= x1; x += 0.35) ub(b, col("#2b2d42"), x - 0.03, x + 0.03, 0, 1.6, -48.45, -48.35);
  for (const [x0, x1] of [[-18, -4.7], [4.7, 18]]) ub(b, col("#2b2d42"), x0, x1, 1.5, 1.6, -48.5, -48.3);
  // the Power Ranking board: posts, frame, roof cap, unlit painted face
  const [bx, , bz] = BOARD;
  for (const s of [-1, 1]) ub(b, col("#2b2d42"), bx + s * 2.0 - 0.12, bx + s * 2.0 + 0.12, 0, 6.6, bz - 0.12, bz + 0.12);
  ub(b, col("#ffd23f"), bx - 2.35, bx + 2.35, 0.9, 6.65, bz - 0.2, bz - 0.04);
  ub(b, col("#e8432e"), bx - 2.55, bx + 2.55, 6.65, 7.0, bz - 0.35, bz + 0.25);
  // ---- playground ----
  b.add(quadUp(19, 44, -62, -38, 3, 3, 0.03), lam("rubberFT", () => ({ map: rubber() })));
  const crackM = new THREE.MeshBasicMaterial({ map: crackOverlay(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  for (const [x, z, a, s] of [[PLAY_CRACK[0], PLAY_CRACK[2], 0.3, 2.4], [24, -52, 1.2, 3.0], [39, -42, 2.0, 2.2], [31, -58, 0.8, 2.6]] as const) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s).rotateX(-Math.PI / 2), crackM); m.position.set(x, 0.045, z); m.rotation.y = a; m.layers.set(NOINK); out.add(m);
  }
  fence(b, 19, -38, 19, -62, "#2f5fb3"); fence(b, 44, -38, 44, -62, "#2f5fb3"); fence(b, 19, -38, 26, -38, "#2f5fb3"); fence(b, 30, -38, 44, -38, "#2f5fb3");
  // swings: A-frames at both ends, two ropes to each wide seat
  const sw = col("#e8432e"); const sx0 = 22, sz = -57;
  for (const dz of [-2.3, 2.3]) for (const s of [-1, 1]) b.add(UB, sw, new THREE.Matrix4().compose(V(sx0 + s * 0.9, 1.5, sz + dz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, s * 0.5)), V(0.12, 3.3, 0.12)));
  b.add(UB, sw, M4(sx0, 2.95, sz, 0, [0.14, 0.14, 4.8]));
  for (const dz of [-1.0, 1.0]) { for (const e of [-0.28, 0.28]) b.add(UB, col("#2b2d42"), M4(sx0, 1.85, sz + dz + e, 0, [0.03, 2.2, 0.03])); ub(b, col("#ffd23f"), sx0 - 0.25, sx0 + 0.25, 0.7, 0.78, sz + dz - 0.34, sz + dz + 0.34); }
  // slide
  const sl = col("#22b3c7"); ub(b, col("#ffd23f"), 38, 39.6, 0, 2.4, -46, -44.4); b.add(UB, sl, new THREE.Matrix4().compose(V(38.8, 1.25, -42.2), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.62, 0, 0)), V(1.1, 0.12, 4.5)));
  for (let i = 0; i < 6; i++) ub(b, col("#2b2d42"), 38.3, 39.3, i * 0.4, i * 0.4 + 0.06, -46.6 - i * 0.05, -46.2);
  // climbing dome
  b.add(new THREE.SphereGeometry(2.0, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), lam("domeWire", () => ({ color: "#3fae49", wireframe: true })), M4(40, 0, -58));
  // the big seesaw (the "You see" scale): pivot + plank in its own group so it can tip
  ub(b, col("#2f5fb3"), SEESAW[0] - 0.4, SEESAW[0] + 0.4, 0, 1.0, SEESAW[2] - 0.6, SEESAW[2] + 0.6);
  // ---- bike shed + anthill ----
  const [shx, , shz] = SHED;
  for (const [dx, dz] of [[-4.5, -1.6], [4.5, -1.6], [-4.5, 1.6], [4.5, 1.6]]) cyl(b, col("#2b2d42"), shx + dx, 0, shz + dz, 0.08, 0.08, 2.6, 8);
  b.add(UB, lam("shedRoof", () => ({ map: rep(roofHD("#3fae49", true), 3, 1) })), new THREE.Matrix4().compose(V(shx, 2.75, shz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 0, 0)), V(9.8, 0.12, 4.0)));
  ub(b, lam("shedWall", () => ({ map: rep(planksHD(), 2, 1) })), shx - 4.8, shx + 4.8, 0, 2.6, shz - 1.9, shz - 1.75);
  for (let i = 0; i < 6; i++) bike(b, shx - 3.8 + i * 1.5, shz - 0.6, 0, ["#e8432e", "#2f5fb3", "#ffd23f", "#3fae49", "#7b3fb5", "#22b3c7"][i]);
  b.add(quadUp(ANTHILL[0] - 4, ANTHILL[0] + 4, ANTHILL[2] - 3, ANTHILL[2] + 2.5, 2, 2, 0.02), lam("dirtFT", () => ({ map: rep(sandTex(), 3, 3) })));
  anthill(b);
  for (const [x, z] of [[24, -66], [37, -66], [26, -63.5], [35.5, -63]]) prop(b, kit, "plant_bush", x, 0, z, 1.0);
  // ---- Hero Day square ----
  const [qx, , qz] = SQUARE;
  const sett = lam("cobbleHD", () => ({ map: cobbleHD() }));
  b.add(new THREE.CircleGeometry(26, 64).rotateX(-Math.PI / 2), sett, M4(qx, 0.04, qz));
  b.add(quadUp(-4, 4, 74, 72 + 2, 1, 0.3, 0.03), sett);
  // drains (grates) where ants come out
  for (const [x, z] of [[-8, 92], [7, 88], [-3, 104], [12, 104], [-14, 100], [4, 96]]) { ub(b, col("#3b3f52"), qx + x - 0.45, qx + x + 0.45, 0.04, 0.07, z - 0.3, z + 0.3); for (let i = 0; i < 5; i++) ub(b, col("#1e1720"), qx + x - 0.38 + i * 0.18, qx + x - 0.32 + i * 0.18, 0.065, 0.075, z - 0.24, z + 0.24); }
  // grass beds (lawns)
  for (const [x, z, rr] of [[-17, 88, 4], [17, 90, 4], [-12, 108, 3], [13, 109, 3]]) { b.add(new THREE.CircleGeometry(rr, 32).rotateX(-Math.PI / 2), lam("grassBed", () => ({ map: rep(grassHD(), 0.4, 0.4) })), M4(x, 0.08, z)); b.add(new THREE.TorusGeometry(rr, 0.12, 6, 40).rotateX(Math.PI / 2), col("#d9d0c0"), M4(x, 0.08, z)); prop(b, kit, "plant_bushDetailed", x + rr * 0.4, 0, z, 1.2); }
  // clock tower
  const [tx, , tz] = TOWER;
  const towerM = lam("towerFT", () => ({ map: facadeHD("towerFT", 6, TOWER_H, { wall: "#f4d35e", shutter: "#2f5fb3" }) }));
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a);
    const p = (lx: number, y: number) => V(tx + c * lx + s * 3, y, tz - s * lx + c * 3);
    b.add(quad(p(-3, 0), p(3, 0), p(3, TOWER_H), p(-3, TOWER_H)), towerM);
  }
  ub(b, trim, tx - 3.3, tx + 3.3, 0, 0.8, tz - 3.3, tz + 3.3); ub(b, trim, tx - 3.4, tx + 3.4, TOWER_H - 0.6, TOWER_H, tz - 3.4, tz + 3.4);
  ub(b, trim, tx - 3.15, tx + 3.15, 7.5, 7.8, tz - 3.15, tz + 3.15);
  const clockFace = lam("clockFT", () => ({ map: ctex("clockFT", 256, 256, (g) => { g.fillStyle = "#fffaf0"; g.strokeStyle = "#1e1720"; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill(); g.stroke(); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; g.lineWidth = 8; g.beginPath(); g.moveTo(128 + 80 * Math.cos(a), 128 + 80 * Math.sin(a)); g.lineTo(128 + 96 * Math.cos(a), 128 + 96 * Math.sin(a)); g.stroke(); } g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 50); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(180, 128); g.stroke(); }), alphaTest: 0.5 }));
  b.add(new THREE.CircleGeometry(1.5, 32), clockFace, M4(tx, 11.2, tz - 3.02, Math.PI));
  // stage (planks + bunting front) with steps
  const [gx, , gz] = STAGE;
  ub(b, lam("stagePlanks", () => ({ map: rep(planksHD(), 1, 1) })), gx - 3.5, gx + 3.5, 0, 1.0, gz - 2.2, gz + 2.2);
  ub(b, col("#2f5fb3"), gx - 3.55, gx + 3.55, 0, 0.98, gz - 2.25, gz - 2.2);
  for (let i = 0; i < 3; i++) ub(b, col("#d9d0c0"), gx - 4.6 + i * 0.35, gx - 3.5, 0, 0.33 * (i + 1), gz - 0.8, gz + 0.8);
  // stalls, benches, lamps, balloons around the square
  stall(b, qx - 20, qz - 6, Math.PI / 2 - 0.3, "#e8432e", "#ffffff"); stall(b, qx - 21, qz + 6, Math.PI / 2 + 0.3, "#2f5fb3", "#ffd23f");
  stall(b, qx + 21, qz - 8, -Math.PI / 2 + 0.3, "#3fae49", "#ffffff"); stall(b, qx + 19, qz + 9, -Math.PI / 2 - 0.4, "#ffd23f", "#e8432e");
  for (const [x, z, y] of [[-9, 84, 0.4], [9, 84, -0.4], [-18, 98, 1.5], [18, 99, -1.5]]) bench(b, x, z, y);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2; lampPost(b, qx + Math.cos(a) * 24, qz + Math.sin(a) * 24); }
  for (const [x, z, s] of [[-19, 92, 1], [20, 96, 2], [-15, 110, 3], [16, 86, 4]]) balloons(b, x, 2.6, z, s);
  // shops around the square (gabled, facing the square)
  for (let i = 0; i < 10; i++) { const a = -0.25 + (i / 9) * (Math.PI + 0.5); const x = qx + Math.cos(a) * 36, z = qz + 6 + Math.sin(a) * 30; house(b, x, z, Math.atan2(qx - x, qz - z), 9, 8, [7, 8.4, 9.8][i % 3], (i * 3 + 1) % 8); }
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; tree(b, kit, qx + Math.cos(a) * 29, qz + Math.sin(a) * 27, 7 + (i % 3), i % 2 ? "tree_oak" : "tree-high-round"); }
  b.build(out);
  // bunting strings from the tower top to lamp posts (instanced pennants)
  const pen = new THREE.BufferGeometry(); pen.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -0.22, 0, 0, 0.22, 0, -0.5, 0], 3)); pen.computeVertexNormals();
  const bunt = new THREE.InstancedMesh(pen, lam("pennantFT", () => ({ side: THREE.DoubleSide })), 8 * 22); let bi = 0; const mm = new THREE.Matrix4(), cc = new THREE.Color();
  const pal = ["#e8432e", "#ffd23f", "#2f5fb3", "#ffffff", "#3fae49", "#22b3c7"];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2, ex = qx + Math.cos(a) * 24, ez = qz + Math.sin(a) * 24; for (let j = 0; j < 22; j++) { const t = (j + 0.5) / 22, x = tx + (ex - tx) * t, z = tz + (ez - tz) * t, y = (TOWER_H - 1) + (4.3 - (TOWER_H - 1)) * t - 2.2 * Math.sin(Math.PI * t); mm.compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.atan2(ex - tx, ez - tz) + Math.PI / 2), V(1, 1, 1)); bunt.setMatrixAt(bi, mm); bunt.setColorAt(bi, cc.set(pal[bi % 6])); bi++; } }
  bunt.castShadow = true; out.add(bunt);
  // ================= cafeteria =================
  b = new Batch();
  const [cx, , cz] = CAFE;
  b.add(quadUp(cx - 13, cx + 13, cz - 9, cz + 9, 6, 4.5, 0), lam("cafeFloor", () => ({ map: tilesChecker("#f3efe4", "#e8432e", "cafeTiles") })));
  const cw = lam("cafeWall", () => ({ map: wallPaint("#fff1cf", "cafeWallT", "#2f5fb3") }));
  b.add(quad(V(cx - 13, 0, cz - 9), V(cx + 13, 0, cz - 9), V(cx + 13, 6, cz - 9), V(cx - 13, 6, cz - 9), 3, 1), cw);
  b.add(quad(V(cx + 13, 0, cz - 9), V(cx + 13, 0, cz + 9), V(cx + 13, 6, cz + 9), V(cx + 13, 6, cz - 9), 2, 1), cw);
  b.add(quad(V(cx - 13, 0, cz + 9), V(cx - 13, 0, cz - 9), V(cx - 13, 6, cz - 9), V(cx - 13, 6, cz + 9), 2, 1), cw);
  b.add(quad(V(cx + 13, 0, cz + 9), V(cx - 13, 0, cz + 9), V(cx - 13, 6, cz + 9), V(cx + 13, 6, cz + 9), 3, 1), cw);
  const win = new THREE.MeshBasicMaterial({ map: windowTex() });
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.4), win); m.position.set(cx - 9 + i * 4.5, 3.3, cz - 8.97); cafe.add(m); }
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.4), win); m.position.set(cx - 12.97, 3.3, cz - 6 + i * 4); m.rotation.y = Math.PI / 2; cafe.add(m); }
  const post = (i: number, x: number, y: number, z: number, ry: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.55), twoTone(new THREE.MeshLambertMaterial({ map: posterTex(i) }))); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; cafe.add(m); };
  post(0, cx + 12.97, 2.8, cz - 4, -Math.PI / 2); post(1, cx + 12.97, 2.8, cz - 1, -Math.PI / 2); post(2, cx + 12.97, 2.8, cz + 2.2, -Math.PI / 2); post(3, cx - 3, 3.0, cz + 8.97, Math.PI); post(4, cx + 3, 3.0, cz + 8.97, Math.PI);
  const tblM = lam("tableTop", () => ({ map: rep(woodTex(), 2, 1) })), leg = col("#c9ccd2");
  for (let row = 0; row < 3; row++) for (let c2 = 0; c2 < 2; c2++) {
    const x = cx - 7 + c2 * 9, z = cz - 1 + row * 3.6;
    ub(b, tblM, x - 3, x + 3, 0.72, 0.8, z - 0.5, z + 0.5); for (const s of [-2.6, 2.6]) ub(b, leg, x + s - 0.05, x + s + 0.05, 0, 0.72, z - 0.05, z + 0.05);
    for (const s of [-0.9, 0.9]) ub(b, col(["#2f5fb3", "#3fae49", "#ffd23f"][row]), x - 3, x + 3, 0.42, 0.48, z + s - 0.18, z + s + 0.18);
    for (let t = 0; t < 4; t++) { ub(b, col("#22b3c7"), x - 2.4 + t * 1.5 - 0.25, x - 2.4 + t * 1.5 + 0.25, 0.8, 0.83, z - 0.3, z - 0.02); b.add(new THREE.SphereGeometry(0.08, 8, 6), col(["#ffd23f", "#e8432e", "#3fae49"][t % 3]), M4(x - 2.4 + t * 1.5, 0.87, z - 0.16)); }
  }
  // food counter with tray stacks
  ub(b, col("#c9ccd2"), cx - 12.9, cx - 11.3, 0, 1.0, cz - 6, cz + 4); ub(b, metalTex("#9aa3b5") ? lam("counterTop", () => ({ map: metalTex("#9aa3b5") })) : leg, cx - 13, cx - 11.1, 1.0, 1.08, cz - 6.1, cz + 4.1);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) ub(b, col("#22b3c7"), cx - 12.6, cx - 11.7, 1.08 + j * 0.04, 1.1 + j * 0.04, cz - 5 + i * 2.2, cz - 4.3 + i * 2.2);
  // bins corner (Raka's spot): three bins, a stool, a mop bucket, the crack at the skirting
  for (let i = 0; i < 3; i++) { const m = col(["#3fae49", "#2f5fb3", "#9a8f9e"][i]); cyl(b, m, BINS[0] + i * 0.75 - 0.4, 0, BINS[2] - 1.6, 0.32, 0.27, 1.0, 16); b.add(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 16), m, M4(BINS[0] + i * 0.75 - 0.4, 1.03, BINS[2] - 1.6)); }
  cyl(b, col("#e8432e"), SEAT[0], 0, SEAT[2], 0.22, 0.2, 0.5, 12); ub(b, col("#c9ccd2"), SEAT[0] - 0.6, SEAT[0] + 0.6, 0.72, 0.78, SEAT[2] - 0.9, SEAT[2] - 0.4); cyl(b, leg, SEAT[0], 0, SEAT[2] - 0.65, 0.04, 0.04, 0.72, 8);
  cyl(b, col("#ffd23f"), BINS[0] + 1.6, 0, BINS[2] - 2.8, 0.25, 0.22, 0.35, 12);
  const wc = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ map: crackOverlay(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); wc.position.set(WALL_CRACK[0] - 0.02, 0.4, WALL_CRACK[2]); wc.rotation.y = -Math.PI / 2; wc.layers.set(NOINK); cafe.add(wc);
  // ceiling light panels (bloom)
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.55, 1.4) })); m.rotation.x = Math.PI / 2; m.position.set(cx - 8 + i * 8, 5.95, cz - 3 + j * 6); m.layers.set(NOINK); cafe.add(m); }
  b.build(cafe);
  ceiling(cafe, cx - 13, cx + 13, cz - 9, cz + 9, 6.0, "#fff6e6");
  // floating S-tier table (own group: bobs), gold top, jets under it
  const floatTable = new THREE.Group(); { const fb = new Batch(); const gold = lam("goldTop", () => ({ map: metalTex("#ffd23f") })); ub(fb, gold, -2.6, 2.6, -0.06, 0.06, -0.6, 0.6); for (const s of [-1, 1]) ub(fb, col("#e8432e"), -2.6, 2.6, -0.32, -0.26, s * 0.95 - 0.2, s * 0.95 + 0.2); for (let t = 0; t < 4; t++) { ub(fb, col("#ffffff"), -2.2 + t * 1.45 - 0.25, -2.2 + t * 1.45 + 0.25, 0.06, 0.09, -0.3, -0.02); fb.add(new THREE.SphereGeometry(0.09, 8, 6), col("#ffd23f"), M4(-2.2 + t * 1.45, 0.14, -0.15)); } fb.build(floatTable); for (const s of [-2.2, 2.2]) { const j = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.05, 0.6, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.6), transparent: true, opacity: 0.9 })); j.position.set(s, -0.4, 0); j.layers.set(NOINK); floatTable.add(j); } floatTable.position.set(...FLOAT_T); cafe.add(floatTable); }
  // trays (Blaze melts them): a stack on the near table
  const trays = new THREE.Group(); for (let j = 0; j < 5; j++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.035, 0.38), col("#c9ccd2")); t.position.set(0, j * 0.04, 0); t.castShadow = true; trays.add(t); } trays.position.set(cx - 4.0, 0.82, cz - 1.25); cafe.add(trays);
  // crumbs under Raka's seat (individual, so they can vanish in a line)
  const crumbs = new THREE.Group(); for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(new THREE.DodecahedronGeometry(0.035, 0), col("#e2a85a")); c.position.set(SEAT[0] + 0.3 + (i % 5) * 0.12 - 0.2, 0.03, SEAT[2] - 0.2 + Math.floor(i / 5) * 0.14); crumbs.add(c); } cafe.add(crumbs);
  // ================= hallway (lockers) =================
  b = new Batch();
  const [hx, , hz] = HALL;
  b.add(quadUp(hx - 2.5, hx + 2.5, hz - 16, hz + 16, 1.2, 8, 0), lam("hallFloor", () => ({ map: tilesChecker("#f3efe4", "#2f5fb3", "hallTiles") })));
  const hw = lam("hallWall", () => ({ map: wallPaint("#f4d35e", "hallWallT", "#e8432e") }));
  for (const s of [-1, 1]) {
    const x = hx + s * 2.5;
    b.add(s < 0 ? quad(V(x, 0, hz + 16), V(x, 0, hz - 16), V(x, 4.5, hz - 16), V(x, 4.5, hz + 16), 6, 1) : quad(V(x, 0, hz - 16), V(x, 0, hz + 16), V(x, 4.5, hz + 16), V(x, 4.5, hz - 16), 6, 1), hw);
    for (let i = 0; i < 40; i++) { const z = hz - 15 + i * 0.75, c = ["#2f5fb3", "#e8432e", "#3fae49", "#22b3c7"][Math.floor(i / 4) % 4]; const lm = lam("locker" + c, () => ({ map: lockerTex(c) })); ub(b, lm, s < 0 ? x : x - 0.55, s < 0 ? x + 0.55 : x, 0.05, 2.1, z - 0.36, z + 0.36); }
  }
  b.add(quad(V(hx + 2.5, 0, hz - 16), V(hx - 2.5, 0, hz - 16), V(hx - 2.5, 4.5, hz - 16), V(hx + 2.5, 4.5, hz - 16)), hw);
  const endWin = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.6), win); endWin.position.set(hx, 2.4, hz - 15.95); hall.add(endWin);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.55, 1.4) })); m.rotation.x = Math.PI / 2; m.position.set(hx, 4.45, hz - 13 + i * 5); m.layers.set(NOINK); hall.add(m); }
  ub(b, col("#6e4b33"), hx - 2.45, hx - 1.95, 0, 1.0, hz + 3, hz + 5); for (let i = 0; i < 3; i++) b.add(new THREE.CylinderGeometry(0.1, 0.16, 0.36, 10), col("#ffd23f"), M4(hx - 2.2, 1.18, hz + 3.4 + i * 0.6)); // trophy shelf
  b.build(hall);
  ceiling(hall, hx - 2.5, hx + 2.5, hz - 16, hz + 16, 4.5, "#fff6e6");
  // ================= classroom =================
  b = new Batch();
  const [kx, , kz] = CLASSR;
  b.add(quadUp(kx - 7, kx + 7, kz - 6, kz + 6, 3, 2.5, 0), lam("classFloor", () => ({ map: rep(planksHD(), 2, 2) })));
  const kw = lam("classWall", () => ({ map: wallPaint("#bfe3f0", "classWallT", "#ffd23f") }));
  b.add(quad(V(kx - 7, 0, kz - 6), V(kx + 7, 0, kz - 6), V(kx + 7, 4.5, kz - 6), V(kx - 7, 4.5, kz - 6), 2, 1), kw);
  b.add(quad(V(kx - 7, 0, kz + 6), V(kx - 7, 0, kz - 6), V(kx - 7, 4.5, kz - 6), V(kx - 7, 4.5, kz + 6), 2, 1), kw);
  b.add(quad(V(kx + 7, 0, kz - 6), V(kx + 7, 0, kz + 6), V(kx + 7, 4.5, kz + 6), V(kx + 7, 4.5, kz - 6), 2, 1), kw);
  b.add(quad(V(kx + 7, 0, kz + 6), V(kx - 7, 0, kz + 6), V(kx - 7, 4.5, kz + 6), V(kx + 7, 4.5, kz + 6), 2, 1), kw);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.2), twoTone(new THREE.MeshLambertMaterial({ map: chalkTex() }))); board.position.set(kx, 2.3, kz - 5.97); board.receiveShadow = true; cls.add(board);
  for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), win); m.position.set(kx + 6.97, 2.5, kz - 3.5 + i * 3.5); m.rotation.y = -Math.PI / 2; cls.add(m); }
  for (let row = 0; row < 3; row++) for (let c2 = 0; c2 < 3; c2++) {
    const x = kx - 2.4 + c2 * 2.4, z = kz - 1.4 + row * 2.2;
    ub(b, lam("deskTop", () => ({ map: woodTex() })), x - 0.6, x + 0.6, DESK_TOP - 0.05, DESK_TOP, z - 0.4, z + 0.4);
    for (const [dx, dz] of [[-0.55, -0.35], [0.55, -0.35], [-0.55, 0.35], [0.55, 0.35]]) ub(b, col("#2f5fb3"), x + dx - 0.03, x + dx + 0.03, 0, DESK_TOP - 0.05, z + dz - 0.03, z + dz + 0.03);
    ub(b, col(["#e8432e", "#ffd23f", "#3fae49"][(row + c2) % 3]), x - 0.25, x + 0.25, 0.42, 0.46, z + 0.55, z + 0.95); ub(b, col("#2f5fb3"), x - 0.25, x + 0.25, 0.46, 0.9, z + 0.93, z + 0.97);
    if (!(row === 0 && c2 === 0)) { ub(b, col(["#ffffff", "#e8432e", "#22b3c7"][(row * 3 + c2) % 3]), x - 0.2, x + 0.1, DESK_TOP, DESK_TOP + 0.03, z - 0.15, z + 0.15); }
  }
  ub(b, col("#b8743a"), kx + 3.5, kx + 5.5, 0, 0.8, kz - 4.6, kz - 3.6); b.add(new THREE.SphereGeometry(0.28, 16, 12), col("#22b3c7"), M4(kx + 4.0, 1.2, kz - 4.1)); cyl(b, col("#2b2d42"), kx + 4.0, 0.8, kz - 4.1, 0.03, 0.08, 0.15, 8);
  for (let i = 0; i < 5; i++) ub(b, col(["#e8432e", "#2f5fb3", "#ffd23f", "#3fae49", "#7b3fb5"][i]), kx - 6.9, kx - 6.6, 0.9 + i * 0.4, 1.2 + i * 0.4, kz + 2, kz + 4.5);
  b.build(cls);
  ceiling(cls, kx - 7, kx + 7, kz - 6, kz + 6, 4.5, "#fff6e6");
  const pencil = new THREE.Group(); { const pb = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.19, 6).rotateZ(Math.PI / 2), col("#ffd23f")); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.035, 6).rotateZ(-Math.PI / 2), col("#e9c49a")); tip.position.x = 0.112; const er = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.025, 6).rotateZ(Math.PI / 2), col("#f4b8c4")); er.position.x = -0.105; pencil.add(pb, tip, er); pencil.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = true; }); pencil.position.set(DESK[0] + 0.1, DESK_TOP + 0.013, DESK[2] + 0.05); pencil.rotation.y = 0.4; cls.add(pencil); }
  // ---- dynamic pieces ----
  const statue = buildStatue(); statue.position.set(tx, TOWER_H, tz); out.add(statue);
  const bus = buildBus(); bus.position.set(...BUS); out.add(bus);
  const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 5.64), new THREE.MeshBasicMaterial({ map: boardTex(0), toneMapped: true }));
  boardFace.material.color.setScalar(0.92); boardFace.position.set(bx, 3.78, bz - 0.02 + 0.0); boardFace.layers.set(NOINK); out.add(boardFace);
  const seesaw = new THREE.Group(); { const sb = new Batch(); ub(sb, lam("seesawPlank", () => ({ map: rep(woodTex(), 3, 1) })), -3.6, 3.6, -0.08, 0.08, -0.45, 0.45); for (const s of [-1, 1]) { ub(sb, col("#e8432e"), s * 3.3 - 0.05, s * 3.3 + 0.05, 0.08, 0.6, -0.3, 0.3); ub(sb, col("#ffd23f"), s * 3.0 - 0.5, s * 3.0 + 0.5, 0.08, 0.12, -0.5, 0.5); } sb.build(seesaw); seesaw.position.set(SEESAW[0], 1.05, SEESAW[2]); seesaw.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.matrixAutoUpdate = true; }); out.add(seesaw); }
  void beamHD; void leafWall; void blocked;
  return { out, cafe, hall, class: cls, statue, bus, boardFace, floatTable, pencil, trays, seesaw, crumbs };
};
