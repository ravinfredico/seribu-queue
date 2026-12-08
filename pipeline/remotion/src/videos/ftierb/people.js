// F Tier cast, comic-book 3D toon: rounded capsule kids with big sphere heads, drawn face maps that act every line,
// bold world ink (they are 3D, so the ink pass outlines them), two-tone + halftone shading from shade.js (lit by the
// scene sun, never emissive except Blaze's glowing palms). Plus Mia's flying dog, Queen Pip and the instanced ant pool.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { NOINK } from './ink';

const INK = '#241726';

export function makeCast(root, X) {
const { lam, phong, canvasTex, rnd } = X;
const add = (geo, mat, x, y, z, p) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
const geo = {};
const G = (k, f) => geo[k] || (geo[k] = f());
const cap = (r, l) => G('cap' + r + '_' + l, () => new THREE.CapsuleGeometry(r, l, 6, 16));
const sph = (r) => G('sph' + r, () => new THREE.SphereGeometry(r, 32, 20));
const cone = (r, h) => G('cone' + r + '_' + h, () => new THREE.ConeGeometry(r, h, 10));
const cyl = (a, b, h, s = 20) => G('cyl' + [a, b, h, s], () => new THREE.CylinderGeometry(a, b, h, s));

// ------------------------------------------------------------------ faces (equirect head map, face centred on +z)
const faceCache = {};
function faceTex(o) {
  const key = JSON.stringify(o); if (faceCache[key]) return faceCache[key];
  const t = canvasTex(1024, 512, (g) => {
    g.fillStyle = o.skin; g.fillRect(0, 0, 1024, 512);
    // painted form shading: soft cheek warmth, darker crown band (the halftone does the rest)
    g.fillStyle = 'rgba(230,110,90,.16)'; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(256 + k * 92, 292, 34, 18, 0, 0, 7); g.fill(); }
    const cx = 256, cy = 236, ex = o.expr, S = o.eye || 1;
    g.strokeStyle = INK; g.fillStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round';
    g.lineWidth = 9;
    for (const k of [-1, 1]) { // brows
      g.beginPath();
      if (ex === 'worried' || ex === 'sad' || ex === 'whisper') { g.moveTo(cx + k * 30, cy - 44); g.lineTo(cx + k * 78, cy - 58); }
      else if (ex === 'angry' || ex === 'smug' || ex === 'determined') { g.moveTo(cx + k * 30, cy - 46); g.lineTo(cx + k * 80, cy - 62 + (ex === 'smug' ? 6 : 0) * (k > 0 ? 1 : -0.4)); }
      else if (ex === 'shock') { g.moveTo(cx + k * 30, cy - 72); g.quadraticCurveTo(cx + k * 54, cy - 86, cx + k * 80, cy - 72); }
      else { g.moveTo(cx + k * 30, cy - 54); g.quadraticCurveTo(cx + k * 54, cy - 64, cx + k * 80, cy - 54); }
      g.stroke();
    }
    for (const k of [-1, 1]) { // eyes
      const x = cx + k * 52;
      if (o.blink || ex === 'happy' || ex === 'laugh') { g.lineWidth = 9; g.beginPath(); g.arc(x, cy + 8, 15, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); continue; }
      if (ex === 'smug' && k < 0) { g.lineWidth = 9; g.beginPath(); g.moveTo(x - 16, cy + 2); g.lineTo(x + 16, cy + 2); g.stroke(); continue; }
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, cy, 21 * S, (ex === 'shock' ? 30 : 26) * S, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke();
      const lx = (o.lookX || 0) * 8, ly = (o.lookY || 0) * 8;
      g.fillStyle = INK; g.beginPath(); g.ellipse(x + lx, cy + 3 + ly, (ex === 'shock' ? 9 : 12) * S, (ex === 'shock' ? 11 : 16) * S, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x + lx + 5, cy - 4 + ly, 4.5, 0, 7); g.fill();
      if (ex === 'sad') { g.fillStyle = 'rgba(120,190,255,.9)'; g.beginPath(); g.ellipse(x, cy + 30, 6, 4, 0, 0, 7); g.fill(); }
    }
    if (o.glasses) { g.lineWidth = 6; g.strokeStyle = o.glasses; for (const k of [-1, 1]) { g.beginPath(); g.arc(cx + k * 52, cy, 32, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(cx - 20, cy - 4); g.lineTo(cx + 20, cy - 4); g.stroke(); g.strokeStyle = INK; }
    if (o.mask) { g.fillStyle = o.mask; g.beginPath(); g.moveTo(cx - 110, cy - 20); g.quadraticCurveTo(cx, cy - 48, cx + 110, cy - 20); g.quadraticCurveTo(cx + 104, cy + 30, cx + 52, cy + 30); g.quadraticCurveTo(cx, cy + 10, cx - 52, cy + 30); g.quadraticCurveTo(cx - 104, cy + 30, cx - 110, cy - 20); g.fill();
      for (const k of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(cx + k * 52, cy + 2, 20, 16, 0, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(cx + k * 52, cy + 4, 9, 0, 7); g.fill(); } }
    g.fillStyle = 'rgba(70,40,30,.55)'; g.beginPath(); g.ellipse(cx, cy + 40, 7, 5, 0, 0, 7); g.fill(); // nose dot
    const my = cy + 74; const m = o.talk ? 'talk' : ex;
    g.lineWidth = 9; g.strokeStyle = INK;
    if (m === 'shock') { g.fillStyle = '#5e1a26'; g.beginPath(); g.ellipse(cx, my + 8, 18, 26, 0, 0, 7); g.fill(); }
    else if (m === 'talk') { g.fillStyle = '#5e1a26'; g.beginPath(); g.ellipse(cx, my, 24, 15, 0, 0, 7); g.fill(); g.fillStyle = '#e8737a'; g.beginPath(); g.ellipse(cx, my + 7, 11, 5, 0, 0, 7); g.fill(); }
    else if (m === 'whisper') { g.fillStyle = '#5e1a26'; g.beginPath(); g.ellipse(cx, my + 2, 9, 9, 0, 0, 7); g.fill(); }
    else if (m === 'happy' || m === 'laugh') { g.fillStyle = '#5e1a26'; g.beginPath(); g.moveTo(cx - 44, my - 8); g.quadraticCurveTo(cx, my + 52, cx + 44, my - 8); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(cx - 32, my - 6, 64, 9); }
    else if (m === 'smile') { g.beginPath(); g.moveTo(cx - 34, my - 4); g.quadraticCurveTo(cx, my + 22, cx + 34, my - 4); g.stroke(); }
    else if (m === 'smug') { g.beginPath(); g.moveTo(cx - 30, my + 6); g.quadraticCurveTo(cx + 10, my + 16, cx + 38, my - 10); g.stroke(); }
    else if (m === 'sad' || m === 'worried' || m === 'angry') { g.beginPath(); g.moveTo(cx - 26, my + 12); g.quadraticCurveTo(cx, my - 4, cx + 26, my + 12); g.stroke(); }
    else if (m === 'determined') { g.beginPath(); g.moveTo(cx - 24, my + 4); g.lineTo(cx + 24, my + 2); g.stroke(); }
    else if (m === 'grit') { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(cx - 32, my - 8, 64, 22, 6); g.fill(); g.lineWidth = 6; g.stroke(); g.beginPath(); g.moveTo(cx - 32, my + 3); g.lineTo(cx + 32, my + 3); g.lineWidth = 4; g.stroke(); }
    else { g.beginPath(); g.moveTo(cx - 20, my + 4); g.lineTo(cx + 20, my + 4); g.stroke(); }
    if (o.stache) { g.fillStyle = o.stache; g.strokeStyle = INK; g.lineWidth = 5; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(cx, cy + 50); g.quadraticCurveTo(cx + k * 30, cy + 40, cx + k * 58, cy + 58); g.quadraticCurveTo(cx + k * 70, cy + 72, cx + k * 62, cy + 66); g.quadraticCurveTo(cx + k * 30, cy + 70, cx, cy + 62); g.closePath(); g.fill(); g.stroke(); } }
  });
  return (faceCache[key] = t);
}
const badgeTex = canvasTex(256, 256, (g) => { g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#e8322e'; g.font = '900 170px Arial Black, DejaVu Sans, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('F', 132, 140); });
// shirt prints: capsule UVs start at the FRONT (u = 0), so prints are drawn centred and shifted half a turn (offset.x 0.5)
const front = (t) => { t.wrapS = THREE.RepeatWrapping; t.offset.x = 0.5; t.needsUpdate = true; return t; };
const flameTex = front(canvasTex(512, 256, (g) => { // black tee, flames licking up from the hem all the way round
  g.fillStyle = '#22202c'; g.fillRect(0, 0, 512, 256);
  const lick = (x, w, h, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - w, 256); g.bezierCurveTo(x - w * 0.9, 256 - h * 0.45, x - w * 0.15, 256 - h * 0.55, x + w * 0.1, 256 - h); g.bezierCurveTo(x + w * 0.05, 256 - h * 0.6, x + w * 0.85, 256 - h * 0.5, x + w, 256); g.fill(); };
  for (const [col, k] of [['#e8322e', 1], ['#ff8a1a', 0.74], ['#ffd23a', 0.46]]) for (let i = 0; i < 9; i++) { const x = i * 64 - 32 + (i % 2) * 10, h = (i % 2 ? 150 : 205) * k; lick(x, 44 * Math.max(0.55, k), h, col); }
  g.strokeStyle = '#ffd23a'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 16); g.lineTo(512, 16); g.stroke(); // collar trim
}));
const suitTex = front(canvasTex(512, 256, (g) => { // principal's suit: navy jacket, white shirt V, red tie, lapels, buttons
  g.fillStyle = '#3d4a72'; g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(206, 0); g.lineTo(306, 0); g.lineTo(256, 150); g.fill();
  g.fillStyle = '#e8463a'; g.beginPath(); g.moveTo(246, 8); g.lineTo(266, 8); g.lineTo(272, 120); g.lineTo(256, 140); g.lineTo(240, 120); g.fill();
  g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(196, 0); g.lineTo(256, 156); g.lineTo(316, 0); g.stroke();
  g.fillStyle = '#2c3658'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(256 + k * 52, 0); g.lineTo(256 + k * 20, 100); g.lineTo(256 + k * 64, 40); g.fill(); }
  g.fillStyle = '#ffd23a'; for (const y of [176, 214]) { g.beginPath(); g.arc(256, y, 7, 0, 7); g.fill(); }
  g.fillStyle = '#fffaf0'; g.fillRect(150, 70, 30, 6); g.fillStyle = '#e8463a'; g.fillRect(156, 58, 18, 12); // pocket square
}));
const tankTex = front(canvasTex(512, 256, (g) => { // Theo's tank: green, yellow chest band, big white star
  g.fillStyle = '#3fae5a'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#ffd23a'; g.fillRect(0, 150, 512, 26);
  g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 22 : 52; g.lineTo(256 + Math.cos(a) * r, 92 + Math.sin(a) * r); } g.fill();
}));
const starTex = (bg, fg) => front(canvasTex(256, 256, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 256, 256); g.fillStyle = fg; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 40 : 96; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.fill(); }));

// ------------------------------------------------------------------ the cast
const SPEC = {};
const PEOPLE = {
  raka: { s: 1.0, skin: '#c98b5e', top: '#4a7fd8', bottom: '#3b3f62', shoes: '#e9e4d8', laces: true, hair: 'spiky', hairCol: '#2a1f22', cape: '#e8463a', capeLen: 1.18, capeW: 1.25, badge: true },
  blaze: { s: 1.22, skin: '#f0c49e', top: '#22202c', topMap: 'flame', bottom: '#3a3a52', shoes: '#d6332a', laces: true, hair: 'flame', hairCol: '#ff7a1a', glow: true, fire: true, wrist: '#ffd23a', headK: 0.92 },
  nova: { s: 0.92, skin: '#8a5a3c', top: '#7a4fd6', bottom: '#33285c', shoes: '#ffffff', hair: 'puffs', hairCol: '#1d1418', goggles: true, scarf: '#29c4c4' },
  mia: { s: 0.94, skin: '#f2c8a8', top: '#ff6fa8', bottom: '#ff6fa8', skirt: '#e04a8a', shoes: '#ffffff', hair: 'pigtails', hairCol: '#e8b04a', cape: '#ffd23a', capeLen: 0.6, capeW: 0.9 },
  theo: { s: 1.38, skin: '#7a4b32', top: '#3fae5a', topMap: 'tank', sleeveless: true, armK: 1.55, bottom: '#4a5a7a', shoes: '#e8463a', hair: 'buzz', hairCol: '#1d1418', band: '#e8463a', wrist: '#e8463a', belly: 1.3, chest: 1.22, headK: 0.82 },
  strand: { s: 1.5, adult: true, skin: '#e8b892', top: '#3d4a72', topMap: 'suit', bottom: '#2c3658', shoes: '#2a1f22', hair: 'combover', hairCol: '#8e8e9e', glasses: '#2a1f22', mustache: '#7a7a8a', neck: true, headK: 0.62 },
  // crowd: townsfolk and kids, some in their own hero suits
  x0: { s: 1.45, adult: true, skin: '#c98b5e', top: '#e8a33a', bottom: '#3b4258', shoes: '#3a2a20', hair: 'short', hairCol: '#2a1f22', headK: 0.62 },
  x1: { s: 1.4, adult: true, skin: '#f2c8a8', top: '#3fae9a', bottom: '#5a4a6a', skirt: '#3fae9a', shoes: '#7a2e3a', hair: 'bun', hairCol: '#a8582a', headK: 0.62 },
  x2: { s: 1.5, adult: true, skin: '#7a4b32', top: '#2f5fbf', topMap: 'star', bottom: '#2f5fbf', shoes: '#ffd23a', hair: 'short', hairCol: '#1d1418', cape: '#ffd23a', capeLen: 1.1, capeW: 1.2, mask: '#2f5fbf', headK: 0.62 },
  x3: { s: 0.95, skin: '#e0a882', top: '#ff8a3d', bottom: '#4a5a7a', shoes: '#ffffff', hair: 'bob', hairCol: '#5a3222' },
  x4: { s: 1.0, skin: '#a8714a', top: '#f2e19a', bottom: '#4a7fd8', shoes: '#e8463a', hair: 'spiky', hairCol: '#1d1418', cape: '#3fae5a', capeLen: 0.7, capeW: 1.0 },
  x5: { s: 1.42, adult: true, skin: '#e8b892', top: '#c94a7a', bottom: '#2d2d3a', shoes: '#2d2d3a', hair: 'long', hairCol: '#2a1f22', headK: 0.62 },
  x6: { s: 1.48, adult: true, skin: '#5e3a28', top: '#e8463a', topMap: 'star2', bottom: '#2d2d3a', shoes: '#2d2d3a', hair: 'buzz', hairCol: '#1d1418', mask: '#2d2d3a', cape: '#2d2d3a', capeLen: 1.0, capeW: 1.1, headK: 0.62 },
  x7: { s: 0.9, skin: '#f2c8a8', top: '#9ad0f5', bottom: '#e8a33a', shoes: '#7a2e3a', hair: 'pigtails', hairCol: '#2a1f22' },
  x8: { s: 1.0, skin: '#c98b5e', top: '#ffffff', bottom: '#3fae5a', shoes: '#2a2a33', hair: 'puffs', hairCol: '#2a1f22', goggles: true },
  x9: { s: 1.36, adult: true, skin: '#d6a27a', top: '#7a8a3a', bottom: '#4a3a2a', shoes: '#3a2a20', hair: 'bald', hairCol: '#6a6a72', belly: 1.3, headK: 0.62 },
  x10: { s: 1.02, skin: '#7a4b32', top: '#ffd23a', bottom: '#33285c', shoes: '#ffffff', hair: 'bob', hairCol: '#1d1418', mask: '#e8463a' },
  x11: { s: 1.44, adult: true, skin: '#f0c49e', top: '#6a4fd6', bottom: '#2d2d3a', shoes: '#2d2d3a', hair: 'long', hairCol: '#e8b04a', headK: 0.62 },
};
Object.assign(SPEC, PEOPLE);

function makeCape(col, len, w) {
  // a cylinder slice hanging from the shoulders, behind the back, slightly flared; vertices bend per frame (flutter)
  const g = new THREE.CylinderGeometry(0.2 * w, 0.42 * w, len, 18, 8, true, Math.PI * 0.62, Math.PI * 0.76);
  g.translate(0, -len / 2, 0);
  const m = lam(col, { side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(g, m); mesh.castShadow = mesh.receiveShadow = true;
  mesh.userData.base = g.attributes.position.array.slice(); mesh.userData.len = len;
  return mesh;
}
function flutter(mesh, f, amt, lift) {
  const p = mesh.geometry.attributes.position, b = mesh.userData.base, L = mesh.userData.len;
  for (let i = 0; i < p.count; i++) {
    const y = b[i * 3 + 1], k = -y / L; // 0 at the shoulders, 1 at the hem
    const wave = Math.sin(f * 0.25 + k * 4 + b[i * 3] * 3) * amt * k;
    p.array[i * 3] = b[i * 3];
    p.array[i * 3 + 1] = y + lift * k * k * L * 0.5;
    p.array[i * 3 + 2] = b[i * 3 + 2] - wave - lift * k * L * 0.9;
  }
  p.needsUpdate = true; mesh.geometry.computeVertexNormals();
}

function makePerson(id) {
  const P = PEOPLE[id];
  const g = new THREE.Group(); g.visible = false; root.add(g);
  const body = new THREE.Group(); body.scale.setScalar(P.s); g.add(body);
  const hk = P.headK || 1;
  const skin = lam(P.skin), top = P.topMap === 'flame' ? lam('#ffffff', { map: flameTex }) : P.topMap === 'suit' ? lam('#ffffff', { map: suitTex }) : P.topMap === 'tank' ? lam('#ffffff', { map: tankTex }) : P.topMap === 'star' ? lam('#ffffff', { map: starTex('#2f5fbf', '#ffd23a') }) : P.topMap === 'star2' ? lam('#ffffff', { map: starTex('#e8463a', '#ffffff') }) : lam(P.top);
  const bottom = lam(P.bottom), shoe = lam(P.shoes);
  const hipY = 0.46, legs = [], laces = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(s * 0.1, hipY, 0); body.add(leg);
    add(sph(0.095), bottom, 0, 0.02, 0, leg); // hip joint
    add(cap(0.085, 0.26), bottom, 0, -0.2, 0, leg);
    const sh = add(sph(0.11), shoe, 0, -0.42, 0.04, leg); sh.scale.set(0.95, 0.62, 1.35);
    if (P.laces) { const lc = add(G('lace', () => new THREE.TorusGeometry(0.035, 0.012, 6, 12)), lam('#ffffff'), 0, -0.36, 0.11, leg); lc.rotation.x = 1.2; laces.push(lc); }
    legs.push(leg);
  }
  const upper = new THREE.Group(); upper.position.y = hipY; body.add(upper);
  const bl = P.belly || 1;
  const torso = add(cap(0.19, 0.2), top, 0, 0.25, 0, upper); torso.scale.set(1.08 * bl, 1, 0.78 * bl);
  if (P.chest) { const ch = add(sph(0.2), top, 0, 0.36, 0, upper); ch.scale.set(1.15 * P.chest * bl, 0.7, 0.8 * bl); } // broad chest/shoulders
  if (P.skirt) { const sk = add(cyl(0.18, 0.3, 0.2, 20), lam(P.skirt), 0, 0.04, 0, upper); }
  if (P.jacket) { for (const s of [-1, 1]) { const j = add(G('jk', () => new THREE.CapsuleGeometry(0.12, 0.22, 4, 10)), lam(P.jacket), s * 0.12, 0.26, -0.02, upper); j.scale.set(0.9, 1, 0.95); } }
  if (P.tie) { const t = add(G('tie', () => new THREE.BoxGeometry(0.06, 0.24, 0.03)), lam(P.tie), 0, 0.3, 0.155 * bl, upper); }
  let badge = null;
  if (P.badge) { badge = add(G('badge', () => new THREE.CylinderGeometry(0.075, 0.075, 0.02, 28)), lam('#ffffff', { map: badgeTex }), 0.0, 0.36, 0.165, upper); badge.rotation.x = Math.PI / 2; badge.rotation.y = Math.PI / 2; badge.rotation.order = 'XYZ';
    // the disc's top face carries the map: rotate so it faces +z
    badge.rotation.set(Math.PI / 2, 0, 0); }
  let cape = null;
  if (P.cape) { cape = makeCape(P.cape, P.capeLen, P.capeW); cape.position.set(0, 0.46, -0.04); upper.add(cape);
    for (const s of [-1, 1]) add(sph(0.035), lam('#ffd23a'), s * 0.13, 0.44, 0.12, upper); }
  let scarf = null;
  if (P.scarf) { scarf = new THREE.Group(); scarf.position.set(0, 0.47, 0); upper.add(scarf);
    const ring = add(G('scarfR', () => new THREE.TorusGeometry(0.12, 0.045, 8, 20)), lam(P.scarf), 0, 0, 0, scarf); ring.rotation.x = Math.PI / 2;
    const tail = new THREE.Group(); tail.position.set(0.05, 0, -0.1); scarf.add(tail); scarf.userData.tail = tail;
    for (let i = 0; i < 6; i++) { const seg = add(G('scarfS', () => new THREE.BoxGeometry(0.1, 0.03, 0.16)), lam(i % 2 ? '#ffffff' : P.scarf), 0, 0, -i * 0.15, tail); seg.userData.i = i; } }
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(s * 0.215 * bl, 0.4, 0); upper.add(arm);
    const ak = P.armK || 1, sleeve = P.jacket ? lam(P.jacket) : P.topMap ? lam(P.top) : top;
    add(sph(0.075 * ak), P.sleeveless ? skin : sleeve, 0, -0.01, 0, arm); // shoulder joint
    const ua = add(cap(0.058 * ak, 0.24), P.sleeveless ? skin : sleeve, 0, -0.15, 0, arm);
    if (P.sleeveless) { const bi = add(sph(0.07 * ak), skin, s * 0.01, -0.12, 0.03, arm); bi.scale.set(1, 1.2, 1); } // bicep
    if (P.wrist) { const wb = add(cyl(0.064 * ak, 0.064 * ak, 0.06), lam(P.wrist), 0, -0.27, 0, arm); }
    const hand = add(sph(0.068 * Math.sqrt(ak)), P.glow ? lam('#ffd9a0', { emissive: new THREE.Color('#ff7a1a'), emissiveIntensity: 1.2 }) : skin, 0, -0.33, 0, arm);
    let fire = null;
    if (P.fire) { // palm flames: HDR basic cones (bloom picks them up), flicker in posePerson
      fire = new THREE.Group(); fire.position.set(0, -0.36, 0); arm.add(fire);
      const fm = [new THREE.MeshBasicMaterial({ color: new THREE.Color(1.45, 0.42, 0.06), fog: false }), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.05, 0.3), fog: false })];
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, o = i ? 0.045 : 0; const c = new THREE.Mesh(cone(0.04 - (i ? 0.012 : 0), i ? 0.14 : 0.2), fm[i ? 0 : 1]); c.position.set(Math.cos(a) * o, (i ? 0.06 : 0.09), Math.sin(a) * o); c.userData.i = i; c.layers.set(NOINK); c.castShadow = false; fire.add(c); }
    }
    arms.push({ arm, hand, fire });
  }
  const neck = new THREE.Group(); neck.position.y = 0.46; upper.add(neck);
  const neckMesh = add(cyl(0.055, 0.065, 0.12, 12), skin, 0, 0.04, 0, neck);
  const head = new THREE.Group(); head.position.y = 0.08; neck.add(head);
  const R = 0.3 * hk;
  const faceMat = lam('#ffffff', { map: faceTex({ skin: P.skin, expr: 'neutral' }) });
  const hm = add(sph(R), faceMat, 0, R * 0.95, 0, head); hm.scale.set(1, 0.94, 0.96); hm.rotation.y = 0;
  for (const s of [-1, 1]) { const ear = add(sph(R * 0.2), skin, s * R * 0.98, R * 0.92, -0.02, head); ear.scale.set(0.5, 1, 0.8); }
  const hc = lam(P.hairCol);
  const hairCap = (k = 1.04, cut = 0.52) => { const m = add(G('hc' + R + k + cut, () => new THREE.SphereGeometry(R * k, 28, 14, 0, Math.PI * 2, 0, Math.PI * cut)), hc, 0, R * 0.98, 0, head); m.rotation.x = -0.32; return m; };
  const spikes = (n, len, rad, upK, back) => { // cones radiating from the crown along the head normal
    const up = new THREE.Vector3(0, 1, 0), c = new THREE.Vector3(0, R * 0.95, 0);
    for (let i = 0; i < n; i++) {
      const row = i % 3, a = (Math.floor(i / 3) / Math.ceil(n / 3) - 0.5) * 2.2 + row * 0.25;
      const dir = new THREE.Vector3(Math.sin(a) * 0.75, upK - row * 0.18, -back - row * 0.32 + 0.25).normalize();
      const L = R * len * (1 - row * 0.12);
      const sp = add(cone(R * rad, L), hc, 0, 0, 0, head); sp.quaternion.setFromUnitVectors(up, dir);
      sp.position.copy(c).addScaledVector(dir, R * 0.92 + L * 0.42);
    }
  };
  if (P.hair === 'spiky') { hairCap(1.05, 0.4); spikes(15, 0.62, 0.22, 1.0, 0.1); }
  if (P.hair === 'flame') { hairCap(1.05, 0.4); spikes(18, 1.05, 0.2, 1.4, 0.25); }
  if (P.hair === 'puffs') { hairCap(1.03, 0.4); for (const s of [-1, 1]) add(sph(R * 0.42), hc, s * R * 0.75, R * 1.55, -R * 0.2, head); }
  if (P.hair === 'pigtails') { hairCap(1.04, 0.44); for (const s of [-1, 1]) { const t = add(sph(R * 0.3), hc, s * R * 1.1, R * 1.0, -R * 0.35, head); t.scale.set(0.8, 1.4, 0.8); add(sph(R * 0.1), lam('#ff6fa8'), s * R * 0.95, R * 1.25, -R * 0.3, head); } }
  if (P.hair === 'buzz') hairCap(1.02, 0.38);
  if (P.hair === 'short') hairCap(1.04, 0.42);
  if (P.hair === 'bob') { hairCap(1.06, 0.62); }
  if (P.hair === 'long') { hairCap(1.06, 0.6); const back = add(cap(R * 0.7, R * 0.9), hc, 0, R * 0.5, -R * 0.45, head); back.scale.set(1.1, 1, 0.6); }
  if (P.hair === 'bun') { hairCap(1.04, 0.44); add(sph(R * 0.38), hc, 0, R * 1.85, -R * 0.4, head); }
  if (P.band) { const hb = add(G('band' + R, () => new THREE.TorusGeometry(R * 0.86, R * 0.085, 8, 32)), lam(P.band), 0, R * 1.5, -R * 0.04, head); hb.rotation.x = Math.PI / 2 + 0.18; }
  if (P.hair === 'combover') { // receding grey hair: a cap tipped far back (bald dome in front) + bushy side tufts
    const c = hairCap(1.05, 0.46); c.rotation.x = -1.05;
    for (const s of [-1, 1]) { const f = add(sph(R * 0.36), hc, s * R * 0.88, R * 1.0, -R * 0.12, head); f.scale.set(0.6, 0.95, 1.3); }
  }
  if (P.hair === 'bald') { for (const s of [-1, 1]) { const f = add(sph(R * 0.3), hc, s * R * 0.85, R * 1.0, -R * 0.35, head); f.scale.set(0.6, 0.8, 1.2); } }
  if (P.goggles) { const strap = add(G('gstrap' + R, () => new THREE.TorusGeometry(R * 1.02, 0.025, 6, 32)), lam('#3b3046'), 0, R * 1.42, 0, head); strap.rotation.x = Math.PI / 2 - 0.35;
    for (const s of [-1, 1]) { const l = add(cyl(R * 0.26, R * 0.26, 0.06, 20), lam('#ffd23a'), s * R * 0.36, R * 1.62, R * 0.62, head); l.rotation.x = Math.PI / 2 - 0.6; const gl = add(cyl(R * 0.2, R * 0.2, 0.07, 20), lam('#9fe6ff', { emissive: new THREE.Color('#2a6a8a'), emissiveIntensity: 0.3 }), s * R * 0.36, R * 1.63, R * 0.64, head); gl.rotation.x = Math.PI / 2 - 0.6; } }
  // held props
  const props = {};
  const tray = new THREE.Group(); tray.position.set(0, 0.06, 0.32); upper.add(tray); props.tray = tray;
  add(G('tray', () => new THREE.BoxGeometry(0.5, 0.025, 0.34)), lam('#8fb3c9'), 0, 0, 0, tray);
  add(G('plate', () => new THREE.CylinderGeometry(0.1, 0.08, 0.03, 18)), lam('#fffaf0'), -0.1, 0.03, 0, tray);
  const food = add(sph(0.06), lam('#e8a33a'), -0.1, 0.06, 0, tray); food.scale.y = 0.5;
  add(G('milk', () => new THREE.BoxGeometry(0.07, 0.11, 0.07)), lam('#ffffff'), 0.13, 0.07, -0.05, tray);
  add(G('apple', () => new THREE.SphereGeometry(0.045, 14, 10)), lam('#e8322e'), 0.12, 0.05, 0.08, tray);
  const clip = new THREE.Group(); clip.position.set(0, -0.36, 0.12); arms[1].arm.add(clip); props.clipboard = clip;
  add(G('clip', () => new THREE.BoxGeometry(0.24, 0.32, 0.02)), lam('#a8743f'), 0, 0, 0, clip);
  add(G('clipP', () => new THREE.BoxGeometry(0.2, 0.26, 0.022)), lam('#fffaf0'), 0, -0.01, 0.004, clip);
  clip.rotation.x = -0.9;
  const pencil = new THREE.Group(); pencil.position.set(0, -0.36, 0.05); arms[1].arm.add(pencil); props.pencil = pencil;
  add(G('pen', () => new THREE.CylinderGeometry(0.012, 0.012, 0.18, 6)), lam('#ffd23a'), 0, 0, 0, pencil);
  for (const k in props) props[k].visible = false;
  return { id, g, body, upper, legs, arms, neck, neckMesh, head, faceMat, cape, scarf, badge, laces, props, P, R };
}

const ARMS = { // [shoulder rot x, rot z] per side (left, right); negative x = forward, positive z on the right side = out
  down: [[0.05, -0.12], [0.05, 0.12]],
  up: [[0, -2.7], [0, 2.7]],
  wave: [[0.05, -0.12], [0, 2.5]],
  point: [[0.05, -0.12], [-1.55, 0.05]],
  hold: [[-1.25, -0.25], [-1.25, 0.25]],
  lift: [[-2.9, -0.3], [-2.9, 0.3]],
  push: [[-1.5, -0.1], [-1.5, 0.1]],
  cheer: [[-0.3, -2.4], [-0.3, 2.4]],
  shrug: [[-0.4, -1.0], [-0.4, 1.0]],
  palms: [[-1.2, -0.5], [-1.2, 0.5]],
  fly: [[-2.9, -0.15], [0.3, 0.25]],
  hips: [[0.2, -0.75], [0.2, 0.75]],
  reach: [[-1.0, -0.3], [-2.0, 0.2]],
  clip: [[0.05, -0.12], [-1.0, 0.2]],
  hand: [[0.05, -0.12], [-0.9, -0.35]],
  bow: [[0.4, -0.2], [0.4, 0.2]],
  cover: [[-2.2, -0.9], [-2.2, 0.9]],
};
const people = {}; for (const id of Object.keys(PEOPLE)) people[id] = makePerson(id);

function posePerson(p, c, f) {
  const pose = c.pose || {};
  p.g.visible = true; p.g.position.set(...c.pos); p.g.rotation.set(0, c.ry || 0, 0);
  p.body.scale.setScalar(p.P.s * (c.scale || 1));
  const step = pose.step, sit = pose.sit, fly = pose.fly;
  const a = ARMS[pose.arms || 'down'] || ARMS.down;
  for (let i = 0; i < 2; i++) {
    const swing = step !== undefined ? Math.sin(step) * 0.5 * (i ? 1 : -1) : 0;
    p.legs[i].rotation.set(sit ? -1.45 : fly ? 0.25 + i * 0.25 : (pose.trip ? (i ? -0.9 : 0.5) : swing), 0, pose.legsOut ? (i ? 0.25 : -0.25) : 0);
    const bob = pose.armBob ? Math.sin(f / 2.5 + i * 2) * 0.25 : 0;
    p.arms[i].arm.rotation.set(a[i][0] + (pose.arms ? 0 : -swing * 0.9) + bob, 0, a[i][1]);
  }
  if (pose.arms === 'wave' && pose.wave !== undefined) p.arms[1].arm.rotation.z = 2.5 + Math.sin(pose.wave) * 0.35;
  p.upper.rotation.set(pose.bend || 0, pose.twist || 0, pose.tilt || 0);
  p.upper.position.y = 0.46 + (step !== undefined ? Math.abs(Math.cos(step)) * 0.03 : 0);
  p.body.position.y = sit !== undefined ? sit - 0.46 * p.P.s * (c.scale || 1) : (pose.lift || 0);
  p.body.rotation.set(fly ? (pose.flyPitch ?? 1.25) : (pose.trip || 0), 0, pose.roll || 0);
  p.neck.scale.y = 1; p.neckMesh.scale.y = 1; p.head.position.y = 0.08;
  if (p.P.neck && pose.stretch) { // neck spans from inside the collar (-0.02) to inside the head (head base + 0.04)
    const k = pose.stretch, hy = 0.08 + k * 2.1, bot = -0.02, topY = hy + 0.04;
    p.head.position.y = hy; p.neckMesh.scale.y = (topY - bot) / 0.12; p.neckMesh.position.y = (topY + bot) / 2;
  } else { p.neckMesh.position.y = 0.04; }
  for (const a of p.arms) if (a.fire) { a.fire.rotation.set(-a.arm.rotation.x - (pose.bend || 0), 0, -a.arm.rotation.z, 'ZYX'); a.fire.visible = pose.fire !== false; a.fire.children.forEach((c) => { const j = c.userData.i; c.scale.set(1, 0.75 + 0.35 * Math.abs(Math.sin(f * 0.9 + j * 1.7)) * (pose.fireK ?? 1), 1); }); }
  p.head.rotation.set((pose.nod || 0) + (fly ? -1.0 : 0), pose.look || 0, pose.headTilt || 0);
  for (const k in p.props) p.props[k].visible = pose.prop === k;
  p.props.tray.position.set(0, sit !== undefined ? 0.24 : 0.06, sit !== undefined ? 0.52 : 0.32);
  if (p.cape) flutter(p.cape, f + (c.seed || 0), pose.capeAmt ?? (fly ? 0.12 : step !== undefined ? 0.06 : 0.025), pose.capeLift ?? (fly ? 1.0 : step !== undefined ? 0.25 : 0));
  if (p.cape) p.cape.visible = pose.cape !== false;
  if (p.scarf) { const t = p.scarf.userData.tail; t.children.forEach((sg, i) => { sg.position.y = Math.sin(f * 0.3 + i * 0.9) * 0.02 * i + (fly ? 0 : -i * 0.06); sg.position.x = Math.sin(f * 0.2 + i) * 0.015 * i; }); }
  if (p.laces.length) for (const lc of p.laces) lc.scale.setScalar(pose.knot ? 1.6 : 1);
  const talk = pose.talk && Math.floor(f / 3) % 3 !== 2;
  const blink = pose.blink ?? (((f + (c.seed || 0) * 17) % 71) < 4);
  p.faceMat.map = faceTex({ skin: p.P.skin, expr: pose.expr || 'neutral', blink: !!blink && !['shock'].includes(pose.expr), talk: !!talk, glasses: p.P.glasses || null, mask: p.P.mask || null, stache: p.P.mustache || null, lookX: pose.lookX || 0, lookY: pose.lookY || 0 });
}

// ------------------------------------------------------------------ Mia's dog (flies after her, little cape)
const dog = new THREE.Group(); dog.visible = false; root.add(dog);
{ const fur = lam('#e8b06a'), dk = lam('#8a5a32');
  const b = add(cap(0.13, 0.28), fur, 0, 0, 0, dog); b.rotation.x = Math.PI / 2;
  const h = add(sph(0.15), fur, 0, 0.1, 0.27, dog);
  const sn = add(sph(0.07), lam('#f4d3a0'), 0, 0.06, 0.4, dog); add(sph(0.03), lam(INK), 0, 0.09, 0.46, dog);
  for (const s of [-1, 1]) { const e = add(sph(0.07), dk, s * 0.12, 0.2, 0.22, dog); e.scale.set(0.5, 1.4, 0.8); e.rotation.z = s * 0.5; add(sph(0.025), lam(INK), s * 0.06, 0.15, 0.4, dog); }
  for (const [x, z] of [[-0.08, 0.14], [0.08, 0.14], [-0.08, -0.14], [0.08, -0.14]]) add(cap(0.04, 0.08), fur, x, -0.13, z, dog);
  const tail = add(cap(0.03, 0.14), dk, 0, 0.08, -0.22, dog); tail.rotation.x = -0.8; dog.userData.tail = tail;
  const dc = makeCape('#ff6fa8', 0.32, 0.7); dc.position.set(0, 0.12, 0.08); dc.rotation.x = Math.PI / 2 - 0.2; dog.add(dc); dog.userData.cape = dc;
}

// ------------------------------------------------------------------ ants: Queen Pip + instanced swarm
function antGeometry(detail) {
  const parts = [];
  const e = (rx, ry, rz, x, y, z) => { const s = new THREE.SphereGeometry(1, detail, Math.max(6, detail - 4)); s.scale(rx, ry, rz); s.translate(x, y, z); parts.push(s); };
  e(0.32, 0.26, 0.42, 0, 0.32, -0.52); // gaster
  e(0.16, 0.14, 0.26, 0, 0.3, 0.0);    // thorax
  e(0.22, 0.2, 0.22, 0, 0.36, 0.36);   // head
  if (detail > 6) for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { // legs
    const l = new THREE.CylinderGeometry(0.025, 0.02, 0.5, 5); l.rotateZ(s * 1.0); l.rotateY(k * 0.5 * s); l.translate(s * 0.22, 0.18, k * 0.16); parts.push(l);
  }
  return mergeGeometries(parts.map((p) => p.toNonIndexed()));
}
const antMat = phong('#16141c', { specular: new THREE.Color('#8fa0d0'), shininess: 60 });
const ANT_N = 5000;
const antGeo = antGeometry(8); antGeo.scale(0.05, 0.05, 0.05); // 1 unit = 5 cm, so an ant is ~5 cm (comic size)
const swarm = new THREE.InstancedMesh(antGeo, antMat, ANT_N); swarm.castShadow = false; swarm.receiveShadow = true; swarm.frustumCulled = false; swarm.count = 0; root.add(swarm);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
let antI = 0;
const antsAPI = {
  begin() { antI = 0; },
  one(x, y, z, ry, s = 1, pitch = 0) { if (antI >= ANT_N) return; _e.set(pitch, ry, 0); _q.setFromEuler(_e); _s.setScalar(s); _p.set(x, y, z); _m.compose(_p, _q, _s); swarm.setMatrixAt(antI++, _m); },
  // ants marching along a polyline [[x,y,z]...], n ants spaced along it, moving with time t (m/frame)
  line(pts, n, f, speed = 0.01, s = 1, jitter = 0.02, seed = 1) {
    const seg = []; let tot = 0; for (let i = 0; i < pts.length - 1; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(d); tot += d; }
    for (let k = 0; k < n; k++) {
      let u = ((k / n) * tot + f * speed) % tot; if (u < 0) u += tot; let i = 0; while (i < seg.length - 1 && u > seg[i]) { u -= seg[i]; i++; }
      const a = pts[i], b = pts[i + 1], t = Math.min(1, u / seg[i]);
      const h = Math.sin(k * 91.7 + seed) * jitter, h2 = Math.cos(k * 57.3 + seed) * jitter;
      const dx = b[0] - a[0], dz = b[2] - a[2], dy = b[1] - a[1];
      const ry = Math.atan2(dx, dz), pitch = -Math.atan2(dy, Math.hypot(dx, dz));
      this.one(a[0] + dx * t + h, a[1] + dy * t, a[2] + dz * t + h2, ry, s, pitch);
    }
  },
  // a patch of ants spread in a disc, heading toward `to` (xz), crawling
  patch(cx, y, cz, r, n, f, to, s = 1, seed = 3) {
    for (let k = 0; k < n; k++) {
      const a = (Math.sin(k * 12.9898 + seed) * 43758.5453) % 1, b = (Math.sin(k * 78.233 + seed) * 12345.678) % 1;
      const rr = Math.sqrt(Math.abs(a)) * r, th = Math.abs(b) * Math.PI * 2;
      let x = cx + Math.cos(th) * rr, z = cz + Math.sin(th) * rr;
      const ry = to ? Math.atan2(to[0] - x, to[1] - z) + Math.sin(k + f * 0.2) * 0.3 : th + f * 0.05;
      const mv = ((f * 0.012 + k * 0.37) % 0.3); x += Math.sin(ry) * mv; z += Math.cos(ry) * mv;
      this.one(x, y, z, ry, s * (0.85 + 0.3 * Math.abs(a)));
    }
  },
  end() { swarm.count = antI; swarm.instanceMatrix.needsUpdate = true; },
};

// Queen Pip: a thumb-sized glossy ant with a tiny gold crown, big comic eyes, legs that wave
const pip = new THREE.Group(); pip.visible = false; root.add(pip);
const pipBody = new THREE.Group(); pip.add(pipBody);
const pipLegs = [];
{
  const sh = phong('#1c1822', { specular: new THREE.Color('#aab8e8'), shininess: 70 });
  add(sph(1), sh, 0, 0.34, -0.55, pipBody).scale.set(0.34, 0.28, 0.44);
  add(sph(1), sh, 0, 0.32, 0, pipBody).scale.set(0.17, 0.15, 0.28);
  const head = new THREE.Group(); head.position.set(0, 0.42, 0.36); pipBody.add(head); pip.userData.head = head;
  add(sph(1), sh, 0, 0, 0, head).scale.set(0.24, 0.22, 0.24);
  for (const s of [-1, 1]) { // big white eyes with pupils (look at the camera)
    const ew = add(sph(1), lam('#ffffff'), s * 0.1, 0.05, 0.17, head); ew.scale.set(0.085, 0.1, 0.06);
    const pu = add(sph(1), lam(INK), s * 0.1, 0.05, 0.225, head); pu.scale.set(0.045, 0.055, 0.02);
    const ant = new THREE.Group(); ant.position.set(s * 0.08, 0.16, 0.08); head.add(ant);
    const a1 = add(cyl(0.012, 0.012, 0.28, 5), sh, 0, 0.14, 0, ant); ant.rotation.set(-0.5, 0, s * 0.45);
    const a2 = add(cyl(0.01, 0.01, 0.22, 5), sh, 0, 0.3, 0.08, ant); a2.rotation.x = 0.9;
  }
  const crown = new THREE.Group(); crown.position.set(0, 0.2, -0.02); head.add(crown);
  const gold = phong('#ffcc33', { specular: new THREE.Color('#fff2b0'), shininess: 90, emissive: new THREE.Color('#5a3a00'), emissiveIntensity: 0.4 });
  add(cyl(0.1, 0.09, 0.07, 16), gold, 0, 0, 0, crown);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; add(cone(0.03, 0.09), gold, Math.cos(a) * 0.085, 0.07, Math.sin(a) * 0.085, crown); }
  add(sph(0.025), lam('#e8322e'), 0, 0.03, 0.095, crown);
  for (const s of [-1, 1]) for (const k of [-1, 0, 1]) {
    const leg = new THREE.Group(); leg.position.set(s * 0.1, 0.3, k * 0.13); pipBody.add(leg);
    const up = add(cyl(0.02, 0.018, 0.26, 6), sh, s * 0.1, 0.06, 0, leg); up.rotation.z = s * 1.1;
    const lo = add(cyl(0.017, 0.012, 0.3, 6), sh, s * 0.26, -0.1, 0, leg); lo.rotation.z = -s * 0.35;
    leg.userData = { s, k }; pipLegs.push(leg);
  }
}
function posePip(c, f) {
  pip.visible = true; pip.position.set(...c.pos); pip.rotation.set(c.pitch || 0, c.ry || 0, 0); pip.scale.setScalar(c.size || 0.07);
  const walk = c.walk ? f * 0.6 : null;
  for (const L of pipLegs) {
    const { s, k } = L.userData; let rx = 0, rz = 0;
    if (walk !== null) rx = Math.sin(walk + (k + (s > 0 ? 1 : 0)) * 2.1) * 0.35;
    if (c.wave && s > 0 && k === 1) { rz = -1.4 + Math.sin(f * 0.5) * 0.35; rx = -0.4; }
    if (c.tap && s > 0 && k === 1) { rz = -0.6; rx = -0.6 + Math.abs(Math.sin(f * 0.35)) * 0.6; }
    L.rotation.set(rx, 0, rz);
  }
  pipBody.rotation.x = c.rear ? -0.55 : 0; pipBody.position.y = c.rear ? 0.1 : 0;
  pip.userData.head.rotation.set(c.lookUp ? -0.55 : 0, c.headTurn || 0, 0);
}

return {
  people, dog, pip, ants: antsAPI, ARMS,
  hideAll() { for (const p of Object.values(people)) p.g.visible = false; dog.visible = false; pip.visible = false; },
  chars(list, f) { for (const c of list) { if (c.kind === 'dog') { dog.visible = true; dog.position.set(...c.pos); dog.rotation.set(c.pitch || 0, c.ry || 0, 0); dog.userData.tail.rotation.z = Math.sin(f * 0.8) * 0.6; flutter(dog.userData.cape, f, 0.08, 0.7); continue; } if (c.kind === 'pip') { posePip(c, f); continue; } posePerson(people[c.kind], c, f); } },
  headPos(kind) { const p = people[kind]; const v = new THREE.Vector3(); p.head.getWorldPosition(v); return v; },
  badgePos() { const v = new THREE.Vector3(); people.raka.badge.getWorldPosition(v); return v; },
};
}
