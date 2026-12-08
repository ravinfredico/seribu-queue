// "In This Town: The Cats Choose" sets, built with the skill's world machinery (build.ts Batch / lam two-tone
// materials, paint.ts-style HD painted canvas textures, sight-line culling) in the idea's "3D clay" style: matte
// clay buildings and props in warm sand, turquoise, lapis blue and gold, like museum clay figurines, with soft
// thumb-smudges and tool marks painted into every surface (never a flat colour).
// Exterior (one riverside town, ground y = 0, the Nile to the south, +z):
//   nile     water z 31..190, reed beds, fishing boats with sails, far bank with palms and dunes
//   market   the riverside fish market around MARKET: reed-mat stalls, awnings, baskets, jars, fish racks, Raka's spot
//   steps    stone river steps (STEPS) where Raka feeds Ears every evening, his reed hut (HUT) next to them
//   street   mud-brick flat-roof houses along x = 0 from the market to the temple, palms, jars, ladders, laundry
//   family   a house courtyard (FAMILY) with a little cat shrine (the eyebrow joke)
//   court    the high priest's courtyard (COURT): colonnade, bathing pool, perfume jars, a seated clay cat statue
//   temple   the pylon gate (PYLON), a long staircase, flag masts, obelisks, cats on every step
//   far      dunes, three pyramids on the horizon, palm groves
// Interior (x 1000): the golden throne hall: painted columns, torches, light shafts, the throne dais (THRONE)
import * as THREE from "three";
import { Batch, quad, tri, lam, V, Kit, Ray, setSight, blocked } from "./build";
import { ctex, rep, rng } from "./paint";
import { NOINK } from "./ink";

export type V3 = [number, number, number];
export const MARKET: V3 = [0, 0, 20];
export const RSTALL: V3 = [3.0, 0, 24.5];      // Raka's fish spot (he stands here, faces -z / the camera side varies)
export const STEPS: V3 = [18, 0, 29];          // river steps (top step edge at z 29)
export const HUT: V3 = [24, 0, 24];            // Raka's reed hut
export const FAMILY: V3 = [-24, 0, -10];       // family courtyard centre
export const COURT: V3 = [26, 0, -26];         // high priest's courtyard centre
export const POOL: V3 = [26, 0, -24];          // the bathing pool
export const PYLON: V3 = [0, 0, -78];          // temple gate centre (front face z -74)
export const STAIR0 = -60, STAIR1 = -72, STAIR_H = 3.6;
export const HALL: V3 = [1000, 0, 0];
export const THRONE: V3 = [1000, 2.4, -15];    // seat centre on the dais
export const DAIS_Z0 = -9, DAIS_Z1 = -12.6, DAIS_H = 2.4; // stairs from z -9 (floor) to -12.6 (dais top)
export const PILLAR: V3 = [1005.2, 0, 11.5];   // the back pillar Raka stands behind

const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) =>
  quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const M4 = (x: number, y: number, z: number, ry = 0, s: V3 = [1, 1, 1]) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(...s));
const ME = (x: number, y: number, z: number, e: [number, number, number], s: V3 = [1, 1, 1]) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...e)), V(...s));
const UB = new THREE.BoxGeometry(1, 1, 1);
const ub = (b: Batch, m: THREE.Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
  b.add(UB, m, M4((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0, [x1 - x0, y1 - y0, z1 - z0]));
const col = (c: string) => lam("cc" + c, () => ({ map: clayTex(c) }));
const cyl = (b: Batch, m: THREE.Material, x: number, y: number, z: number, r0: number, r1: number, h: number, seg = 16) =>
  b.add(new THREE.CylinderGeometry(r0, r1, h, seg), m, M4(x, y + h / 2, z));
const U = (r: () => number, a: number, c: number) => a + (c - a) * r();

// ---------------- clay palette ----------------
export const SAND = "#d6aa6c", SAND2 = "#d6a465", MUD = "#c48a55", MUD2 = "#b47a48", TURQ = "#2fb3a6", LAPIS = "#2f56a6", GOLD = "#e8b13a",
  TERRA = "#c8603a", CREAM = "#f0dfba", REED = "#b9a35a", PALM = "#5f9a3e", PALM2 = "#4f8a36", INKC = "#3a2418";

// ---------------- painted clay textures (flat colour fields, thumb smudges, tool lines, never flat) ----------------
/** generic clay skin for a colour: soft blotches, thumbprint arcs, a few tool scratches */
export const clayTex = (c: string) => ctex("clay" + c, 256, 256, (g, r) => {
  g.fillStyle = c; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 18; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,240,215,.10)" : "rgba(70,35,15,.08)"; g.beginPath(); g.ellipse(U(r, 0, 256), U(r, 0, 256), U(r, 14, 46), U(r, 10, 30), r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 10; i++) { const x = U(r, 0, 256), y = U(r, 0, 256); g.strokeStyle = "rgba(70,35,15,.10)"; g.lineWidth = 1.5; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x, y, 5 + k * 3.5, r() * 3, r() * 3 + 2.2); g.stroke(); } }
  for (let i = 0; i < 6; i++) { g.strokeStyle = "rgba(60,30,15,.14)"; g.lineWidth = 2; g.beginPath(); const x = U(r, 0, 256), y = U(r, 0, 256); g.moveTo(x, y); g.lineTo(x + U(r, -30, 30), y + U(r, -8, 8)); g.stroke(); }
});
const sandGround = () => ctex("sandGroundC", 1024, 1024, (g, r) => {
  g.fillStyle = SAND; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 70; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,236,200,.16)" : "rgba(150,90,40,.12)"; g.beginPath(); g.ellipse(U(r, 0, 1024), U(r, 0, 1024), U(r, 40, 160), U(r, 20, 70), r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(150,95,45,.22)"; g.lineWidth = 3; g.beginPath(); const x = U(r, 0, 1024), y = U(r, 0, 1024); g.moveTo(x, y); g.bezierCurveTo(x + 40, y - 10, x + 80, y + 10, x + 120, y); g.stroke(); } // wind ripples
  for (let i = 0; i < 700; i++) { g.fillStyle = ["rgba(255,245,220,.35)", "rgba(120,70,30,.30)"][i % 2]; const s = U(r, 2, 5); g.fillRect(U(r, 0, 1024), U(r, 0, 1024), s, s); }
});
const paved = () => ctex("pavedC", 1024, 1024, (g, r) => {
  g.fillStyle = "#a9814f"; g.fillRect(0, 0, 1024, 1024);
  const n = 8, c = 1024 / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const off = (y % 2) * c / 2, cc = new THREE.Color("#c4925a").offsetHSL(0, 0, U(r, -0.05, 0.05));
    g.fillStyle = "#" + cc.getHexString(); g.beginPath(); g.roundRect(x * c + off + 4, y * c + 4, c - 8, c - 8, 14); g.fill();
    g.fillStyle = "rgba(255,240,210,.14)"; g.fillRect(x * c + off + 12, y * c + 10, c - 30, 5);
  }
});
const mudBrick = (base: string, key: string) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = shadeHex(base, 0.78); g.fillRect(0, 0, 1024, 1024);
  const bw = 128, bh = 54;
  for (let y = 0; y < 1024 / bh + 1; y++) for (let x = -1; x < 1024 / bw + 1; x++) {
    const off = (y % 2) * bw / 2, cc = new THREE.Color(base).offsetHSL(U(r, -0.01, 0.01), 0, U(r, -0.05, 0.04));
    g.fillStyle = "#" + cc.getHexString(); g.beginPath(); g.roundRect(x * bw + off + 4, y * bh + 4, bw - 8, bh - 8, 10); g.fill();
    if (r() > 0.6) { g.fillStyle = "rgba(255,240,215,.12)"; g.beginPath(); g.ellipse(x * bw + off + bw / 2, y * bh + bh / 2, 30, 10, 0, 0, 7); g.fill(); }
  }
  // plaster patches and smudges over the bricks (clay sculpt feel)
  for (let i = 0; i < 9; i++) { g.fillStyle = "#" + new THREE.Color(base).offsetHSL(0, -0.05, 0.06).getHexString(); g.beginPath(); g.ellipse(U(r, 0, 1024), U(r, 0, 1024), U(r, 60, 160), U(r, 40, 110), r() * 3, 0, 7); g.fill(); }
});
const plaster = (base: string, key: string, band?: string, band2?: string) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 40; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,245,225,.10)" : "rgba(90,50,20,.08)"; g.beginPath(); g.ellipse(U(r, 0, 1024), U(r, 0, 1024), U(r, 40, 150), U(r, 30, 90), r() * 3, 0, 7); g.fill(); }
  if (band) { g.fillStyle = band; g.fillRect(0, 60, 1024, 54); g.fillStyle = band2 ?? GOLD; g.fillRect(0, 124, 1024, 22); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? TURQ : LAPIS; g.fillRect(i * 64 + 6, 66, 52, 42); } g.fillStyle = "rgba(40,20,10,.5)"; g.fillRect(0, 58, 1024, 4); g.fillRect(0, 146, 1024, 4); }
  g.fillStyle = "rgba(90,50,20,.25)"; g.fillRect(0, 980, 1024, 44);
});
/** a temple wall painted with a frieze of cats, eyes, reeds and suns (decorative shapes, no writing) */
const frieze = (key: string, base = CREAM) => ctex(key, 2048, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 60; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,245,225,.10)" : "rgba(90,50,20,.07)"; g.beginPath(); g.ellipse(U(r, 0, 2048), U(r, 0, 1024), U(r, 40, 180), U(r, 30, 90), 0, 0, 7); g.fill(); }
  const band = (y: number, h: number) => { g.fillStyle = LAPIS; g.fillRect(0, y, 2048, 10); g.fillStyle = GOLD; g.fillRect(0, y + h - 10, 2048, 10); };
  band(40, 0); band(420, 0); band(960, 0);
  // registers of seated cats (in profile), eyes and reeds
  for (let i = 0; i < 14; i++) {
    const x = 70 + i * 145, y = 330;
    g.fillStyle = [INKC, "#7a5a3a", INKC][i % 3]; g.beginPath(); g.ellipse(x, y, 34, 58, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x + 18, y - 66, 26, 0, 7); g.fill();
    g.beginPath(); g.moveTo(x + 4, y - 86); g.lineTo(x + 10, y - 110); g.lineTo(x + 20, y - 88); g.fill(); g.beginPath(); g.moveTo(x + 24, y - 88); g.lineTo(x + 36, y - 110); g.lineTo(x + 40, y - 84); g.fill();
    g.strokeStyle = INKC; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 30, y + 50); g.quadraticCurveTo(x - 70, y + 20, x - 50, y - 30); g.stroke();
    g.fillStyle = GOLD; g.beginPath(); g.arc(x + 18, y - 40, 7, 0, 7); g.fill();
  }
  for (let i = 0; i < 10; i++) { // big eyes and suns in the lower register
    const x = 120 + i * 200, y = 640;
    if (i % 2) { g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(x, y, 70, 30, 0, 0, 7); g.fill(); g.strokeStyle = INKC; g.lineWidth = 10; g.stroke(); g.fillStyle = INKC; g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 10, y + 30); g.lineTo(x - 30, y + 80); g.stroke(); }
    else { g.fillStyle = "#e8603a"; g.beginPath(); g.arc(x, y, 46, 0, 7); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 8; for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; g.beginPath(); g.moveTo(x + Math.cos(a) * 58, y + Math.sin(a) * 58); g.lineTo(x + Math.cos(a) * 82, y + Math.sin(a) * 82); g.stroke(); } }
  }
  for (let i = 0; i < 40; i++) { g.strokeStyle = PALM2; g.lineWidth = 6; const x = 30 + i * 52; g.beginPath(); g.moveTo(x, 940); g.quadraticCurveTo(x + 10, 860, x + 4, 800); g.stroke(); g.fillStyle = PALM; g.beginPath(); g.ellipse(x + 4, 796, 10, 22, 0, 0, 7); g.fill(); }
});
const columnTex = (key: string, base: string) => ctex(key, 512, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 20; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,245,225,.10)" : "rgba(90,50,20,.08)"; g.beginPath(); g.ellipse(U(r, 0, 512), U(r, 0, 1024), U(r, 30, 90), U(r, 20, 60), 0, 0, 7); g.fill(); }
  const bands: [number, string][] = [[40, LAPIS], [70, GOLD], [96, TURQ], [880, TURQ], [910, GOLD], [940, LAPIS]];
  for (const [y, c] of bands) { g.fillStyle = c; g.fillRect(0, y, 512, 24); }
  for (let k = 0; k < 4; k++) { const y = 220 + k * 160; g.fillStyle = k % 2 ? TERRA : LAPIS; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 64 + 32, y); g.lineTo(i * 64 + 56, y + 60); g.lineTo(i * 64 + 8, y + 60); g.fill(); } }
  for (let i = 0; i < 8; i++) { g.strokeStyle = "rgba(60,30,15,.25)"; g.lineWidth = 3; g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 1024); g.stroke(); } // fluting seams
});
const reedMat = () => ctex("reedMatC", 512, 512, (g, r) => {
  g.fillStyle = REED; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 16) for (let x = 0; x < 512; x += 64) { g.fillStyle = ((x / 64 + y / 16) % 2) ? "rgba(255,240,180,.18)" : "rgba(90,70,20,.18)"; g.fillRect(x, y, 64, 16); }
  g.strokeStyle = "rgba(90,70,20,.4)"; g.lineWidth = 2; for (let y = 0; y < 512; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  void r;
});
const awningTex = (a: string, c: string) => ctex("awnC" + a + c, 512, 256, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : c; g.fillRect(i * 64, 0, 64, 256); } g.fillStyle = "rgba(0,0,0,.10)"; g.fillRect(0, 196, 512, 60); g.fillStyle = "rgba(60,30,15,.5)"; for (let i = 0; i <= 8; i++) g.fillRect(i * 64 - 1, 0, 2, 256); for (let i = 0; i < 16; i++) { g.fillStyle = GOLD; g.beginPath(); g.moveTo(i * 32, 236); g.lineTo(i * 32 + 16, 256); g.lineTo(i * 32 + 32, 236); g.fill(); } });
const waterTex = () => ctex("nileC", 1024, 1024, (g, r) => {
  g.fillStyle = "#2f7c94"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 50; i++) { g.fillStyle = r() > 0.5 ? "rgba(120,210,215,.18)" : "rgba(20,70,110,.16)"; g.beginPath(); g.ellipse(U(r, 0, 1024), U(r, 0, 1024), U(r, 60, 200), U(r, 20, 50), 0, 0, 7); g.fill(); }
  g.lineCap = "round"; for (let i = 0; i < 120; i++) { const x = U(r, 0, 1024), y = U(r, 0, 1024), l = U(r, 30, 90); g.strokeStyle = ["rgba(180,240,235,.55)", "rgba(255,255,255,.5)", "rgba(110,200,210,.5)"][i % 3]; g.lineWidth = U(r, 3, 6); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 7, x + l, y); g.stroke(); }
});
const sailTex = () => ctex("sailC", 256, 512, (g) => { g.fillStyle = CREAM; g.fillRect(0, 0, 256, 512); for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(120,80,40,.15)"; g.fillRect(0, i * 64, 256, 4); } g.fillStyle = TERRA; g.fillRect(0, 220, 256, 30); g.fillStyle = "rgba(255,255,255,.2)"; g.fillRect(20, 0, 14, 512); });
export const shadeHex = (c: string, k: number) => "#" + new THREE.Color(c).multiplyScalar(k).getHexString();

// ---------------- props ----------------
/** a date palm: segmented curved trunk and 9 drooping fronds (a frond = a tapered bent strip with a leaf texture) */
const frondTex = () => ctex("frondC", 128, 512, (g) => { g.fillStyle = "rgba(0,0,0,0)"; g.clearRect(0, 0, 128, 512); g.strokeStyle = "#3d6a2a"; g.lineWidth = 8; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 512); g.stroke(); for (let y = 10; y < 500; y += 14) { const w = 58 * Math.sin((y / 512) * Math.PI) + 6; g.strokeStyle = y % 28 ? PALM : PALM2; g.lineWidth = 9; g.beginPath(); g.moveTo(64, y); g.lineTo(64 - w, y + 24); g.moveTo(64, y); g.lineTo(64 + w, y + 24); g.stroke(); } });
const frondM = () => lam("frondC", () => ({ map: frondTex(), alphaTest: 0.5, side: THREE.DoubleSide }));
const trunkM = () => lam("trunkC", () => ({ map: ctex("trunkC", 128, 256, (g) => { g.fillStyle = "#9a6a3e"; g.fillRect(0, 0, 128, 256); for (let y = 0; y < 256; y += 22) { g.fillStyle = "#7a4e2c"; g.fillRect(0, y, 128, 7); g.fillStyle = "rgba(255,220,170,.18)"; g.fillRect(0, y + 8, 128, 4); } }) }));
const FROND = (() => { const g = new THREE.PlaneGeometry(0.9, 3.4, 1, 8); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 1.7, k = y / 3.4; p.setXYZ(i, p.getX(i) * (1 - 0.6 * k), y * 0.85, -1.6 * k * k); } g.computeVertexNormals(); return g; })();
export const palm = (b: Batch, x: number, z: number, h: number, seed: number, cull = true) => {
  if (cull && blocked(x - 2.6, x + 2.6, 0, h + 1.5, z - 2.6, z + 2.6, true)) return;
  const r = rng(seed), lean = U(r, -0.12, 0.12), lean2 = U(r, -0.12, 0.12), tm = trunkM(), fm = frondM();
  const n = 6; let px = x, pz = z;
  for (let i = 0; i < n; i++) { const y = (i / n) * h, nx = px + lean * (h / n) * (i / n) * 2, nz = pz + lean2 * (h / n) * (i / n) * 2; b.add(new THREE.CylinderGeometry(0.17 - i * 0.012, 0.22 - i * 0.012, h / n + 0.05, 9), tm, ME((px + nx) / 2, y + h / (2 * n), (pz + nz) / 2, [lean2 * 0.6, 0, -lean * 0.6])); px = nx; pz = nz; }
  for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2 + r(); b.add(FROND, fm, ME(px, h, pz, [-0.35 - 0.25 * r(), a, 0], [h / 7, h / 7, h / 7])); }
  for (let k = 0; k < 3; k++) b.add(new THREE.SphereGeometry(0.16, 8, 6), col("#c8702a"), M4(px + Math.cos(k * 2) * 0.25, h - 0.3, pz + Math.sin(k * 2) * 0.25)); // dates
};
const jar = (b: Batch, x: number, z: number, h: number, c: string, y = 0) => {
  const pts = [V(0, 0, 0), V(0.22, 0.02, 0), V(0.34, 0.25, 0), V(0.36, 0.5, 0), V(0.26, 0.82, 0), V(0.14, 0.92, 0), V(0.17, 1.0, 0), V(0.0, 1.0, 0)].map((v) => new THREE.Vector2(v.x, v.y));
  b.add(new THREE.LatheGeometry(pts, 14), col(c), M4(x, y, z, 0, [h, h, h]));
  b.add(new THREE.TorusGeometry(0.35 * h, 0.03 * h, 6, 18).rotateX(Math.PI / 2), col(GOLD), M4(x, y + 0.5 * h, z));
};
const basket = (b: Batch, x: number, z: number, s: number, fish = 0, y = 0) => {
  b.add(new THREE.CylinderGeometry(0.35 * s, 0.26 * s, 0.32 * s, 14, 1, true), lam("basketC", () => ({ map: reedMat(), side: THREE.DoubleSide })), M4(x, y + 0.16 * s, z));
  b.add(new THREE.CircleGeometry(0.27 * s, 14).rotateX(-Math.PI / 2), col(REED), M4(x, y + 0.02, z));
  for (let i = 0; i < fish; i++) { const a = i * 2.1; fishMesh(b, x + Math.cos(a) * 0.12 * s, y + 0.3 * s + i * 0.03, z + Math.sin(a) * 0.12 * s, 0.32 * s, a); }
};
const FISH = (() => { const g = new THREE.SphereGeometry(0.5, 10, 6); g.scale(1, 0.32, 0.14); const t = new THREE.ConeGeometry(0.2, 0.3, 4); t.rotateZ(Math.PI / 2); t.translate(0.58, 0, 0); return [g, t]; })();
const fishMesh = (b: Batch, x: number, y: number, z: number, L: number, yaw: number, roll = Math.PI / 2) => {
  for (const g of FISH) b.add(g, col("#9fb6c8"), new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(roll, yaw, 0)), V(L, L, L)));
};
const stall = (b: Batch, x: number, z: number, yaw: number, a: string, c: string, fishN = 3) => {
  const R = (dx: number, dz: number) => [x + Math.cos(yaw) * dx + Math.sin(yaw) * dz, z - Math.sin(yaw) * dx + Math.cos(yaw) * dz] as const;
  if (blocked(x - 1.8, x + 1.8, 0, 2.8, z - 1.8, z + 1.8, true)) return;
  const [cx, cz] = R(0, 0); b.add(UB, lam("reedTable", () => ({ map: rep(reedMat(), 2, 1) })), M4(cx, 0.45, cz, yaw, [2.4, 0.9, 1.0]));
  for (const [dx, dz] of [[-1.15, -0.45], [1.15, -0.45], [-1.15, 0.45], [1.15, 0.45]]) { const [px, pz] = R(dx, dz); cyl(b, col("#8a5a32"), px, 0, pz, 0.05, 0.06, 2.3, 7); }
  const [ax, az] = R(0, 0.1); b.add(new THREE.PlaneGeometry(2.7, 1.5).rotateX(-Math.PI / 2 + 0.3), lam("awnC" + a + c, () => ({ map: awningTex(a, c), side: THREE.DoubleSide })), M4(ax, 2.35, az, yaw));
  for (let i = 0; i < fishN; i++) { const [px, pz] = R(-0.8 + i * 0.4, 0.1); fishMesh(b, px, 0.95, pz, 0.36, yaw + 0.2 * i); }
  const [bx, bz] = R(1.5, 0.6); basket(b, bx, bz, 1.0, 2); const [jx, jz] = R(-1.55, 0.5); jar(b, jx, jz, 0.7, TERRA);
};
const boat = (b: Batch, x: number, z: number, yaw: number, L: number, sail: boolean) => {
  const hull = new THREE.CylinderGeometry(1, 1, 1, 18, 1, false, 0, Math.PI); hull.rotateZ(Math.PI / 2); hull.rotateX(Math.PI);
  const p = hull.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const xx = p.getX(i); p.setY(i, p.getY(i) + 0.9 * xx * xx); } hull.computeVertexNormals();
  b.add(hull, lam("boatC", () => ({ map: ctex("boatC", 512, 128, (g) => { g.fillStyle = "#b9874e"; g.fillRect(0, 0, 512, 128); for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(80,45,20,.35)"; g.fillRect(0, i * 22, 512, 4); } g.fillStyle = TURQ; g.fillRect(0, 0, 512, 14); g.fillStyle = GOLD; g.fillRect(40, 30, 40, 40); }), side: THREE.DoubleSide })), ME(x, 0.35, z, [0, yaw, 0], [L, 0.55, 0.9]));
  if (sail) { cyl(b, col("#8a5a32"), x, 0.3, z, 0.05, 0.06, L * 1.3, 6); b.add(new THREE.PlaneGeometry(L * 0.7, L * 0.95), lam("sailC", () => ({ map: sailTex(), side: THREE.DoubleSide })), ME(x, 0.4 + L * 0.75, z, [0, yaw + Math.PI / 2, 0])); }
};
/** mud-brick flat-roof house: real parts (plinth, parapet, rain spouts, door with lintel, small high windows,
 *  roof clutter: reed shade, jars, a ladder), left out when it blocks a shot */
const BRICKS = [SAND2, MUD, "#d9ae78", "#c99a62", "#e0b98a"];
const houseE = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number) => {
  const across = Math.abs(Math.sin(yaw)) > 0.5, hx = (across ? d : w) / 2 + 0.4, hz = (across ? w : d) / 2 + 0.4;
  if (blocked(x - hx, x + hx, 0, h + 1.6, z - hz, z + hz)) return;
  const base = BRICKS[si % BRICKS.length], plastered = si % 3 === 1;
  const wallM = plastered ? lam("plH" + si % 5, () => ({ map: plaster(CREAM, "plH" + si % 5, si % 2 ? TERRA : LAPIS) })) : lam("mbH" + si % 5, () => ({ map: mudBrick(base, "mbH" + si % 5) }));
  const T = (lx: number, ly: number, lz: number) => V(x + Math.cos(yaw) * lx + Math.sin(yaw) * lz, ly, z - Math.sin(yaw) * lx + Math.cos(yaw) * lz);
  const w2 = w / 2, d2 = d / 2;
  b.add(quad(T(-w2, 0, d2), T(w2, 0, d2), T(w2, h, d2), T(-w2, h, d2), w / 4, h / 4), wallM);
  b.add(quad(T(w2, 0, -d2), T(-w2, 0, -d2), T(-w2, h, -d2), T(w2, h, -d2), w / 4, h / 4), wallM);
  b.add(quad(T(-w2, 0, -d2), T(-w2, 0, d2), T(-w2, h, d2), T(-w2, h, -d2), d / 4, h / 4), wallM);
  b.add(quad(T(w2, 0, d2), T(w2, 0, -d2), T(w2, h, -d2), T(w2, h, d2), d / 4, h / 4), wallM);
  b.add(quad(T(-w2, h, d2), T(w2, h, d2), T(w2, h, -d2), T(-w2, h, -d2), w / 3, d / 3), col(shadeHex(base, 0.92)));
  const trim = col(shadeHex(base, 0.85));
  const box = (lx0: number, lx1: number, y0: number, y1: number, lz0: number, lz1: number, m: THREE.Material) => b.add(UB, m, M4(x + Math.cos(yaw) * (lx0 + lx1) / 2 + Math.sin(yaw) * (lz0 + lz1) / 2, (y0 + y1) / 2, z - Math.sin(yaw) * (lx0 + lx1) / 2 + Math.cos(yaw) * (lz0 + lz1) / 2, yaw, [lx1 - lx0, y1 - y0, lz1 - lz0]));
  box(-w2 - 0.12, w2 + 0.12, 0, 0.45, -d2 - 0.12, d2 + 0.12, trim);              // plinth
  for (const [a0, a1, c0, c1] of [[-w2, w2, d2 - 0.25, d2], [-w2, w2, -d2, -d2 + 0.25], [-w2, -w2 + 0.25, -d2, d2], [w2 - 0.25, w2, -d2, d2]]) box(a0 - 0.05, a1 + 0.05, h, h + 0.55, c0 - 0.05, c1 + 0.05, wallM); // parapet
  box(-w2 - 0.08, w2 + 0.08, h + 0.55, h + 0.66, d2 - 0.3, d2 + 0.08, trim);    // parapet cap
  const dx = (si % 3 - 1) * w * 0.22;                                             // door: frame, lintel, dark opening, step
  box(dx - 0.65, dx + 0.65, 0, 2.15, d2 - 0.02, d2 + 0.06, col(si % 2 ? LAPIS : TURQ));
  box(dx - 0.5, dx + 0.5, 0.05, 2.0, d2 + 0.03, d2 + 0.07, col("#4a2c1c"));
  box(dx - 0.85, dx + 0.85, 2.15, 2.45, d2 - 0.05, d2 + 0.16, col(GOLD));
  box(dx - 0.8, dx + 0.8, 0, 0.16, d2, d2 + 0.6, trim);
  for (const sx of [-1, 1]) { const wx = dx + sx * Math.min(w2 - 0.8, 1.9); if (Math.abs(wx) > w2 - 0.5) continue; box(wx - 0.32, wx + 0.32, h - 1.3, h - 0.75, d2 - 0.02, d2 + 0.05, col("#3a2418")); box(wx - 0.42, wx + 0.42, h - 1.42, h - 1.3, d2 - 0.02, d2 + 0.12, trim); for (let k = 0; k < 3; k++) box(wx - 0.3 + k * 0.28, wx - 0.26 + k * 0.28, h - 1.3, h - 0.75, d2 + 0.04, d2 + 0.08, col("#8a5a32")); }
  for (const sx of [-0.7, 0.7]) box(sx * w2 - 0.1, sx * w2 + 0.1, h + 0.2, h + 0.36, d2, d2 + 0.6, col(TERRA)); // rain spouts
  if (si % 2 === 0) { // roof shade: four posts and a reed mat
    for (const [a, c] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.1], [0.3, 0.1]]) cyl(b, col("#8a5a32"), x + Math.cos(yaw) * a * w + Math.sin(yaw) * c * d, h, z - Math.sin(yaw) * a * w + Math.cos(yaw) * c * d, 0.05, 0.05, 1.7, 6);
    b.add(UB, lam("reedRoof", () => ({ map: rep(reedMat(), 2, 2) })), M4(x + Math.sin(yaw) * -0.1 * d, h + 1.72, z + Math.cos(yaw) * -0.1 * d, yaw, [w * 0.66, 0.08, d * 0.5]));
  }
  if (si % 3 !== 2) { const [jx, jz] = [x + Math.cos(yaw) * (w2 - 0.6) + Math.sin(yaw) * (d2 - 0.7), z - Math.sin(yaw) * (w2 - 0.6) + Math.cos(yaw) * (d2 - 0.7)]; jar(b, jx, jz, 0.8, si % 2 ? TERRA : TURQ, h); }
  if (si % 4 === 1) { // ladder leaning on the front wall
    const lx = -dx * 0.5 + (dx > 0 ? -1.4 : 1.4), p0 = T(lx, 0, d2 + 0.9), p1 = T(lx, h + 0.4, d2 + 0.1);
    for (const s of [-0.25, 0.25]) { const a = T(lx + s, 0, d2 + 0.9), c = T(lx + s, h + 0.4, d2 + 0.1); const mid = a.clone().add(c).multiplyScalar(0.5), L = a.distanceTo(c); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.clone().sub(a).normalize()); b.add(new THREE.CylinderGeometry(0.04, 0.04, L, 6), col("#8a5a32"), new THREE.Matrix4().compose(mid, q, V(1, 1, 1))); }
    for (let k = 1; k < 8; k++) { const t = k / 8, m = p0.clone().lerp(p1, t); b.add(UB, col("#8a5a32"), new THREE.Matrix4().compose(m, new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(0.55, 0.05, 0.05))); }
  }
  if (si % 5 === 3) { // laundry line on the roof
    const a = T(-w2 + 0.4, h + 1.4, 0), c = T(w2 - 0.4, h + 1.4, 0);
    for (const p of [a, c]) cyl(b, col("#8a5a32"), p.x, h, p.z, 0.04, 0.04, 1.45, 6);
    for (let k = 0; k < 4; k++) { const m = a.clone().lerp(c, 0.2 + k * 0.2); b.add(new THREE.PlaneGeometry(0.6, 0.7), lam("cloth" + k, () => ({ map: clayTex([CREAM, TURQ, TERRA, LAPIS][k]), side: THREE.DoubleSide })), M4(m.x, h + 1.05, m.z, yaw)); }
  }
};
/** a seated clay cat statue (a prop: carved, glazed lapis with gold ears) */
const catStatue = (b: Batch, x: number, z: number, s: number, yaw: number, m: THREE.Material = col("#2a3a6a"), y = 0) => {
  ub(b, col(SAND2), x - 0.5 * s, x + 0.5 * s, y, y + 0.5 * s, z - 0.7 * s, z + 0.7 * s);
  const P = (dx: number, dy: number, dz: number) => V(x + Math.cos(yaw) * dx + Math.sin(yaw) * dz, y + dy, z - Math.sin(yaw) * dx + Math.cos(yaw) * dz);
  b.add(new THREE.SphereGeometry(0.42 * s, 14, 10), m, new THREE.Matrix4().compose(P(0, 0.5 * s + 0.55 * s, -0.05 * s), new THREE.Quaternion(), V(1, 1.45, 1.1)));
  b.add(new THREE.SphereGeometry(0.26 * s, 14, 10), m, new THREE.Matrix4().compose(P(0, 1.75 * s, 0.12 * s), new THREE.Quaternion(), V(1, 0.95, 1)));
  for (const sx of [-1, 1]) b.add(new THREE.ConeGeometry(0.09 * s, 0.24 * s, 4), col(GOLD), new THREE.Matrix4().compose(P(sx * 0.14 * s, 2.0 * s, 0.1 * s), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 4, sx * -0.2)), V(1, 1, 1)));
  b.add(new THREE.TorusGeometry(0.2 * s, 0.035 * s, 6, 16), col(GOLD), new THREE.Matrix4().compose(P(0, 1.48 * s, 0.1 * s), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2 - 0.3, yaw, 0)), V(1, 1, 1)));
  for (const sx of [-1, 1]) b.add(new THREE.CylinderGeometry(0.07 * s, 0.08 * s, 0.7 * s, 8), m, M4(P(sx * 0.16 * s, 0, 0.3 * s).x, y + 0.85 * s, P(sx * 0.16 * s, 0, 0.3 * s).z));
};
const obelisk = (b: Batch, x: number, z: number, h: number) => {
  const m = lam("obeliskC", () => ({ map: columnTex("obeliskC", "#e9c98c") }));
  b.add(new THREE.CylinderGeometry(0.5 * 0.7, 0.5, h, 4, 1), m, M4(x, h / 2 + 0.6, z, Math.PI / 4));
  b.add(new THREE.ConeGeometry(0.38, 0.9, 4), col(GOLD), M4(x, h + 0.6 + 0.45, z, Math.PI / 4));
  ub(b, col(SAND2), x - 0.8, x + 0.8, 0, 0.6, z - 0.8, z + 0.8);
};
const torch = (b: Batch, grp: THREE.Group, x: number, y: number, z: number) => {
  cyl(b, col("#6a4a2a"), x, y, z, 0.06, 0.09, 1.6, 8); b.add(new THREE.CylinderGeometry(0.26, 0.14, 0.3, 12), col(GOLD), M4(x, y + 1.75, z));
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.62, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.7, 0.5) })); fl.position.set(x, y + 2.15, z); fl.layers.set(NOINK); grp.add(fl);
  const gl = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.8, 0.25), transparent: true, opacity: 0.35, depthWrite: false })); gl.position.copy(fl.position); gl.layers.set(NOINK); grp.add(gl);
};
const column = (b: Batch, x: number, z: number, h: number, r: number, key: string, base: string) => {
  const m = lam(key, () => ({ map: columnTex(key, base) }));
  b.add(new THREE.CylinderGeometry(r * 0.9, r, h, 18), m, M4(x, h / 2 + 0.3, z));
  b.add(new THREE.CylinderGeometry(r * 1.3, r * 1.25, 0.3, 18), col(SAND2), M4(x, 0.15, z));
  // papyrus-bud capital: flared bowl in turquoise and gold, abacus block
  b.add(new THREE.CylinderGeometry(r * 1.45, r * 0.9, h * 0.12, 18), col(TURQ), M4(x, h + 0.3 + h * 0.06, z));
  b.add(new THREE.TorusGeometry(r * 1.3, r * 0.12, 6, 18).rotateX(Math.PI / 2), col(GOLD), M4(x, h + 0.3 + h * 0.11, z));
  ub(b, col(SAND2), x - r * 1.2, x + r * 1.2, h + 0.3 + h * 0.12, h + 0.3 + h * 0.12 + 0.4, z - r * 1.2, z + r * 1.2);
};
const pyramid = (b: Batch, x: number, z: number, s: number) => {
  b.add(new THREE.ConeGeometry(s * 0.75, s * 0.62, 4, 1), lam("pyrC", () => ({ map: rep(mudBrick("#e6c48a", "pyrBrick"), 6, 4) })), M4(x, s * 0.31 - 0.5, z, Math.PI / 4));
  b.add(new THREE.ConeGeometry(s * 0.12, s * 0.1, 4, 1), col(GOLD), M4(x, s * 0.62 - 0.5 - s * 0.05, z, Math.PI / 4));
};

export type Sets = { out: THREE.Group; hall: THREE.Group; water: THREE.Mesh; throneGlow: THREE.Mesh; tub: THREE.Group; crown: THREE.Group; shafts: THREE.Mesh[] };

export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]): Sets => {
  void kit; setSight(rays);
  const out = new THREE.Group(), hall = new THREE.Group();
  root.add(out, hall);
  const r = rng(11);
  // ================= exterior =================
  let b = new Batch();
  b.add(quadUp(-700, 700, -700, 31, 350, 183, -0.02), lam("sandG", () => ({ map: rep(sandGround(), 1, 1) })));
  // riverbank: a darker damp clay strip, then the Nile
  b.add(quadUp(-700, 700, 27, 31.5, 300, 2, 0.005), col("#a8784a"));
  const water = new THREE.Mesh(quadUp(-700, 700, 31, 150, 70, 6, -0.25), lam("nileW", () => ({ map: rep(waterTex(), 1, 1) })));
  water.receiveShadow = true; out.add(water);
  b.add(quadUp(-700, 700, 150, 700, 300, 150, -0.02), lam("sandG", () => ({ map: rep(sandGround(), 1, 1) }))); // far bank
  b.add(quadUp(-700, 700, 148, 152, 300, 2, 0.0), col("#a8784a"));
  for (let i = 0; i < 26; i++) houseE(b, -200 + i * 16 + r() * 5, 162 + r() * 10, Math.PI, 7, 6, 4 + r() * 2, i); // far-bank village
  // paved market square + the street to the temple
  b.add(quadUp(-14, 14, 10, 27, 7, 4, 0.01), lam("pavedC", () => ({ map: rep(paved(), 1, 1) })));
  b.add(quadUp(-3.5, 3.5, STAIR0, 10, 2, 18, 0.012), lam("pavedC", () => ({ map: rep(paved(), 1, 1) })));
  b.add(quadUp(-16, 16, STAIR0 + 2, STAIR0 + 10, 8, 2, 0.013), lam("pavedC", () => ({ map: rep(paved(), 1, 1) })));
  // river steps (STEPS): six stone steps down into the water, a mooring post
  const [sx0, , sz0] = STEPS;
  for (let i = 0; i < 6; i++) ub(b, lam("stepStone", () => ({ map: rep(mudBrick("#d9c08e", "stepBrick"), 1, 0.5) })), sx0 - 3, sx0 + 3, -0.3, 0.02 - i * 0.12, sz0 + i * 0.55, sz0 + i * 0.55 + 0.6);
  cyl(b, col("#8a5a32"), sx0 + 3.4, -0.3, sz0 + 1.4, 0.12, 0.14, 1.6, 8);
  basket(b, sx0 - 2.4, sz0 - 0.6, 1.0, 0); jar(b, sx0 + 2.6, sz0 - 0.8, 0.6, TERRA);
  // dock clutter at the steps and the market edge: moored boats, nets, crates, oars, baskets, jars, a reed bundle
  boat(b, sx0 + 1.2, sz0 + 4.2, 1.45, 3.2, false); boat(b, MARKET[0] - 6, 33.5, 1.6, 3.6, true);
  const crate = (x: number, z: number, s: number, ry: number) => b.add(UB, lam("crateC", () => ({ map: rep(reedMat(), 1, 1) })), M4(x, s / 2, z, ry, [s, s, s]));
  for (const [x, z, s, ry] of [[sx0 - 3.6, sz0 - 1.2, 0.6, 0.3], [sx0 - 4.2, sz0 - 0.6, 0.5, -0.2], [sx0 - 3.9, sz0 - 0.9, 0.45, 0.6], [MARKET[0] - 3.8, 27.5, 0.7, 0.1], [MARKET[0] + 5.6, 28.0, 0.6, -0.4], [MARKET[0] - 12, 28.4, 0.6, 0.5]] as const) crate(x, z, s, ry);
  for (const [x, z] of [[sx0 + 2.0, sz0 - 1.4], [MARKET[0] - 2.4, 28.6], [MARKET[0] + 12.6, 27.8]] as const) b.add(new THREE.SphereGeometry(0.6, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), lam("netC", () => ({ map: ctex("netT", 128, 128, (g) => { g.fillStyle = "#b8a070"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "#6a5030"; g.lineWidth = 3; for (let i = 0; i < 128; i += 12) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); } }) })), M4(x, 0, z, 0, [1, 0.35, 1])); // piled nets
  for (const [x, z, ry] of [[sx0 - 1.6, sz0 - 1.6, 0.4], [MARKET[0] + 3, 28.8, -0.3]] as const) b.add(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 6).rotateZ(Math.PI / 2 - 0.05), col("#8a5a32"), M4(x, 0.08, z, ry)); // oars
  for (let i = 0; i < 6; i++) jar(b, sx0 + 2.4 + (i % 3) * 0.45, sz0 - 1.4 - Math.floor(i / 3) * 0.45, 0.45 + 0.1 * (i % 2), [TERRA, SAND2, TURQ][i % 3]);
  for (let i = 0; i < 5; i++) basket(b, MARKET[0] - 1.5 + i * 0.75, 27.4 + (i % 2) * 0.4, 0.8, i % 2 ? 3 : 1);
  // market floor clutter (verifier round 3): baskets, jars, a fish-cleaning table, rope coils, a pile of melons, sacks
  for (const [x, z, k] of [[-4.6, 19.4, 0], [-5.4, 20.6, 1], [-3.8, 20.8, 2], [5.2, 20.0, 3], [6.2, 21.2, 4], [4.6, 21.6, 5], [-6.2, 22.4, 6], [-1.4, 19.0, 7], [1.6, 19.4, 8], [6.8, 23.0, 9], [-2.6, 25.6, 10], [-4.2, 24.6, 11]] as const) { if (k % 3 === 0) basket(b, MARKET[0] + x, z, 0.9, 2); else if (k % 3 === 1) jar(b, MARKET[0] + x, z, 0.55, [TERRA, TURQ, SAND2][k % 3]); else b.add(new THREE.SphereGeometry(0.28, 12, 8), lam("sackC", () => ({ map: clayTex("#cdb48a") })), M4(MARKET[0] + x, 0.22, z, k, [1, 0.8, 1])); }
  // along the market shot's sightline (camera at about (-3.4, 15.8) looking at Raka's spot): both sides, clear of Ears' path
  { const cx0 = -3.4, cz0 = 15.8, dx = RSTALL[0] - cx0, dz = RSTALL[2] - cz0, L = Math.hypot(dx, dz), nx = -dz / L, nz = dx / L; let k = 0;
    const segD = (x: number, z: number) => { const ax = -3, az = 21, bx = 2.5, bz = 23.6, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2))); return Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)); };
    for (const t of [0.3, 0.42, 0.55, 0.68, 0.8, 0.92]) for (const side of [-1, 1]) for (const off of [1.1, 1.9]) {
      const x = cx0 + dx * t + nx * side * off, z = cz0 + dz * t + nz * side * off; k++;
      if (segD(x, z) < 0.9 || Math.hypot(x - RSTALL[0], z - RSTALL[2]) < 1.2) continue;
      if (k % 4 === 0) basket(b, x, z, 0.85, k % 3); else if (k % 4 === 1) jar(b, x, z, 0.5 + 0.1 * (k % 2), [TERRA, TURQ, SAND2, LAPIS][k % 4]); else if (k % 4 === 2) b.add(new THREE.SphereGeometry(0.26, 12, 8), lam("sackC", () => ({ map: clayTex("#cdb48a") })), M4(x, 0.2, z, k, [1, 0.8, 1])); else { b.add(UB, lam("crateC", () => ({ map: rep(reedMat(), 1, 1) })), M4(x, 0.25, z, k * 0.7, [0.5, 0.5, 0.5])); b.add(new THREE.SphereGeometry(0.12, 8, 6), col("#7aa83e"), M4(x, 0.58, z)); }
    }
    stall(b, RSTALL[0] - 4.4, 26.6, Math.PI, TURQ, GOLD, 3); stall(b, RSTALL[0] + 3.4, 26.9, Math.PI, TERRA, CREAM, 2);
  }
  ub(b, lam("reedTable", () => ({ map: rep(reedMat(), 2, 1) })), MARKET[0] - 4.4, MARKET[0] - 2.8, 0.75, 0.85, 21.4, 22.2); for (let k = 0; k < 3; k++) fishMesh(b, MARKET[0] - 4.0 + k * 0.4, 0.9, 21.8, 0.36, 0.2); jar(b, MARKET[0] - 3.6, 22.6, 0.5, TERRA);
  for (let k = 0; k < 7; k++) b.add(new THREE.SphereGeometry(0.16, 10, 8), col(k % 2 ? "#5f9a3e" : "#7aa83e"), M4(MARKET[0] + 5.6 + (k % 3) * 0.28, 0.14 + Math.floor(k / 3) * 0.2, 21.5 + (k % 2) * 0.2, 0, [1.1, 0.9, 1])); // melons
  for (const [x, z] of [[MARKET[0] - 1.6, 23.2], [MARKET[0] + 6.4, 25.6]] as const) b.add(new THREE.TorusGeometry(0.22, 0.06, 6, 16).rotateX(Math.PI / 2), col("#b8a070"), M4(x, 0.06, z)); // rope coils
  for (let i = 0; i < 3; i++) { basket(b, HUT[0] + 1.6 + i * 0.5, HUT[2] + 1.0, 0.8, i); jar(b, HUT[0] - 1.9 + i * 0.4, HUT[2] + 2.0, 0.45, [TERRA, TURQ, SAND2][i]); }
  palm(b, HUT[0] + 3.2, HUT[2] - 0.6, 6.5, 501, false); b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 6).rotateZ(Math.PI / 2 - 0.4), col("#8a5a32"), M4(HUT[0] - 1.4, 0.6, HUT[2] + 1.6, 0.3));
  // Raka's reed hut: woven walls, palm-leaf roof, a mat and a lamp
  const [hx0, , hz0] = HUT;
  b.add(new THREE.CylinderGeometry(1.7, 1.8, 2.0, 16, 1, true), lam("hutWall", () => ({ map: rep(reedMat(), 3, 1), side: THREE.DoubleSide })), M4(hx0, 1.0, hz0));
  b.add(new THREE.ConeGeometry(2.3, 1.4, 16), lam("hutRoof", () => ({ map: rep(reedMat(), 4, 1) })), M4(hx0, 2.7, hz0));
  ub(b, col("#3a2418"), hx0 - 0.5, hx0 + 0.5, 0, 1.5, hz0 + 1.72, hz0 + 1.8);
  b.add(new THREE.CircleGeometry(1.0, 16).rotateX(-Math.PI / 2), lam("matC", () => ({ map: reedMat() })), M4(hx0 + 0.3, 0.02, hz0 + 2.6));
  jar(b, hx0 - 1.6, hz0 + 1.4, 0.5, TURQ);
  // market stalls (MARKET), Raka's mat, fish racks, baskets, jars, a cat statue, palms
  const [mx, , mz] = MARKET;
  const awn: [string, string][] = [[TURQ, CREAM], [TERRA, CREAM], [LAPIS, GOLD], [GOLD, CREAM], [TURQ, GOLD], [TERRA, GOLD]];
  ([[-9, 14, 0.2], [-5, 13, 0], [5, 13, 0], [9.5, 14, -0.2], [-10.5, 20, 1.2], [10.5, 19.5, -1.3], [-7, 24.5, Math.PI - 0.1], [8.5, 24.8, Math.PI + 0.1]] as const)
    .forEach(([x, z, y], i) => stall(b, mx + x, z, y, ...awn[i % 6], 2 + (i % 3)));
  houseE(b, 9, 17, 0, 4, 3, 3, 4); // the little storehouse Ears watches from (line 25)
  b.add(new THREE.PlaneGeometry(1.8, 1.2).rotateX(-Math.PI / 2), lam("matC", () => ({ map: reedMat() })), M4(RSTALL[0], 0.03, RSTALL[2] - 0.6));
  for (let i = 0; i < 2; i++) { const x = mx - 13 + i * 26; cyl(b, col("#8a5a32"), x, 0, mz + 4, 0.06, 0.06, 2.2, 6); cyl(b, col("#8a5a32"), x, 0, mz + 6, 0.06, 0.06, 2.2, 6); b.add(new THREE.CylinderGeometry(0.03, 0.03, 2.0, 5).rotateX(Math.PI / 2), col("#8a5a32"), M4(x, 2.1, mz + 5)); for (let k = 0; k < 5; k++) fishMesh(b, x, 1.75, mz + 4.2 + k * 0.4, 0.4, Math.PI / 2, 0); } // fish drying racks
  for (let i = 0; i < 14; i++) { const a = r() * Math.PI * 2, d = 6 + r() * 6; const x = mx + Math.cos(a) * d, z = mz + Math.sin(a) * d * 0.5; if (Math.hypot(x - RSTALL[0], z - RSTALL[2]) < 2.4 || Math.abs(x) < 1.6) continue; if (i % 2) basket(b, x, z, 0.9 + r() * 0.3, i % 4 ? 2 : 0); else jar(b, x, z, 0.6 + r() * 0.4, [TERRA, TURQ, SAND2, LAPIS][i % 4]); }
  catStatue(b, mx - 13.5, mz - 6, 0.9, 0.6); catStatue(b, mx + 13.5, mz - 6, 0.9, -0.6);
  for (const [x, z, h] of [[-16, 26, 8], [16, 25, 9], [-20, 12, 7.5], [21, 14, 8.5], [-28, 27, 9], [32, 27, 8], [-40, 25, 9.5], [44, 26, 8], [12, 28.5, 7]] as const) palm(b, x, z, h, x * 7 + z);
  for (let i = 0; i < 40; i++) { const x = -120 + i * 6 + r() * 3; if (Math.abs(x - sx0) < 5 || Math.abs(x) < 15) continue; b.add(new THREE.ConeGeometry(0.4, 1.6 + r(), 5), col(i % 2 ? PALM : "#7a9a3e"), M4(x, 0.6, 30.5 + r() * 1.2)); } // reed tufts at the water
  // boats on the Nile (and the far bank)
  boat(b, -14, 40, 0.1, 4.0, true); boat(b, 22, 46, -0.2, 3.4, false); boat(b, 4, 62, 0.3, 5.0, true); boat(b, -40, 78, -0.1, 5.5, true); boat(b, 50, 90, 0.2, 4.5, true); boat(b, -8, 36.5, 1.5, 2.6, false);
  for (let i = 0; i < 70; i++) palm(b, -340 + i * 10 + r() * 6, 154 + r() * 24, 7 + r() * 5, 900 + i, false);
  // street houses (fronts face the street, x = 0), the family courtyard, palms
  let k = 0;
  for (const s of [-1, 1]) {
    let z = 6;
    while (z > STAIR0 + 6) {
      const w = [7, 8, 6.5][k % 3], h = [4.4, 5.2, 6.0][(k * 7) % 3];
      const inFam = s < 0 && Math.abs(z - w / 2 - FAMILY[2]) < 9, inCourt = s > 0 && Math.abs(z - w / 2 - COURT[2]) < 10;
      if (!inFam && !inCourt) houseE(b, s * 9.0, z - w / 2, s < 0 ? Math.PI / 2 : -Math.PI / 2, w, 8, h, k * 3 + (s > 0 ? 1 : 0));
      if (k % 2 && !inFam && !inCourt) palm(b, s * 4.6, z - 1.2, 6.5 + (k % 3), k * 13 + s);
      if (k % 3 === 0) jar(b, s * 4.4, z - w + 1.2, 0.7, [TERRA, TURQ][k % 2]);
      z -= w + 1.2; k++;
    }
  }
  for (const xr of [-24, 24, -38, 38]) { let z = 4; while (z > -66) { const fam = Math.hypot(xr - FAMILY[0], z - FAMILY[2]) < 12, crt = Math.hypot(xr - COURT[0], z - COURT[2]) < 13; if (!fam && !crt) houseE(b, xr, z, xr < 0 ? Math.PI / 2 : -Math.PI / 2, 8, 8, [4.5, 5.5, 6.2][Math.floor(r() * 3)], Math.floor(r() * 9)); z -= 10 + r() * 3; } }
  // ---- family courtyard (FAMILY): low walls, doorway, the little cat shrine, a loom, jars, palm ----
  const [fx, , fz] = FAMILY;
  b.add(quadUp(fx - 6, fx + 6, fz - 6, fz + 6, 3, 3, 0.015), lam("pavedC", () => ({ map: rep(paved(), 1, 1) })));
  const fw = lam("famWall", () => ({ map: plaster("#e7c58f", "famWallT", TERRA, GOLD) }));
  ub(b, fw, fx - 6, fx + 6, 0, 2.6, fz - 6.3, fz - 6); ub(b, fw, fx - 6.3, fx - 6, 0, 2.6, fz - 6, fz + 6); ub(b, fw, fx - 6, fx + 6, 0, 2.6, fz + 6, fz + 6.3);
  ub(b, fw, fx + 6, fx + 6.3, 0, 2.6, fz - 6, fz - 1.4); ub(b, fw, fx + 6, fx + 6.3, 0, 2.6, fz + 1.4, fz + 6); ub(b, col(GOLD), fx + 5.9, fx + 6.4, 2.6, 2.9, fz - 1.8, fz + 1.8);
  houseE(b, fx - 3, fz - 3.5, 0, 6, 4, 4.4, 2);
  ub(b, col(SAND2), fx - 5.5, fx - 4.3, 0, 1.0, fz + 3.6, fz + 5.2); // shrine niche base
  ub(b, col(LAPIS), fx - 5.6, fx - 4.2, 1.0, 2.2, fz + 3.5, fz + 3.62); catStatue(b, fx - 4.9, fz + 4.5, 0.38, Math.PI / 2 + 0.4, col("#2a3a6a"), 1.0);
  for (let i = 0; i < 3; i++) b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 8), col(CREAM), M4(fx - 4.5 + i * 0.2, 1.07, fz + 3.9)); // offering cups
  jar(b, fx + 4.6, fz - 4.6, 0.8, TERRA); jar(b, fx + 5.2, fz - 4.0, 0.6, TURQ); basket(b, fx + 4.8, fz + 4.6, 1.1, 0);
  for (const [dx, dz] of [[-1.0, 0.5], [1.0, 0.5]]) cyl(b, col("#8a5a32"), fx + 3 + dx, 0, fz + 3 + dz, 0.05, 0.05, 1.8, 6); ub(b, col("#8a5a32"), fx + 1.9, fx + 4.1, 1.7, 1.8, fz + 3.4, fz + 3.6); b.add(new THREE.PlaneGeometry(1.8, 1.3), lam("loomC", () => ({ map: awningTex(TERRA, CREAM), side: THREE.DoubleSide })), M4(fx + 3, 1.05, fz + 3.5)); // loom
  palm(b, fx + 3.8, fz - 3.6, 6.5, 77, false);
  b.add(new THREE.SphereGeometry(0.8, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), col("#c48a55"), M4(fx + 4.8, 0, fz - 3.6)); b.add(new THREE.CircleGeometry(0.25, 12), col("#3a2418"), M4(fx + 4.2, 0.25, fz - 3.25, -0.9)); // bread oven
  cyl(b, col("#b8a890"), fx - 4.6, 0, fz + 0.4, 0.45, 0.5, 0.3, 14); b.add(new THREE.CylinderGeometry(0.12, 0.12, 0.6, 10).rotateZ(Math.PI / 2), col("#a89880"), M4(fx - 4.6, 0.42, fz + 0.4)); // grinding stone
  for (let k = 0; k < 6; k++) b.add(new THREE.SphereGeometry(0.07, 8, 6), col("#d8a050"), M4(fx - 2.5 + k * 0.14, 2.0 - (k % 2) * 0.1, fz - 5.8)); // hanging onions
  b.add(new THREE.SphereGeometry(0.22, 12, 10), col("#f2ede0"), M4(fx + 2.2, 0.24, fz + 3.6, 0, [1.3, 0.9, 0.9])); cyl(b, col("#f2ede0"), fx + 2.45, 0.3, fz + 3.6, 0.05, 0.06, 0.3, 8); b.add(new THREE.SphereGeometry(0.08, 10, 8), col("#f2ede0"), M4(fx + 2.5, 0.62, fz + 3.6)); b.add(new THREE.ConeGeometry(0.03, 0.08, 6).rotateZ(-Math.PI / 2), col("#e8903a"), M4(fx + 2.6, 0.62, fz + 3.6)); // a goose
  ub(b, col("#8a5a32"), fx - 5.8, fx + 5.8, 1.7, 1.78, fz - 6.0, fz - 5.65); for (let i = 0; i < 14; i++) jar(b, fx - 5.4 + i * 0.8, fz - 5.82, 0.32 + 0.06 * (i % 2), [TERRA, TURQ, CREAM, LAPIS][i % 4], 1.78);
  for (let i = 0; i < 4; i++) { cyl(b, col(TERRA), fx - 4 + i * 2.6, 0, fz - 5.2, 0.26, 0.2, 0.42, 12); b.add(new THREE.SphereGeometry(0.34, 10, 8), col(i % 2 ? PALM : "#7aa83e"), M4(fx - 4 + i * 2.6, 0.7, fz - 5.2, 0, [1, 1.2, 1])); }
  // ---- the high priest's courtyard (COURT): colonnade, pool, perfume jars, cat statue ----
  const [cx0, , cz0] = COURT;
  b.add(quadUp(cx0 - 8, cx0 + 8, cz0 - 8, cz0 + 8, 4, 4, 0.016), lam("pavedC", () => ({ map: rep(paved(), 1, 1) })));
  const cwall = lam("courtWall", () => ({ map: frieze("courtFrieze") }));
  b.add(quad(V(cx0 - 8, 0, cz0 - 8), V(cx0 + 8, 0, cz0 - 8), V(cx0 + 8, 5, cz0 - 8), V(cx0 - 8, 5, cz0 - 8), 1, 1), cwall);
  b.add(quad(V(cx0 + 8, 0, cz0 - 8), V(cx0 + 8, 0, cz0 + 8), V(cx0 + 8, 5, cz0 + 8), V(cx0 + 8, 5, cz0 - 8), 1, 1), cwall);
  ub(b, col(SAND2), cx0 - 8.3, cx0 + 8.3, 5, 5.4, cz0 - 8.3, cz0 - 7.7); ub(b, col(SAND2), cx0 + 7.7, cx0 + 8.3, 5, 5.4, cz0 - 8.3, cz0 + 8.3);
  for (let i = 0; i < 5; i++) column(b, cx0 - 6 + i * 3, cz0 - 6.2, 3.6, 0.32, "colCourt", "#efd9a8");
  for (let i = 0; i < 4; i++) column(b, cx0 + 6.2, cz0 - 3 + i * 3, 3.6, 0.32, "colCourt", "#efd9a8");
  ub(b, col(SAND2), cx0 - 7, cx0 + 7, 4.35, 4.75, cz0 - 6.8, cz0 - 5.6); ub(b, col(SAND2), cx0 + 5.6, cx0 + 6.8, 4.35, 4.75, cz0 - 6.8, cz0 + 7);
  const [px0, , pz0] = POOL;
  for (const [a0, a1, c0, c1] of [[-2.2, 2.2, -1.6, -1.3], [-2.2, 2.2, 1.3, 1.6], [-2.2, -1.9, -1.3, 1.3], [1.9, 2.2, -1.3, 1.3]]) ub(b, lam("poolRim", () => ({ map: rep(mudBrick("#e9d2a0", "rimBrick"), 0.5, 0.5) })), px0 + a0, px0 + a1, 0, 0.45, pz0 + c0, pz0 + c1);
  b.add(quadUp(px0 - 1.9, px0 + 1.9, pz0 - 1.3, pz0 + 1.3, 1, 1, 0.3), lam("poolW", () => ({ map: rep(waterTex(), 0.4, 0.4) })));
  for (let i = 0; i < 6; i++) jar(b, cx0 + 3.6 + (i % 3) * 0.7, cz0 + 4.5 + Math.floor(i / 3) * 0.8, 0.45 + (i % 2) * 0.2, [TURQ, GOLD, LAPIS][i % 3]); // perfume jars
  ub(b, col(TERRA), cx0 + 3.2, cx0 + 5.6, 0, 0.8, cz0 + 4.1, cz0 + 4.3);
  catStatue(b, cx0 - 5.5, cz0 + 5.5, 1.2, Math.PI * 0.75); catStatue(b, cx0 + 6.8, cz0 - 7.0, 0.8, -0.3);
  palm(b, cx0 - 6.4, cz0 - 1.2, 7, 31, false); palm(b, cx0 + 4.2, cz0 + 7.2, 6.4, 37, false);
  // ---- temple: staircase, pylon gate, flag masts, obelisks, cat statues ----
  const stairM = lam("stairC", () => ({ map: rep(mudBrick("#e6c890", "stairBrick"), 2, 0.5) }));
  const nSt = 14;
  for (let i = 0; i < nSt; i++) ub(b, stairM, -9, 9, 0, ((i + 1) / nSt) * STAIR_H, STAIR1, STAIR0 - (i / nSt) * (STAIR0 - STAIR1));
  ub(b, stairM, -26, 26, 0, STAIR_H, -100, STAIR1); // temple terrace
  for (const s of [-1, 1]) { ub(b, col(SAND2), s * 9 - 0.5, s * 9 + 0.5, 0, STAIR_H + 0.6, STAIR1, STAIR0); catStatue(b, s * 7.4, STAIR0 + 2.2, 1.4, Math.PI + s * 0.15); }
  const [pyx, , pyz] = PYLON;
  const pyl = lam("pylonC", () => ({ map: frieze("pylonFrieze", "#ecd7a8") }));
  for (const s of [-1, 1]) { // two tapered towers
    const x0 = pyx + s * 3.0, x1 = pyx + s * 14, y0 = STAIR_H, y1 = STAIR_H + 15, tp = 1.4;
    const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
    b.add(quad(V(xa, y0, pyz + 4), V(xb, y0, pyz + 4), V(xb - (s > 0 ? tp : 0), y1, pyz + 4 - tp), V(xa + (s < 0 ? tp : 0), y1, pyz + 4 - tp), 1, 1), pyl);
    ub(b, col(SAND2), xa - 0.2 + (s < 0 ? tp : 0), xb + 0.2 - (s > 0 ? tp : 0), y1, y1 + 0.8, pyz - 4, pyz + 4 - tp + 0.3);
    ub(b, col("#d9bc84"), xa + 0.3, xb - 0.3, y0, y1 - 0.2, pyz - 4, pyz + 3.5);
    for (const fx2 of [xa + 1.4, xb - 1.4]) { cyl(b, col("#8a5a32"), fx2, y0, pyz + 4.6, 0.16, 0.2, 21, 8); b.add(new THREE.PlaneGeometry(1.6, 0.9), lam("pennant" + s, () => ({ map: clayTex(s > 0 ? TERRA : TURQ), side: THREE.DoubleSide })), M4(fx2 + 0.85, y0 + 20, pyz + 4.6)); }
  }
  ub(b, col("#d9bc84"), pyx - 3, pyx + 3, STAIR_H + 8, STAIR_H + 10.5, pyz - 3, pyz + 3.7); // lintel over the gate
  for (const s of [-1, 1]) { const pm = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 8), new THREE.MeshBasicMaterial({ map: frieze("passageF", "#ecd7a8"), color: new THREE.Color(0.72, 0.66, 0.6) })); pm.position.set(pyx + s * 2.94, STAIR_H + 4, pyz - 0.2); pm.rotation.y = -s * Math.PI / 2; out.add(pm); } // the passage walls in soft bounce light
  ub(b, col(GOLD), pyx - 3.2, pyx + 3.2, STAIR_H + 9.1, STAIR_H + 9.7, pyz + 3.6, pyz + 3.9);
  b.add(new THREE.CircleGeometry(0.9, 24), col("#e8603a"), M4(pyx, STAIR_H + 9.2, pyz + 3.95)); // winged sun disc
  for (const s of [-1, 1]) b.add(new THREE.PlaneGeometry(2.4, 0.6), col(LAPIS), M4(pyx + s * 1.9, STAIR_H + 9.3, pyz + 3.96));
  for (const s of [-1, 1]) { ub(b, col("#4a2c1c"), pyx + s * 3.0 - (s > 0 ? 0 : 0.01), pyx + s * 3.01, STAIR_H, STAIR_H + 8, pyz - 3, pyz + 3.7); ub(b, lam("doorGold", () => ({ map: clayTex(GOLD) })), pyx + s * 2.95 - 0.08, pyx + s * 2.95 + 0.08, STAIR_H, STAIR_H + 8, pyz + 3.1, pyz + 3.7); } // open doors folded back
  b.add(quadUp(pyx - 3, pyx + 3, pyz - 24, pyz + 3, 1, 4, STAIR_H + 0.01), lam("pavedC", () => ({ map: rep(paved(), 1, 1) })));
  b.add(quad(V(pyx - 14, STAIR_H, pyz - 24), V(pyx + 14, STAIR_H, pyz - 24), V(pyx + 14, STAIR_H + 9, pyz - 24), V(pyx - 14, STAIR_H + 9, pyz - 24), 2, 1), lam("courtBack", () => ({ map: frieze("courtBackF", "#f2dcae") })));
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) column(b, pyx + s * 2.2, pyz - 6 - i * 4.5, 6.5, 0.45, "colCourt", "#efd9a8");
  for (const s of [-1, 1]) { obelisk(b, s * 17, -68, 13); obelisk(b, s * 22, -64, 9); }
  for (let i = 0; i < 12; i++) palm(b, (i % 2 ? 1 : -1) * (30 + (i >> 1) * 5), -58 - (i % 3) * 5, 7 + (i % 3), 400 + i);
  // ---- far layer: dunes and the pyramids on the horizon ----
  const dune = new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  ([[-260, -260, 190, 34, 90], [120, -330, 240, 40, 110], [330, -150, 160, 30, 120], [-360, -80, 170, 26, 130], [40, -420, 260, 46, 120], [-120, -380, 200, 38, 100], [-300, 420, 260, 30, 80], [300, 440, 220, 26, 90]] as const)
    .forEach(([x, z, sx, sy, sz], i) => b.add(dune, col(["#e6bf82", "#dcb070", "#efcb92"][i % 3]), M4(x, -2, z, 0, [sx, sy, sz])));
  pyramid(b, -170, -300, 120); pyramid(b, -60, -340, 150); pyramid(b, 60, -290, 90);
  b.build(out);
  // ================= throne hall =================
  b = new Batch();
  const [hx, , hz] = HALL;
  b.add(quadUp(hx - 12, hx + 12, hz - 20, hz + 16, 6, 9, 0), lam("hallFloor", () => ({ map: rep(paved(), 1, 1) })));
  const hw = lam("hallWall", () => ({ map: frieze("hallFrieze", "#eedbb0") }));
  b.add(quad(V(hx - 12, 0, hz - 20), V(hx + 12, 0, hz - 20), V(hx + 12, 11, hz - 20), V(hx - 12, 11, hz - 20), 3.4, 1), hw);
  b.add(quad(V(hx + 12, 0, hz - 20), V(hx + 12, 0, hz + 16), V(hx + 12, 11, hz + 16), V(hx + 12, 11, hz - 20), 5.0, 1), hw);
  b.add(quad(V(hx - 12, 0, hz + 16), V(hx - 12, 0, hz - 20), V(hx - 12, 11, hz - 20), V(hx - 12, 11, hz + 16), 5.0, 1), hw);
  b.add(quad(V(hx + 12, 0, hz + 16), V(hx - 12, 0, hz + 16), V(hx - 12, 11, hz + 16), V(hx + 12, 11, hz + 16), 3.4, 1), hw);
  // ceiling: lapis with gold stars, a clerestory slot down the middle for the light shafts
  const ceilM = lam("hallCeil", () => ({ map: ctex("hallCeilT", 512, 512, (g, rr) => { g.fillStyle = "#24407e"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 40; i++) { const x = rr() * 512, y = rr() * 512; g.fillStyle = GOLD; g.beginPath(); for (let q = 0; q < 10; q++) { const a = (q / 10) * Math.PI * 2, rd = q % 2 ? 4 : 10; g.lineTo(x + Math.cos(a) * rd, y + Math.sin(a) * rd); } g.fill(); } }) }));
  for (const [a0, a1] of [[-12, -1.6], [1.6, 12]]) { const m = new THREE.Mesh(quad(V(hx + a0, 11, hz - 20), V(hx + a1, 11, hz - 20), V(hx + a1, 11, hz + 16), V(hx + a0, 11, hz + 16), 2, 6), ceilM); m.castShadow = false; m.receiveShadow = false; hall.add(m); }
  // columns: two rows of six, painted, a back pair framing the entrance (PILLAR is the right one)
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) column(b, hx + s * 5.2, hz + 8 - i * 4.2, 8.5, 0.62, "colHall", "#f0d9a6");
  column(b, PILLAR[0], PILLAR[2], 8.5, 0.62, "colHall", "#f0d9a6"); column(b, hx - 5.2, PILLAR[2], 8.5, 0.62, "colHall", "#f0d9a6");
  // dais with stairs and the golden throne, two cat statues, fans of ostrich-feather (code-built), a lapis backdrop
  const nD = 8;
  for (let i = 0; i < nD; i++) ub(b, lam("daisStep", () => ({ map: rep(mudBrick("#efd29a", "daisBrick"), 1.5, 0.3) })), hx - 4, hx + 4, 0, ((i + 1) / nD) * DAIS_H, DAIS_Z0 - ((i + 1) / nD) * (DAIS_Z0 - DAIS_Z1), DAIS_Z0 - (i / nD) * (DAIS_Z0 - DAIS_Z1) + 0.001);
  ub(b, lam("daisTop", () => ({ map: rep(paved(), 0.4, 0.4) })), hx - 6, hx + 6, 0, DAIS_H, hz - 20, DAIS_Z1);
  for (const s of [-1, 1]) ub(b, col(GOLD), hx + s * 4 - 0.15, hx + s * 4 + 0.15, 0, DAIS_H + 0.5, DAIS_Z1, DAIS_Z0);
  const gold = lam("throneGold", () => ({ map: clayTex(GOLD) })), lap = col(LAPIS);
  const [tx, ty, tz] = THRONE;
  ub(b, gold, tx - 1.0, tx + 1.0, ty, ty + 0.9, tz - 0.8, tz + 0.8); ub(b, lap, tx - 0.85, tx + 0.85, ty + 0.9, ty + 1.0, tz - 0.7, tz + 0.7);
  ub(b, gold, tx - 1.0, tx + 1.0, ty + 0.9, ty + 3.2, tz - 0.95, tz - 0.7); ub(b, lap, tx - 0.7, tx + 0.7, ty + 1.2, ty + 2.9, tz - 0.71, tz - 0.66);
  for (const s of [-1, 1]) { ub(b, gold, tx + s * 1.0 - 0.15, tx + s * 1.0 + 0.15, ty, ty + 1.6, tz - 0.8, tz + 0.8); b.add(new THREE.SphereGeometry(0.22, 12, 8), gold, M4(tx + s * 1.0, ty + 1.75, tz + 0.65)); catStatue(b, tx + s * 3.0, tz + 0.6, 1.1, 0, col("#2a3a6a"), ty); }
  b.add(new THREE.CircleGeometry(1.2, 28), col("#e8603a"), M4(tx, ty + 4.4, tz - 1.0)); for (const s of [-1, 1]) b.add(new THREE.PlaneGeometry(3.4, 0.9), col(LAPIS), M4(tx + s * 2.4, ty + 4.5, tz - 1.02));
  for (const s of [-1, 1]) { cyl(b, gold, tx + s * 1.8, ty, tz - 0.5, 0.05, 0.05, 3.0, 6); for (let q = 0; q < 5; q++) b.add(new THREE.SphereGeometry(0.35, 10, 8), col(q % 2 ? CREAM : "#f2e6cc"), ME(tx + s * 1.8 + (q - 2) * 0.22, ty + 3.2, tz - 0.5, [0, 0, (q - 2) * 0.3], [0.5, 1.2, 0.2])); }
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) torch(b, hall, hx + s * 11.2, 0, hz + 10 - i * 5.4);
  // set dressing (verifier round 1): braziers down the aisle, offering tables, jar rows, reed mats, wall statues,
  // banners on every column, fans, a bright doorway to the court at the back, a painted dais front
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const x = hx + s * 3.3, z = hz + 9 - i * 5.0; cyl(b, col(GOLD), x, 0, z, 0.08, 0.14, 0.9, 10); b.add(new THREE.CylinderGeometry(0.42, 0.24, 0.28, 14), col("#8a5a32"), M4(x, 1.0, z)); const fl = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.7, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 1.5, 0.45) })); fl.position.set(x, 1.45, z); fl.layers.set(NOINK); hall.add(fl); }
  const offering = (x: number, z: number, ry: number) => { ub(b, lam("offerTop", () => ({ map: clayTex("#c8a060") })), x - 0.7, x + 0.7, 0.75, 0.85, z - 0.35, z + 0.35); for (const [dx, dz] of [[-0.6, -0.28], [0.6, -0.28], [-0.6, 0.28], [0.6, 0.28]]) cyl(b, col("#8a5a32"), x + dx, 0, z + dz, 0.04, 0.04, 0.75, 6); for (let k = 0; k < 5; k++) b.add(new THREE.SphereGeometry(0.09, 10, 8), col(["#c83a3a", "#e8b13a", "#7aa83e", "#d9963f", "#8a4aa0"][k]), M4(x - 0.45 + k * 0.22, 0.94, z + 0.05 * Math.sin(k))); b.add(new THREE.SphereGeometry(1, 12, 8), col("#d9963f"), M4(x + 0.3, 0.92, z - 0.15, ry, [0.18, 0.08, 0.1])); jar(b, x - 0.45, z - 0.15, 0.3, TURQ, 0.85); };
  for (const [x, z] of [[hx - 9.6, -1], [hx + 9.6, -1], [hx - 9.6, 6], [hx + 9.6, 6], [hx - 6.0, DAIS_Z0 + 0.5], [hx + 6.0, DAIS_Z0 + 0.5]] as const) offering(x, z, 0.3);
  for (let i = 0; i < 10; i++) for (const s of [-1, 1]) jar(b, hx + s * 11.5, hz - 16 + i * 1.3, 0.55 + 0.15 * (i % 2), [TERRA, TURQ, GOLD, LAPIS][(i + (s > 0 ? 1 : 0)) % 4]);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) catStatue(b, hx + s * 10.6, hz - 14 + i * 7.5, 1.0, s > 0 ? -Math.PI / 2 : Math.PI / 2);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) b.add(new THREE.PlaneGeometry(0.9, 3.2), lam("banner" + (i % 3), () => ({ map: awningTex([TERRA, TURQ, LAPIS][i % 3], GOLD), side: THREE.DoubleSide })), M4(hx + s * 5.2, 6.4, hz + 8 - i * 4.2 + 0.66, 0)); // banners on the columns
  b.add(quadUp(hx - 2.0, hx + 2.0, hz - 8, hz + 15.5, 1, 6, 0.01), lam("aisleRug", () => ({ map: ctex("rugT", 256, 1024, (g) => { g.fillStyle = "#b8402e"; g.fillRect(0, 0, 256, 1024); g.fillStyle = GOLD; g.fillRect(14, 0, 18, 1024); g.fillRect(224, 0, 18, 1024); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? LAPIS : TURQ; g.beginPath(); g.moveTo(128, 30 + i * 64); g.lineTo(168, 62 + i * 64); g.lineTo(128, 94 + i * 64); g.lineTo(88, 62 + i * 64); g.fill(); } }) })));
  const door = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 6.5), new THREE.MeshBasicMaterial({ map: ctex("doorView", 256, 416, (g) => { const gr = g.createLinearGradient(0, 0, 0, 416); gr.addColorStop(0, "#9cc4ea"); gr.addColorStop(0.55, "#f6e3b8"); gr.addColorStop(1, "#e2b87a"); g.fillStyle = gr; g.fillRect(0, 0, 256, 416); for (let i = 0; i < 5; i++) { g.fillStyle = "#4f8a36"; g.beginPath(); g.ellipse(30 + i * 50, 200, 22, 14, 0, 0, 7); g.fill(); g.fillStyle = "#9a6a3e"; g.fillRect(28 + i * 50, 205, 5, 60); } }), color: new THREE.Color(1.3, 1.25, 1.15) }));
  door.position.set(hx, 3.25, hz + 15.98); door.rotation.y = Math.PI; door.layers.set(NOINK); hall.add(door);
  b.add(quad(V(hx + 4, DAIS_H * 0 + 0.0, DAIS_Z1 + 0.002), V(hx + 6, 0, DAIS_Z1 + 0.002), V(hx + 6, DAIS_H, DAIS_Z1 + 0.002), V(hx + 4, DAIS_H, DAIS_Z1 + 0.002)), lam("daisFront", () => ({ map: frieze("daisFrieze", "#e6c890") })));
  b.add(quad(V(hx - 6, 0, DAIS_Z1 + 0.002), V(hx - 4, 0, DAIS_Z1 + 0.002), V(hx - 4, DAIS_H, DAIS_Z1 + 0.002), V(hx - 6, DAIS_H, DAIS_Z1 + 0.002)), lam("daisFront", () => ({ map: frieze("daisFrieze", "#e6c890") })));
  for (const s of [-1, 1]) torch(b, hall, tx + s * 3.6, DAIS_H, tz + 1.4);
  // verifier round 2: Raka's back corner (x 1002..1012, z 8..16) dressed densely, so every framing of him holds 12+ items
  const shelf = (x0: number, x1: number, z: number) => { for (const y of [0.9, 1.7, 2.5]) { ub(b, col("#8a5a32"), x0, x1, y, y + 0.06, z - 0.45, z); for (let i = 0; i < Math.floor((x1 - x0) / 0.42); i++) jar(b, x0 + 0.25 + i * 0.42, z - 0.22, 0.32 + 0.08 * ((i + y * 3) % 2), [TERRA, TURQ, GOLD, LAPIS, CREAM][(i + Math.round(y * 2)) % 5], y + 0.06); } for (const x of [x0, x1]) ub(b, col("#7a4a28"), x - 0.05, x + 0.05, 0, 2.6, z - 0.45, z); };
  shelf(hx + 6.4, hx + 9.6, hz + 15.95); shelf(hx + 2.4, hx + 4.6, hz + 15.95);
  ub(b, col("#8a5a32"), hx + 11.0, hx + 11.9, 0.42, 0.5, hz + 9, hz + 13); for (const z of [9.2, 12.8]) ub(b, col("#7a4a28"), hx + 11.1, hx + 11.8, 0, 0.42, hz + z - 0.1, hz + z + 0.1); // bench
  for (let i = 0; i < 4; i++) basket(b, hx + 10.4 - i * 0.7, hz + 14.6, 0.9, i % 2 ? 3 : 2);
  for (let i = 0; i < 5; i++) b.add(new THREE.CylinderGeometry(0.16, 0.16, 1.5, 12).rotateZ(Math.PI / 2), lam("matRoll" + (i % 2), () => ({ map: rep(reedMat(), 1, 1) })), M4(hx + 10.9, 0.16 + Math.floor(i / 2) * 0.3, hz + 15.2 - (i % 2) * 0.33 - Math.floor(i / 2) * 0.16)); // rolled mats
  for (const [x, z] of [[hx + 11.0, hz + 7.4], [hx + 2.6, hz + 13.8]] as const) { cyl(b, col(TERRA), x, 0, z, 0.32, 0.24, 0.55, 14); palm(b, x, z, 2.4, Math.round(x * 3), false); } // potted palms
  for (const [x, z] of [[hx + 11.4, hz + 10.6], [hx + 5.4, hz + 15.4], [hx + 11.4, hz + 14.2]] as const) { cyl(b, col(GOLD), x, 0, z, 0.04, 0.09, 1.3, 8); b.add(new THREE.SphereGeometry(0.12, 10, 8), col(TERRA), M4(x, 1.36, z, 0, [1.4, 0.6, 1])); const fl = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.7, 0.5) })); fl.position.set(x + 0.1, 1.5, z); fl.layers.set(NOINK); hall.add(fl); } // oil lamps
  for (let i = 0; i < 3; i++) b.add(new THREE.PlaneGeometry(1.1, 2.6), lam("cloth" + i, () => ({ map: awningTex([TURQ, TERRA, LAPIS][i], CREAM), side: THREE.DoubleSide })), M4(hx + 11.95, 4.2, hz + 8.6 + i * 2.4, -Math.PI / 2)); // hanging cloths
  b.add(new THREE.PlaneGeometry(2.2, 3.8), lam("sideDoorT", () => ({ map: ctex("sideDoor", 128, 220, (g) => { const gr = g.createLinearGradient(0, 0, 0, 220); gr.addColorStop(0, "#f6e3b8"); gr.addColorStop(1, "#c99a5e"); g.fillStyle = gr; g.fillRect(0, 0, 128, 220); g.fillStyle = "#e2b87a"; g.fillRect(0, 150, 128, 70); g.fillStyle = "#4f8a36"; g.beginPath(); g.ellipse(90, 120, 30, 18, 0, 0, 7); g.fill(); }) })), M4(hx + 11.97, 1.9, hz + 5.0, -Math.PI / 2)); // a doorway to the side court
  ub(b, col(GOLD), hx + 11.8, hx + 12, 0, 4.0, hz + 3.8, hz + 3.95); ub(b, col(GOLD), hx + 11.8, hx + 12, 0, 4.0, hz + 6.05, hz + 6.2); ub(b, col(GOLD), hx + 11.8, hx + 12, 3.8, 4.1, hz + 3.8, hz + 6.2);
  // more distinct dressing (verifier round 4): a scroll rack, linen bundles, a hanging birdcage with a bird, a water
  // trough, a brazier at the stair foot on each side, a gong, fans on stands, an incense stand with smoke puffs
  { const rk = lam("rackC", () => ({ map: clayTex("#8a5a32") })); ub(b, rk, hx - 11.9, hx - 11.5, 0, 2.4, hz + 9, hz + 11.4); for (let r0 = 0; r0 < 5; r0++) for (let c0 = 0; c0 < 4; c0++) b.add(new THREE.CylinderGeometry(0.07, 0.07, 0.4, 10).rotateZ(Math.PI / 2), col(c0 % 2 ? "#f3e2b8" : "#e6cf98"), M4(hx - 11.4, 0.3 + r0 * 0.45, hz + 9.3 + c0 * 0.55)); }
  for (let i = 0; i < 6; i++) b.add(UB, lam("linenB" + (i % 3), () => ({ map: clayTex([CREAM, "#efe0bf", "#d8ecea"][i % 3]) })), M4(hx + 4.4 + (i % 3) * 0.5, 0.16 + Math.floor(i / 3) * 0.3, hz + 15.2, 0.1 * i, [0.45, 0.28, 0.4])); // linen bundles
  { const cage = new THREE.Group(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.6, 4), col(GOLD)); bar.position.set(Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22); cage.add(bar); } const top = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), col(GOLD)); top.position.y = 0.3; cage.add(top); const bird = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), col("#5fb0d8")); bird.scale.set(1.3, 1, 1); bird.position.y = -0.05; cage.add(bird); const beak = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.06, 6).rotateZ(-Math.PI / 2), col(GOLD)); beak.position.set(0.12, -0.03, 0); cage.add(beak); cage.position.set(hx + 9.0, 3.2, hz + 13.2); cage.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = true; }); hall.add(cage); const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 7.5, 4), col("#6a4a2a")); chain.position.set(hx + 9.0, 7.3, hz + 13.2); hall.add(chain); }
  ub(b, lam("troughC", () => ({ map: rep(mudBrick("#d9c08e", "troughB"), 0.5, 0.3) })), hx + 2.2, hx + 3.8, 0, 0.4, hz + 13.2, hz + 13.8); b.add(quadUp(hx + 2.3, hx + 3.7, hz + 13.3, hz + 13.7, 1, 1, 0.36), lam("nileW", () => ({ map: rep(waterTex(), 0.2, 0.2) })));
  for (const s of [-1, 1]) { const x = hx + s * 3.3, z = DAIS_Z0 + 0.5; cyl(b, col(GOLD), x, 0, z, 0.08, 0.14, 0.9, 10); b.add(new THREE.CylinderGeometry(0.38, 0.22, 0.26, 14), col("#8a5a32"), M4(x, 1.0, z)); const fl = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.6, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 1.5, 0.45) })); fl.position.set(x, 1.42, z); fl.layers.set(NOINK); hall.add(fl); }
  cyl(b, col("#6a4a2a"), hx - 8.6, 0, DAIS_Z0 + 1.6, 0.04, 0.04, 2.0, 6); cyl(b, col("#6a4a2a"), hx - 7.4, 0, DAIS_Z0 + 1.6, 0.04, 0.04, 2.0, 6); b.add(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 24).rotateX(Math.PI / 2), col(GOLD), M4(hx - 8.0, 1.4, DAIS_Z0 + 1.6)); // gong
  for (const s of [-1, 1]) { cyl(b, col(GOLD), hx + s * 7.8, 0, -3.2, 0.03, 0.03, 2.4, 6); b.add(new THREE.SphereGeometry(0.5, 12, 8), col(CREAM), ME(hx + s * 7.8, 2.6, -3.2, [0, 0, 0], [0.9, 0.7, 0.15])); }
  // throne seat: painted front and cat-head finials, a garland on the cushion edge
  b.add(new THREE.PlaneGeometry(2.0, 0.9), lam("throneFront", () => ({ map: frieze("throneFrontF", "#e8b13a") })), M4(tx, ty + 0.45, tz + 0.805));
  for (let k = 0; k < 11; k++) b.add(new THREE.SphereGeometry(0.06, 8, 6), col(k % 2 ? "#e8603a" : "#f2e6cc"), M4(tx - 0.85 + k * 0.17, ty + 0.92 - 0.05 * Math.sin((k / 10) * Math.PI), tz + 0.83));
  for (const s of [-1, 1]) { b.add(new THREE.SphereGeometry(0.16, 12, 10), col(GOLD), M4(tx + s * 1.0, ty + 1.95, tz + 0.65)); for (const e of [-1, 1]) b.add(new THREE.ConeGeometry(0.05, 0.12, 6), col(GOLD), M4(tx + s * 1.0 + e * 0.08, ty + 2.12, tz + 0.65)); }
  // Raka's back corner floor: a painted rug, a cat bowl, scattered fish bones and a dropped sandal (fills the foreground)
  b.add(quadUp(PILLAR[0] - 0.4, PILLAR[0] + 3.4, PILLAR[2] - 2.8, PILLAR[2] + 0.4, 1, 1, 0.012), lam("backRug", () => ({ map: ctex("backRugT", 512, 512, (g) => { g.fillStyle = "#2f8a8a"; g.fillRect(0, 0, 512, 512); g.strokeStyle = GOLD; g.lineWidth = 18; g.strokeRect(24, 24, 464, 464); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { g.fillStyle = (i + j) % 2 ? TERRA : CREAM; g.beginPath(); g.arc(86 + i * 68, 86 + j * 68, 18, 0, 7); g.fill(); } }) })));
  b.add(new THREE.CylinderGeometry(0.16, 0.12, 0.08, 16), col(TURQ), M4(PILLAR[0] + 0.4, 0.04, PILLAR[2] - 1.6));
  for (const [dx, dz, c] of [[0.2, -2.4, TERRA], [2.6, -2.5, LAPIS], [3.0, -0.4, GOLD]] as const) b.add(new THREE.CylinderGeometry(0.3, 0.32, 0.1, 18), lam("cushion" + c, () => ({ map: clayTex(c) })), M4(PILLAR[0] + dx, 0.06, PILLAR[2] + dz, 0, [1, 1, 0.8])); // cushions on the rug
  b.add(new THREE.SphereGeometry(0.07, 10, 8), col("#e8603a"), M4(PILLAR[0] + 1.2, 0.07, PILLAR[2] - 2.6)); // a cat's ball
  // the night hut: a painted wall hanging and a lamp niche so the dark wall reads
  b.add(new THREE.PlaneGeometry(1.0, 1.2), lam("hutHang", () => ({ map: awningTex(TERRA, CREAM), side: THREE.DoubleSide })), M4(HUT[0] - 0.9, 1.1, HUT[2] + 1.62, -0.45));
  for (let i = 0; i < 4; i++) b.add(new THREE.BoxGeometry(0.14, 0.012, 0.02), col(CREAM), M4(PILLAR[0] + 1.6 + i * 0.25, 0.02, PILLAR[2] - 2.2 + (i % 2) * 0.2, i * 0.8));
  b.add(new THREE.BoxGeometry(0.1, 0.02, 0.24), col("#8a5a32"), M4(PILLAR[0] + 2.9, 0.02, PILLAR[2] - 1.1, 0.5));
  // Ears' throne: a red cushion, a scarab, offering bowls on the armrests, an ostrich fan behind
  b.add(new THREE.CylinderGeometry(0.55, 0.6, 0.12, 20), lam("cushionR", () => ({ map: clayTex("#bb3226") })), M4(tx, ty + 1.06, tz + 0.05, 0, [1, 1, 0.8]));
  for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(0.16, 0.1, 0.08, 14), col(GOLD), M4(tx + s * 1.0, ty + 1.65, tz + 0.2)); b.add(new THREE.SphereGeometry(0.06, 8, 6), col(s > 0 ? "#c83a3a" : "#7aa83e"), M4(tx + s * 1.0, ty + 1.72, tz + 0.2)); }
  b.add(new THREE.SphereGeometry(0.09, 12, 8), col("#2a6a5a"), M4(tx + 0.6, ty + 1.0, tz + 0.55, 0, [1, 0.6, 1.3]));
  for (let q = 0; q < 7; q++) b.add(new THREE.SphereGeometry(0.3, 10, 8), col(q % 2 ? CREAM : "#f2e6cc"), ME(tx - 0.0 + (q - 3) * 0.22, ty + 3.6 + Math.cos((q - 3) * 0.4) * 0.2, tz - 0.6, [0, 0, (q - 3) * 0.25], [0.45, 1.1, 0.15]));
  // inside the close framing of Ears on the throne (about 1.2 m wide): fan poles, two seat lamps, a lotus, a fish plate, a scarab, a bead box
  for (const sx of [-1, 1]) { cyl(b, col(GOLD), tx + sx * 0.6, ty + 1.0, tz - 0.45, 0.02, 0.02, 1.3, 6); b.add(new THREE.SphereGeometry(0.22, 12, 8), col(sx > 0 ? CREAM : "#f2e6cc"), ME(tx + sx * 0.6, ty + 2.4, tz - 0.45, [0, 0, sx * 0.3], [0.7, 1.2, 0.18])); }
  for (const sx of [-1, 1]) { cyl(b, col(GOLD), tx + sx * 0.72, ty + 1.0, tz + 0.55, 0.05, 0.07, 0.16, 10); const fl = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.7, 0.5) })); fl.position.set(tx + sx * 0.72, ty + 1.24, tz + 0.55); fl.layers.set(NOINK); hall.add(fl); }
  b.add(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 16), col(CREAM), M4(tx - 0.45, ty + 1.13, tz + 0.5)); b.add(new THREE.SphereGeometry(1, 10, 6), col("#9fb6c8"), M4(tx - 0.45, ty + 1.17, tz + 0.5, 0.5, [0.1, 0.03, 0.035]));
  ub(b, col(LAPIS), tx + 0.32, tx + 0.52, ty + 1.12, ty + 1.24, tz + 0.42, tz + 0.58); b.add(new THREE.SphereGeometry(0.04, 8, 6), col(GOLD), M4(tx + 0.42, ty + 1.27, tz + 0.5));
  jar(b, tx - 0.62, tz - 0.1, 0.22, TURQ, ty + 1.0); b.add(new THREE.SphereGeometry(0.06, 10, 8), col("#e8a0b0"), M4(tx - 0.62, ty + 1.3, tz - 0.1));
  // throne background: two painted columns, braziers, banners behind the throne, petals and a runner on the dais stairs
  for (const s of [-1, 1]) { column(b, tx + s * 2.2, tz - 1.8, 6.0, 0.4, "colHall", "#f0d9a6"); b.add(new THREE.PlaneGeometry(1.0, 3.6), lam("banner" + (s > 0 ? 1 : 2), () => ({ map: awningTex(s > 0 ? TURQ : LAPIS, GOLD), side: THREE.DoubleSide })), M4(tx + s * 1.3, ty + 3.2, tz - 1.15)); cyl(b, col(GOLD), tx + s * 1.15, ty, tz + 1.5, 0.06, 0.12, 0.8, 10); b.add(new THREE.CylinderGeometry(0.3, 0.18, 0.22, 12), col("#8a5a32"), M4(tx + s * 1.15, ty + 0.9, tz + 1.5)); const fl = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 1.5, 0.45) })); fl.position.set(tx + s * 1.15, ty + 1.25, tz + 1.5); fl.layers.set(NOINK); hall.add(fl); }
  for (let i = 0; i < nD; i++) b.add(new THREE.PlaneGeometry(1.6, (DAIS_Z0 - DAIS_Z1) / nD + 0.02).rotateX(-Math.PI / 2), lam("aisleRug", () => ({ map: clayTex("#b8402e") })), M4(hx, ((i + 1) / nD) * DAIS_H + 0.005, DAIS_Z0 - ((i + 0.5) / nD) * (DAIS_Z0 - DAIS_Z1)));
  // throne close framing: painted back panel, lotus jars, an incense burner, a fish on a plate (her offering), fans, offerings at the feet
  b.add(new THREE.PlaneGeometry(1.4, 1.7), lam("throneBackP", () => ({ map: frieze("throneBackF", "#2f56a6") })), M4(tx, ty + 2.05, tz - 0.655));
  for (const s of [-1, 1]) { jar(b, tx + s * 1.25, tz + 0.3, 0.5, s > 0 ? TURQ : LAPIS, ty); for (let k = 0; k < 3; k++) { cyl(b, col(PALM2), tx + s * 1.25 + (k - 1) * 0.06, ty + 0.45, tz + 0.3, 0.012, 0.012, 0.45 + k * 0.08, 5); b.add(new THREE.SphereGeometry(0.07, 10, 8), col(k % 2 ? "#f2e6cc" : "#e8a0b0"), M4(tx + s * 1.25 + (k - 1) * 0.06, ty + 0.92 + k * 0.08, tz + 0.3, 0, [1, 0.7, 1])); } }
  cyl(b, col(GOLD), tx + 0.75, ty, tz + 1.1, 0.12, 0.08, 0.35, 12); b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 18), col(CREAM), M4(tx - 0.7, ty + 0.02, tz + 1.15)); b.add(new THREE.SphereGeometry(1, 10, 6), col("#9fb6c8"), M4(tx - 0.7, ty + 0.07, tz + 1.15, 0.4, [0.16, 0.05, 0.05]));
  for (let k = 0; k < 6; k++) b.add(new THREE.SphereGeometry(0.08, 10, 8), col(["#c83a3a", "#e8b13a", "#7aa83e", "#d9963f", "#8a4aa0", "#f2e6cc"][k]), M4(tx - 0.5 + k * 0.2, ty + 0.08, tz + 1.6));
  for (const s of [-1, 1]) for (let q = 0; q < 3; q++) jar(b, hx + s * (10.4 - q * 0.7), hz + 13.5, 0.6, [TURQ, GOLD, TERRA][q]);
  b.build(hall);
  // sunlight shafts through the clerestory (additive, soft)
  const shaftTex = ctex("shaftC", 64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,230,170,.0)"); gr.addColorStop(0.15, "rgba(255,230,170,.55)"); gr.addColorStop(1, "rgba(255,230,170,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); const h2 = g.createLinearGradient(0, 0, 64, 0); h2.addColorStop(0, "rgba(0,0,0,1)"); h2.addColorStop(0.5, "rgba(0,0,0,0)"); h2.addColorStop(1, "rgba(0,0,0,1)"); g.globalCompositeOperation = "destination-out"; g.fillStyle = h2; g.fillRect(0, 0, 64, 256); });
  const shafts: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 13), new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, color: new THREE.Color(0.9, 0.75, 0.5) })); m.position.set(hx + 1.2, 5.4, hz + 12 - i * 5); m.rotation.set(0, 0.5, 0.42); m.layers.set(NOINK); m.renderOrder = 6; hall.add(m); shafts.push(m); }
  // the glow behind the throne (on for the reveal)
  const throneGlow = new THREE.Mesh(new THREE.CircleGeometry(4, 40), new THREE.MeshBasicMaterial({ map: ctex("glowC", 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,220,140,1)"); gr.addColorStop(1, "rgba(255,220,140,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0, 0, 0) }));
  throneGlow.position.set(tx, ty + 2.4, tz - 0.6); throneGlow.layers.set(NOINK); throneGlow.renderOrder = 4; hall.add(throneGlow);
  // the bath tub (Kamose's fish-oil bath) and Raka's crown (both move)
  const tub = new THREE.Group(); { const tb = new Batch(); const pts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.62, 0.02), new THREE.Vector2(0.72, 0.4), new THREE.Vector2(0.74, 0.62), new THREE.Vector2(0.68, 0.64)]; tb.add(new THREE.LatheGeometry(pts, 24), col(TURQ)); tb.add(new THREE.TorusGeometry(0.71, 0.04, 6, 24).rotateX(Math.PI / 2), col(GOLD), M4(0, 0.5, 0)); tb.add(new THREE.CircleGeometry(0.66, 24).rotateX(-Math.PI / 2), lam("oilC", () => ({ map: clayTex("#d9c25a") })), M4(0, 0.5, 0)); tb.build(tub); tub.position.set(POOL[0] + 3.4, 0, POOL[2] + 2.6); out.add(tub); }
  const crown = new THREE.Group(); crown.visible = false; out.add(crown);
  void tri; void kit;
  return { out, hall, water, throneGlow, tub, crown, shafts };
};

// ---------------- foreground framing objects (story.ts FOREGROUND, about 1 in 3 shots), base at y = 0 ----------------
const objOf = (f: (b: Batch) => void) => { const g = new THREE.Group(), b = new Batch(); f(b); b.build(g, false); g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.matrixAutoUpdate = true; }); return g; };
export const jarObj = () => objOf((b) => jar(b, 0, 0, 1.0, TERRA));
export const basketObj = () => objOf((b) => basket(b, 0, 0, 1.0, 3));
export const columnObj = () => objOf((b) => column(b, 0, 0, 8.5, 0.62, "colHall", "#f0d9a6"));
export const palmObj = () => objOf((b) => palm(b, 0, 0, 7, 99, false));
/** small dressing props for the per-shot dressing pass (world.ts), base at y = 0, each a distinct object */
export const DRESS_KINDS = 10;
export const dressObj = (k: number) => objOf((b) => {
  switch (k % DRESS_KINDS) {
    case 0: jar(b, 0, 0, 0.6, TERRA); break;
    case 1: basket(b, 0, 0, 0.9, 3); break;
    case 2: cyl(b, col(TERRA), 0, 0, 0, 0.24, 0.18, 0.4, 12); palm(b, 0, 0, 1.6, 7, false); break; // potted palm
    case 3: cyl(b, col(GOLD), 0, 0, 0, 0.04, 0.08, 1.2, 8); b.add(new THREE.SphereGeometry(0.11, 10, 8), col(TERRA), M4(0, 1.26, 0, 0, [1.4, 0.6, 1])); break; // oil lamp stand
    case 4: ub(b, col("#8a5a32"), -0.25, 0.25, 0.38, 0.44, -0.2, 0.2); for (const [x, z] of [[-0.2, -0.15], [0.2, -0.15], [-0.2, 0.15], [0.2, 0.15]]) cyl(b, col("#7a4a28"), x, 0, z, 0.025, 0.025, 0.38, 6); break; // stool
    case 5: for (let i = 0; i < 4; i++) b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.42, 10).rotateZ(Math.PI / 2), col(i % 2 ? "#f3e2b8" : "#e6cf98"), M4(0, 0.06 + (i > 1 ? 0.11 : 0), (i % 2) * 0.13 - 0.06)); break; // scroll bundle
    case 6: b.add(new THREE.SphereGeometry(0.3, 12, 8), lam("sackC", () => ({ map: clayTex("#cdb48a") })), M4(0, 0.24, 0, 0, [1, 0.8, 1])); b.add(new THREE.SphereGeometry(0.22, 12, 8), lam("sackC", () => ({ map: clayTex("#cdb48a") })), M4(0.35, 0.18, 0.1, 0, [1, 0.8, 1])); break; // grain sacks
    case 7: jar(b, 0, 0, 0.45, TURQ); jar(b, 0.3, 0.12, 0.35, LAPIS); jar(b, -0.25, 0.15, 0.3, GOLD); break; // jar cluster
    case 8: ub(b, lam("offerTop", () => ({ map: clayTex("#c8a060") })), -0.35, 0.35, 0.5, 0.56, -0.25, 0.25); cyl(b, col("#8a5a32"), 0, 0, 0, 0.05, 0.08, 0.5, 8); for (let i = 0; i < 4; i++) b.add(new THREE.SphereGeometry(0.07, 8, 6), col(["#c83a3a", "#e8b13a", "#7aa83e", "#d9963f"][i]), M4(-0.2 + i * 0.13, 0.62, 0)); break; // fruit table
    default: catStatue(b, 0, 0, 0.45, 0); break;
  }
});
