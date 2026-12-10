// "In This Town: Midnight Doodles" doodles: wobbly flat 2D crayon drawings (thick waxy outlines, scribbled hatch fills
// with paper showing through) that stand in the 3D toon town. Every doodle "boils" (its lines re-wobble every few
// frames, pose.boil 0..2), the classic hand-drawn look, so they never feel like the clean toon people.
//   potato     Raka's potato: lumpy brown blob, stick legs and arms, a huge grin (pose.chomp opens the mouth)
//   cat        Raka's cat: orange, SIX legs, crooked whiskers, lopsided ears (pose.step runs the legs)
//   dog        Raka's dog: bus-sized, blue-grey with scribbled spots, floppy ears (pose.bark opens the jaw)
//   eraser     Raka's eraser: pink block with angry eyebrows and stubby legs (pose.rub tilts it)
//   bread      the biggest loaf in history: golden, scored top, a determined little face
//   unicorn    Priya's unicorn: a GOOD drawing (neat lines, rainbow mane), the contrast to Raka's
//   racecar    Ben's race car: red, number 7, flames, big wheels
//   sun2d / note doodle extras on paper (classroom notebook pages)
// Each kind is drawn on its own canvas (DOODLE_SIZE), the ground line at y = h - 25 (same contract as the toon cards).
type G = CanvasRenderingContext2D;
export type DPose = { boil?: number; step?: number; chomp?: number; bark?: number; rub?: number; expr?: string; neat?: boolean; t?: number };
export const DOODLE_SIZE: Record<string, [number, number]> = {
  potato: [700, 640], cat: [1000, 760], dog: [1200, 720], eraser: [760, 560], bread: [1100, 640], unicorn: [900, 760], racecar: [1000, 480],
};
const CRAYON_INK = "#2b2140";

// seeded noise
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const jit = (seed: number, i: number, amt: number) => (hash(seed * 31.7 + i * 7.13) - 0.5) * 2 * amt;

/** a wobbly closed or open path: points get a small seeded jitter, then a smooth curve through them */
function wob(pts: number[][], seed: number, amt: number) {
  return pts.map(([x, y], i) => [x + jit(seed, i * 2, amt), y + jit(seed, i * 2 + 1, amt)]);
}
function curve(g: G, pts: number[][], close: boolean) {
  g.beginPath();
  if (pts.length < 3) { g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); if (close) g.closePath(); return; }
  const n = pts.length, P = (i: number) => pts[close ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  g.moveTo(...(P(0) as [number, number]));
  const last = close ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (close) g.closePath();
}
/** crayon line: 3 offset passes of a jittered curve, the waxy grain is punched out at the end of each drawing */
function crayon(g: G, pts: number[][], w: number, col: string, seed: number, close = false, amt = 5) {
  g.save(); g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = col;
  for (let k = 0; k < 3; k++) {
    g.globalAlpha = k === 0 ? 0.95 : 0.55; g.lineWidth = w * (k === 0 ? 1 : 0.55);
    curve(g, wob(pts, seed + k * 13, amt), close); g.stroke();
  }
  g.restore();
}
/** scribble fill: clip to the shape and hatch it with zigzag crayon strokes, paper peeking through the gaps */
function scribble(g: G, pts: number[][], col: string, seed: number, dense = 1, ang = -0.5) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  g.save(); curve(g, pts, true); g.clip();
  g.globalAlpha = 0.28; g.fillStyle = col; g.fill(); // light wash so the colour reads from far away
  g.globalAlpha = 0.9; g.strokeStyle = col; g.lineCap = "round"; g.lineJoin = "round";
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 20, step = 15 / dense;
  g.translate(cx, cy); g.rotate(ang);
  for (let pass = 0; pass < 2; pass++) {
    g.lineWidth = pass ? 9 : 15; g.globalAlpha = pass ? 0.5 : 0.85;
    g.beginPath();
    let up = true;
    for (let x = -R; x < R; x += step) {
      const yy = up ? -R : R; const xx = x + jit(seed + pass, x, 6);
      if (x === -R) g.moveTo(xx, yy + jit(seed, x + 1, 30)); else g.lineTo(xx, yy + jit(seed, x + 1, 30));
      up = !up;
    }
    g.stroke(); g.rotate(0.35);
  }
  g.restore();
}
/** waxy grain: punch tiny transparent flecks out of everything drawn so far (paper texture through the crayon) */
function grain(g: G, w: number, h: number, seed: number, n = 900) {
  g.save(); g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,.55)";
  for (let i = 0; i < n; i++) { const x = hash(seed + i * 1.37) * w, y = hash(seed * 3 + i * 2.11) * h; g.fillRect(x, y, 2 + hash(i) * 3, 1.5); }
  g.restore();
}
const ellPts = (cx: number, cy: number, rx: number, ry: number, n = 18, lump = 0, seed = 0) =>
  Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, r = 1 + (lump ? jit(seed, i, lump) : 0); return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
const dot = (g: G, x: number, y: number, r: number, col = CRAYON_INK) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = col; g.fill(); };
function eyes(g: G, x: number, y: number, gap: number, r: number, s: number, angry = 0, look = 0) {
  for (const k of [-1, 1]) {
    scribble(g, ellPts(x + k * gap, y, r, r * 1.15, 12), "#ffffff", s + k, 1.4);
    crayon(g, ellPts(x + k * gap, y, r, r * 1.15, 12), 7, CRAYON_INK, s + k * 5, true, 2);
    dot(g, x + k * gap + look * r * 0.4, y + r * 0.15, r * 0.42);
    if (angry) crayon(g, [[x + k * gap - k * r * 1.2, y - r * 1.5 - angry * 10], [x + k * gap + k * r * 0.9, y - r * 1.1 + angry * 12]], 14, CRAYON_INK, s + k * 9, false, 2);
  }
}
const legs = (g: G, list: number[][][], s: number) => list.forEach((l, i) => crayon(g, l, 13, CRAYON_INK, s + i * 3, false, 4));

function potato(g: G, p: DPose, s: number) {
  const ch = p.chomp ?? 0, st = p.step ?? 0, sw = Math.sin(st * Math.PI / 2) * 30;
  legs(g, [[[300, 470], [290 - sw, 545], [270 - sw, 612]], [[400, 470], [410 + sw, 545], [430 + sw, 612]]], s);
  crayon(g, [[248 - sw, 612], [300 - sw, 614]], 13, CRAYON_INK, s + 21); crayon(g, [[410 + sw, 614], [462 + sw, 612]], 13, CRAYON_INK, s + 22);
  const body = ellPts(350, 330, 245, 175, 22, 0.09, 4);
  scribble(g, body, "#b98a4e", s); scribble(g, body, "#8f6236", s + 50, 0.45, 0.7);
  crayon(g, body, 15, CRAYON_INK, s, true, 4);
  for (const [x, y] of [[220, 260], [470, 400], [520, 250], [260, 420]]) crayon(g, ellPts(x, y, 12, 8, 7), 7, "#5a3a20", s + x, true, 2); // potato eyes (spots)
  crayon(g, [[115, 330], [55, 270 - ch * 40], [25, 230 - ch * 60]], 12, CRAYON_INK, s + 31); crayon(g, [[590, 330], [650, 280 - ch * 30], [680, 240]], 12, CRAYON_INK, s + 32); // arms
  eyes(g, 350, 255, 62, 30, s + 40, 0, 0.3);
  // big grin, opens into a chomp
  const mw = 130, my = 350;
  const mouth = [[350 - mw, my], [350 - mw * 0.5, my + 60 + ch * 60], [350, my + 80 + ch * 90], [350 + mw * 0.5, my + 60 + ch * 60], [350 + mw, my], [350, my + 20 + ch * 10]];
  scribble(g, mouth, ch > 0.2 ? "#5a1f2a" : "#ffffff", s + 60, 1.3); crayon(g, mouth, 11, CRAYON_INK, s + 61, true, 3);
  if (ch < 0.2) for (let i = -2; i <= 2; i++) crayon(g, [[350 + i * 45, my + 14], [350 + i * 42, my + 58]], 6, CRAYON_INK, s + 70 + i, false, 2);
  else crayon(g, [[350 - 60, my + 70 + ch * 60], [350 + 60, my + 70 + ch * 60]], 18, "#e8607a", s + 80, false, 4); // tongue
}

function cat(g: G, p: DPose, s: number) {
  const st = p.step ?? 0;
  const legX = [250, 340, 430, 540, 630, 720]; // six legs, every one a little different
  legs(g, legX.map((x, i) => { const sw = Math.sin(st * Math.PI / 2 + i * 1.3) * 32, len = 150 + (i % 3) * 22; return [[x, 470], [x + sw * 0.5, 470 + len * 0.55], [x + sw, 470 + len + (735 - 470 - len - 150 > 0 ? 0 : 0)]]; }), s);
  legX.forEach((x, i) => { const sw = Math.sin(st * Math.PI / 2 + i * 1.3) * 32, len = 150 + (i % 3) * 22; crayon(g, [[x + sw - 22, 470 + len], [x + sw + 26, 470 + len + 4]], 13, CRAYON_INK, s + 90 + i); });
  const body = ellPts(480, 400, 300, 120, 20, 0.07, 9);
  scribble(g, body, "#f08a2c", s); crayon(g, body, 15, CRAYON_INK, s, true, 5);
  for (let i = 0; i < 4; i++) crayon(g, [[320 + i * 95, 300], [340 + i * 95, 380], [318 + i * 95, 450]], 12, "#b5541a", s + 120 + i, false, 4); // stripes
  crayon(g, [[780, 380], [870, 300], [900, 160], [950, 120]], 18, CRAYON_INK, s + 7, false, 8); crayon(g, [[780, 380], [870, 300], [900, 160], [950, 120]], 9, "#f08a2c", s + 8, false, 8); // tail
  const head = ellPts(230, 260, 150, 125, 18, 0.06, 3);
  scribble(g, head, "#f08a2c", s + 3); crayon(g, head, 15, CRAYON_INK, s + 3, true, 4);
  const earL = [[110, 200], [95, 60], [190, 150]], earR = [[270, 150], [380, 40], [360, 200]]; // lopsided ears
  for (const e of [earL, earR]) { scribble(g, e, "#f08a2c", s + 5); crayon(g, e, 14, CRAYON_INK, s + 5, true, 4); }
  eyes(g, 230, 245, 55, 30, s + 11, 0, -0.4);
  crayon(g, [[210, 300], [230, 315], [250, 300]], 10, CRAYON_INK, s + 12); dot(g, 230, 290, 12, "#e8607a");
  // crooked whiskers (one goes straight up)
  crayon(g, [[180, 305], [60, 290]], 7, CRAYON_INK, s + 13); crayon(g, [[180, 318], [70, 340]], 7, CRAYON_INK, s + 14);
  crayon(g, [[280, 305], [400, 270]], 7, CRAYON_INK, s + 15); crayon(g, [[282, 316], [300, 210]], 7, CRAYON_INK, s + 16);
}

function dog(g: G, p: DPose, s: number) {
  const st = p.step ?? 0, bk = p.bark ?? 0;
  legs(g, [300, 420, 760, 880].map((x, i) => { const sw = Math.sin(st * Math.PI / 2 + i * 1.6) * 34; return [[x, 470], [x + sw * 0.5, 580], [x + sw, 690]]; }), s);
  [300, 420, 760, 880].forEach((x, i) => { const sw = Math.sin(st * Math.PI / 2 + i * 1.6) * 34; crayon(g, [[x + sw - 28, 692], [x + sw + 32, 694]], 14, CRAYON_INK, s + 40 + i); });
  const body = ellPts(600, 390, 380, 150, 22, 0.05, 2);
  scribble(g, body, "#8fa6c9", s); crayon(g, body, 16, CRAYON_INK, s, true, 5);
  for (const [x, y, r] of [[460, 360, 55], [650, 430, 45], [800, 340, 60], [560, 300, 35]]) { const sp = ellPts(x, y, r, r * 0.8, 10, 0.2, x); scribble(g, sp, "#3f4f72", s + x, 1.6); crayon(g, sp, 8, CRAYON_INK, s + x, true, 3); }
  crayon(g, [[975, 360], [1060, 290], [1100, 230]], 18, CRAYON_INK, s + 8, false, 6); // tail
  const head = ellPts(230, 280, 175, 135, 18, 0.05, 6);
  scribble(g, head, "#8fa6c9", s + 3); crayon(g, head, 16, CRAYON_INK, s + 3, true, 4);
  for (const k of [-1, 1]) { const ear = ellPts(230 + k * 150, 260, 50, 110, 12, 0.08, 7 + k); scribble(g, ear, "#3f4f72", s + 70 + k); crayon(g, ear, 13, CRAYON_INK, s + 70 + k, true, 4); }
  eyes(g, 230, 240, 60, 30, s + 20, 0, 0);
  const nose = ellPts(230, 320, 38, 26, 10); scribble(g, nose, CRAYON_INK, s + 21, 2); crayon(g, nose, 8, CRAYON_INK, s + 21, true, 2);
  const jaw = [[150, 350], [230, 370 + bk * 120], [310, 350]];
  if (bk > 0.15) { const m = [[150, 350], [230, 365 + bk * 120], [310, 350], [230, 345]]; scribble(g, m, "#5a1f2a", s + 22, 1.4); }
  crayon(g, jaw, 12, CRAYON_INK, s + 23, false, 3);
  if (bk > 0.15) crayon(g, [[215, 360 + bk * 80], [245, 360 + bk * 80]], 14, "#e8607a", s + 24);
}

function eraser(g: G, p: DPose, s: number) {
  const rb = p.rub ?? 0;
  legs(g, [[[270, 430], [260, 535]], [[490, 430], [500, 535]]], s);
  crayon(g, [[230, 535], [285, 537]], 13, CRAYON_INK, s + 3); crayon(g, [[485, 537], [540, 535]], 13, CRAYON_INK, s + 4);
  g.save(); g.translate(380, 300); g.rotate(rb * 0.12); g.translate(-380, -300);
  const body = [[110, 180 - 20], [640, 150], [660, 420], [120, 445]];
  scribble(g, body, "#f28ab0", s, 1.1); crayon(g, body, 16, CRAYON_INK, s, true, 5);
  const band = [[118, 330], [652, 315], [656, 380], [120, 395]]; scribble(g, band, "#e05a8a", s + 6, 1.3); crayon(g, band, 9, CRAYON_INK, s + 7, true, 3);
  crayon(g, [[110, 160], [170, 110], [690, 100], [640, 150]], 14, CRAYON_INK, s + 8, false, 4); // top edge, a little 3D-ish
  eyes(g, 380, 245, 85, 34, s + 9, 1, 0.2);
  crayon(g, [[310, 305], [350, 290], [410, 290], [450, 305]], 12, CRAYON_INK, s + 10, false, 2); // grumpy mouth
  g.restore();
  // rubber crumbs at its feet
  for (let i = 0; i < 6; i++) crayon(g, ellPts(150 + i * 95, 528 - (i % 2) * 10, 14, 7, 6), 6, "#e05a8a", s + 30 + i, true, 2);
}

function bread(g: G, p: DPose, s: number) {
  const body = [[90, 520], [70, 360], [150, 200], [330, 120], [560, 100], [790, 120], [960, 210], [1030, 370], [1010, 520], [550, 560]];
  scribble(g, body, "#e0a24a", s, 1); scribble(g, body.slice(1, 8).concat([[960, 330], [150, 330]]), "#b9752e", s + 9, 0.6, 0.9);
  crayon(g, body, 17, CRAYON_INK, s, true, 5);
  for (let i = 0; i < 4; i++) crayon(g, [[260 + i * 180, 170], [340 + i * 180, 240]], 13, "#8a5220", s + 20 + i, false, 4); // scored top
  eyes(g, 550, 380, 75, 32, s + 30, 0.6, 0);
  crayon(g, [[480, 455], [550, 480], [620, 455]], 12, CRAYON_INK, s + 31, false, 2); // determined smile
  for (let i = 0; i < 8; i++) dot(g, 200 + i * 100, 470 + (i % 2) * 20, 6, "#8a5220");
}

function unicorn(g: G, p: DPose, s: number) {
  // Priya draws neatly: less wobble, tidy fills
  const st = p.step ?? 0, A = 1.5;
  [[300, 1.0], [400, 2.1], [600, 0.3], [700, 1.7]].forEach(([x, ph], i) => { const sw = Math.sin(st * Math.PI / 2 + ph) * 34; crayon(g, [[x, 470], [x + sw * 0.4, 590], [x + sw, 705]], 16, CRAYON_INK, s + i, false, A); const hoof = ellPts(x + sw, 712, 22, 14, 8); scribble(g, hoof, "#a08cd9", s + 50 + i, 2); });
  const body = ellPts(500, 400, 270, 115, 22);
  scribble(g, body, "#ffffff", s, 1.2); crayon(g, body, 13, CRAYON_INK, s, true, A);
  const neck = [[260, 380], [210, 240], [260, 200], [340, 330]]; scribble(g, neck, "#ffffff", s + 1); crayon(g, neck, 13, CRAYON_INK, s + 1, false, A);
  const head = ellPts(205, 200, 95, 70, 16); scribble(g, head, "#ffffff", s + 2); crayon(g, head, 13, CRAYON_INK, s + 2, true, A);
  const horn = [[205, 135], [250, 20], [255, 140]]; scribble(g, horn, "#ffd84a", s + 3, 1.6); crayon(g, horn, 10, CRAYON_INK, s + 3, true, A);
  for (let i = 0; i < 3; i++) crayon(g, [[214 + i * 12, 120 - i * 30], [248 - i * 4, 112 - i * 30]], 6, "#d9a400", s + 4 + i, false, 1);
  const mane = ["#ff5c7a", "#ff9f40", "#ffd84a", "#4cc38a", "#4c9be8", "#9b6be8"];
  mane.forEach((c, i) => crayon(g, [[250 + i * 8, 130 + i * 18], [320 + i * 10, 180 + i * 26], [340 + i * 6, 260 + i * 24]], 15, c, s + 10 + i, false, A));
  mane.forEach((c, i) => crayon(g, [[770, 360 + i * 8], [850, 380 + i * 22], [870, 470 + i * 20]], 14, c, s + 20 + i, false, A)); // tail
  dot(g, 185, 190, 13); crayon(g, [[160, 230], [190, 245]], 7, CRAYON_INK, s + 30, false, 1); dot(g, 225, 220, 9, "#ff9fb8");
  for (let i = 0; i < 5; i++) { const a = i * 1.26; const x = 520 + Math.cos(a) * 140, y = 230 + Math.sin(a) * 50; crayon(g, [[x - 14, y], [x + 14, y]], 6, "#ffd84a", s + 40 + i, false, 1); crayon(g, [[x, y - 14], [x, y + 14]], 6, "#ffd84a", s + 45 + i, false, 1); } // sparkles
}

function racecar(g: G, p: DPose, s: number) {
  const t = p.t ?? 0;
  const body = [[60, 330], [120, 230], [330, 200], [430, 110], [620, 110], [720, 200], [930, 230], [960, 330], [900, 360], [100, 360]];
  scribble(g, body, "#e8342e", s, 1.1); crayon(g, body, 15, CRAYON_INK, s, true, 4);
  const win = [[450, 130], [600, 130], [680, 205], [400, 205]]; scribble(g, win, "#bfe3ff", s + 2, 1.4); crayon(g, win, 10, CRAYON_INK, s + 2, true, 3);
  for (let i = 0; i < 3; i++) crayon(g, [[100 + i * 20, 250 + i * 30], [200 + i * 40, 230 + i * 30], [150 + i * 30, 270 + i * 30]], 12, i % 2 ? "#ffd84a" : "#ff9f40", s + 5 + i, false, 4); // flames
  const num = ellPts(560, 280, 55, 45, 14); scribble(g, num, "#ffffff", s + 8, 1.5); crayon(g, num, 9, CRAYON_INK, s + 8, true, 2);
  crayon(g, [[535, 255], [585, 255], [550, 315]], 11, CRAYON_INK, s + 9, false, 2); // the 7
  crayon(g, [[880, 230], [900, 150], [980, 140]], 12, CRAYON_INK, s + 10, false, 3); // spoiler
  for (const x of [230, 780]) { const wh = ellPts(x, 375, 85, 85, 16); scribble(g, wh, "#2b2140", s + x, 1.6); crayon(g, wh, 12, CRAYON_INK, s + x, true, 3); const hub = ellPts(x, 375, 30, 30, 10); scribble(g, hub, "#d9dde4", s + x + 1, 2); crayon(g, [[x, 375], [x + Math.cos(t) * 70, 375 + Math.sin(t) * 70]], 8, "#d9dde4", s + x + 2, false, 2); }
}

export function drawDoodle(c: HTMLCanvasElement, kind: string, pose: DPose) {
  const g = c.getContext("2d")!; g.clearRect(0, 0, c.width, c.height);
  const s = 1000 + (pose.boil ?? 0) * 97; // the boil: same drawing, new wobble
  ({ potato, cat, dog, eraser, bread, unicorn, racecar } as Record<string, (g: G, p: DPose, s: number) => void>)[kind]?.(g, pose, s);
  grain(g, c.width, c.height, s, Math.round(c.width * c.height / 300));
}
/** boil phase for frame f: a new wobble every 4 frames (7.5 fps), three drawings in a loop */
export const boilAt = (f: number, off = 0) => (Math.floor(f / 4) + off) % 3;

/** erase: rub out the left `k` fraction of a drawn doodle with a ragged edge (the eraser at work) */
export function eraseDoodle(c: HTMLCanvasElement, k: number, fromRight = false) {
  if (k <= 0) return; const g = c.getContext("2d")!, w = c.width, h = c.height;
  g.save(); g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000";
  g.beginPath(); const edge = (y: number) => k * w + Math.sin(y * 0.05) * 18 + Math.sin(y * 0.13 + 2) * 10;
  if (!fromRight) { g.moveTo(0, 0); for (let y = 0; y <= h; y += 20) g.lineTo(edge(y), y); g.lineTo(0, h); }
  else { g.moveTo(w, 0); for (let y = 0; y <= h; y += 20) g.lineTo(w - edge(y), y); g.lineTo(w, h); }
  g.closePath(); g.fill(); g.restore();
}
/** a notebook page with this doodle drawn on it, revealed up to `k` (0..1, the pencil drawing it left to right) */
export function drawPage(c: HTMLCanvasElement, kind: string | null, k: number, boil = 0, scribbles = 0) {
  const g = c.getContext("2d")!, w = c.width, h = c.height;
  g.fillStyle = "#fbf8ef"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(90,140,210,.55)"; g.lineWidth = 3; for (let y = 90; y < h; y += 44) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = "rgba(220,80,90,.6)"; g.beginPath(); g.moveTo(70, 0); g.lineTo(70, h); g.stroke();
  for (let i = 0; i < scribbles; i++) { // maths sums in the margin as squiggles (no readable text)
    g.strokeStyle = "rgba(60,60,90,.7)"; g.lineWidth = 3; g.beginPath(); const y = 120 + i * 44 - 10; g.moveTo(90, y);
    for (let x = 90; x < 90 + 120 + (i * 37) % 80; x += 10) g.lineTo(x, y + Math.sin(x * 0.4 + i) * 6); g.stroke(); }
  if (!kind || k <= 0) return;
  const [dw, dh] = DOODLE_SIZE[kind]; const tmp = document.createElement("canvas"); tmp.width = dw; tmp.height = dh;
  drawDoodle(tmp, kind, { boil }); const s = Math.min((w * 0.82) / dw, (h * 0.7) / dh);
  g.save(); g.beginPath(); g.rect(0, 0, w, h * 0.18 + dh * s * Math.min(1, k) + (k >= 1 ? h : 0)); g.clip(); // the pencil draws it top to bottom, legs last
  g.drawImage(tmp, (w - dw * s) / 2, h * 0.18, dw * s, dh * s); g.restore();
}
