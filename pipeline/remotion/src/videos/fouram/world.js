// "In This Town: The 4 A.M. Bell" world, mromidev cartoon-3d-short look: toon-shaded 3D sets with painted canvas
// textures and the ink pass, flat 2D character cards on NOINK. Sets sit far apart, only the active one is visible:
//   town    (x 0)     a pre-dawn street: two rows of houses with plinths, sills, chimneys and lit windows, lamp posts,
//                     trees, bunting, the bakery front, the mosque with its low wall at the end of the street
//   bedroom (x 1000)  Raka's room: bed (card), bedside table with the red digital clock, window, desk + notebook, poster
//   star    (x 2000)  the pop star's bedroom: star posters, gold records, round bed (card)
//   bus     (x 3000)  a night bus: seats, poles, window band with city lights sliding past
//   bakery  (x 4000)  Pak Ujang's bakery at 3 a.m.: oven glow, bread shelves, wall clock at 3:00, flour sacks
//   kitchen (x 5000)  Grandma's kitchen: the two wall clocks (4:00 and 5:00 with the Mama sticker), stove, rice pot,
//                     table with the chocolate box and its foreign stamps
//   home    (x 6000)  the living room at last Lebaran: ketupat garland, mat (top-down card), door, suitcase
//   harbour (x 7000)  Hong Kong before dawn: towers with lit windows, hills, harbour, a junk boat
//   hkroom  (x 8000)  Mama's tiny room: bunk, window on the towers, Raka's photo, phone on a stool, three calendars
//   work    (x 9000)  the flat she works in: a kitchen that is not hers, a living room with a mop bucket
import * as THREE from 'three';
import { NOINK } from './ink';
import { drawCard, CARD_SIZE, drawBell, drawRing, drawGlow, drawHeart, drawThought, drawHead } from './cast';

const FONT = 'DejaVu Sans, Arial, sans-serif';
const INK = '#241726';

export function buildWorld(root, camera) {
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const grad = new THREE.DataTexture(new Uint8Array([105, 105, 105, 255, 185, 185, 185, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const mats = {};
function toon(color, opts = {}) { const k = color + JSON.stringify(Object.keys(opts)) + (opts.map ? opts.map.uuid : ''); if (!mats[k]) mats[k] = new THREE.MeshToonMaterial({ color, gradientMap: grad, ...opts }); return mats[k]; }
function mesh(geo, color, parent, opts) { const m = new THREE.Mesh(geo, toon(color, opts || {})); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }
function box(w, h, d, color, parent, x, y, z, opts) { const m = mesh(new THREE.BoxGeometry(w, h, d), color, parent, opts); m.position.set(x, y, z); return m; }
function cyl(r0, r1, h, color, parent, x, y, z, seg = 20) { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, seg), color, parent); m.position.set(x, y, z); return m; }
function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), c); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
function unlit(tex, w, h, parent, x, y, z, ry = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m; }
function decal(tex, w, h, parent, x, y, z, ry = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon('#ffffff', { map: tex, transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; parent.add(m); return m; }
// painted textures: a few flat colour fields + thin painted seams (textures.md)
const planks = (base, seam, rep) => canvasTex(512, 512, (g) => { g.fillStyle = base; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(0,0,0,${0.03 + (i % 3) * 0.025})`; g.fillRect(0, i * 64, 512, 64); g.fillStyle = seam; g.fillRect(0, i * 64, 512, 4); g.fillRect(((i * 197) % 400) + 40, i * 64, 4, 64); } }, rep);
const tiles = (base, seam, rep) => canvasTex(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.fillStyle = seam; for (let i = 0; i < 4; i++) { g.fillRect(0, i * 64, 256, 4); g.fillRect(i * 64, 0, 4, 256); } g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 16; i++) g.fillRect((i % 4) * 64 + 10, Math.floor(i / 4) * 64 + 10, 18, 6); }, rep);
const stripes = (a, b, rep) => canvasTex(256, 256, (g) => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = b; for (let i = 0; i < 8; i += 2) g.fillRect(i * 32, 0, 32, 256); g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(0, 200, 256, 56); }, rep);
const bricks = (base, seam, rep) => canvasTex(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.fillStyle = seam; for (let r = 0; r < 8; r++) { g.fillRect(0, r * 32, 256, 3); for (let c = 0; c < 4; c++) g.fillRect(c * 64 + (r % 2) * 32, r * 32, 3, 32); } for (let i = 0; i < 20; i++) { g.fillStyle = `rgba(0,0,0,${0.04 + rnd() * 0.05})`; g.fillRect(((i * 61) % 4) * 64 + ((i % 2) * 32), (i % 8) * 32 + 3, 61, 29); } }, rep);
const plaster = (base, rep) => canvasTex(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},.035)`; g.beginPath(); g.ellipse(rnd() * 256, rnd() * 256, 20 + rnd() * 40, 10 + rnd() * 20, rnd() * 3, 0, 7); g.fill(); } }, rep);
const nightView = (seedv, dawn = false) => canvasTex(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#141a44'); gr.addColorStop(1, dawn ? '#c88aa0' : '#45507f'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fff6d8'; for (let i = 0; i < 40; i++) g.fillRect((i * 97 + seedv * 13) % 512, (i * 53) % 250, 3, 3); if (!dawn) { g.fillStyle = '#fff1b8'; g.beginPath(); g.arc(380, 110, 40, 0, 7); g.fill(); g.fillStyle = '#141a44'; g.beginPath(); g.arc(398, 100, 36, 0, 7); g.fill(); } for (let i = 0; i < 14; i++) { const w = 30 + ((i * 37 + seedv) % 30), h = 120 + ((i * 71 + seedv * 7) % 200), x = i * 38 - 10; g.fillStyle = '#232750'; g.fillRect(x, 512 - h, w, h); g.fillStyle = '#ffd27a'; for (let y = 512 - h + 10; y < 500; y += 22) for (let k = 0; k < 2; k++) if ((x + y + k) % 3 === 0) g.fillRect(x + 5 + k * 13, y, 8, 10); } });
// 7-segment digits for the clocks and the phone
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcfgd' };
function digits(g, text, x0, y0, s, on, off) {
  let cx = x0; const Wd = 60 * s, Hd = 110 * s, t = 13 * s;
  const segs = { a: [[8, 0], [52, 0], [44, 13], [16, 13]], d: [[8, 110], [52, 110], [44, 97], [16, 97]], g: [[6, 55], [14, 48.5], [46, 48.5], [54, 55], [46, 61.5], [14, 61.5]], f: [[0, 6], [13, 19], [13, 49], [0, 55]], e: [[0, 61], [13, 67], [13, 97], [0, 110]], b: [[60, 6], [47, 19], [47, 49], [60, 55]], c: [[60, 61], [47, 67], [47, 97], [60, 110]] };
  for (const ch of text) {
    if (ch === ':') { g.fillStyle = on; g.beginPath(); g.arc(cx + 12 * s, y0 + 32 * s, 8 * s, 0, 7); g.arc(cx + 12 * s, y0 + 78 * s, 8 * s, 0, 7); g.fill(); cx += 34 * s; continue; }
    for (const k of 'abcdefg') { g.fillStyle = (SEG[ch] || '').includes(k) ? on : off; g.beginPath(); segs[k].forEach(([x, y], i) => (i ? g.lineTo(cx + x * s, y0 + y * s) : g.moveTo(cx + x * s, y0 + y * s))); g.closePath(); g.fill(); }
    cx += 80 * s;
  }
  return cx; void Wd; void Hd; void t;
}
const digTex = {};
function clockScreen(text) { if (!digTex[text]) digTex[text] = canvasTex(512, 256, (g) => { g.fillStyle = '#120d18'; g.fillRect(0, 0, 512, 256); g.shadowColor = '#ff5a4f'; g.shadowBlur = 24; const w = text.length === 4 ? 274 : 354; digits(g, text, 256 - w * 0.75 / 2 - 20, 60, 1.2, '#ff5a4f', 'rgba(255,90,79,.09)'); }); return digTex[text]; }
const phoneTex = {};
function phoneScreen(text, ring) { const k = text + ring; if (!phoneTex[k]) phoneTex[k] = canvasTex(256, 448, (g) => { const gr = g.createLinearGradient(0, 0, 0, 448); gr.addColorStop(0, '#bfe7ff'); gr.addColorStop(1, '#8fb8ff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 448); digits(g, text, 28, 120, 0.85, '#1f3a6a', 'rgba(0,0,0,0)'); g.fillStyle = '#1f3a6a'; g.font = `900 34px ${FONT}`; g.textAlign = 'center'; g.fillText(ring ? 'ALARM' : '', 128, 330); if (ring) { g.strokeStyle = '#1f3a6a'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.arc(128, 395, 26, 0, 7); g.stroke(); } }); return phoneTex[k]; }
const faceTex = {};
function analogFace(h, m, rim) { const k = h + ':' + m + rim; if (!faceTex[k]) faceTex[k] = canvasTex(256, 256, (g) => { g.fillStyle = rim; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 102, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = i % 3 ? 5 : 10; g.beginPath(); g.moveTo(128 + Math.sin(a) * 78, 128 - Math.cos(a) * 78); g.lineTo(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); g.stroke(); } const ah = ((h % 12) + m / 60) / 12 * Math.PI * 2, am = m / 60 * Math.PI * 2; g.lineWidth = 14; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ah) * 50, 128 - Math.cos(ah) * 50); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(am) * 76, 128 - Math.cos(am) * 76); g.stroke(); g.fillStyle = '#e04a3a'; g.beginPath(); g.arc(128, 128, 11, 0, 7); g.fill(); }); return faceTex[k]; }
function wallClock(parent, x, y, z, h, m, rim, r = 0.42) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); const body = mesh(new THREE.CylinderGeometry(r, r, 0.12, 40), rim, g); body.rotation.x = Math.PI / 2; const f = new THREE.Mesh(new THREE.CircleGeometry(r * 0.98, 40), new THREE.MeshBasicMaterial({ map: analogFace(h, m, rim) })); f.position.z = 0.065; g.add(f); return g; }

// ---------- sky dome, stars, lights
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 32, 16), new THREE.ShaderMaterial({ fog: false, side: THREE.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: `varying vec3 vp; void main(){ vp=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform vec3 top; uniform vec3 hor; varying vec3 vp; void main(){ float h=clamp(vp.y*2.4,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,.6)),1.);}` }));
sky.layers.set(NOINK); sky.renderOrder = -1; root.add(sky);
const starPos = []; for (let i = 0; i < 700; i++) { const u = rnd() * 0.9 + 0.08, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - u * u); starPos.push(Math.cos(a) * r * 1000, u * 1000, Math.sin(a) * r * 1000); }
const starGeo = new THREE.BufferGeometry(); starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#fff8e0', size: 2.4, sizeAttenuation: false, fog: false, depthWrite: false })); stars.layers.set(NOINK); root.add(stars);
const moonTex = canvasTex(256, 256, (g) => { g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(178, 100, 110, 0, 7); g.fill(); });
const skyMoon = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: moonTex, transparent: true, fog: false, depthWrite: false })); skyMoon.material.color.setScalar(1.3); skyMoon.layers.set(NOINK); root.add(skyMoon);
const sun = new THREE.DirectionalLight(0xffffff, 2.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
const sc = sun.shadow.camera; sc.left = -18; sc.right = 18; sc.top = 18; sc.bottom = -18; sc.near = 1; sc.far = 200; root.add(sun); root.add(sun.target);
const hemi = new THREE.HemisphereLight(0xbfd8ff, 0x6a5a7a, 1.1); root.add(hemi);
const lamp = new THREE.PointLight(0xffb35a, 0, 14, 1.6); root.add(lamp);
const fog = new THREE.Fog(0x45507f, 30, 400);
// pre-dawn blues with warm lamp light (the idea's palette), a warm kitchen, a golden memory, Hong Kong dawn
const LIGHTS = {
  night: { top: '#141a44', hor: '#4a4f8a', sun: '#9fb2ff', si: 1.1, sky: '#6a78c8', gnd: '#2a2440', hi: 0.95, dir: [-30, 60, 40], card: [0.72, 0.76, 0.98], stars: true, lamp: 0 },
  nightLamp: { top: '#141a44', hor: '#4a4f8a', sun: '#9fb2ff', si: 0.9, sky: '#6a78c8', gnd: '#2a2440', hi: 0.8, dir: [-30, 60, 40], card: [0.9, 0.84, 0.86], stars: true, lamp: 10 },
  predawn: { top: '#1d2a66', hor: '#e8a0a0', sun: '#ffc2a8', si: 1.5, sky: '#8a8ad8', gnd: '#3a3058', hi: 1.0, dir: [60, 30, 50], card: [0.86, 0.84, 0.98], stars: true, lamp: 0 },
  kitchen: { top: '#1c2560', hor: '#6a6aa8', sun: '#ffe2b8', si: 1.9, sky: '#ffe8c8', gnd: '#8a6a5a', hi: 1.25, dir: [20, 50, 60], card: [1, 0.96, 0.9], stars: false, lamp: 18 },
  bakery: { top: '#1c2560', hor: '#6a6aa8', sun: '#ffd0a0', si: 1.8, sky: '#ffd8b8', gnd: '#8a5a4a', hi: 1.15, dir: [40, 50, 50], card: [1, 0.93, 0.85], stars: false, lamp: 30 },
  memory: { top: '#6a62b8', hor: '#ffc98a', sun: '#ffcf9a', si: 2.1, sky: '#ffe0c0', gnd: '#c08a5a', hi: 1.25, dir: [-40, 40, 60], card: [1, 0.95, 0.86], stars: false, lamp: 10 },
  hk: { top: '#18204e', hor: '#e8a0a0', sun: '#ffb8a0', si: 1.4, sky: '#9a90d8', gnd: '#2a2a58', hi: 0.95, dir: [70, 25, 40], card: [0.86, 0.84, 0.98], stars: true, lamp: 0 },
  star: { top: '#141a44', hor: '#4a4f8a', sun: '#ffb8e8', si: 1.5, sky: '#d8a8f0', gnd: '#4a2a5a', hi: 1.1, dir: [20, 60, 50], card: [0.98, 0.9, 0.98], stars: false, lamp: 14 },
  bus: { top: '#141a44', hor: '#4a4f8a', sun: '#fff0d0', si: 1.4, sky: '#d0d8ff', gnd: '#5a5470', hi: 1.15, dir: [0, 80, 10], card: [0.95, 0.94, 0.98], stars: false, lamp: 0 },
};
let cardTint = LIGHTS.night.card;
let lampPos = [0, 2.5, 0];
function setLight(name, focusPt) {
  const L = LIGHTS[name]; cardTint = L.card; skyU.top.value.set(L.top); skyU.hor.value.set(L.hor);
  sun.color.set(L.sun); sun.intensity = L.si; hemi.color.set(L.sky); hemi.groundColor.set(L.gnd); hemi.intensity = L.hi;
  fog.color.set(L.hor); fog.near = 40; fog.far = 520;
  sun.position.set(L.dir[0] + focusPt[0], L.dir[1] + focusPt[1], L.dir[2] + focusPt[2]); sun.target.position.set(...focusPt); sun.target.updateMatrixWorld();
  stars.visible = L.stars; lamp.intensity = L.lamp; lamp.position.set(...lampPos);
}

// ---------- TOWN (x 0): street along -z
const town = new THREE.Group(); root.add(town);
box(200, 0.2, 200, '#ffffff', town, 0, -0.1, -40, { map: tiles('#8f8aa8', '#77728f', [60, 60]) });
box(7, 0.22, 140, '#ffffff', town, 0, -0.08, -40, { map: canvasTex(256, 512, (g) => { g.fillStyle = '#5e5a7c'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#e8e2f0'; for (let i = 0; i < 4; i++) g.fillRect(122, i * 128 + 20, 12, 70); g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 30; i++) g.fillRect(rnd() * 256, rnd() * 512, 30, 4); }, [1, 10]) });
for (const s of [-1, 1]) box(0.25, 0.3, 140, '#b8b2c8', town, s * 3.6, 0.05, -40);
const HOUSE_C = ['#e8a25a', '#86b6d9', '#f2d06b', '#9fcf8a', '#e89aa8', '#c9a0e0', '#f2b48a'];
const ROOF_C = ['#b54b4b', '#5b5fa8', '#c95c3c', '#4c7a5a', '#8a4a6a'];
const winMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd27a').multiplyScalar(1.15) });
const darkWin = toon('#2d3560');
function house(x, z, side, i, w = 5.5, h = 5 + (i % 3) * 1.2, roofCol) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; town.add(g);
  const c = HOUSE_C[i % HOUSE_C.length];
  box(w, h, 5, '#ffffff', g, 0, h / 2, 0, { map: plaster(c, [2, 2]) });
  box(w + 0.2, 0.5, 5.2, '#6a6480', g, 0, 0.25, 0);
  box(w + 0.4, 0.25, 5.4, '#f4ead8', g, 0, h + 0.1, 0);
  const roof = mesh(new THREE.CylinderGeometry(0.01, 3.9, 2.4, 4, 1), roofCol || ROOF_C[i % ROOF_C.length], g); roof.position.set(0, h + 1.4, 0); roof.rotation.y = Math.PI / 4; roof.scale.set(w / 5.2, 1, 1);
  box(0.7, 1.8, 0.7, '#b07a5a', g, w * 0.28, h + 1.6, -1); box(0.85, 0.2, 0.85, '#6a4a3a', g, w * 0.28, h + 2.5, -1);
  box(1.2, 2.1, 0.12, ROOF_C[(i + 2) % ROOF_C.length], g, 0, 1.05, 2.53); box(1.6, 0.18, 0.5, '#d8d0c4', g, 0, 0.09, 2.8);
  for (const [wx, wy] of [[-w * 0.3, h * 0.42], [w * 0.3, h * 0.42], [-w * 0.3, h * 0.78], [w * 0.3, h * 0.78]]) {
    if (wy > h - 0.6) continue; const lit = (i * 7 + Math.round(wx * 3) + Math.round(wy)) % 3 !== 0;
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.1), lit ? winMat : darkWin); m.position.set(wx, wy, 2.52); g.add(m);
    box(1.15, 0.14, 0.3, '#f4ead8', g, wx, wy - 0.62, 2.6); box(1.1, 0.12, 0.2, '#f4ead8', g, wx, wy + 0.62, 2.58);
  }
  return g;
}
for (let i = 0; i < 9; i++) { house(-8.5, 8 - i * 7.2, -1, i); if (i !== 3) house(8.5, 8 - i * 7.2 - 2, 1, i + 3); }
// bakery front (right side, slot 3): striped awning, big lit window with loaves
const bak = new THREE.Group(); bak.position.set(8.5, 0, 8 - 3 * 7.2 - 2); bak.rotation.y = -Math.PI / 2; town.add(bak);
box(6, 5, 5, '#ffffff', bak, 0, 2.5, 0, { map: plaster('#f2e2c4', [2, 2]) });
const awn = box(6.4, 0.15, 1.6, '#ffffff', bak, 0, 3.2, 3.2, { map: stripes('#e36f4c', '#fff6e8', [3, 1]) }); awn.rotation.x = 0.35;
const shopWin = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.8, 0.1), winMat); shopWin.position.set(-0.6, 1.6, 2.52); bak.add(shopWin);
box(1.1, 2.2, 0.12, '#7a4a2a', bak, 2.1, 1.1, 2.53);
// lamp posts and trees along the street
const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff1b8').multiplyScalar(2.2) });
for (let i = 0; i < 8; i++) for (const s of [-1, 1]) {
  const z = 6 - i * 9 + (s > 0 ? 4 : 0), x = s * 4.3;
  if ((i + (s > 0 ? 1 : 0)) % 2 === 0) { cyl(0.08, 0.1, 4.2, '#3a3352', town, x, 2.1, z, 8); box(0.9, 0.08, 0.08, '#3a3352', town, x - s * 0.4, 4.15, z); const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), bulbMat); b.position.set(x - s * 0.8, 3.95, z); b.layers.set(NOINK); town.add(b); }
  else { cyl(0.12, 0.16, 1.6, '#7a5a3a', town, x, 0.8, z, 8); const t = mesh(new THREE.IcosahedronGeometry(1.1, 0), i % 2 ? '#4c8a5a' : '#5f9a4a', town); t.position.set(x, 2.3, z); t.scale.set(1, 1.15, 1); }
}
// bunting across the street
const bunt = new THREE.Group(); bunt.position.set(0, 0, -16); town.add(bunt);
for (let i = 0; i < 16; i++) { const x = -7.5 + i, y = 5.3 - Math.sin((i / 15) * Math.PI) * 0.8; const f = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.5, 3), toon(['#ff5c8a', '#f2c14e', '#7fd1c7'][i % 3])); f.rotation.x = Math.PI; f.position.set(x, y, 0); bunt.add(f); }
// the mosque at the end of the street, behind a low wall
const mosque = new THREE.Group(); mosque.position.set(0, 0, -66); town.add(mosque);
box(10, 5, 8, '#ffffff', mosque, 0, 2.5, -6, { map: plaster('#ece4f2', [3, 2]) });
const dome = mesh(new THREE.SphereGeometry(3.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), '#7fc0b0', mosque); dome.position.set(0, 5, -6);
cyl(0.08, 0.08, 1.2, '#f2c14e', mosque, 0, 8.6, -6, 6); const fin = mesh(new THREE.SphereGeometry(0.22, 12, 8), '#f2c14e', mosque); fin.position.set(0, 9.3, -6);
cyl(0.55, 0.6, 11, '#ece4f2', mosque, 6.5, 5.5, -4, 16); const mt = mesh(new THREE.ConeGeometry(0.75, 1.8, 16), '#7fc0b0', mosque); mt.position.set(6.5, 11.9, -4);
box(0.9, 0.3, 0.9, '#d8d0e0', mosque, 6.5, 9.6, -4);
for (let i = 0; i < 3; i++) { const a = mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.12, 24, 1, false, 0, Math.PI), '#3a4a7a', mosque); a.rotation.set(Math.PI / 2, 0, Math.PI / 2); a.position.set(-3 + i * 3, 2.6, -1.95); box(1.4, 2.6, 0.1, '#3a4a7a', mosque, -3 + i * 3, 1.3, -1.95); }
box(22, 2.2, 0.8, '#ffffff', mosque, 0, 1.1, 2, { map: bricks('#e8d6c0', '#c4ab8f', [8, 1]) }); box(22.4, 0.25, 1.0, '#f4ead8', mosque, 0, 2.3, 2);
// hills far away
for (let i = 0; i < 7; i++) { const h = mesh(new THREE.SphereGeometry(30 + rnd() * 20, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#3a3f78', town); h.position.set(-140 + i * 45, -2, -170 - rnd() * 40); h.scale.y = 0.45; }

// ---------- BEDROOM (x 1000)
const bedroom = new THREE.Group(); bedroom.position.set(1000, 0, 0); root.add(bedroom);
box(9, 0.2, 8, '#ffffff', bedroom, 0, -0.1, 0, { map: planks('#a87a52', '#6d4a2e', [3, 3]) });
box(9, 4, 0.2, '#ffffff', bedroom, 0, 2, -3, { map: stripes('#9fb7e0', '#93abd6', [4, 2]) });
box(0.2, 4, 8, '#ffffff', bedroom, -4.5, 2, 1, { map: stripes('#9fb7e0', '#93abd6', [4, 2]) });
box(9, 0.3, 0.25, '#7f97c4', bedroom, 0, 0.15, -2.85);
const bwin = unlit(nightView(3), 1.9, 1.7, bedroom, 0.4, 2.55, -2.88); bwin.material.transparent = false;
for (const [w, h, x, y] of [[2.1, 0.12, 0.4, 3.45], [2.1, 0.12, 0.4, 1.65], [0.12, 1.9, -0.63, 2.55], [0.12, 1.9, 1.43, 2.55], [0.08, 1.8, 0.4, 2.55]]) box(w, h, 0.12, '#f2e6d4', bedroom, x, y, -2.84);
box(2.3, 0.14, 0.35, '#f2e6d4', bedroom, 0.4, 1.58, -2.75);
decal(canvasTex(256, 340, (g) => { g.fillStyle = '#f2c14e'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#ff7a5a'; g.beginPath(); g.arc(128, 140, 70, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, 242, 326); g.fillStyle = INK; g.fillRect(50, 270, 156, 14); }), 0.9, 1.2, bedroom, 2.7, 2.6, -2.88);
// the bed (Raka and the blanket are a card in front of the mattress)
box(2.4, 1.3, 0.12, '#6f8fc8', bedroom, -0.9, 0.65, -2.86); box(2.5, 0.12, 0.16, '#5a76b0', bedroom, -0.9, 1.32, -2.86);
box(2.3, 0.42, 1.25, '#e9e3f2', bedroom, -0.9, 0.5, -2.25); box(2.4, 0.3, 1.3, '#8a5a3a', bedroom, -0.9, 0.15, -2.25);
// bedside table + digital clock (left of the bed)
box(0.9, 0.8, 0.7, '#c98f5a', bedroom, -2.5, 0.4, -2.3); box(0.75, 0.25, 0.05, '#b07a46', bedroom, -2.5, 0.5, -1.94);
const bclock = new THREE.Group(); bclock.position.set(-2.5, 0.8, -2.25); bedroom.add(bclock);
box(0.62, 0.34, 0.26, '#3a3352', bclock, 0, 0.17, 0);
const bscreen = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.26), new THREE.MeshBasicMaterial({ map: clockScreen('3:59') })); bscreen.position.set(0, 0.17, 0.135); bscreen.material.color.setScalar(1.5); bclock.add(bscreen);
cyl(0.09, 0.12, 0.35, '#f2c14e', bedroom, -2.25, 0.98, -2.4, 12);
// desk + chair + notebook + lamp (right)
box(1.6, 0.08, 0.8, '#d9a46a', bedroom, 3.2, 0.95, -2.4); for (const [x, z] of [[2.5, -2.7], [3.9, -2.7], [2.5, -2.1], [3.9, -2.1]]) box(0.08, 0.95, 0.08, '#8a5a3a', bedroom, x, 0.47, z);
box(0.6, 0.06, 0.6, '#5d79b8', bedroom, 3.0, 0.55, -1.6); box(0.6, 0.7, 0.06, '#5d79b8', bedroom, 3.0, 0.9, -1.3);
for (let i = 0; i < 6; i++) box(0.12, 0.42 + (i % 3) * 0.06, 0.32, ['#e36f4c', '#4c7aa8', '#f2c14e', '#4c7a5a', '#a86fd0', '#e89aa8'][i], bedroom, 2.6 + i * 0.14, 1.2, -2.6);
box(1.4, 0.08, 0.35, '#c98f5a', bedroom, 3.2, 2.3, -2.82); for (let i = 0; i < 4; i++) cyl(0.12, 0.12, 0.3, ['#7fd1c7', '#f2c14e', '#e36f4c', '#9fcf8a'][i], bedroom, 2.7 + i * 0.33, 2.5, -2.8, 10);
const noteTex = {};
function noteFace(state) { if (!noteTex[state]) noteTex[state] = canvasTex(512, 384, (g) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 512, 384); g.strokeStyle = '#a9c4ea'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, 80 + i * 36); g.lineTo(512, 80 + i * 36); g.stroke(); } g.strokeStyle = '#f08a8a'; g.beginPath(); g.moveTo(50, 0); g.lineTo(50, 384); g.stroke(); g.fillStyle = '#d9433a'; g.font = `900 52px ${FONT}`; g.fillText('SUSPECTS', 70, 62); g.fillStyle = '#2b3a7a'; g.font = `700 38px ${FONT}`; const rows = ['1. the baker', '2. mosque cat', '3. a ghost??']; const n = state === 'title' ? 0 : state === 'one' ? 1 : 3; rows.slice(0, n).forEach((t, i) => g.fillText(t, 70, 140 + i * 72)); if (state === 'cross') { g.strokeStyle = '#d9433a'; g.lineWidth = 8; g.lineCap = 'round'; for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(64, 128 + i * 72); g.lineTo(330, 122 + i * 72); g.stroke(); } } g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, 502, 374); }); return noteTex[state]; }
const note = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.75), new THREE.MeshBasicMaterial({ map: noteFace('title') })); note.rotation.x = -Math.PI / 2; note.rotation.z = 0.12; note.position.set(3.15, 1.0, -2.35); bedroom.add(note);
box(0.06, 0.06, 0.6, '#f2c14e', bedroom, 3.55, 1.02, -2.3).rotation.y = 0.5;
box(2.4, 0.04, 1.6, '#e36f4c', bedroom, 0.6, 0.02, 0.6, { map: stripes('#e36f4c', '#f2a33a', [3, 1]) });

// ---------- STAR BEDROOM (x 2000)
const starRoom = new THREE.Group(); starRoom.position.set(2000, 0, 0); root.add(starRoom);
box(10, 0.2, 8, '#ffffff', starRoom, 0, -0.1, 0, { map: planks('#6b4a8a', '#4a2f60', [3, 3]) });
box(10, 4.5, 0.2, '#ffffff', starRoom, 0, 2.25, -3, { map: stripes('#c98bd6', '#bd7fcc', [5, 2]) });
for (const [x, y, c, r] of [[-3, 2.8, '#ffd166', -0.08], [-1.2, 3.1, '#06d6a0', 0.05], [2.6, 2.9, '#ef476f', 0.07]]) { const p = decal(canvasTex(256, 340, (g) => { g.fillStyle = c; g.fillRect(0, 0, 256, 340); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? 40 : 95; g.lineTo(128 + Math.cos(a) * rr, 150 + Math.sin(a) * rr); } g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, 242, 326); }), 1.1, 1.45, starRoom, x, y, -2.88); p.rotation.z = r; }
for (let i = 0; i < 3; i++) { const d = cyl(0.38, 0.38, 0.05, '#f2c14e', starRoom, 0.7 + i * 0.6, 3.6, -2.85, 24); d.rotation.x = Math.PI / 2; }
box(0.8, 1.5, 0.5, '#2b2d42', starRoom, -4, 0.75, -2.5); cyl(0.3, 0.3, 0.2, '#ff4f8b', starRoom, -4, 1.6, -2.5, 16);
box(3.2, 0.04, 2, '#ffd1e3', starRoom, 0, 0.02, 0.6);

// ---------- BUS (x 3000)
const bus = new THREE.Group(); bus.position.set(3000, 0, 0); root.add(bus);
box(4, 0.2, 16, '#7d7a8c', bus, 0, -0.1, -4, { map: tiles('#7d7a8c', '#6a6778', [4, 16]) });
box(4.4, 0.2, 16, '#e6dccb', bus, 0, 2.6, -4);
const lightsTex = canvasTex(1024, 256, (g) => { g.fillStyle = '#202650'; g.fillRect(0, 0, 1024, 256); for (let i = 0; i < 14; i++) { g.fillStyle = '#2c2f63'; const h = 60 + (i * 37) % 120; g.fillRect(i * 74, 256 - h, 60, h); } for (let i = 0; i < 30; i++) { g.fillStyle = ['#ffd27a', '#ff9f6e', '#bfe7ff'][i % 3]; g.beginPath(); g.arc((i * 131) % 1024, 60 + (i * 53) % 110, 6 + (i % 3) * 5, 0, 7); g.fill(); } }, [2, 1]);
for (const s of [-1, 1]) {
  box(0.2, 0.9, 16, '#3f7fb8', bus, s * 2.1, 0.45, -4); box(0.2, 0.6, 16, '#e6dccb', bus, s * 2.1, 2.3, -4);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(16, 1.05), new THREE.MeshBasicMaterial({ map: lightsTex })); w.position.set(s * 2.0, 1.45, -4); w.rotation.y = -s * Math.PI / 2; bus.add(w);
  for (let i = 0; i < 6; i++) box(0.12, 1.1, 0.12, '#c9bfae', bus, s * 2.02, 1.45, -11 + i * 2.6);
  for (let i = 0; i < 5; i++) { const z = -10 + i * 2.2; if (s < 0 && i === 0) continue; box(1.3, 0.5, 0.9, '#356ea3', bus, s * 1.25, 0.45, z); box(1.3, 1.0, 0.18, '#3f7fb8', bus, s * 1.25, 1.0, z + 0.45); }
}
for (let i = 0; i < 4; i++) cyl(0.04, 0.04, 2.6, '#d8d0c4', bus, 0.45, 1.3, -9 + i * 3, 8);
box(0.06, 0.06, 16, '#9a948a', bus, 0.6, 2.35, -4);
box(4.2, 0.1, 0.1, '#f2c14e', bus, 0, 2.05, 3.8);

// ---------- BAKERY (x 4000)
const bakery = new THREE.Group(); bakery.position.set(4000, 0, 0); root.add(bakery);
box(10, 0.2, 8, '#ffffff', bakery, 0, -0.1, 0, { map: tiles('#c48a5a', '#a8724a', [5, 4]) });
box(10, 4.5, 0.2, '#ffffff', bakery, 0, 2.25, -3, { map: bricks('#e9c49a', '#c99a6a', [5, 2]) });
const oven = new THREE.Group(); oven.position.set(2.6, 0, -2.3); bakery.add(oven);
box(2.6, 3.4, 1.2, '#ffffff', oven, 0, 1.7, 0, { map: bricks('#b5603c', '#8a4a2a', [2, 3]) });
const mouthMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff9a3a').multiplyScalar(1.8) });
const om = new THREE.Mesh(new THREE.CircleGeometry(0.6, 24, 0, Math.PI), mouthMat); om.position.set(0, 1.3, 0.61); oven.add(om); const om2 = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.4), mouthMat); om2.position.set(0, 1.1, 0.61); oven.add(om2);
box(1.0, 0.8, 0.8, '#9a9488', oven, 0, 3.8, 0);
for (const y of [1.6, 2.6]) { box(3.6, 0.1, 0.5, '#8a5a3a', bakery, -2.4, y, -2.7); for (let i = 0; i < 5; i++) { const b = mesh(new THREE.CapsuleGeometry(0.16, 0.36, 4, 10), i % 2 ? '#d9954a' : '#e6a85a', bakery); b.rotation.z = Math.PI / 2; b.position.set(-3.8 + i * 0.7, y + 0.2, -2.7); } }
box(4.5, 1.0, 1.0, '#ffffff', bakery, -0.6, 0.5, -0.2, { map: planks('#b07a46', '#7a4a2a', [2, 1]) }); box(4.7, 0.1, 1.1, '#d9a46a', bakery, -0.6, 1.05, -0.2);
const dough = mesh(new THREE.SphereGeometry(0.35, 20, 10), '#fbf1dd', bakery); dough.scale.set(1.4, 0.45, 1); dough.position.set(-0.6, 1.15, -0.1);
for (let i = 0; i < 3; i++) { const s = mesh(new THREE.CylinderGeometry(0.35, 0.4, 0.8, 10), '#e8dcc4', bakery); s.position.set(-4.2 + i * 0.5, 0.4, 1.0 + (i % 2) * 0.3); }
wallClock(bakery, 0, 3.4, -2.85, 3, 0, '#4c7a5a', 0.45);

// ---------- KITCHEN (x 5000)
const kitchen = new THREE.Group(); kitchen.position.set(5000, 0, 0); root.add(kitchen);
box(10, 0.2, 8, '#ffffff', kitchen, 0, -0.1, 0, { map: tiles('#c48a5a', '#a87046', [5, 4]) });
box(10, 2.2, 0.2, '#ffffff', kitchen, 0, 3.3, -3, { map: plaster('#f0d9a8', [3, 1]) });
box(10, 2.2, 0.2, '#ffffff', kitchen, 0, 1.1, -3, { map: tiles('#9fd0c0', '#86b8a8', [10, 2]) });
box(0.2, 4.4, 8, '#ffffff', kitchen, -4.5, 2.2, 1, { map: plaster('#f0d9a8', [3, 2]) });
const kc1 = wallClock(kitchen, -0.9, 3.2, -2.85, 4, 0, '#4c7aa8'), kc2 = wallClock(kitchen, 0.9, 3.2, -2.85, 5, 0, '#e36f4c');
const sticker = decal(canvasTex(256, 220, (g) => { g.save(); g.translate(128, 120); g.scale(1.9, 1.9); const h = new Path2D('M0,22 C-30,0 -62,-8 -62,-34 C-62,-56 -34,-62 -16,-46 L0,-32 L16,-46 C34,-62 62,-56 62,-34 C62,-8 30,0 0,22 Z'); g.fillStyle = '#ff7aa8'; g.fill(h); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(h); g.restore(); g.font = `900 52px ${FONT}`; g.textAlign = 'center'; g.lineWidth = 8; g.strokeStyle = INK; g.strokeText('Mama', 128, 86); g.fillStyle = '#fff'; g.fillText('Mama', 128, 86); }), 0.62, 0.53, kitchen, 0.92, 2.72, -2.76); sticker.rotation.z = -0.1;
const glowFast = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: canvasTex(512, 512, (g, c) => drawGlow(c, 'rgba(255,214,90,0.9)')), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glowFast.position.set(0.9, 3.2, -2.9); glowFast.layers.set(NOINK); kitchen.add(glowFast);
const kwin = unlit(nightView(8), 1.4, 1.6, kitchen, -3.3, 2.9, -2.88); kwin.material.transparent = false;
for (const [w, h, x, y] of [[1.6, 0.12, -3.3, 3.75], [1.6, 0.12, -3.3, 2.05], [0.12, 1.8, -4.05, 2.9], [0.12, 1.8, -2.55, 2.9]]) box(w, h, 0.12, '#f2e6d4', kitchen, x, y, -2.84);
// stove + pot, shelves with jars
box(1.8, 1.0, 0.9, '#5a6a8a', kitchen, 3.0, 0.5, -2.4); box(1.9, 0.08, 1.0, '#3a3352', kitchen, 3.0, 1.04, -2.4);
const pot = cyl(0.42, 0.36, 0.55, '#c4c9d6', kitchen, 3.0, 1.35, -2.4, 24); cyl(0.45, 0.45, 0.06, '#9aa0b0', kitchen, 3.0, 1.65, -2.4, 24);
box(2.6, 0.08, 0.35, '#c98f5a', kitchen, 2.6, 2.4, -2.82); for (let i = 0; i < 6; i++) cyl(0.13, 0.13, 0.32, ['#e36f4c', '#f2c14e', '#7fd1c7', '#9fcf8a', '#e89aa8', '#c9a0e0'][i], kitchen, 1.6 + i * 0.4, 2.6, -2.8, 12);
box(3.4, 1.0, 0.7, '#ffffff', kitchen, -2.6, 0.5, -2.55, { map: planks('#d9a46a', '#a87046', [2, 1]) });
// table + chocolate box with stamps
box(2.6, 0.08, 1.4, '#d98f4a', kitchen, -1.2, 0.95, 0.2); for (const [x, z] of [[-2.4, -0.4], [0, -0.4], [-2.4, 0.8], [0, 0.8]]) box(0.1, 0.95, 0.1, '#a8653a', kitchen, x, 0.47, z);
const stampTex = canvasTex(512, 320, (g) => { g.fillStyle = '#c9925a'; g.fillRect(0, 0, 512, 320); g.fillStyle = '#e8d6b8'; g.fillRect(230, 0, 50, 320); const st = (x, y, rot, kind) => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#fffaf2'; g.fillRect(-55, -68, 110, 136); g.fillStyle = ['#ffe9b0', '#cfe8ff', '#ffd2dc'][kind]; g.fillRect(-44, -56, 88, 112); if (kind === 0) { g.fillStyle = '#4c5a9a'; for (let i = 0; i < 5; i++) g.fillRect(-40 + i * 17, -10 - (i * 23) % 40, 13, 50 + (i * 23) % 40); g.fillStyle = '#5fb1d9'; g.fillRect(-44, 38, 88, 18); g.fillStyle = '#d9584a'; g.beginPath(); g.moveTo(-10, 36); g.lineTo(0, 4); g.lineTo(16, 34); g.fill(); } else if (kind === 1) { g.fillStyle = '#5f9a6a'; g.beginPath(); g.moveTo(-44, 40); g.lineTo(-14, -20); g.lineTo(10, 10); g.lineTo(44, -30); g.lineTo(44, 56); g.lineTo(-44, 56); g.fill(); g.fillStyle = '#ffb347'; g.beginPath(); g.arc(24, -36, 12, 0, 7); g.fill(); } else { g.fillStyle = '#e0465a'; g.beginPath(); g.moveTo(0, 20); g.bezierCurveTo(-34, -6, -26, -40, 0, -26); g.bezierCurveTo(26, -40, 34, -6, 0, 20); g.fill(); } g.strokeStyle = 'rgba(58,58,106,.6)'; g.lineWidth = 4; g.beginPath(); g.arc(40, -50, 34, 0, 7); g.stroke(); g.restore(); }; st(390, 150, 0.06, 0); st(110, 160, -0.08, 1); st(250, 175, 0.04, 2); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, 502, 310); });
const choco = box(0.9, 0.22, 0.56, '#c9925a', kitchen, -0.7, 1.1, 0.2); const ctop = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.56), new THREE.MeshBasicMaterial({ map: stampTex })); ctop.rotation.x = -Math.PI / 2; ctop.position.set(-0.7, 1.215, 0.2); kitchen.add(ctop);
const chocs = new THREE.Group(); kitchen.add(chocs); for (let i = 0; i < 5; i++) { const c = mesh(new THREE.SphereGeometry(0.07, 12, 8), '#5a2f22', chocs); c.scale.y = 0.6; c.position.set(-1.0 + i * 0.15, 1.24, 0.42); }
box(0.5, 0.5, 0.5, '#e8d6b8', kitchen, -2.0, 1.24, 0.1);

// ---------- HOME at last Lebaran (x 6000)
const home = new THREE.Group(); home.position.set(6000, 0, 0); root.add(home);
box(10, 0.2, 9, '#ffffff', home, 0, -0.1, 0, { map: tiles('#d8b88a', '#b8986a', [5, 5]) });
box(10, 4.5, 0.2, '#ffffff', home, 0, 2.25, -3, { map: stripes('#f2c98a', '#ecc080', [5, 2]) });
box(0.2, 4.5, 9, '#ffffff', home, -4.5, 2.25, 1.5, { map: stripes('#f2c98a', '#ecc080', [5, 2]) });
box(1.2, 2.4, 0.15, '#a8653a', home, 3.4, 1.2, -2.9); const knob = mesh(new THREE.SphereGeometry(0.06, 10, 8), '#f2c14e', home); knob.position.set(2.95, 1.15, -2.8);
const suitcase = box(0.7, 0.9, 0.35, '#6aa3e0', home, 2.3, 0.45, -2.4); box(0.3, 0.06, 0.06, INK, home, 2.3, 0.95, -2.4); void suitcase;
const ketu = [];
for (let i = 0; i < 9; i++) { const x = -3.8 + i * 0.95, y = 3.6 - Math.sin((i / 8) * Math.PI) * 0.6; const k = mesh(new THREE.OctahedronGeometry(0.22, 0), i % 2 ? '#9cc94a' : '#7aa83a', home); k.position.set(x, y, -2.7); k.scale.set(1, 1.1, 0.5); ketu.push(k); const s = cyl(0.008, 0.008, 0.3, INK, home, x, y + 0.32, -2.7, 4); void s; }
box(9, 0.03, 0.03, INK, home, 0, 3.95, -2.7);
box(1.6, 0.4, 0.9, '#8a5a3a', home, -2.4, 0.2, -1.6); for (let i = 0; i < 3; i++) { cyl(0.15, 0.15, 0.25, '#fff6e8', home, -2.9 + i * 0.5, 0.52, -1.6, 12); cyl(0.17, 0.17, 0.06, ['#e36f4c', '#f2c14e', '#4c7a5a'][i], home, -2.9 + i * 0.5, 0.68, -1.6, 12); }
box(2.6, 0.7, 0.9, '#9a5a8a', home, -1.0, 0.35, -2.5); box(2.6, 0.9, 0.25, '#9a5a8a', home, -1.0, 1.0, -2.85);
decal(canvasTex(300, 240, (g) => { g.fillStyle = '#c9925a'; g.fillRect(0, 0, 300, 240); g.fillStyle = '#9fd0e8'; g.fillRect(20, 20, 260, 200); g.lineWidth = 12; g.strokeStyle = INK; g.strokeRect(6, 6, 288, 228); }), 0.8, 0.64, home, 0.6, 2.4, -2.88);
const matCard = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.5 })); matCard.rotation.x = -Math.PI / 2; matCard.position.set(0, 0.03, 1.4); matCard.layers.set(NOINK); home.add(matCard);
const hClock = new THREE.Group(); hClock.position.set(1.95, 0.02, 0.1); home.add(hClock); box(0.5, 0.28, 0.22, '#3a3352', hClock, 0, 0.14, 0);
const hscreen = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), new THREE.MeshBasicMaterial({ map: clockScreen('4:00') })); hscreen.position.set(0, 0.29, 0); hscreen.rotation.x = -Math.PI / 2 + 0.5; hscreen.material.color.setScalar(1.5); hClock.add(hscreen);

// ---------- HONG KONG HARBOUR (x 7000)
const harbour = new THREE.Group(); harbour.position.set(7000, 0, 0); root.add(harbour);
const waterTex = canvasTex(256, 256, (g) => { g.fillStyle = '#2a3a78'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 40; i++) { g.fillStyle = i % 3 ? 'rgba(255,210,122,.35)' : 'rgba(255,255,255,.15)'; g.fillRect(rnd() * 256, rnd() * 256, 20 + rnd() * 30, 3); } }, [30, 30]);
box(600, 0.2, 600, '#ffffff', harbour, 0, -0.3, -100, { map: waterTex });
const towerTex = []; for (let k = 0; k < 3; k++) towerTex.push(canvasTex(128, 512, (g) => { g.fillStyle = ['#2c3168', '#363c74', '#41477e'][k]; g.fillRect(0, 0, 128, 512); for (let y = 10; y < 512; y += 22) for (let x = 8; x < 128; x += 24) if (rnd() > 0.5) { g.fillStyle = rnd() > 0.5 ? '#ffd37a' : '#ffe9b8'; g.fillRect(x, y, 12, 12); } g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, 0, 16, 512); }));
const towerMats = towerTex.map((t) => new THREE.MeshBasicMaterial({ map: t, fog: true }));
for (let i = 0; i < 40; i++) { const h = 30 + rnd() * 90, w = 8 + rnd() * 10; const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), towerMats[i % 3]); b.position.set(-160 + i * 8 + rnd() * 4, h / 2, -110 - (i % 4) * 14 - rnd() * 10); harbour.add(b); const cap = box(w * 0.8, 1.2, w * 0.8, '#2a2f60', harbour, b.position.x, h + 0.6, b.position.z); void cap; }
for (let i = 0; i < 6; i++) { const h = mesh(new THREE.SphereGeometry(60 + rnd() * 30, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#3a3f78', harbour); h.position.set(-180 + i * 75, -2, -230); h.scale.y = 0.75; }
const junk = new THREE.Group(); junk.position.set(-10, 0, -30); harbour.add(junk);
const hull = box(9, 1.4, 2.6, '#7a4a2a', junk, 0, 0.5, 0); void hull; box(9.6, 0.25, 2.8, '#5a3420', junk, 0, 1.25, 0);
for (const [x, h, w] of [[-1.5, 7, 3.6], [2.4, 5, 2.8]]) { cyl(0.09, 0.09, h + 0.5, '#5a3420', junk, x, 1.2 + h / 2, 0, 6); const sail = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshToonMaterial({ color: '#d9584a', gradientMap: grad, side: THREE.DoubleSide, map: canvasTex(128, 256, (g) => { g.fillStyle = '#d9584a'; g.fillRect(0, 0, 128, 256); g.fillStyle = '#8a2f22'; for (let i = 1; i < 7; i++) g.fillRect(0, i * 36, 128, 5); }) })); sail.position.set(x + w / 2 - 0.2, 1.5 + h / 2, 0); junk.add(sail); }
// ---------- MAMA'S ROOM (x 8000)
const hkroom = new THREE.Group(); hkroom.position.set(8000, 0, 0); root.add(hkroom);
box(7, 0.2, 6, '#ffffff', hkroom, 0, -0.1, 0, { map: tiles('#8a86a8', '#77738f', [4, 4]) });
box(7, 4, 0.2, '#ffffff', hkroom, 0, 2, -2.5, { map: plaster('#bfc6e0', [3, 2]) });
box(0.2, 4, 6, '#ffffff', hkroom, -3.5, 2, 0.5, { map: plaster('#b4bcd8', [3, 2]) });
const hwin = unlit(nightView(5, true), 1.3, 1.6, hkroom, 1.9, 2.5, -2.38); hwin.material.transparent = false;
for (const [w, h, x, y] of [[1.5, 0.12, 1.9, 3.35], [1.5, 0.12, 1.9, 1.65], [0.12, 1.8, 1.2, 2.5], [0.12, 1.8, 2.6, 2.5], [0.06, 1.7, 1.9, 2.5]]) box(w, h, 0.12, '#e6e8f0', hkroom, x, y, -2.34);
// bunk: lower bed, upper bed, ladder
for (const x of [-3.2, -0.7]) for (const z of [-2.3, -1.2]) box(0.1, 3.2, 0.1, '#7a7f9a', hkroom, x, 1.6, z);
box(2.6, 0.25, 1.2, '#e9e3f2', hkroom, -1.95, 0.55, -1.75); box(2.6, 0.12, 1.2, '#7a7f9a', hkroom, -1.95, 0.4, -1.75);
box(2.6, 0.25, 1.2, '#cfc8e0', hkroom, -1.95, 2.3, -1.75); box(2.6, 0.12, 1.2, '#7a7f9a', hkroom, -1.95, 2.15, -1.75);
const photo = new THREE.Group(); photo.position.set(-1.9, 1.5, -2.38); hkroom.add(photo); box(0.7, 0.55, 0.05, '#fff', photo, 0, 0, 0);
const headTex = canvasTex(400, 400, (g, c) => { g.fillStyle = '#9fd0e8'; g.fillRect(0, 0, 400, 400); drawHead(c, 'raka', 'happy'); });
const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.45), new THREE.MeshBasicMaterial({ map: headTex })); ph.position.z = 0.03; photo.add(ph);
// stool + phone
cyl(0.3, 0.3, 0.06, '#c98f5a', hkroom, 0.4, 0.6, -1.4, 20); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; cyl(0.03, 0.03, 0.6, '#8a5a3a', hkroom, 0.4 + Math.cos(a) * 0.2, 0.3, -1.4 + Math.sin(a) * 0.2, 6); }
const phone = new THREE.Group(); phone.position.set(0.4, 0.64, -1.4); hkroom.add(phone);
box(0.32, 0.03, 0.56, '#2a2440', phone, 0, 0.015, 0);
const pscreen = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.48), new THREE.MeshBasicMaterial({ map: phoneScreen('5:00', true) })); pscreen.rotation.x = -Math.PI / 2; pscreen.position.y = 0.035; pscreen.material.color.setScalar(1.3); phone.add(pscreen);
const calTex = (col) => canvasTex(256, 300, (g) => { g.fillStyle = '#fffaf2'; g.fillRect(0, 0, 256, 300); g.fillStyle = col; g.fillRect(0, 0, 256, 64); for (let i = 0; i < 30; i++) { const x = 18 + (i % 7) * 33, y = 84 + Math.floor(i / 7) * 42; g.fillStyle = '#efe6da'; g.fillRect(x, y, 26, 26); g.strokeStyle = '#d9433a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 2, y + 2); g.lineTo(x + 24, y + 24); g.moveTo(x + 24, y + 2); g.lineTo(x + 2, y + 24); g.stroke(); } g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, 246, 290); });
const cals = ['#e36f4c', '#4c7aa8', '#4c7a5a'].map((c, i) => { const m = decal(calTex(c), 0.62, 0.72, hkroom, -3.38, 2.6, -1.2 + i * 0.8, Math.PI / 2); m.rotation.z = (i - 1) * 0.06; return m; });
box(0.8, 0.5, 0.4, '#6aa3e0', hkroom, -1.2, 0.25, -1.0);

// ---------- WORK (x 9000): a kitchen and a living room that are not hers
const work = new THREE.Group(); work.position.set(9000, 0, 0); root.add(work);
box(24, 0.2, 8, '#ffffff', work, 6, -0.1, 0, { map: tiles('#c4c9d6', '#aab0c0', [12, 4]) });
box(10, 4.5, 0.2, '#ffffff', work, 0, 2.25, -3, { map: tiles('#dfe6ee', '#cdd6e2', [10, 4]) });
for (let i = 0; i < 4; i++) { box(1.6, 0.9, 0.7, '#f6f8fb', work, -2.4 + i * 1.65, 0.45, -2.55); box(1.5, 1.0, 0.4, '#f6f8fb', work, -2.4 + i * 1.65, 3.2, -2.75); }
box(6.8, 0.08, 0.8, '#a9b4c4', work, 0.1, 0.94, -2.55);
const pan = cyl(0.3, 0.26, 0.08, '#3a3352', work, 1.6, 1.02, -2.5, 20); box(0.5, 0.04, 0.06, '#3a3352', work, 2.05, 1.03, -2.5); void pan;
for (let i = 0; i < 3; i++) cyl(0.2, 0.2, 0.03, '#ffffff', work, -1.6 + i * 0.5, 1.0, -2.45, 20);
box(10, 4.5, 0.2, '#ffffff', work, 12, 2.25, -3, { map: stripes('#e6dff0', '#ddd4ea', [5, 2]) });
box(3.2, 0.6, 1.1, '#7a6aa8', work, 11, 0.3, -2.2); box(3.2, 0.9, 0.3, '#7a6aa8', work, 11, 0.9, -2.7); box(0.3, 0.8, 1.1, '#6a5a98', work, 9.55, 0.6, -2.2); box(0.3, 0.8, 1.1, '#6a5a98', work, 12.45, 0.6, -2.2);
const bigWin = unlit(nightView(12, true), 2.4, 1.8, work, 14.5, 2.4, -2.88); bigWin.material.transparent = false;
cyl(0.3, 0.25, 0.5, '#5fa8d0', work, 13.2, 0.25, -1.2, 16); const mop = cyl(0.03, 0.03, 1.6, '#9a6a3a', work, 13.35, 0.9, -1.25, 6); mop.rotation.z = 0.15;
box(1.6, 0.04, 1.2, '#c9a0d8', work, 11, 0.02, -0.6);

// ---------- character cards, contact blobs, effect cards
const geos = {};
function cardGeo(kind) { if (!geos[kind]) { const [w, h] = CARD_SIZE[kind]; const g = new THREE.PlaneGeometry(w / h, 1); g.translate(0, 0.5 - 25 / h, 0); geos[kind] = g; } return geos[kind]; }
const texCache = new Map();
function cardTex(kind, pose) { const key = kind + JSON.stringify(pose); if (texCache.has(key)) return texCache.get(key);
  const [w, h] = CARD_SIZE[kind]; const c = document.createElement('canvas'); c.width = w; c.height = h; drawCard(c, kind, pose);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (texCache.size > 200) { for (const v of texCache.values()) v.dispose(); texCache.clear(); } texCache.set(key, t); return t; }
const matTex = new Map(); function matCardTex(expr) { if (!matTex.has(expr)) { const c = document.createElement('canvas'); c.width = 1000; c.height = 1000; drawCard(c, 'mat', { expr }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; matTex.set(expr, t); } return matTex.get(expr); }
const cards = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(cardGeo('person'), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, fog: false })); m.layers.set(NOINK); m.renderOrder = 2; m.visible = false; root.add(m); return m; });
const blobs = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.layers.set(NOINK); root.add(m); return m; });
const fxTex = {
  bell: canvasTex(512, 512, (g, c) => drawBell(c)), bellGhost: canvasTex(512, 512, (g, c) => drawBell(c, true)), ring: canvasTex(512, 512, (g, c) => drawRing(c)),
  glow: canvasTex(512, 512, (g, c) => drawGlow(c, 'rgba(255,226,120,0.95)')), lampGlow: canvasTex(512, 512, (g, c) => drawGlow(c, 'rgba(255,190,110,0.8)')), phoneGlow: canvasTex(512, 512, (g, c) => drawGlow(c, 'rgba(168,220,255,0.7)')),
  heart: canvasTex(512, 512, (g, c) => drawHeart(c)),
  thinkMama: canvasTex(600, 600, (g, c) => drawThought(c, 'mama', 'smile')), thinkRaka: canvasTex(600, 600, (g, c) => drawThought(c, 'raka', 'sleep')),
  steam: canvasTex(256, 512, (g) => { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 22; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(60 + i * 70, 500); g.bezierCurveTo(20 + i * 70, 380, 110 + i * 70, 260, 60 + i * 70, 40); g.stroke(); } }),
  confetti: canvasTex(512, 512, (g) => { for (let i = 0; i < 60; i++) { g.fillStyle = ['#ff7aa8', '#f2c14e', '#7fd1c7', '#fff'][i % 4]; g.save(); g.translate(rnd() * 512, rnd() * 512); g.rotate(rnd() * 3); g.fillRect(-8, -14, 16, 28); g.restore(); } }),
  zzz: canvasTex(512, 512, (g) => { g.font = `900 150px ${FONT}`; g.lineWidth = 14; g.strokeStyle = INK; g.fillStyle = '#e9f0ff'; g.strokeText('z', 120, 400); g.fillText('z', 120, 400); g.font = `900 110px ${FONT}`; g.strokeText('z', 260, 260); g.fillText('z', 260, 260); }),
  cross: canvasTex(512, 512, (g) => { g.strokeStyle = '#ff4f4f'; g.lineWidth = 46; g.lineCap = 'round'; g.beginPath(); g.moveTo(80, 80); g.lineTo(432, 432); g.moveTo(432, 80); g.lineTo(80, 432); g.stroke(); }),
  four01: canvasTex(512, 256, (g) => { g.fillStyle = '#120d18'; g.fillRect(0, 0, 512, 256); g.lineWidth = 16; g.strokeStyle = INK; g.strokeRect(8, 8, 496, 240); digits(g, '4:01', 70, 70, 1.0, '#8a7a9a', 'rgba(0,0,0,0)'); }),
};
const ADD = new Set(['glow', 'lampGlow', 'phoneGlow', 'ring']);
const fxPool = Array.from({ length: 40 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, fog: false, depthWrite: false })); m.renderOrder = 3; m.layers.set(NOINK); root.add(m); return m; });

const SETS = { town, bedroom, star: starRoom, bus, bakery, kitchen, home, harbour, hkroom, work };
const api = {
  camera, setLight, fog, kc1, kc2,
  set(name) { for (const [k, g] of Object.entries(SETS)) g.visible = k === name; skyMoon.visible = false; glowFast.visible = false; matCard.visible = false; chocs.visible = false; },
  lampAt(p) { lampPos = p; },
  frame() { sky.position.copy(camera.position); stars.position.copy(camera.position); },
  skyMoon(dir, size = 40) { skyMoon.visible = true; skyMoon.position.set(camera.position.x + dir[0], camera.position.y + dir[1], camera.position.z + dir[2]); skyMoon.scale.setScalar(size); skyMoon.quaternion.copy(camera.quaternion); },
  clock(text, shake = 0) { bscreen.material.map = clockScreen(text); bclock.rotation.z = shake; },
  note(state) { note.material.map = noteFace(state); },
  phone(text, ring, shake = 0) { pscreen.material.map = phoneScreen(text, ring); phone.position.x = 0.4 + shake; },
  fastGlow(a) { glowFast.visible = a > 0; glowFast.material.opacity = a; },
  chocolates(on) { chocs.visible = on; },
  busScroll(f) { lightsTex.offset.x = (f * 0.012) % 1; },
  mat(expr) { matCard.visible = true; matCard.material.map = matCardTex(expr); matCard.material.needsUpdate = true; matCard.material.color.setRGB(...cardTint); },
  ketupat(f) { ketu.forEach((k, i) => (k.rotation.z = Math.sin(f * 0.06 + i) * 0.12)); },
  chars(list) {
    blobs.forEach((b) => (b.visible = false)); const e = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
    cards.forEach((m, i) => { const d = list[i]; if (!d) { m.visible = false; return; }
      m.visible = true; m.geometry = cardGeo(d.kind); m.material.map = cardTex(d.kind, d.pose || {}); m.material.needsUpdate = true; m.material.color.setRGB(...(d.lit === false ? [1, 1, 1] : cardTint));
      const h = d.h; m.position.set(...d.pos); m.scale.set(h * (d.flip ? -1 : 1), h, 1); m.rotation.set(0, d.ry ?? e.y, d.roll || 0);
      const b = blobs[i]; const [cw, ch] = CARD_SIZE[d.kind]; if (b && d.shadow !== false) { b.visible = true; b.position.set(d.pos[0], d.pos[1] + 0.02, d.pos[2]); b.scale.set(h * cw / ch * 0.5, h * 0.14, 1); } });
  },
  fx(list) { fxPool.forEach((m, i) => { const d = list[i]; if (!d) { m.visible = false; return; } m.visible = true; m.material.map = fxTex[d.kind]; m.material.blending = ADD.has(d.kind) ? THREE.AdditiveBlending : THREE.NormalBlending; m.material.opacity = d.o ?? 1; m.material.needsUpdate = true;
      m.position.set(...d.pos); m.scale.set(d.size * (d.ar || 1), d.size, 1); m.quaternion.copy(camera.quaternion); if (d.rot) m.rotateZ(d.rot); }); },
};
return api;
}
