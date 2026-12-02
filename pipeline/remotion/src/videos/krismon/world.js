// Seribu world: Jakarta street, warung, gorengan cart, dealer, family car, mansion, money mountain, celengan ayam,
// staircase of 30 doublings. Built once; posed per frame by story.js through the returned api.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { NOINK } from './ink';
import { drawFx } from './fx2d.js';
import { drawCard, OUTFITS } from './cast2d';

export function buildWorld(root, camera) {
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// ---------- toon + ink
const grad = new THREE.DataTexture(new Uint8Array([95, 95, 95, 255, 180, 180, 180, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const mats = {};

function toon(color, opts = {}) { const k = color + JSON.stringify(Object.keys(opts)) + (opts.map ? opts.map.uuid : ''); if (!mats[k]) mats[k] = new THREE.MeshToonMaterial({ color, gradientMap: grad, ...opts }); return mats[k]; }
const inkMat = new THREE.MeshBasicMaterial({ color: 0x120c16, side: THREE.BackSide });
const outlined = [];
function mesh(geo, color, parent, { ink = 0.06, opts } = {}) {
  const m = new THREE.Mesh(geo, toon(color, opts || {})); m.castShadow = true; m.receiveShadow = true; parent.add(m);
  return m;
}
const _v = new THREE.Vector3(), _s = new THREE.Vector3();
function updateInk() {
  for (const o of outlined) {
    const p = o.parent; let vis = true, q = p; while (q) { if (!q.visible) { vis = false; break; } q = q.parent; } if (!vis) continue;
    p.getWorldPosition(_v); const d = _v.distanceTo(camera.position); p.getWorldScale(_s);
    const size = Math.max(_s.x, _s.y, _s.z) * (o.userData.r || 1);
    o.scale.setScalar(1 + Math.min(0.2, (o.userData.ink * d * 0.03) / Math.max(size, 0.3)));
  }
}
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), c); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function textTex(txt, { w = 512, h = 128, bg = '#ffffff', fg = '#1a1420', font = 900, size = 0.6, border = true } = {}) {
  return canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); if (border) { g.lineWidth = h * 0.08; g.strokeStyle = '#1a1420'; g.strokeRect(0, 0, w, h); } g.fillStyle = fg; g.font = `${font} ${h * size}px DejaVu Sans, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + h * 0.03, w * 0.92); });
}
function sign(txt, parent, x, y, z, w, h, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshToonMaterial({ map: textTex(txt, { w: 512, h: Math.round(512 * h / w), ...o }), gradientMap: grad })); m.position.set(x, y, z); parent.add(m); return m; }

// ---------- sky, ground, lights
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({ fog: false, side: THREE.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: `varying vec3 vp; void main(){ vp=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform vec3 top; uniform vec3 hor; varying vec3 vp; void main(){ float h=clamp(vp.y*2.6,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,.6)),1.);}` })); sky.layers.set(NOINK); root.add(sky);
const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; const sc = sun.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 300; root.add(sun); root.add(sun.target);
const hemi = new THREE.HemisphereLight(0xbfd8ff, 0x6a5a7a, 1.1); root.add(hemi);
const fog = new THREE.Fog(0xb8d0ec, 25, 420);
const LIGHTS = {
  day: { top: '#3f86dc', hor: '#cfe2f5', sun: '#fff4e0', si: 2.3, sky: '#c6dcff', gnd: '#4b4e7a', hi: 1.15, dir: [40, 90, 70], card: 1 },
  golden: { top: '#7a5ba8', hor: '#ffd9a0', sun: '#ffc27a', si: 2.4, sky: '#a69ae0', gnd: '#c98a4b', hi: 1.1, dir: [-70, 22, 90], card: 0.97 },
  dusk: { top: '#2a3a86', hor: '#b08ac8', sun: '#d9d0ff', si: 1.5, sky: '#7a88d8', gnd: '#3a3058', hi: 1.15, dir: [40, 60, 60], card: 0.86 },
};
let cardLight = 1;
function setLight(name, focusPt) {
  const L = LIGHTS[name]; cardTint = CARD_TINT[name] || CARD_TINT.day; ground.material.color.set(name === 'golden' ? '#c98a4b' : '#8fae63'); clouds.forEach((c) => c.material.color.set(name === 'golden' ? '#ffe2c4' : '#ffffff')); skyU.top.value.set(L.top); skyU.hor.value.set(L.hor);
  sun.color.set(L.sun); sun.intensity = L.si; hemi.color.set(L.sky); hemi.groundColor.set(L.gnd); hemi.intensity = L.hi;
  fog.color.set(L.hor); sun.position.set(L.dir[0] + focusPt[0], L.dir[1] + focusPt[1], L.dir[2] + focusPt[2]); sun.target.position.set(...focusPt); sun.target.updateMatrixWorld(); cardLight = L.card;
}
const world = new THREE.Group(); root.add(world);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), toon('#8fae63')); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; world.add(ground);
// road along x from -60 to 260, z in [-3,5]
const roadTex = canvasTex(512, 256, (g) => { g.fillStyle = '#4a4a55'; g.fillRect(0, 0, 512, 256); g.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 400; i++) g.fillRect(Math.random() * 512, Math.random() * 256, 3, 3); g.fillStyle = '#f2efe6'; g.fillRect(0, 122, 220, 12); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#3d3d47' : '#555561'; g.beginPath(); g.ellipse(Math.random() * 512, Math.random() * 256, 30 + Math.random() * 40, 12 + Math.random() * 18, Math.random(), 0, 7); g.fill(); } g.strokeStyle = '#2e2e36'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); let x = Math.random() * 512, y = Math.random() * 256; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (Math.random() - 0.5) * 40; y += (Math.random() - 0.5) * 20; g.lineTo(x, y); } g.stroke(); } });
roadTex.wrapS = roadTex.wrapT = THREE.RepeatWrapping; roadTex.repeat.set(40, 1);
const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 8), new THREE.MeshToonMaterial({ map: roadTex, gradientMap: grad })); road.rotation.x = -Math.PI / 2; road.position.set(100, 0.01, 1); road.receiveShadow = true; world.add(road);
const walkTex = canvasTex(256, 256, (g) => { g.fillStyle = '#cfc8bb'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#a8a093'; g.lineWidth = 4; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } });
walkTex.wrapS = walkTex.wrapT = THREE.RepeatWrapping; walkTex.repeat.set(100, 1);
for (const [z, d] of [[-4.5, 3], [6.5, 3]]) { const sw = mesh(new THREE.BoxGeometry(400, 0.3, d), '#ffffff', world, { ink: 0, opts: { map: walkTex } }); sw.position.set(100, 0.15, z); }
const kerbTex = canvasTex(256, 32, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f4f1ea' : '#d23a3a'; g.fillRect(i * 32, 0, 32, 32); } }); kerbTex.wrapS = THREE.RepeatWrapping; kerbTex.repeat.set(160, 1);
for (const z of [-3.0, 5.0]) { const kb = mesh(new THREE.BoxGeometry(400, 0.34, 0.25), '#ffffff', world, { ink: 0, opts: { map: kerbTex } }); kb.position.set(100, 0.17, z); }
// clouds: puffy cotton clusters (NOINK), kept far
const clouds = [];
for (let i = 0; i < 14; i++) { const cg = new THREE.Group(); const cx = -80 + i * 28 + rnd() * 10, cy = 55 + rnd() * 25, cz = -260 - rnd() * 80; cg.position.set(cx, cy, cz);
  for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(6 + rnd() * 5, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); m.position.set((k - 2) * 7, rnd() * 4, rnd() * 3); m.scale.y = 0.6; m.layers.set(NOINK); cg.add(m); clouds.push(m); }
  world.add(cg); }

// ---------- houses + poles along the street
const HOUSE_COLS = ['#f3d39b', '#b9dcd2', '#f4b8a8', '#d8c8ef', '#f7e9a8', '#a9cbe8', '#f0c7d8'];
const winTex = canvasTex(64, 64, (g) => { g.fillStyle = '#7fb6d8'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#5a3a22'; g.fillRect(0, 29, 64, 6); g.fillRect(29, 0, 6, 64); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(6, 6, 14, 6); });
function house(x, z, w, col, roofCol = '#c8553a') {
  const h = new THREE.Group(); h.position.set(x, 0, z); world.add(h);
  mesh(new THREE.BoxGeometry(w, 4.2, 7), col, h).position.y = 2.1;
  const roof = new THREE.CylinderGeometry(0.01, 5.2, 1.7, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(w / 7.2, 1, 1.05);
  mesh(roof, rnd() > 0.75 ? '#8e969e' : roofCol, h).position.y = 5.05;
  mesh(new THREE.BoxGeometry(1.4, 2.6, 0.2), '#7a4a2a', h, { ink: 0.03 }).position.set(-w * 0.18, 1.3, 3.55);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.4), new THREE.MeshToonMaterial({ map: winTex, gradientMap: grad })); win.position.set(w * 0.18, 2.4, 3.56); h.add(win);
  mesh(new THREE.BoxGeometry(2.2, 0.2, 0.25), '#ffffff', h, { ink: 0.02 }).position.set(w * 0.18, 1.6, 3.62);
  // fence
  for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(0.15, 1.2, 0.15), '#2e3b55', h, { ink: 0 }).position.set(-w / 2 + 0.5 + i * (w - 1) / 5, 0.6, 5.2);
  mesh(new THREE.BoxGeometry(w - 0.6, 0.15, 0.15), '#2e3b55', h, { ink: 0 }).position.set(0, 1.15, 5.2);
  return h;
}
for (let x = -60; x <= 70; x += 9) { if (Math.abs(x - 0) < 7 || Math.abs(x + 9) < 2) continue; house(x, -11, 7.6 + rnd(), HOUSE_COLS[Math.floor(rnd() * HOUSE_COLS.length)], rnd() > 0.5 ? '#c8553a' : '#9a4a3a'); }
// second row behind, so no empty field shows between houses
for (let x = -64; x <= 80; x += 8.5) house(x + rnd() * 2, -21, 7.8, HOUSE_COLS[Math.floor(rnd() * HOUSE_COLS.length)], rnd() > 0.5 ? '#b8503a' : '#8f4a3a').scale.y = 1.1 + rnd() * 0.5;
for (let x = -60; x <= 76; x += 9) house(x + rnd() * 2, -31, 8, HOUSE_COLS[Math.floor(rnd() * HOUSE_COLS.length)], '#a24e3a').scale.y = 1.5 + rnd() * 0.8;
// Poles + wires
const poleXs = []; for (let x = -54; x <= 72; x += 14) if (x < -5 || x > 8) poleXs.push(x);
for (const x of poleXs) {
  const p = mesh(new THREE.CylinderGeometry(0.18, 0.22, 10, 8), '#8d8a86', world, { ink: 0.03 }); p.position.set(x, 5, -6.3);
  mesh(new THREE.BoxGeometry(2.4, 0.18, 0.18), '#5a5650', world, { ink: 0.02 }).position.set(x, 9.2, -6.3);
}
const wireMat = new THREE.MeshBasicMaterial({ color: 0x1a1420 });
for (let i = 0; i < poleXs.length - 1; i++) for (const [dz, dy] of [[-1, 9.3], [0, 8.9], [1, 9.3], [0.4, 8.3]]) {
  const a = new THREE.Vector3(poleXs[i], dy, -6.3 + dz * 1.1), b = new THREE.Vector3(poleXs[i + 1], dy, -6.3 + dz * 1.1);
  const m = a.clone().lerp(b, 0.5); m.y -= 1.1 + rnd() * 0.4;
  world.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 12, 0.035, 4), wireMat));
}
function tree(x, z, s = 1) { const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); world.add(t);
  mesh(new THREE.CylinderGeometry(0.35, 0.5, 4, 7), '#6b4a2e', t, { ink: 0.04 }).position.y = 2;
  const c = mesh(new THREE.IcosahedronGeometry(2.8, 1), '#3f8f3c', t); c.position.y = 5.4; c.scale.set(1.2, 1, 1.2);
  mesh(new THREE.IcosahedronGeometry(1.8, 1), '#4ca346', t).position.set(1.2, 6.6, 0.6); return t; }
tree(-20, -7, 1.1); tree(26, -7.5, 1); tree(52, -7, 1.2); tree(-38, -7.2, 0.9);

// generic scooter
function scooter(col = '#d23a3a') {
  const g = new THREE.Group();
  for (const z of [-1.1, 1.1]) { const w = mesh(new THREE.TorusGeometry(0.42, 0.18, 8, 16), '#1d1a22', g, { ink: 0 }); w.position.set(0, 0.6, z); w.rotation.y = Math.PI / 2; }
  const body = mesh(new THREE.BoxGeometry(0.9, 0.7, 2.0), col, g); body.position.set(0, 1.1, -0.1);
  const seat = mesh(new THREE.BoxGeometry(0.8, 0.25, 1.2), '#2a2530', g, { ink: 0.02 }); seat.position.set(0, 1.55, -0.35);
  const front = mesh(new THREE.BoxGeometry(0.85, 1.5, 0.4), col, g); front.position.set(0, 1.35, 1.05); front.rotation.x = -0.25;
  const bar = mesh(new THREE.BoxGeometry(1.6, 0.15, 0.15), '#2a2530', g, { ink: 0.02 }); bar.position.set(0, 2.2, 0.85);
  const lamp = mesh(new THREE.SphereGeometry(0.2, 8, 6), '#fff6c8', g, { ink: 0.02 }); lamp.position.set(0, 1.8, 1.3);
  return g;
}
const parked = [];
for (const [x, c, r] of [[-14, '#2f6fb5', 0.3], [12, '#1d1a22', -0.2], [33, '#d23a3a', 0.25], [-30, '#f4f4f4', -0.3]]) { const s = scooter(c); s.position.set(x, 0.3, -4.4); s.rotation.y = Math.PI / 2 + r; world.add(s); parked.push(s); }

// ---------- warung at x=0
const warung = new THREE.Group(); warung.position.set(0, 0, -9); world.add(warung);
{
  mesh(new THREE.BoxGeometry(8, 4.2, 5), '#e8dcc0', warung).position.set(0, 2.1, -1);
  mesh(new THREE.BoxGeometry(7.2, 1.3, 1.2), '#7a4a2a', warung).position.set(0, 0.65, 2.0);
  // shelves with colorful packs
  for (let r = 0; r < 3; r++) { mesh(new THREE.BoxGeometry(7, 0.12, 0.9), '#8a5a32', warung, { ink: 0 }).position.set(0, 1.6 + r * 0.85, 1.25);
    for (let i = 0; i < 12; i++) { const c = ['#e94b3c', '#f2c14e', '#3aa7d8', '#7ac74f', '#ec7aa0', '#ffffff'][(i + r) % 6]; mesh(new THREE.BoxGeometry(0.42, 0.6, 0.3), c, warung, { ink: 0.015 }).position.set(-3.2 + i * 0.58, 1.98 + r * 0.85, 1.35); } }
  // hanging sachet strips
  for (let i = 0; i < 9; i++) { const c = ['#c9574b', '#d9b45a', '#5a9cc0', '#7fae5e', '#8e6aa6'][i % 5]; for (let k = 0; k < 5; k++) { const sq = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.32), toon(c, { side: THREE.DoubleSide })); sq.position.set(-3.4 + i * 0.85, 4.25 - k * 0.36, 2.55); warung.add(sq); } }
  // striped awning
  const awTex = canvasTex(256, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#2f8f5a'; g.fillRect(i * 32, 0, 32, 64); } });
  const aw = new THREE.Mesh(new THREE.BoxGeometry(9, 0.15, 3.2), new THREE.MeshToonMaterial({ map: awTex, gradientMap: grad })); aw.position.set(0, 4.75, 3.2); aw.rotation.x = 0.25; warung.add(aw);
  sign('WARUNG BU SRI', warung, 0, 5.8, 1.6, 6.5, 1.1, { bg: '#f2c14e' });
  const bench = new THREE.Group(); bench.position.set(1.2, 0, 4.4); warung.add(bench);
  const grain = canvasTex(256, 64, (g) => { g.fillStyle = '#9a6a3e'; g.fillRect(0, 0, 256, 64); g.strokeStyle = '#7a4e2c'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, 4 + i * 7); for (let x = 0; x <= 256; x += 16) g.lineTo(x, 4 + i * 7 + Math.sin(x / 30 + i) * 2); g.stroke(); } });
  mesh(new THREE.BoxGeometry(4, 0.25, 0.9), '#ffffff', bench, { opts: { map: grain } }).position.y = 1.0;
  for (const x of [-1.7, 1.7]) mesh(new THREE.BoxGeometry(0.2, 1, 0.8), '#6a4a2a', bench, { ink: 0.02 }).position.set(x, 0.5, 0);
}
// gerobak gorengan at x=-8
const gerobak = new THREE.Group(); gerobak.position.set(-8, 0.3, -4.2); world.add(gerobak);
{
  mesh(new THREE.BoxGeometry(3.4, 1.4, 1.6), '#2f6fb5', gerobak).position.y = 1.3;
  const glass = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 1.4), new THREE.MeshToonMaterial({ color: '#dff3ff', transparent: true, opacity: 0.12, gradientMap: grad })); glass.position.y = 2.5; gerobak.add(glass);
  for (let i = 0; i < 10; i++) { const tri = mesh(new THREE.ConeGeometry(0.28, 0.4, 3), '#b8742e', gerobak, { ink: 0.01 }); tri.position.set(-1.3 + (i % 5) * 0.62, 2.2 + Math.floor(i / 5) * 0.35, -0.2 + Math.floor(i / 5) * 0.3); tri.rotation.x = Math.PI / 2; }
  for (const x of [-1.2, 1.2]) { const w = mesh(new THREE.TorusGeometry(0.45, 0.12, 8, 16), '#2a2530', gerobak, { ink: 0 }); w.position.set(x, 0.45, 0.85); }
  mesh(new THREE.BoxGeometry(3.6, 0.15, 1.8), '#e8dcc0', gerobak, { ink: 0.02 }).position.y = 3.1;
  sign('GORENGAN', gerobak, 0, 1.35, 0.82, 2.6, 0.7, { bg: '#ffffff', fg: '#c0392b' });
}

// ---------- money changer booth at x=40 with a live rate board (diegetic sign)
const bars = new THREE.Group(); bars.position.set(40, 0.3, -6.5); world.add(bars);
{
  mesh(new THREE.BoxGeometry(7, 4.4, 4), '#f3e3b8', bars).position.set(0, 2.2, -1.5);
  mesh(new THREE.BoxGeometry(6.4, 1.3, 1.0), '#2f6fb5', bars).position.set(0, 0.65, 0.9);
  mesh(new THREE.BoxGeometry(6.6, 0.15, 1.2), '#e8dcc0', bars, { ink: 0.02 }).position.set(0, 1.35, 0.9);
  const awTex2 = canvasTex(256, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#2f6fb5'; g.fillRect(i * 32, 0, 32, 64); } });
  const aw2 = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.15, 2.4), new THREE.MeshToonMaterial({ map: awTex2, gradientMap: grad })); aw2.position.set(0, 4.6, 1.0); aw2.rotation.x = 0.25; bars.add(aw2);
  sign('MONEY CHANGER', bars, 0, 5.5, 0.55, 6, 0.95, { bg: '#2f6fb5', fg: '#ffffff' });
}
const rateTex = {};
function rateBoard(v) { if (!rateTex[v]) rateTex[v] = canvasTex(512, 300, (g) => { g.fillStyle = '#1d2230'; g.fillRect(0, 0, 512, 300); g.lineWidth = 16; g.strokeStyle = '#e7c35a'; g.strokeRect(8, 8, 496, 284);
  g.fillStyle = '#ffffff'; g.font = '900 70px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('USD 1 =', 256, 90);
  g.fillStyle = v.startsWith('18') || v.startsWith('16') ? '#ff6b5b' : v.startsWith('10') ? '#ffb84d' : '#7ee08a'; g.font = '900 104px DejaVu Sans, sans-serif'; g.fillText('Rp' + v, 256, 205, 470); }); return rateTex[v]; }
const board = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.0), new THREE.MeshBasicMaterial({ map: rateBoard('2.400'), fog: false })); board.position.set(0, 3.1, 0.52); bars.add(board);
function setRate(v) { board.material.map = rateBoard(v); board.material.needsUpdate = true; }
function setBars() {}

// ---------- dealer at x=90
const dealer = new THREE.Group(); dealer.position.set(90, 0, -8); world.add(dealer);
{
  const tile = canvasTex(256, 256, (g) => { g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#c9cfd8'; g.lineWidth = 3; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } });
  tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(5, 3);
  mesh(new THREE.BoxGeometry(20, 0.4, 12), '#ffffff', dealer, { ink: 0.02, opts: { map: tile } }).position.set(0, 0.2, 1);
  mesh(new THREE.BoxGeometry(20, 7, 0.6), '#e9eef5', dealer).position.set(0, 3.5, -5);
  mesh(new THREE.BoxGeometry(20, 1.4, 0.7), '#d23a3a', dealer).position.set(0, 7.4, -5);
  sign('DEALER MOTOR', dealer, 0, 7.4, -4.6, 8, 1.1, { bg: '#d23a3a', fg: '#ffffff', border: false });
  const pod = mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.6, 28), '#cfd6e0', dealer); pod.position.set(-2, 0.7, 0);
  for (let i = 0; i < 3; i++) { const s = scooter(['#2f6fb5', '#1d1a22', '#f2c14e'][i]); s.position.set(5 + i * 2.4, 0.4, -2.5); s.rotation.y = -0.6; dealer.add(s); }
  const balloon = (x, c) => { const b = mesh(new THREE.SphereGeometry(0.7, 12, 10), c, dealer, { ink: 0.03 }); b.position.set(x, 6, -4.2); b.scale.y = 1.2; };
  balloon(-8, '#d23a3a'); balloon(-6.6, '#f2c14e'); balloon(8, '#3aa7d8'); balloon(6.6, '#d23a3a');
}
const heroScooter = scooter('#ec5b8a'); heroScooter.position.set(88, 1.0, -8); heroScooter.rotation.y = 0.9; world.add(heroScooter);

// ---------- family car at x=130
function car(col) {
  const g = new THREE.Group();
  const body = new THREE.BoxGeometry(2.6, 1.3, 6.2); mesh(body, col, g).position.y = 1.15;
  const cab = new THREE.BoxGeometry(2.4, 1.2, 4.2); const cp = cab.attributes.position; for (let i = 0; i < cp.count; i++) if (cp.getY(i) > 0 && cp.getZ(i) > 0) cp.setZ(i, cp.getZ(i) - 0.9); cab.computeVertexNormals();
  mesh(cab, col, g).position.set(0, 2.35, -0.5);
  const glass = new THREE.BoxGeometry(2.45, 0.8, 3.6); const gp = glass.attributes.position; for (let i = 0; i < gp.count; i++) if (gp.getY(i) > 0 && gp.getZ(i) > 0) gp.setZ(i, gp.getZ(i) - 0.7); glass.computeVertexNormals();
  mesh(glass, '#5e86a8', g, { ink: 0 }).position.set(0, 2.4, -0.4);
  for (const x of [-1.25, 1.25]) for (const z of [-2, 2]) { const w = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 16), '#1d1a22', g, { ink: 0.02 }); w.rotation.z = Math.PI / 2; w.position.set(x, 0.55, z); }
  for (const x of [-0.85, 0.85]) mesh(new THREE.BoxGeometry(0.5, 0.3, 0.1), '#fff6c8', g, { ink: 0.01 }).position.set(x, 1.3, 3.12);
  mesh(new THREE.BoxGeometry(2.2, 0.3, 0.1), '#2a2530', g, { ink: 0 }).position.set(0, 0.85, 3.12);
  return g;
}
const heroCar = car('#e9eef5'); heroCar.position.set(130, 0, -4); heroCar.rotation.y = Math.PI / 2 - 0.5; world.add(heroCar);
const garage = house(136, -12, 10, '#f3d39b');
const bow = new THREE.Group(); heroCar.add(bow); bow.scale.set(1, 1.6, 1); bow.position.y = -1.8; { const rb = mesh(new THREE.BoxGeometry(2.62, 0.08, 0.35), '#d23a3a', bow); rb.position.set(0, 2.97, -0.5); const rb2 = mesh(new THREE.BoxGeometry(0.35, 0.08, 3.4), '#d23a3a', bow); rb2.position.set(0, 2.97, -0.5); for (const sx of [-1, 1]) { const l = mesh(new THREE.SphereGeometry(0.45, 14, 10), '#d23a3a', bow); l.scale.set(0.9, 0.55, 0.35); l.position.set(sx * 0.42, 3.25, -0.5); l.rotation.z = sx * 0.5; } const kn = mesh(new THREE.SphereGeometry(0.16, 10, 8), '#b52a2a', bow); kn.position.set(0, 3.18, -0.5); }

// ---------- mansion at x=175
const mansion = new THREE.Group(); mansion.position.set(175, 0, -16); world.add(mansion);
{
  mesh(new THREE.BoxGeometry(26, 9, 10), '#fbfaf3', mansion).position.set(0, 4.5, -2);
  mesh(new THREE.BoxGeometry(12, 5, 10.5), '#fbfaf3', mansion).position.set(0, 11.5, -2);
  const roof = new THREE.CylinderGeometry(0.01, 10, 3, 4); roof.rotateY(Math.PI / 4); roof.scale(1.4, 1, 0.8); mesh(roof, '#3a3f55', mansion).position.set(0, 15.5, -2);
  mesh(new THREE.BoxGeometry(28, 0.6, 11), '#e7d9b8', mansion, { ink: 0.02 }).position.set(0, 9.2, -2);
  for (let i = 0; i < 6; i++) mesh(new THREE.CylinderGeometry(0.45, 0.5, 8.6, 12), '#ffffff', mansion, { ink: 0.03 }).position.set(-10 + i * 4, 4.3, 3.6);
  for (let i = 0; i < 8; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.4), new THREE.MeshToonMaterial({ map: winTex, gradientMap: grad })); w.position.set(-11 + i * 3.15, 5.6, 3.02); mansion.add(w); }
  mesh(new THREE.BoxGeometry(3, 5, 0.3), '#7a4a2a', mansion, { ink: 0.02 }).position.set(0, 2.5, 3.1);
  const pool = new THREE.Mesh(new THREE.BoxGeometry(14, 0.3, 5), toon('#3ec5e6')); pool.position.set(-4, 0.15, 9); mansion.add(pool);
  mesh(new THREE.BoxGeometry(15, 0.4, 6), '#e7d9b8', mansion, { ink: 0.02 }).position.set(-4, 0.05, 9);
  for (const x of [-15, 15]) { const g = mesh(new THREE.BoxGeometry(1.2, 4, 1.2), '#e7c35a', mansion, { ink: 0.03 }); g.position.set(x, 2, 13); mesh(new THREE.SphereGeometry(0.8, 12, 10), '#e7c35a', mansion, { ink: 0.02 }).position.set(x, 4.6, 13); }
  for (let i = 0; i < 4; i++) { const pl = new THREE.Group(); pl.position.set(-12 + i * 8 + (i > 1 ? 0 : 0), 0, 12.5); pl.scale.setScalar(1.1); mansion.add(pl);
    const tr = mesh(new THREE.CylinderGeometry(0.22, 0.35, 7, 6), '#8a6a44', pl, { ink: 0.03 }); tr.position.set(0.5, 3.5, 0); tr.rotation.z = -0.12;
    for (let k = 0; k < 6; k++) { const lf = mesh(new THREE.ConeGeometry(0.6, 4.2, 4), '#3f9a3a', pl, { ink: 0.03 }); lf.position.set(0.9, 7, 0); lf.rotation.set(Math.cos(k) * 0.4, k, Math.PI / 2 + 0.6); lf.translateY(1.8); } }
}
const fancyCar = car('#d23a3a'); fancyCar.position.set(184, 0, -4.5); fancyCar.rotation.y = Math.PI / 2 + 0.4; world.add(fancyCar);

// ---------- money mountain at x=240
const vault = new THREE.Group(); vault.position.set(240, 0, -10); world.add(vault);
const noteTex = canvasTex(128, 64, (g) => { g.fillStyle = '#ec7aa0'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#f7b6cc'; g.fillRect(0, 0, 128, 10); g.fillRect(0, 54, 128, 10); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(36, 32, 16, 0, 7); g.fill(); g.fillStyle = '#7a1f45'; g.font = '900 16px DejaVu Sans'; g.fillText('100.000', 62, 38); g.fillStyle = '#f4efe2'; g.fillRect(54, 0, 14, 64); g.fillStyle = '#c99a2e'; g.fillRect(54, 0, 3, 64); });
const bricks = [];
{
  const geo = new THREE.BoxGeometry(2.2, 0.9, 1.1);
  const mat = new THREE.MeshToonMaterial({ map: noteTex, gradientMap: grad });
  let n = 0;
  for (let lvl = 0; lvl < 14; lvl++) { const r = 13 - lvl * 0.9; const cnt = Math.floor(r * 2.6);
    for (let i = 0; i < cnt; i++) { const a = i / cnt * Math.PI * 2 + lvl; const rr = r * Math.sqrt(0.2 + 0.8 * rnd());
      const b = new THREE.Mesh(geo, mat); b.position.set(Math.cos(a) * rr, 0.45 + lvl * 0.85, Math.sin(a) * rr); b.rotation.y = rnd() * 3; vault.add(b); bricks.push(b); n++; } }
  const core = mesh(new THREE.ConeGeometry(12.5, 12.5, 24), '#e05c8c', vault, { ink: 0.04 }); core.position.y = 5.7;
  for (let i = 0; i < 40; i++) { const c = mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.18, 14), '#e7c35a', vault, { ink: 0.01 }); const a = rnd() * 6.28, r = 12 + rnd() * 3; c.position.set(Math.cos(a) * r, 0.1, Math.sin(a) * r); c.rotation.set(rnd() * 0.3, 0, rnd() * 0.3); }
}

// ---------- celengan ayam (clay chicken piggy bank)
const celengan = new THREE.Group(); world.add(celengan);
{ // celengan ayam: clay rooster piggy bank (terracotta body, painted dots, red comb, yellow beak, tail feathers)
  const clay = '#d9773e';
  const body = mesh(new THREE.SphereGeometry(1, 24, 18), clay, celengan); body.scale.set(1.15, 0.95, 0.85);
  const neck = mesh(new THREE.CylinderGeometry(0.32, 0.5, 0.7, 16), clay, celengan); neck.position.set(0.75, 0.85, 0); neck.rotation.z = -0.35;
  const head = mesh(new THREE.SphereGeometry(0.42, 18, 14), clay, celengan); head.position.set(0.95, 1.35, 0);
  for (let i = 0; i < 3; i++) { const c = mesh(new THREE.SphereGeometry(0.13, 10, 8), '#d23a3a', celengan); c.position.set(0.8 + i * 0.16, 1.78 - Math.abs(i - 1) * 0.05, 0); }
  const beak = mesh(new THREE.ConeGeometry(0.11, 0.32, 8), '#f2c14e', celengan); beak.position.set(1.42, 1.32, 0); beak.rotation.z = -Math.PI / 2;
  const wattle = mesh(new THREE.SphereGeometry(0.09, 8, 6), '#d23a3a', celengan); wattle.position.set(1.28, 1.12, 0); wattle.scale.y = 1.5;
  for (const z of [-0.33, 0.33]) { const e = mesh(new THREE.SphereGeometry(0.06, 8, 6), '#1a1420', celengan); e.position.set(1.22, 1.45, z * 0.9); }
  for (let i = 0; i < 3; i++) { const f = mesh(new THREE.SphereGeometry(0.42, 12, 8), ['#2f8f5a', '#d23a3a', '#f2c14e'][i], celengan); f.scale.set(0.35, 1.0, 0.18); f.position.set(-1.05, 0.75 + i * 0.12, (i - 1) * 0.22); f.rotation.z = 0.55 - i * 0.12; }
  const slot = mesh(new THREE.BoxGeometry(0.6, 0.06, 0.1), '#2a1a12', celengan); slot.position.set(-0.05, 0.94, 0);
  for (let i = 0; i < 7; i++) { const d = mesh(new THREE.SphereGeometry(0.1, 8, 6), ['#ffd23f', '#3aa7d8', '#ffffff', '#2f8f5a'][i % 4], celengan); const a = -0.9 + i * 0.3; d.position.set(Math.sin(a) * 0.95, Math.cos(a * 1.3) * 0.2, 0.75); d.scale.z = 0.4; }
  const base = mesh(new THREE.CylinderGeometry(0.55, 0.7, 0.35, 16), '#b85f2e', celengan); base.position.y = -0.95;
}
const coin3d = new THREE.Group(); world.add(coin3d);
{ const c = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 24), '#d9d4c7', coin3d, { ink: 0.02 }); c.rotation.x = Math.PI / 2; const c2 = mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.12, 24), '#e7b84a', coin3d, { ink: 0 }); c2.rotation.x = Math.PI / 2; }


// ---------- staircase of 30 doublings at x=-60
const stairs = new THREE.Group(); stairs.position.set(-62, 0, -6); world.add(stairs);
for (let i = 0; i < 30; i++) { const st = mesh(new THREE.BoxGeometry(5, 0.9, 1.6), i % 5 === 4 ? '#f2c14e' : '#e9e1cf', stairs); st.position.set(0, 0.45 + i * 0.9, -i * 1.6); }
for (const sx of [-2.7, 2.7]) for (let i = 0; i < 30; i += 3) { const p = mesh(new THREE.BoxGeometry(0.15, 1.6, 0.15), '#2e3b55', stairs); p.position.set(sx, 1.3 + i * 0.9, -i * 1.6); }

// ---------- merge static geometry by material (draw calls: thousands -> tens)
function mergeStatic(group) {
  group.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(group.matrixWorld).invert();
  const buckets = new Map(); const kill = [];
  group.traverse((o) => {
    if (!o.isMesh || o.userData.keep) return;
    let q = o.parent, dyn = false; while (q && q !== group) { if (q.userData.dynamic) dyn = true; q = q.parent; } if (dyn) return;
    const key = o.material.uuid + '|' + o.layers.mask;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!g.attributes.normal) g.computeVertexNormals();
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (!buckets.has(key)) buckets.set(key, { mat: o.material, layers: o.layers.mask, geos: [], cast: o.castShadow, recv: o.receiveShadow });
    buckets.get(key).geos.push(g); kill.push(o);
  });
  for (const o of kill) o.parent.remove(o);
  for (const b of buckets.values()) { const m = new THREE.Mesh(mergeGeometries(b.geos, false), b.mat); m.layers.mask = b.layers; m.castShadow = b.cast; m.receiveShadow = b.recv; group.add(m); }
}
for (const d of [heroScooter, bars, celengan, coin3d, heroCar]) d.userData.dynamic = true;
ground.userData.keep = true;
mergeStatic(world);

// ---------- 2D character cards (the skill's toon.ts cast), camera-facing on the Y axis, NOINK layer
const cardGeo = new THREE.PlaneGeometry(1, 1); cardGeo.translate(0, 0.5 - 25 / 1000, 0);
const texCache = new Map();
function cardTex(kind, pose) { const key = kind + JSON.stringify(pose); if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = 600; c.height = 1000; drawCard(c, kind, pose);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (texCache.size > 300) texCache.clear(); texCache.set(key, t); return t; }
const cards = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(cardGeo, new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, fog: false })); m.layers.set(NOINK); m.renderOrder = 2; m.visible = false; root.add(m); return m; });
// card tint per light (cardshade.ts TINT_K 0.55 of the preset tint measured on heads)
const CARD_TINT = { day: [1, 0.985, 0.98], golden: [1, 0.934, 0.868], dusk: [0.9, 0.9, 1] };
let cardTint = CARD_TINT.day;
// contact shadow blobs (NOINK)
const blobs = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.layers.set(NOINK); root.add(m); return m; });
// effect cards (camera-facing, NOINK)
const fxTex = {}; for (const k of ['smoke', 'boom', 'sparkle', 'question', 'money', 'cal']) fxTex[k] = canvasTex(512, 512, (g, c) => drawFx(c, k));
const fxPool = Array.from({ length: 60 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.4, fog: false })); m.renderOrder = 3; m.layers.set(NOINK); root.add(m); return m; });

const api = {
  camera, warung, gerobak, bars, setBars, setRate, board, dealer, heroScooter, heroCar, bow, mansion, vault, bricks, celengan, coin3d, stairs,
  setLight, fog,
  chars(list) {
    blobs.forEach((b) => (b.visible = false)); const e = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
    cards.forEach((m, i) => { const d = list[i]; if (!d) { m.visible = false; return; }
      m.visible = true; m.material.map = cardTex(d.kind, d.pose || {}); m.material.needsUpdate = true; m.material.color.setRGB(...cardTint);
      const h = d.h * 1.12; m.position.set(...d.pos); m.scale.set(h * 0.6 * (d.flip ? -1 : 1), h, 1); m.rotation.set(0, e.y, 0);
      const b = blobs[i]; if (b && d.shadow !== false) { b.visible = true; b.position.set(d.pos[0], d.pos[1] + 0.03, d.pos[2]); b.scale.set(h * 0.36, h * 0.13, 1); } });
  },
  fx(list) { fxPool.forEach((m, i) => { const d = list[i]; if (!d) { m.visible = false; return; } m.visible = true; m.material.map = fxTex[d.kind]; m.material.needsUpdate = true;
      m.position.set(...d.pos); m.scale.setScalar(d.size); m.quaternion.copy(camera.quaternion); if (d.rot) m.rotateZ(d.rot); }); },
};
return api;
}
