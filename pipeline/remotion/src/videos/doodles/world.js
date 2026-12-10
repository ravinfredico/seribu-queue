// "In This Town: Midnight Doodles" world, mromidev cartoon-3d-short machinery in a 3D toon town: toon-shaded sets with
// painted canvas textures on every surface, real building parts (plinths, cornices, sills, hoods, chimneys + pots, door
// steps), dense props, fog in the horizon colour, a far layer (hills, far roofs), a living layer (smoke, leaves, extras),
// light presets with a strong key and long soft shadows, the ink pass on the 3D world, flat 2D cards on NOINK that cast
// real card shadows. Erased places turn into blank notebook paper (white, blue ruled lines): the world under the drawing.
//   town      (x 0)     the main street at night or day: Raka's house, the school with the teacher's parking spot, the
//                       bakery with its brick wall (a cat-shaped hole), the church and its bell tower, the bus stop and a
//                       bus, the town square, the town hall with its clock tower, the hill above town
//   class     (x 1000)  Class 4B: desks with doodled notebooks, chalkboard of sums, windows, posters, globe, clock
//   kitchen   (x 2000)  Raka's kitchen at midnight: the fridge (open, emptied), the table with his notebook, wrappers
//   study     (x 3000)  the "You see," insert: an 18th-century artist's candlelit study, a sketch and a loaf of bread
import * as THREE from 'three';
import { NOINK } from './ink';
import { drawCard, CARD_SIZE } from './cast';
import { drawDoodle, eraseDoodle, drawPage, DOODLE_SIZE } from './doodle';

const INK = '#241726';
export const TW = 0, CL = 1000, KT = 2000, SD = 3000;
// town layout (shared with story.js)
/** height of the hill surface at hill-local z (on the hill's centre line x = 0) */
export const HILL_Y = (z) => 24 * Math.sqrt(Math.max(0, 1 - (z / 40) ** 2));
export const T = { school: [-12, -14], bakery: [12, -10], church: [-12, -36], busStop: [5.4, -30], hall: [-6, -74], hill: [12, -112], square: [0, -60], raka: [-12, 6] };

export function buildWorld(root, camera) {
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const grad = new THREE.DataTexture(new Uint8Array([105, 105, 105, 255, 185, 185, 185, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const mats = {};
function toon(color, opts = {}) { const k = color + JSON.stringify(Object.keys(opts)) + (opts.map ? opts.map.uuid : ''); if (!mats[k]) mats[k] = new THREE.MeshToonMaterial({ color, gradientMap: grad, ...opts }); return mats[k]; }
function mesh(geo, color, parent, opts) { const m = new THREE.Mesh(geo, typeof color === 'string' ? toon(color, opts || {}) : color); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }
function box(w, h, d, color, parent, x, y, z, opts) { const m = mesh(new THREE.BoxGeometry(w, h, d), color, parent, opts); m.position.set(x, y, z); return m; }
function cyl(r0, r1, h, color, parent, x, y, z, seg = 20) { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, seg), color, parent); m.position.set(x, y, z); return m; }
function sph(r, color, parent, x, y, z, sx = 1, sy = 1, sz = 1) { const m = mesh(new THREE.SphereGeometry(r, 16, 10), color, parent); m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m; }
function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), c); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
function unlit(tex, w, h, parent, x, y, z, ry = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m; }
function decal(tex, w, h, parent, x, y, z, ry = 0, rx = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon('#ffffff', { map: tex, transparent: true })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; parent.add(m); return m; }
// painted textures: a few flat colour fields + thin painted seams (references/reports/textures.md)
const planks = (base, seam, rep) => canvasTex(512, 512, (g) => { g.fillStyle = base; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(0,0,0,${0.03 + (i % 3) * 0.025})`; g.fillRect(0, i * 64, 512, 64); g.fillStyle = seam; g.fillRect(0, i * 64, 512, 4); g.fillRect(((i * 197) % 400) + 40, i * 64, 4, 64); } }, rep);
const tiles = (base, seam, rep) => canvasTex(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.fillStyle = seam; for (let i = 0; i < 4; i++) { g.fillRect(0, i * 64, 256, 4); g.fillRect(i * 64, 0, 4, 256); } g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 16; i++) g.fillRect((i % 4) * 64 + 10, Math.floor(i / 4) * 64 + 10, 18, 6); }, rep);
const stripes = (a, b, rep) => canvasTex(256, 256, (g) => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = b; for (let i = 0; i < 8; i += 2) g.fillRect(i * 32, 0, 32, 256); g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(0, 200, 256, 56); }, rep);
const bricks = (base, seam, rep) => canvasTex(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.fillStyle = seam; for (let r = 0; r < 8; r++) { g.fillRect(0, r * 32, 256, 3); for (let c = 0; c < 4; c++) g.fillRect(c * 64 + (r % 2) * 32, r * 32, 3, 32); } for (let i = 0; i < 20; i++) { g.fillStyle = `rgba(0,0,0,${0.04 + rnd() * 0.05})`; g.fillRect(((i * 61) % 4) * 64 + ((i % 2) * 32), (i % 8) * 32 + 3, 61, 29); } }, rep);
const stone = (base, seam, rep) => canvasTex(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.fillStyle = seam; for (let r = 0; r < 4; r++) { g.fillRect(0, r * 64, 256, 4); for (let c = 0; c < 3; c++) g.fillRect(c * 96 + (r % 2) * 48, r * 64, 4, 64); } for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(255,255,255,${0.04 + rnd() * 0.05})`; g.fillRect(rnd() * 230, rnd() * 230, 30, 20); } }, rep);
const plaster = (base, rep) => canvasTex(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},.035)`; g.beginPath(); g.ellipse(rnd() * 256, rnd() * 256, 20 + rnd() * 40, 10 + rnd() * 20, rnd() * 3, 0, 7); g.fill(); } }, rep);
const grass = (base, rep) => canvasTex(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${i % 3 ? '20,60,20' : '255,255,200'},${0.08 + rnd() * 0.08})`; g.lineWidth = 3; const x = rnd() * 256, y = rnd() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 6 - 3, y - 8 - rnd() * 8); g.stroke(); } }, rep);
const roofTiles = (base, rep) => canvasTex(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 8; r++) for (let c = 0; c < 9; c++) { g.fillStyle = `rgba(0,0,0,${0.06 + ((r * 7 + c * 3) % 5) * 0.02})`; g.beginPath(); g.arc(c * 32 + (r % 2) * 16, r * 32 + 30, 16, 0, Math.PI); g.fill(); } g.fillStyle = 'rgba(0,0,0,.25)'; for (let r = 0; r < 8; r++) g.fillRect(0, r * 32 + 30, 256, 3); }, rep);
const asphalt = (rep) => canvasTex(256, 512, (g) => { g.fillStyle = '#6e6a86'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#f2ead8'; for (let i = 0; i < 4; i++) g.fillRect(122, i * 128 + 20, 12, 70); g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 40; i++) g.fillRect(rnd() * 256, rnd() * 512, 30, 4); g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 40; i++) g.fillRect(rnd() * 256, rnd() * 512, 3, 3); }, rep);
// the blank notebook paper under the drawing (erased places)
const paperTex = (rep) => canvasTex(512, 512, (g) => { g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(90,140,210,.6)'; g.lineWidth = 5; for (let y = 32; y < 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); } g.fillStyle = 'rgba(0,0,0,.025)'; for (let i = 0; i < 80; i++) g.fillRect(rnd() * 512, rnd() * 512, 20, 2); }, rep);
const paperMat = toon('#ffffff', { map: paperTex([2, 2]) });
const dayView = canvasTex(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#6fa8e6'); gr.addColorStop(1, '#d8e8f4'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { const h = 140 + (i * 53) % 120, x = i * 66; g.fillStyle = ['#e8a25a', '#86b6d9', '#f2d06b', '#9fcf8a'][i % 4]; g.fillRect(x, 512 - h, 58, h); g.fillStyle = '#b54b4b'; g.beginPath(); g.moveTo(x - 6, 512 - h); g.lineTo(x + 29, 512 - h - 40); g.lineTo(x + 64, 512 - h); g.fill(); } g.fillStyle = '#4c8a5a'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(40 + i * 90, 470, 40, 0, 7); g.fill(); } });
const nightView = canvasTex(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#141a44'); gr.addColorStop(1, '#3a4a8a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(380, 120, 46, 0, 7); g.fill(); g.fillStyle = '#fff8e0'; for (let i = 0; i < 40; i++) g.fillRect(rnd() * 512, rnd() * 300, 3, 3); for (let i = 0; i < 8; i++) { const h = 120 + (i * 53) % 120, x = i * 66; g.fillStyle = '#232a5a'; g.fillRect(x, 512 - h, 58, h); g.fillStyle = '#ffd27a'; g.fillRect(x + 12, 512 - h + 30, 14, 18); g.fillRect(x + 34, 512 - h + 60, 14, 18); } });

// ---------- sky dome, stars, sun/moon disc, lights
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 32, 16), new THREE.ShaderMaterial({ fog: false, side: THREE.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: `varying vec3 vp; void main(){ vp=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform vec3 top; uniform vec3 hor; varying vec3 vp; void main(){ float h=clamp(vp.y*2.4,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,.6)),1.);}` }));
sky.layers.set(NOINK); sky.renderOrder = -1; root.add(sky);
const starPos = []; for (let i = 0; i < 700; i++) { const u = rnd() * 0.9 + 0.08, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - u * u); starPos.push(Math.cos(a) * r * 1000, u * 1000, Math.sin(a) * r * 1000); }
const starGeo = new THREE.BufferGeometry(); starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#fff8e0', size: 2.4, sizeAttenuation: false, fog: false, depthWrite: false })); stars.layers.set(NOINK); root.add(stars);
const moonTex = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 60, 128, 128, 128); gr.addColorStop(0, 'rgba(255,243,207,1)'); gr.addColorStop(0.55, 'rgba(255,243,207,1)'); gr.addColorStop(0.6, 'rgba(200,210,255,.35)'); gr.addColorStop(1, 'rgba(200,210,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(210,200,170,.6)'; for (const [x, y, r] of [[110, 100, 14], [150, 140, 10], [100, 150, 8]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
const sunTex = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(0.35, 'rgba(255,236,170,1)'); gr.addColorStop(0.5, 'rgba(255,210,120,.5)'); gr.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const skyDisc = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: moonTex, transparent: true, fog: false, depthWrite: false })); skyDisc.layers.set(NOINK); root.add(skyDisc);
const sun = new THREE.DirectionalLight(0xffffff, 2.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
const sc = sun.shadow.camera; sc.left = -26; sc.right = 26; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 260; root.add(sun); root.add(sun.target);
const hemi = new THREE.HemisphereLight(0xbfd8ff, 0x6a5a7a, 1.1); root.add(hemi);
const lamp = new THREE.PointLight(0xffb35a, 0, 16, 1.6); root.add(lamp);
const fog = new THREE.Fog(0xb8d0ec, 40, 520);
// day: clear and saturated, strong sun with long soft shadows; night: a strong blue moon key (long shadows) with warm
// windows and lamp pools; dawn: the golden morning of the mountain potato; class/kitchen/study: warm interiors.
const LIGHTS = {
  day: { top: '#3e7fd2', hor: '#b8d0ec', sun: '#fff2dc', si: 2.4, sky: '#bfd8ff', gnd: '#7a8a5a', hi: 1.0, dir: [40, 32, 26], card: [1, 0.98, 0.95], stars: false, lamp: 0, disc: 'sun', fn: 40, ff: 520 },
  night: { top: '#121845', hor: '#3d4f96', sun: '#a9bcff', si: 1.55, sky: '#7080d0', gnd: '#2a2440', hi: 0.95, dir: [-30, 34, 26], card: [0.8, 0.84, 1.0], stars: true, lamp: 14, disc: 'moon', fn: 30, ff: 330 },
  dawn: { top: '#5a7ad0', hor: '#ffc690', sun: '#ffc489', si: 2.5, sky: '#c8c0f0', gnd: '#7a5a6a', hi: 0.95, dir: [-55, 16, -20], card: [1, 0.92, 0.84], stars: false, lamp: 0, disc: 'sun', fn: 60, ff: 700 },
  class: { top: '#3e7fd2', hor: '#b8d0ec', sun: '#fff0d8', si: 2.1, sky: '#fff0e0', gnd: '#8a6a5a', hi: 1.2, dir: [-40, 30, 10], card: [1, 0.97, 0.93], stars: false, lamp: 8, disc: null, fn: 40, ff: 520 },
  kitchen: { top: '#121845', hor: '#3d4f96', sun: '#9fb2ff', si: 1.1, sky: '#8090d0', gnd: '#3a3050', hi: 0.6, dir: [-30, 30, 30], card: [0.92, 0.88, 0.95], stars: false, lamp: 11, disc: null, fn: 40, ff: 520 },
  study: { top: '#5a5aa8', hor: '#ffb27a', sun: '#ffb36b', si: 1.1, sky: '#c8a0a0', gnd: '#5a3a3a', hi: 0.7, dir: [-40, 25, 30], card: [1, 0.92, 0.84], stars: false, lamp: 7, disc: null, fn: 40, ff: 520 },
};
let cardTint = LIGHTS.day.card, lampPos = [0, 2.5, 0], discDir = [-200, 160, -500], curSet = 'town', curLight = 'day';
function setLight(name, focusPt) {
  const L = LIGHTS[name]; curLight = name; cardTint = L.card; skyU.top.value.set(L.top); skyU.hor.value.set(L.hor);
  sun.color.set(L.sun); sun.intensity = L.si; hemi.color.set(L.sky); hemi.groundColor.set(L.gnd); hemi.intensity = L.hi;
  fog.color.set(L.hor); fog.near = L.fn; fog.far = L.ff;
  sun.position.set(L.dir[0] + focusPt[0], L.dir[1] + focusPt[1], L.dir[2] + focusPt[2]); sun.target.position.set(...focusPt); sun.target.updateMatrixWorld();
  stars.visible = L.stars; lamp.intensity = L.lamp; lamp.position.set(...lampPos);
  const night = name === 'night' || name === 'kitchen';
  winMat.color.copy(night ? winNight : winDay); bulbMat.color.copy(night ? bulbOn : bulbOff); lampPools.forEach((p) => (p.visible = night && curSet === 'town'));
  skyDisc.visible = !!L.disc && curSet === 'town';
  if (skyDisc.visible) { skyDisc.material.map = L.disc === 'sun' ? sunTex : moonTex; skyDisc.material.color.setScalar(L.disc === 'sun' ? 1.6 : 1.35); const s = L.disc === 'sun' ? 140 : 90;
    skyDisc.position.set(camera.position.x + discDir[0], camera.position.y + discDir[1], camera.position.z + discDir[2]); skyDisc.scale.setScalar(s); skyDisc.quaternion.copy(camera.quaternion); }
  winView.forEach((m) => (m.material.map = night ? nightView : dayView));
}

// ---------- shared bits
const winDay = new THREE.Color('#8fc4ec'), winNight = new THREE.Color('#ffd27a').multiplyScalar(1.25);
const winMat = new THREE.MeshBasicMaterial({ color: winDay.clone() });
const darkWin = toon('#2d3560');
const bulbOn = new THREE.Color('#fff1b8').multiplyScalar(2.4), bulbOff = new THREE.Color('#fff6d8');
const bulbMat = new THREE.MeshBasicMaterial({ color: bulbOn.clone() });
const winView = [];
const lampPools = [];
const poolTex = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,200,120,.55)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const HOUSE_C = ['#e8a25a', '#86b6d9', '#f2d06b', '#9fcf8a', '#e89aa8', '#c9a0e0', '#f2b48a'];
const ROOF_C = ['#b54b4b', '#5b5fa8', '#c95c3c', '#4c7a5a', '#8a4a6a'];
const DOOR_C = ['#c0353a', '#2f5f8a', '#3f7a4a', '#7a4a8a', '#d9853a'];
const leaves = [];
function tree(parent, x, z, s = 1, col = '#5f9a4a') { cyl(0.14 * s, 0.18 * s, 1.8 * s, '#7a5a3a', parent, x, 0.9 * s, z, 8); const t = mesh(new THREE.IcosahedronGeometry(1.2 * s, 0), col, parent); t.position.set(x, 2.6 * s, z); t.scale.set(1, 1.15, 1); const t2 = mesh(new THREE.IcosahedronGeometry(0.8 * s, 0), col, parent); t2.position.set(x + 0.5 * s, 3.3 * s, z + 0.2); leaves.push(t, t2); }
function lampPost(parent, x, z, side) { cyl(0.08, 0.1, 4.2, '#3a3352', parent, x, 2.1, z, 8); box(0.9, 0.08, 0.08, '#3a3352', parent, x - side * 0.4, 4.15, z); const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), bulbMat); b.position.set(x - side * 0.8, 3.95, z); b.layers.set(NOINK); parent.add(b);
  const p = new THREE.Mesh(new THREE.CircleGeometry(2.6, 24), new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); p.rotation.x = -Math.PI / 2; p.position.set(x - side * 0.8, 0.05, z); p.layers.set(NOINK); parent.add(p); lampPools.push(p); }
// a house with real parts: plinth, cornice, pitched tiled roof, chimney + pot, door + step + hood, sills and hoods
function house(parent, x, z, side, i, w = 6, h = 5 + (i % 3) * 1.2) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; parent.add(g);
  box(w, h, 5, '#ffffff', g, 0, h / 2, 0, { map: plaster(HOUSE_C[i % HOUSE_C.length], [2, 2]) });
  box(w + 0.2, 0.5, 5.2, '#6a6480', g, 0, 0.25, 0);
  box(w + 0.4, 0.25, 5.4, '#f4ead8', g, 0, h + 0.1, 0);
  const roof = mesh(new THREE.CylinderGeometry(0.01, 3.9, 2.4, 4, 1), '#ffffff', g, { map: roofTiles(ROOF_C[i % ROOF_C.length], [3, 2]) }); roof.position.set(0, h + 1.4, 0); roof.rotation.y = Math.PI / 4; roof.scale.set(w / 5.2, 1, 1);
  box(0.7, 1.8, 0.7, '#ffffff', g, w * 0.28, h + 1.6, -1, { map: bricks('#b07a5a', '#8a5a40', [1, 2]) }); box(0.85, 0.2, 0.85, '#6a4a3a', g, w * 0.28, h + 2.5, -1); cyl(0.12, 0.14, 0.4, '#c95c3c', g, w * 0.28, h + 2.8, -1, 10);
  box(1.3, 2.2, 0.06, '#1d1626', g, 0, 1.1, 2.51); box(1.2, 2.1, 0.12, DOOR_C[i % DOOR_C.length], g, 0, 1.05, 2.56); sph(0.06, '#f2c14e', g, 0.4, 1.05, 2.64);
  box(1.7, 0.2, 0.6, '#d8d0c4', g, 0, 0.1, 2.85); box(1.6, 0.14, 0.3, '#f4ead8', g, 0, 2.3, 2.62);
  for (const [wx, wy] of [[-w * 0.3, h * 0.42], [w * 0.3, h * 0.42], [-w * 0.3, h * 0.78], [w * 0.3, h * 0.78]]) {
    if (wy > h - 0.6) continue; const lit = (i * 7 + Math.round(wx * 3) + Math.round(wy)) % 4 !== 0;
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.1), lit ? winMat : darkWin); m.position.set(wx, wy, 2.52); g.add(m);
    box(1.15, 0.14, 0.3, '#f4ead8', g, wx, wy - 0.62, 2.6); box(1.1, 0.12, 0.2, '#f4ead8', g, wx, wy + 0.62, 2.58); box(0.08, 1.1, 0.14, '#f4ead8', g, wx, wy, 2.56);
    if ((i + Math.round(wx)) % 3 === 0) { box(1.0, 0.25, 0.35, '#8a5a3a', g, wx, wy - 0.78, 2.75); for (let k = 0; k < 3; k++) sph(0.12, ['#e85a8a', '#f2c14e', '#a86fd0'][k], g, wx - 0.3 + k * 0.3, wy - 0.58, 2.78); }
  }
  return g;
}
function fence(parent, x, z0, z1, gaps, col = '#f4f1ea') {
  const zs = []; for (let z = z0; z > z1; z -= 0.32) if (!gaps.some(([a, b]) => z < a && z > b)) zs.push(z);
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.9, 0.16), toon(col), zs.length); im.castShadow = im.receiveShadow = true;
  const mm = new THREE.Matrix4(); zs.forEach((z, i) => { mm.makeTranslation(x, 0.45, z); im.setMatrixAt(i, mm); }); parent.add(im);
}
// erasable things: each has its group and a paper stand-in with the same footprint (blank notebook paper)
const erasables = {};
function erasable(name, group, w, h, d, cx, cy, cz, ry = 0) {
  const paper = new THREE.Group(); paper.position.set(cx, cy, cz); paper.rotation.y = ry; group.parent.add(paper);
  const pb = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paperMat); pb.position.y = h / 2; paper.add(pb);
  const pg = new THREE.Mesh(new THREE.PlaneGeometry(w + 3, d + 3), paperMat); pg.rotation.x = -Math.PI / 2; pg.position.y = 0.06; paper.add(pg);
  paper.visible = false; erasables[name] = { group, paper, k: 0 };
}

// ======================= TOWN (x 0) =======================
const town = new THREE.Group(); root.add(town);
box(320, 0.2, 320, '#ffffff', town, 0, -0.1, -60, { map: grass('#7fb85a', [80, 80]) });
box(7, 0.22, 150, '#ffffff', town, 0, -0.08, -40, { map: asphalt([1, 14]) });
for (const s of [-1, 1]) { box(1.6, 0.18, 150, '#ffffff', town, s * 4.3, 0.0, -40, { map: tiles('#cfc8d8', '#aaa2b8', [1, 90]) }); box(0.25, 0.3, 150, '#b8b2c8', town, s * 3.5, 0.05, -40); }
// houses along the street, leaving room for the school, bakery, church and bus stop
const LEFT = [14, 6, -2, -24, -46], RIGHT = [16, 8, 0, -20, -40, -48];
LEFT.forEach((z, i) => house(town, -12, z, -1, i)); RIGHT.forEach((z, i) => house(town, 12, z, 1, i + 3));
fence(town, -5.2, 18, -50, [[-6, -22], [-28, -44]]); fence(town, 5.2, 20, -50, [[-4, -16], [-26, -35]]);
for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = 12 - i * 7 + (s > 0 ? 3.5 : 0); if ((i + (s > 0 ? 1 : 0)) % 2 === 0) lampPost(town, s * 4.6, z, s); else tree(town, s * 4.6, z, 0.95, i % 2 ? '#4c8a5a' : '#5f9a4a'); }
for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, z = 10 - i * 6.5; cyl(0.25, 0.2, 0.4, '#c95c3c', town, s * 5.6, 0.2, z, 12); sph(0.3, ['#e85a8a', '#f2c14e', '#a86fd0'][i % 3], town, s * 5.6, 0.55, z, 1, 0.7, 1); }
for (const z of [3, -19, -43]) { box(0.6, 0.9, 0.6, '#3f6a5a', town, -5.7, 0.45, z); box(0.66, 0.08, 0.66, '#2f5a4a', town, -5.7, 0.92, z); }
// Raka's house gets a lit bedroom window and a bike
const rakaBike = new THREE.Group(); rakaBike.position.set(-7.5, 0, 4.5); town.add(rakaBike);
for (const dz of [-0.5, 0.5]) { const w = mesh(new THREE.TorusGeometry(0.32, 0.04, 6, 18), '#2a2440', rakaBike); w.position.set(0, 0.34, dz); w.rotation.y = Math.PI / 2; }
box(0.06, 0.06, 1.0, '#e2453c', rakaBike, 0, 0.6, 0);
// --- SCHOOL (left, z -14): two storeys, columns, steps, flag pole, bell, playground, teacher's parking spot
const school = new THREE.Group(); school.position.set(T.school[0], 0, T.school[1]); town.add(school);
{ const g = new THREE.Group(); g.rotation.y = Math.PI / 2; school.add(g);
  box(15, 7.5, 6, '#ffffff', g, 0, 3.75, -0.5, { map: bricks('#d9704a', '#a8503a', [6, 3]) });
  box(15.4, 0.6, 6.4, '#f4ead8', g, 0, 7.6, -0.5); box(15.4, 0.6, 6.4, '#6a6480', g, 0, 0.3, -0.5);
  const roof = mesh(new THREE.CylinderGeometry(0.01, 5.2, 2.2, 4, 1), '#ffffff', g, { map: roofTiles('#5b5fa8', [5, 2]) }); roof.position.set(0, 8.9, -0.5); roof.rotation.y = Math.PI / 4; roof.scale.set(2.2, 1, 0.9);
  box(3.6, 3.2, 0.3, '#f4ead8', g, 0, 1.6, 2.6); box(2.4, 2.6, 0.12, '#2f5f8a', g, 0, 1.3, 2.78);
  for (const s of [-1, 1]) cyl(0.25, 0.3, 4.2, '#f4f1ea', g, s * 2.2, 2.1, 3.0, 12);
  box(5.4, 0.4, 1.4, '#f4ead8', g, 0, 4.4, 3.0); const ped = mesh(new THREE.CylinderGeometry(0.01, 2.8, 1.2, 3, 1), '#c95c3c', g); ped.position.set(0, 5.2, 3.0); ped.rotation.y = Math.PI / 2; ped.scale.set(1, 1, 0.5);
  for (let i = 0; i < 3; i++) box(4.4 - i * 0.5, 0.2, 0.5, '#d8d0c4', g, 0, 0.1 + i * 0.2, 4.0 - i * 0.4);
  for (const y of [2.4, 5.6]) for (let i = 0; i < 6; i++) { const wx = -6.4 + i * 2.56; if (Math.abs(wx) < 2.4 && y < 4) continue; const m = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.6, 0.1), winMat); m.position.set(wx, y, 2.53); g.add(m); box(1.5, 0.14, 0.32, '#f4ead8', g, wx, y - 0.88, 2.62); box(0.08, 1.6, 0.14, '#f4ead8', g, wx, y, 2.58); box(1.3, 0.08, 0.14, '#f4ead8', g, wx, y + 0.2, 2.58); }
  // the school bell in a little cupola, the clock, the flag
  box(1.4, 1.4, 1.4, '#f4ead8', g, 0, 10.4, -0.5); cyl(0.01, 1.1, 0.9, '#5b5fa8', g, 0, 11.5, -0.5, 4); const sb = cyl(0.25, 0.45, 0.5, '#f2c14e', g, 0, 10.4, 0.3, 14); void sb;
  cyl(0.06, 0.06, 9, '#c9ccd2', g, 7.6, 4.5, 3.6, 8); box(1.4, 0.9, 0.02, '#ffffff', g, 8.3, 8.4, 3.6, { map: stripes('#e2453c', '#f4f1ea', [1, 1]) });
}
// playground beside the school: slide, swings (two ropes), sandpit
const play = new THREE.Group(); play.position.set(-8.5, 0, -24); town.add(play);
box(0.6, 2.2, 0.6, '#f2c14e', play, 0, 1.1, 0); const slide = box(0.8, 0.08, 3.2, '#e2453c', play, 0, 1.1, 1.6); slide.rotation.x = 0.65;
for (const s of [-1, 1]) { const leg = cyl(0.06, 0.06, 2.6, '#4c7ad0', play, -1.8, 1.3, s * 1.0, 8); leg.rotation.x = s * 0.2; }
box(0.1, 0.1, 2.2, '#4c7ad0', play, -1.8, 2.55, 0); for (const z of [-0.4, 0.4]) { for (const dz of [-0.18, 0.18]) cyl(0.015, 0.015, 1.8, '#3a3352', play, -1.8, 1.65, z + dz, 4); box(0.3, 0.05, 0.5, '#7a4a2a', play, -1.8, 0.75, z); }
box(2.4, 0.2, 2.4, '#ffffff', play, 1.8, 0.1, -1.4, { map: canvasTex(128, 128, (g) => { g.fillStyle = '#ecd29a'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(150,110,60,.3)'; for (let i = 0; i < 60; i++) g.fillRect(rnd() * 128, rnd() * 128, 3, 3); }) });
// teacher's parking spot in the school's forecourt: painted bay, kerb stop, a sign with an apple (no lettering)
const lot = new THREE.Group(); lot.position.set(-7.4, 0, -6.6); town.add(lot);
box(3.6, 0.04, 6.0, '#ffffff', lot, 0, 0.02, 0, { map: canvasTex(256, 384, (g) => { g.fillStyle = '#6e6a86'; g.fillRect(0, 0, 256, 384); g.fillStyle = '#f2ead8'; g.fillRect(0, 0, 12, 384); g.fillRect(244, 0, 12, 384); g.strokeStyle = '#f2c14e'; g.lineWidth = 10; g.beginPath(); g.arc(128, 190, 60, 0, 7); g.stroke(); g.fillStyle = '#e2453c'; g.beginPath(); g.arc(128, 196, 38, 0, 7); g.fill(); g.fillStyle = '#4c8a5a'; g.fillRect(124, 140, 10, 22); g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 30; i++) g.fillRect(rnd() * 256, rnd() * 384, 20, 3); }) });
box(1.8, 0.2, 0.3, '#f2ead8', lot, -1.2, 0.1, 0);
const signP = new THREE.Group(); signP.position.set(-2.2, 0, -2.4); lot.add(signP); cyl(0.05, 0.05, 2.2, '#9aa0b0', signP, 0, 1.1, 0, 8);
unlit(canvasTex(256, 256, (g) => { g.fillStyle = '#2f5f8a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.strokeRect(10, 10, 236, 236); g.fillStyle = '#e2453c'; g.beginPath(); g.arc(128, 140, 64, 0, 7); g.fill(); g.fillStyle = '#4c8a5a'; g.beginPath(); g.ellipse(150, 64, 26, 12, -0.5, 0, 7); g.fill(); g.fillStyle = '#7a4a2a'; g.fillRect(122, 56, 10, 30); }), 0.7, 0.7, signP, 0, 2.3, 0.04, Math.PI / 2);
erasable('school', school, 7, 9, 16, T.school[0] + 0.5, 0, T.school[1], 0);
// --- BAKERY (right, z -10): brick front, awning, shop window with loaves, a bread sign, crates, bench
const bakery = new THREE.Group(); bakery.position.set(T.bakery[0], 0, T.bakery[1]); bakery.rotation.y = -Math.PI / 2; town.add(bakery);
const bakeryWall = box(8, 5.4, 0.4, '#ffffff', bakery, 0, 2.7, 2.6, { map: bricks('#c8603e', '#8e4028', [4, 3]) });
box(8, 5.4, 5, '#ffffff', bakery, 0, 2.7, 0, { map: bricks('#c8603e', '#8e4028', [4, 3]) });
box(8.4, 0.4, 5.4, '#f4ead8', bakery, 0, 5.6, 0); const broof = mesh(new THREE.CylinderGeometry(0.01, 4.4, 2.2, 4, 1), '#ffffff', bakery, { map: roofTiles('#4c7a5a', [3, 2]) }); broof.position.set(0, 6.9, 0); broof.rotation.y = Math.PI / 4; broof.scale.set(1.3, 1, 0.9);
box(0.7, 2, 0.7, '#ffffff', bakery, 2.2, 7.2, -1, { map: bricks('#b07a5a', '#8a5a40', [1, 2]) }); cyl(0.14, 0.16, 0.4, '#c95c3c', bakery, 2.2, 8.4, -1, 10);
const awn = box(6.8, 0.1, 1.6, '#ffffff', bakery, -0.6, 3.2, 3.4, { map: stripes('#f4f1ea', '#e2453c', [4, 1]) }); awn.rotation.x = 0.3;
const shopWin = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.8, 0.1), winMat); shopWin.position.set(-1.6, 1.8, 2.82); bakery.add(shopWin);
box(3.6, 0.16, 0.4, '#f4ead8', bakery, -1.6, 0.85, 2.9); for (let i = 0; i < 5; i++) { const b = mesh(new THREE.CapsuleGeometry(0.14, 0.34, 4, 10), '#d9954a', bakery); b.rotation.z = Math.PI / 2; b.position.set(-2.8 + i * 0.6, 1.05, 2.95); }
box(1.3, 2.3, 0.12, '#3f7a4a', bakery, 2.3, 1.15, 2.85); box(1.6, 0.2, 0.6, '#d8d0c4', bakery, 2.3, 0.1, 3.1);
const bsign = new THREE.Group(); bsign.position.set(-1.6, 4.3, 2.85); bakery.add(bsign);
unlit(canvasTex(512, 160, (g) => { g.fillStyle = '#f4ead8'; g.fillRect(0, 0, 512, 160); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(6, 6, 500, 148); g.fillStyle = '#d9954a'; for (const x of [130, 256, 382]) { g.beginPath(); g.ellipse(x, 80, 70, 40, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#8a5220'; g.lineWidth = 6; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(x + k * 28 - 8, 60); g.lineTo(x + k * 28 + 8, 100); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 10; } }), 3.4, 1.06, bsign, 0, 0, 0.05);
for (let i = 0; i < 3; i++) box(0.8, 0.5, 0.6, '#c9925a', town, 7.6, 0.25 + (i === 2 ? 0.5 : 0), -6.8 - (i % 2) * 0.8);
box(1.8, 0.1, 0.5, '#8a5a3a', town, 7.6, 0.5, -13.5); for (const dz of [-0.7, 0.7]) box(0.1, 0.5, 0.4, '#3a3352', town, 7.6, 0.25, -13.5 + dz);
// the cat-shaped hole in the bakery's front wall (shown after line 10): a dark cut-out with a paper-white rim and bricks on the ground
const hole = new THREE.Group(); hole.position.set(T.bakery[0] - 2.78, 0, T.bakery[1] + 1.4); hole.rotation.y = -Math.PI / 2; town.add(hole);
const holeTex = canvasTex(512, 512, (g) => { g.fillStyle = '#1d1626'; g.beginPath(); g.moveTo(90, 500); g.lineTo(70, 300); g.lineTo(110, 140); g.lineTo(150, 40); g.lineTo(200, 130); g.lineTo(300, 130); g.lineTo(360, 40); g.lineTo(400, 150); g.lineTo(450, 300); g.lineTo(430, 500); g.closePath(); g.fill(); g.strokeStyle = '#8e4028'; g.lineWidth = 22; g.stroke(); g.fillStyle = '#ffd27a'; g.globalAlpha = 0.35; g.fillRect(150, 260, 220, 240); });
decal(holeTex, 3.4, 3.4, hole, 0, 1.7, 0.02); for (let i = 0; i < 9; i++) { const b = box(0.4, 0.18, 0.2, '#c8603e', hole, -1.6 + rnd() * 3.2, 0.09, 0.4 + rnd() * 1.6); b.rotation.y = rnd() * 3; }
hole.visible = false;
// --- CHURCH (left, z -36): nave, tall bell tower with an open belfry and two swinging bells, round window, steps
const church = new THREE.Group(); church.position.set(T.church[0], 0, T.church[1]); church.rotation.y = Math.PI / 2; town.add(church);
box(8, 7, 10, '#ffffff', church, 0, 3.5, -2, { map: stone('#e8dcc8', '#bcae96', [3, 3]) });
const croof = mesh(new THREE.CylinderGeometry(0.01, 6.0, 3.6, 4, 1), '#ffffff', church, { map: roofTiles('#8a4a6a', [3, 3]) }); croof.position.set(0, 8.8, -2); croof.rotation.y = Math.PI / 4; croof.scale.set(0.95, 1, 1.2);
const tower = new THREE.Group(); tower.position.set(0, 0, 3.4); church.add(tower);
box(3.6, 13, 3.6, '#ffffff', tower, 0, 6.5, 0, { map: stone('#e8dcc8', '#bcae96', [1, 4]) });
box(4.0, 0.4, 4.0, '#f4ead8', tower, 0, 13.2, 0); for (const [x, z] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) box(0.5, 3, 0.5, '#e8dcc8', tower, x, 14.9, z);
box(4.0, 0.4, 4.0, '#f4ead8', tower, 0, 16.5, 0); const spire = mesh(new THREE.ConeGeometry(2.6, 5, 4), '#ffffff', tower, { map: roofTiles('#8a4a6a', [2, 3]) }); spire.position.set(0, 19.2, 0); spire.rotation.y = Math.PI / 4;
const bells = []; for (const x of [-0.75, 0.75]) { const piv = new THREE.Group(); piv.position.set(x, 16.1, 0); tower.add(piv); const bl = mesh(new THREE.CylinderGeometry(0.35, 0.65, 1.0, 16, 1, true), '#e0b040', piv); bl.position.y = -0.6; bl.material.side = THREE.DoubleSide; sph(0.14, '#8a6a20', piv, 0, -1.15, 0); bells.push(piv); }
const rose = new THREE.Mesh(new THREE.CircleGeometry(0.9, 24), winMat); rose.position.set(0, 9.2, 1.82); tower.add(rose); box(1.6, 3.0, 0.12, '#7a4a2a', tower, 0, 1.5, 1.85);
for (let i = 0; i < 3; i++) box(3 - i * 0.4, 0.2, 0.5, '#d8d0c4', tower, 0, 0.1 + i * 0.2, 2.6 - i * 0.4);
for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.4, 1.0), winMat); m.position.set(4.02, 3.6, -5.5 + i * 2.4); church.add(m); }
for (let i = 0; i < 4; i++) { const g = box(0.5, 0.8 + (i % 2) * 0.3, 0.2, '#9a948a', town, -6.6 - (i % 2) * 1.2, 0.4, -40 - i * 1.4); void g; } // gravestones as little stones
// --- BUS STOP (right sidewalk, z -30) and the bus parked beside it
const busStop = new THREE.Group(); busStop.position.set(T.busStop[0] + 0.6, 0, T.busStop[1]); town.add(busStop);
box(0.1, 2.4, 3.0, '#bfe3ff', busStop, 0.8, 1.2, 0, { transparent: true, opacity: 0.45 }); for (const z of [-1.5, 1.5]) cyl(0.05, 0.05, 2.5, '#3a3352', busStop, 0.8, 1.25, z, 8);
box(1.4, 0.1, 3.3, '#2f5f8a', busStop, 0.3, 2.5, 0); box(0.4, 0.08, 2.2, '#8a5a3a', busStop, 0.55, 0.5, 0); for (const z of [-0.9, 0.9]) box(0.08, 0.5, 0.08, '#3a3352', busStop, 0.55, 0.25, z);
cyl(0.05, 0.05, 2.8, '#9aa0b0', busStop, -0.5, 1.4, 1.9, 8); unlit(canvasTex(128, 128, (g) => { g.fillStyle = '#3f7a4a'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(28, 40, 72, 44); g.fillStyle = '#3f7a4a'; g.fillRect(36, 48, 24, 16); g.fillRect(68, 48, 24, 16); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(44, 92, 9, 0, 7); g.arc(84, 92, 9, 0, 7); g.fill(); }), 0.6, 0.6, busStop, -0.5, 2.9, 1.9, -Math.PI / 2);
const bus = new THREE.Group(); bus.position.set(2.0, 0, -36.5); town.add(bus);
box(2.4, 2.6, 9.6, '#f2c14e', bus, 0, 1.8, 0); box(2.42, 0.3, 9.62, '#e2453c', bus, 0, 1.0, 0); box(2.3, 0.15, 9.4, '#f4f1ea', bus, 0, 3.15, 0);
for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.9, 1.4), winMat); m.position.set(0, 2.3, -3.6 + i * 1.8); bus.add(m); }
const bw = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.1, 0.06), winMat); bw.position.set(0, 2.2, 4.81); bus.add(bw);
for (const [x, z] of [[-1.2, 3.2], [1.2, 3.2], [-1.2, -3.2], [1.2, -3.2]]) { const w = cyl(0.5, 0.5, 0.3, '#2a2440', bus, x, 0.5, z, 16); w.rotation.z = Math.PI / 2; }
erasable('busStop', busStop, 2.0, 2.8, 4.0, T.busStop[0] + 0.6, 0, T.busStop[1]);
// --- TOWN SQUARE + TOWN HALL (z -60 .. -78) with its clock tower; the half that gets erased is its own group
const square = new THREE.Group(); town.add(square);
box(46, 0.22, 26, '#ffffff', square, 0, -0.06, -64, { map: stone('#d8c8b0', '#b8a890', [14, 8]) });
const fount = new THREE.Group(); fount.position.set(4, 0, -60); square.add(fount);
cyl(2.2, 2.4, 0.7, '#c9c2d8', fount, 0, 0.35, 0, 30); cyl(2.0, 2.0, 0.05, '#7fc8e8', fount, 0, 0.66, 0, 30); cyl(0.3, 0.4, 1.8, '#c9c2d8', fount, 0, 1.3, 0, 14); cyl(1.0, 0.6, 0.3, '#c9c2d8', fount, 0, 2.2, 0, 20);
for (const s of [-1, 1]) for (let i = 0; i < 3; i++) lampPost(square, s * 12, -54 - i * 7, -s);
for (const [i, x] of [-18, -9, 20, 30].entries()) tree(square, x, -54, 1.1, i % 2 ? '#4c8a5a' : '#5f9a4a');
const bunt = new THREE.Group(); square.add(bunt);
for (let i = 0; i < 26; i++) { const x = -12 + i, y = 6.0 - Math.sin((i / 25) * Math.PI) * 1.2; const f = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.5, 3), toon(['#ff5c8a', '#f2c14e', '#7fd1c7', '#86b6d9'][i % 4])); f.rotation.x = Math.PI; f.position.set(x, y, -57); bunt.add(f); }
for (let i = 0; i < 3; i++) { box(1.8, 0.1, 0.5, '#8a5a3a', square, -10 + i * 9, 0.5, -66); for (const dx of [-0.7, 0.7]) box(0.1, 0.5, 0.4, '#3a3352', square, -10 + i * 9 + dx, 0.25, -66); }
const hallL = new THREE.Group(), hallR = new THREE.Group(); for (const h of [hallL, hallR]) { h.position.set(T.hall[0], 0, T.hall[1]); square.add(h); }
for (const [h, s] of [[hallL, -1], [hallR, 1]]) {
  box(9, 9, 6, '#ffffff', h, s * 4.5, 4.5, 0, { map: plaster('#f2e2c4', [3, 3]) });
  box(9.2, 0.7, 6.4, '#f4ead8', h, s * 4.6, 9.2, 0); box(9.2, 0.6, 6.4, '#6a6480', h, s * 4.6, 0.3, 0);
  for (let i = 0; i < 3; i++) cyl(0.35, 0.4, 7, '#f4f1ea', h, s * (1.6 + i * 2.6), 3.5, 3.4, 14);
  for (const y of [2.6, 6.4]) for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.6, 0.1), winMat); m.position.set(s * (2.9 + i * 2.6), y, 3.02); h.add(m); box(1.4, 0.16, 0.3, '#f4ead8', h, s * (2.9 + i * 2.6), y - 0.9, 3.1); }
  box(9.2, 0.5, 1.2, '#f4ead8', h, s * 4.6, 7.2, 3.6);
  const pr = mesh(new THREE.BoxGeometry(9, 0.3, 6.2), '#ffffff', h, { map: roofTiles('#b54b4b', [3, 2]) }); pr.position.set(s * 4.5, 9.7, 0);
}
for (let i = 0; i < 4; i++) box(7 - i * 0.6, 0.25, 0.6, '#d8d0c4', hallL, 0, 0.12 + i * 0.25, 4.6 - i * 0.5);
box(2.4, 3.6, 0.2, '#7a4a2a', hallL, 0, 1.8, 3.05);
// clock tower in the middle (stays: it is on hallL's right edge so the half-erase cuts the right wing only)
const ctower = new THREE.Group(); ctower.position.set(0, 0, 0); hallL.add(ctower);
box(3.4, 6, 3.4, '#ffffff', ctower, 0, 12, 0, { map: plaster('#efdcbc', [1, 2]) }); box(3.8, 0.4, 3.8, '#f4ead8', ctower, 0, 15.1, 0);
const cspire = mesh(new THREE.ConeGeometry(2.5, 4, 4), '#ffffff', ctower, { map: roofTiles('#5b5fa8', [2, 2]) }); cspire.position.set(0, 17.3, 0); cspire.rotation.y = Math.PI / 4;
const clockFace = cyl(1.2, 1.2, 0.15, '#fffaf0', ctower, 0, 12.6, 1.75, 30); clockFace.rotation.x = Math.PI / 2;
for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; box(0.08, 0.22, 0.04, INK, ctower, Math.sin(a) * 1.0, 12.6 + Math.cos(a) * 1.0, 1.84).rotation.z = -a; }
const handH = new THREE.Group(), handM = new THREE.Group(); for (const [hg, len, w] of [[handH, 0.6, 0.12], [handM, 0.95, 0.08]]) { hg.position.set(0, 12.6, 1.86); ctower.add(hg); box(w, len, 0.04, INK, hg, 0, len / 2, 0); }
const clockGlow = new THREE.Mesh(new THREE.CircleGeometry(1.25, 30), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff2b0').multiplyScalar(1.6), transparent: true, opacity: 0, depthWrite: false })); clockGlow.position.set(0, 12.6, 1.83); clockGlow.layers.set(NOINK); ctower.add(clockGlow);
erasable('hallR', hallR, 9.4, 10.2, 6.6, T.hall[0] + 4.6, 0, T.hall[1]);
// --- THE HILL above town (behind the square, to the right): a big grassy slope with a path, trees, a windmill on top
const hill = new THREE.Group(); hill.position.set(T.hill[0], 0, T.hill[1]); town.add(hill);
const hm = mesh(new THREE.SphereGeometry(40, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), '#ffffff', hill, { map: grass('#86c062', [16, 16]) }); hm.scale.set(1.2, 0.6, 1.0);
for (let i = 0; i < 26; i++) { const z = 4 + i * 1.4, y = HILL_Y(z); const sl = Math.atan2(HILL_Y(z - 0.7) - HILL_Y(z + 0.7), 1.4); const seg = box(3.2, 0.12, 1.5, '#ffffff', hill, 0, y + 0.02, z, { map: tiles('#d8c8a0', '#b8a880', [1, 1]) }); seg.rotation.x = sl; }
for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; tree(hill, Math.cos(a) * 22, Math.sin(a) * 18 + 4, 1.5, i % 2 ? '#4c8a5a' : '#5f9a4a'); }
const mill = new THREE.Group(); mill.position.set(-8, 23, -4); hill.add(mill); cyl(1.2, 1.8, 6, '#f4ead8', mill, 0, 3, 0, 12); const mr = mesh(new THREE.ConeGeometry(1.6, 2, 12), '#b54b4b', mill); mr.position.y = 7;
const blades = new THREE.Group(); blades.position.set(0, 5.4, 1.9); mill.add(blades); for (let i = 0; i < 4; i++) { const bl = box(0.5, 4, 0.08, '#fbf6ee', blades, 0, 2, 0); bl.geometry.translate(0, 0, 0); const p = new THREE.Group(); p.rotation.z = (i / 4) * Math.PI * 2; blades.add(p); p.add(bl); }
// far layer: hills ring and far roofs, chimney smoke (living layer)
for (let i = 0; i < 9; i++) { const h = mesh(new THREE.SphereGeometry(30 + rnd() * 20, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#6a9a6a', town); h.position.set(-180 + i * 45, -2, -210 - rnd() * 40); h.scale.y = 0.45; }
for (let i = 0; i < 9; i++) { const h = mesh(new THREE.SphereGeometry(30 + rnd() * 20, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#6a9a6a', town); h.position.set(-200 + (i % 2) * 400, -2, 60 - i * 40); h.scale.y = 0.4; }
for (let i = 0; i < 14; i++) { const x = -48 + i * 7, h = 6 + (i * 37) % 6; if (Math.abs(x - 12) < 30) continue; box(6, h, 5, '#ffffff', town, x, h / 2, -92 - (i % 2) * 4, { map: plaster(HOUSE_C[i % 7], [2, 2]) }); }
for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; house(town, s * 26, -4 - i * 12, s, i + 1, 6, 6); }
// erased ground patches on the road and the square (paper), revealed along the eraser's path
const patches = []; for (let i = 0; i < 14; i++) { const p = new THREE.Mesh(new THREE.CircleGeometry(1, 20), paperMat); p.rotation.x = -Math.PI / 2; p.scale.set(2.6, 1.6, 1); p.position.set(Math.sin(i * 1.7) * 1.5, 0.08, -18 - i * 3.8); p.visible = false; town.add(p); patches.push(p); }

// ======================= CLASS 4B (x 1000) =======================
const cls = new THREE.Group(); cls.position.set(CL, 0, 0); root.add(cls);
box(14, 0.2, 12, '#ffffff', cls, 0, -0.1, 0, { map: planks('#c49a6a', '#8a6a44', [5, 4]) });
box(14, 4.6, 0.2, '#ffffff', cls, 0, 2.3, -5, { map: plaster('#f2e6c8', [5, 2]) }); box(14, 1.1, 0.24, '#ffffff', cls, 0, 0.55, -4.98, { map: planks('#8a6a4a', '#5a4430', [6, 1]) });
box(0.2, 4.6, 12, '#ffffff', cls, -7, 2.3, 0, { map: plaster('#cfe0d8', [4, 2]) }); box(0.2, 4.6, 12, '#ffffff', cls, 7, 2.3, 0, { map: plaster('#cfe0d8', [4, 2]) });
box(14, 4.6, 0.2, '#ffffff', cls, 0, 2.3, 6, { map: plaster('#f2e6c8', [5, 2]) }); box(14, 1.1, 0.24, '#ffffff', cls, 0, 0.55, 5.98, { map: planks('#8a6a4a', '#5a4430', [6, 1]) });
for (let i = 0; i < 7; i++) { box(0.08, 0.08, 0.2, '#3a3352', cls, -4.5 + i * 1.5, 1.7, 5.85); box(0.5, 0.55, 0.22, ['#e2453c', '#4c9be8', '#f2c14e', '#7b5ac9', '#4cae6a'][i % 5], cls, -4.5 + i * 1.5, 1.35, 5.8); }
// chalkboard with sums (squiggles and symbols, no words) and a chalk tray
box(7.2, 2.4, 0.08, '#2f5a4a', cls, 0, 2.4, -4.86); box(7.6, 0.16, 0.2, '#8a6a4a', cls, 0, 1.15, -4.8);
decal(canvasTex(1024, 340, (g) => { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 7; g.lineCap = 'round'; const sym = (x, y, k) => { g.beginPath(); if (k === 0) { g.moveTo(x - 18, y); g.lineTo(x + 18, y); g.moveTo(x, y - 18); g.lineTo(x, y + 18); } else if (k === 1) { g.moveTo(x - 18, y - 8); g.lineTo(x + 18, y - 8); g.moveTo(x - 18, y + 8); g.lineTo(x + 18, y + 8); } else if (k === 2) { g.moveTo(x - 14, y - 14); g.lineTo(x + 14, y + 14); g.moveTo(x + 14, y - 14); g.lineTo(x - 14, y + 14); } else { g.arc(x, y, 16, 0, 7); } g.stroke(); };
  for (let r = 0; r < 4; r++) { let x = 60; for (let k = 0; k < 7; k++) { if (k % 2) sym(x, 60 + r * 75, (r + k) % 3); else { g.beginPath(); g.moveTo(x - 16, 50 + r * 75); g.quadraticCurveTo(x + 20, 40 + r * 75, x - 6, 70 + r * 75); g.lineTo(x + 18, 78 + r * 75); g.stroke(); } x += 52; } sym(x, 60 + r * 75, 1); g.beginPath(); g.arc(x + 60, 60 + r * 75, 18, 0, 7); g.stroke(); }
  g.strokeStyle = 'rgba(255,240,160,.85)'; g.beginPath(); g.ellipse(800, 170, 120, 70, 0, 0, 7); g.stroke(); for (const [x, y] of [[700, 240], [760, 250], [840, 250], [900, 240]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 60); g.stroke(); } g.beginPath(); g.arc(770, 150, 10, 0, 7); g.arc(830, 150, 10, 0, 7); g.stroke(); }), 7.0, 2.3, cls, 0, 2.4, -4.8);
// windows (left wall) with the day view, sills with plants
for (const z of [-2.6, 1.4]) { const w = unlit(dayView, 2.2, 1.8, cls, -6.88, 2.6, z, Math.PI / 2); winView.push(w); box(0.1, 2.0, 0.12, '#f4ead8', cls, -6.84, 2.6, z); box(0.1, 0.12, 2.4, '#f4ead8', cls, -6.84, 2.6, z); box(0.4, 0.12, 2.6, '#f4ead8', cls, -6.75, 1.62, z); cyl(0.16, 0.12, 0.3, '#c95c3c', cls, -6.7, 1.83, z + 0.6, 10); sph(0.22, '#4c8a5a', cls, -6.7, 2.1, z + 0.6); }
// posters of kids' drawings on the right wall, alphabet-free; a clock; a globe; a shelf of books; the teacher's desk
const posterTex = (k) => canvasTex(256, 320, (g) => { g.fillStyle = ['#fff6d8', '#e8f4ff', '#ffe8f0', '#eaffea'][k]; g.fillRect(0, 0, 256, 320); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(6, 6, 244, 308); g.lineCap = 'round';
  if (k === 0) { g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(128, 120, 50, 0, 7); g.fill(); for (let i = 0; i < 10; i++) { const a = i * 0.63; g.beginPath(); g.moveTo(128 + Math.cos(a) * 64, 120 + Math.sin(a) * 64); g.lineTo(128 + Math.cos(a) * 96, 120 + Math.sin(a) * 96); g.stroke(); } }
  if (k === 1) { g.fillStyle = '#4c9be8'; g.fillRect(40, 200, 176, 80); g.fillStyle = '#e2453c'; g.beginPath(); g.moveTo(30, 200); g.lineTo(128, 90); g.lineTo(226, 200); g.fill(); g.stroke(); }
  if (k === 2) { g.fillStyle = '#f08a2c'; g.beginPath(); g.ellipse(128, 180, 80, 60, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(70, 140); g.lineTo(60, 80); g.lineTo(100, 125); g.moveTo(186, 140); g.lineTo(196, 80); g.lineTo(156, 125); g.stroke(); }
  if (k === 3) { g.fillStyle = '#4cc38a'; g.beginPath(); g.moveTo(128, 60); g.lineTo(200, 260); g.lineTo(56, 260); g.fill(); g.stroke(); g.fillStyle = '#8a5a3a'; g.fillRect(112, 260, 32, 40); } });
for (let i = 0; i < 4; i++) { const p = decal(posterTex(i), 1.0, 1.25, cls, 6.88, 2.8, -3.2 + i * 1.6, -Math.PI / 2); p.rotation.z = (i % 2 ? 1 : -1) * 0.04; }
const clsClock = cyl(0.4, 0.4, 0.08, '#fffaf0', cls, 3.6, 3.9, -4.86, 24); clsClock.rotation.x = Math.PI / 2; box(0.05, 0.3, 0.03, INK, cls, 3.6, 4.0, -4.8); box(0.22, 0.05, 0.03, INK, cls, 3.7, 3.9, -4.8);
const globe = new THREE.Group(); globe.position.set(5.6, 1.0, -3.8); cls.add(globe); cyl(0.05, 0.2, 0.6, '#8a5a3a', globe, 0, 0.3, 0, 10); const gb = mesh(new THREE.SphereGeometry(0.38, 18, 12), '#ffffff', globe, { map: canvasTex(256, 128, (g) => { g.fillStyle = '#4c9be8'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#7fc06a'; for (const [x, y, r] of [[40, 50, 26], [110, 70, 30], [180, 40, 22], [220, 90, 18]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0.4, 0, 7); g.fill(); } }) }); gb.position.y = 0.9;
box(3, 1.8, 0.5, '#8a6a4a', cls, -4.6, 0.9, -4.6); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) box(0.22, 0.4, 0.3, ['#c0353a', '#2f5f8a', '#f2c14e', '#3f7a4a', '#7a4a8a'][(i + r) % 5], cls, -5.8 + i * 0.3, 0.32 + r * 0.55, -4.5);
box(2.4, 0.1, 1.1, '#a8653a', cls, 3.8, 0.95, -3.2); for (const [x, z] of [[2.7, -3.6], [4.9, -3.6], [2.7, -2.8], [4.9, -2.8]]) box(0.1, 0.95, 0.1, '#7a4a2a', cls, x, 0.47, z); sph(0.14, '#e2453c', cls, 4.4, 1.12, -3.1); box(0.5, 0.06, 0.4, '#f4f1ea', cls, 3.4, 1.03, -3.1);
// desks: 3 x 3 grid, each with a notebook, pencil and a chair; Raka's desk (row 2, middle) has his open notebook
const deskAt = []; const pageTexCache = new Map();
function pageTex(kind, k, boil) { const key = `${kind}|${Math.round(k * 12)}|${boil}`; if (pageTexCache.has(key)) return pageTexCache.get(key); const c = document.createElement('canvas'); c.width = 512; c.height = 360; drawPage(c, kind, Math.round(k * 12) / 12, boil, 3); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (pageTexCache.size > 120) { for (const v of pageTexCache.values()) v.dispose(); pageTexCache.clear(); } pageTexCache.set(key, t); return t; }
const OTHER_PAGES = ['unicorn', 'racecar', null, 'bread', null, 'unicorn', null, 'racecar'];
for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
  const x = -3.6 + c * 3.0, z = -1.4 + r * 2.4; deskAt.push([CL + x, z]);
  box(1.4, 0.08, 0.8, '#ffffff', cls, x, 0.78, z, { map: planks('#d9a46a', '#a87046', [1, 1]) }); for (const [dx, dz] of [[-0.62, -0.32], [0.62, -0.32], [-0.62, 0.32], [0.62, 0.32]]) box(0.06, 0.78, 0.06, '#5a6a8a', cls, x + dx, 0.39, z + dz);
  box(0.5, 0.06, 0.5, '#4c7ad0', cls, x, 0.45, z + 0.75); box(0.5, 0.5, 0.06, '#4c7ad0', cls, x, 0.72, z + 1.0); for (const [dx, dz] of [[-0.2, 0.55], [0.2, 0.55], [-0.2, 0.95], [0.2, 0.95]]) box(0.04, 0.45, 0.04, '#3a3352', cls, x + dx, 0.22, z + dz);
  if (!(r === 1 && c === 1)) { const n = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.44), toon('#ffffff', { map: pageTex(OTHER_PAGES[(r * 3 + c) % 8], 1, 0) })); n.rotation.x = -Math.PI / 2; n.rotation.z = (c - 1) * 0.15; n.position.set(x, 0.83, z); cls.add(n); }
  cyl(0.02, 0.02, 0.3, '#f2c14e', cls, x + 0.5, 0.84, z - 0.1, 6).rotation.z = Math.PI / 2;
  box(0.4, 0.45, 0.2, ['#e2453c', '#4c9be8', '#f2c14e', '#7b5ac9'][(r + c) % 4], cls, x - 0.75, 0.22, z + 0.3);
}
const rakaPage = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.7), toon('#ffffff', { map: pageTex(null, 0, 0) })); rakaPage.rotation.x = -Math.PI / 2; rakaPage.position.set(-0.6 + 0.6, 0.83, 1.0); cls.add(rakaPage);
const classLight = []; for (const x of [-3, 3]) { const l = box(2.4, 0.1, 0.5, '#fff6d8', cls, x, 4.5, 0); classLight.push(l); }

// ======================= KITCHEN (x 2000), midnight =======================
const kit = new THREE.Group(); kit.position.set(KT, 0, 0); root.add(kit);
box(12, 0.2, 10, '#ffffff', kit, 0, -0.1, 0, { map: tiles('#e8d8c0', '#bca88e', [6, 5]) });
box(12, 4.4, 0.2, '#ffffff', kit, 0, 2.2, -4, { map: tiles('#cfe4dc', '#a8c4ba', [8, 3]) }); box(0.2, 4.4, 10, '#ffffff', kit, -6, 2.2, 1, { map: stripes('#f2d8a8', '#e8cc98', [4, 2]) });
box(0.2, 4.4, 10, '#ffffff', kit, 6, 2.2, 1, { map: stripes('#f2d8a8', '#e8cc98', [4, 2]) });
// counters and cupboards along the back wall (cupboard doors open: emptied), sink, kettle, toaster
box(6.4, 1.0, 0.9, '#ffffff', kit, -1.4, 0.5, -3.45, { map: planks('#5a8ac0', '#3a6a9a', [3, 1]) }); box(6.5, 0.1, 1.0, '#f4f1ea', kit, -1.4, 1.05, -3.45);
box(6.4, 1.2, 0.5, '#ffffff', kit, -1.4, 3.2, -3.7, { map: planks('#5a8ac0', '#3a6a9a', [3, 1]) });
const cupDoors = []; for (let i = 0; i < 4; i++) { const piv = new THREE.Group(); piv.position.set(-4.4 + i * 1.6, 3.2, -3.42); kit.add(piv); const d = box(1.5, 1.1, 0.06, '#7aa8d8', piv, 0.75, 0, 0); void d; cupDoors.push(piv); box(1.4, 1.0, 0.02, '#2a3050', kit, -3.65 + i * 1.6, 3.2, -3.44); }
box(1.0, 0.1, 0.6, '#9aa0b0', kit, -2.4, 1.08, -3.45); cyl(0.04, 0.04, 0.5, '#c9ccd2', kit, -2.4, 1.35, -3.75, 8);
cyl(0.16, 0.18, 0.3, '#e36f4c', kit, -0.4, 1.25, -3.5, 14); box(0.5, 0.35, 0.3, '#c9ccd2', kit, 0.6, 1.28, -3.5);
// the fridge, hinged door (opens), its own light inside, emptied shelves
const fridge = new THREE.Group(); fridge.position.set(3.6, 0, -3.3); kit.add(fridge);
box(1.4, 2.6, 1.0, '#b8c6d6', fridge, 0, 1.3, 0); const fIn = box(1.2, 2.3, 0.1, '#fffbe8', fridge, 0, 1.3, 0.42); fIn.material = new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff4c8').multiplyScalar(0.62) });
for (const y of [0.7, 1.3, 1.9]) box(1.2, 0.04, 0.8, '#d8e4f0', fridge, 0, y, 0.1);
const fDoor = new THREE.Group(); fDoor.position.set(0.7, 0, 0.5); fridge.add(fDoor); box(1.4, 2.6, 0.12, '#b8c6d6', fDoor, -0.7, 1.3, 0.06); box(0.06, 0.6, 0.06, '#9aa0b0', fDoor, -1.25, 1.5, 0.16);
for (const [x, y, c] of [[-0.4, 2.1, '#e2453c'], [-0.9, 1.9, '#4c9be8'], [-0.6, 0.9, '#f2c14e']]) box(0.14, 0.14, 0.04, c, fDoor, x, y, 0.14); // magnets
const fridgeGlow = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.4), new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); fridgeGlow.rotation.x = -Math.PI / 2; fridgeGlow.position.set(3.6, 0.03, -1.8); fridgeGlow.layers.set(NOINK); kit.add(fridgeGlow);
// the table with Raka's notebook open on it, chairs, a lamp hanging over it
box(2.4, 0.1, 1.4, '#ffffff', kit, -0.6, 0.86, 0.4, { map: planks('#d98f4a', '#a8653a', [2, 1]) }); for (const [x, z] of [[-1.7, -0.2], [0.5, -0.2], [-1.7, 1.0], [0.5, 1.0]]) box(0.08, 0.86, 0.08, '#a8653a', kit, x, 0.43, z);
for (const [x, z, ry] of [[-2.2, 0.4, 0], [1.0, 0.4, Math.PI]]) { const ch = new THREE.Group(); ch.position.set(x, 0, z); ch.rotation.y = ry; kit.add(ch); box(0.5, 0.06, 0.5, '#c95c3c', ch, 0, 0.5, 0); box(0.06, 0.6, 0.5, '#c95c3c', ch, -0.25, 0.8, 0); }
const kitPage = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.63), toon('#ffffff', { map: pageTex('potato', 1, 0) })); kitPage.rotation.x = -Math.PI / 2; kitPage.position.set(-0.6, 0.92, 0.45); kit.add(kitPage);
const pageGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); pageGlow.rotation.x = -Math.PI / 2; pageGlow.position.set(-0.6, 0.93, 0.45); pageGlow.layers.set(NOINK); kit.add(pageGlow);
cyl(0.02, 0.02, 1.6, '#3a3352', kit, -0.6, 3.6, 0.4, 6); const shade = mesh(new THREE.ConeGeometry(0.45, 0.4, 16, 1, true), '#f2c14e', kit); shade.position.set(-0.6, 2.7, 0.4); shade.material.side = THREE.DoubleSide;
const kb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), bulbMat); kb.position.set(-0.6, 2.55, 0.4); kb.layers.set(NOINK); kit.add(kb);
// the window with the night view, the kitchen clock at midnight, a cat bowl, a bin, the doorway Raka stands in
const kw = unlit(nightView, 1.8, 1.4, kit, -5.88, 2.4, -1.2, Math.PI / 2); winView.push(kw); box(0.1, 1.6, 0.12, '#f4ead8', kit, -5.84, 2.4, -1.2); box(0.4, 0.12, 2.0, '#f4ead8', kit, -5.75, 1.62, -1.2);
const kClock = cyl(0.36, 0.36, 0.08, '#fffaf0', kit, 1.6, 3.3, -3.86, 24); kClock.rotation.x = Math.PI / 2; box(0.05, 0.3, 0.03, INK, kit, 1.6, 3.42, -3.8); box(0.05, 0.22, 0.03, INK, kit, 1.6, 3.38, -3.79);
cyl(0.2, 0.18, 0.1, '#e2453c', kit, 4.8, 0.05, -1.4, 14); cyl(0.3, 0.28, 0.8, '#5a6a8a', kit, -5.2, 0.4, -3.2, 14);
box(1.4, 2.6, 0.1, '#1d1626', kit, 5.94, 1.3, 2.4).rotation.y = Math.PI / 2; box(0.1, 2.8, 0.2, '#f4ead8', kit, 5.9, 1.4, 1.6); box(0.1, 2.8, 0.2, '#f4ead8', kit, 5.9, 1.4, 3.2);
box(3, 0.03, 1.8, '#ffffff', kit, -0.6, 0.02, 0.4, { map: stripes('#e36f4c', '#f2a33a', [3, 1]) });
// wrappers and crumbs everywhere (shown once the potato has eaten everything)
const mess = new THREE.Group(); kit.add(mess);
for (let i = 0; i < 26; i++) { const w = box(0.28 + rnd() * 0.2, 0.02, 0.2 + rnd() * 0.15, ['#e2453c', '#f2c14e', '#4c9be8', '#7b5ac9', '#f08a2c'][i % 5], mess, -3 + rnd() * 8, 0.02 + (i % 4) * 0.005, -2.6 + rnd() * 4.6); w.rotation.y = rnd() * 3; }
for (let i = 0; i < 4; i++) { const b = cyl(0.12, 0.12, 0.34, ['#f2c14e', '#e2453c'][i % 2], mess, 1.2 + i * 0.5, 0.12, -1.2 + (i % 2) * 0.6, 10); b.rotation.z = Math.PI / 2; }
mess.visible = false;
// crayons, a sharpener and pencil shavings on the kitchen floor and table (always there: Raka draws in here)
for (let i = 0; i < 14; i++) { const c = cyl(0.025, 0.025, 0.22, ['#e2453c', '#f2c14e', '#4c9be8', '#4cae6a', '#7b5ac9', '#f08a2c'][i % 6], kit, -2.6 + rnd() * 6.6, 0.03, -1.6 + rnd() * 5.6, 8); c.rotation.set(Math.PI / 2, 0, rnd() * 3); }
for (let i = 0; i < 10; i++) { const sh = mesh(new THREE.ConeGeometry(0.05, 0.03, 8), '#e8c890', kit); sh.position.set(-1.0 + rnd() * 5, 0.02, 1.6 + rnd() * 1.8); }
box(0.12, 0.08, 0.08, '#c9ccd2', kit, 0.2, 0.95, 0.7); for (let i = 0; i < 5; i++) { const c = cyl(0.02, 0.02, 0.2, ['#e2453c', '#f2c14e', '#4c9be8', '#4cae6a', '#7b5ac9'][i], kit, -1.4 + i * 0.12, 0.93, 0.9, 8); c.rotation.set(Math.PI / 2, 0, 0.3 * i); }
for (let i = 0; i < 6; i++) { const pp = box(0.3, 0.005, 0.22, '#fbf8ef', kit, -3.5 + rnd() * 8, 0.015, -2 + rnd() * 5); pp.rotation.y = rnd() * 3; }
box(0.9, 1.6, 0.5, '#ffffff', kit, -5.4, 0.8, 2.6, { map: planks('#8a6a4a', '#5a4430', [1, 2]) }); for (let i = 0; i < 4; i++) sph(0.18, ['#e2453c', '#f2c14e', '#4cae6a', '#e85a8a'][i], kit, -5.4, 1.72, 2.3 + i * 0.2);
// the long paper Raka draws the giant loaf on: across the floor and out of the doorway
const floorPaper = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 2.2), toon('#ffffff', { map: pageTex(null, 0, 0) })); floorPaper.rotation.x = -Math.PI / 2; floorPaper.position.set(2.6, 0.04, 2.4); kit.add(floorPaper); floorPaper.visible = false;

// ======================= STUDY (x 3000): 18th-century artist, candlelight =======================
const st = new THREE.Group(); st.position.set(SD, 0, 0); root.add(st);
box(10, 0.2, 9, '#ffffff', st, 0, -0.1, 0, { map: planks('#8a5a3a', '#5a3a24', [4, 3]) });
box(10, 4.6, 0.2, '#ffffff', st, 0, 2.3, -3.6, { map: plaster('#c8a878', [4, 2]) }); box(0.2, 4.6, 9, '#ffffff', st, -5, 2.3, 1, { map: plaster('#c0a070', [3, 2]) });
for (let i = 0; i < 5; i++) box(0.25, 4.6, 0.25, '#5a3a24', st, -4 + i * 2, 2.3, -3.45); box(10, 0.3, 0.3, '#5a3a24', st, 0, 4.3, -3.4);
box(3.2, 0.12, 1.4, '#ffffff', st, 0, 0.95, -1.6, { map: planks('#7a4a2a', '#4a2a18', [2, 1]) }); for (const [x, z] of [[-1.4, -2.2], [1.4, -2.2], [-1.4, -1.0], [1.4, -1.0]]) cyl(0.07, 0.05, 0.95, '#5a3a24', st, x, 0.47, z, 8);
const sketch = decal(canvasTex(512, 380, (g) => { g.fillStyle = '#efe2c0'; g.fillRect(0, 0, 512, 380); g.strokeStyle = 'rgba(60,50,40,.85)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.ellipse(250, 180, 110, 130, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(210, 160, 10, 0, 7); g.arc(290, 160, 10, 0, 7); g.stroke(); g.beginPath(); g.moveTo(250, 170); g.lineTo(240, 220); g.lineTo(260, 222); g.stroke(); g.beginPath(); g.arc(250, 240, 30, 0.2, Math.PI - 0.2); g.stroke(); for (let i = 0; i < 18; i++) { g.beginPath(); g.moveTo(360 + i * 6, 260); g.lineTo(330 + i * 6, 330); g.stroke(); }
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.85)'; g.beginPath(); g.ellipse(360, 120, 60, 40, 0.3, 0, 7); g.fill(); }), 1.1, 0.8, st, -0.2, 1.02, -1.6, 0, -Math.PI / 2);
sketch.rotation.z = 0.1;
const loaf = new THREE.Group(); loaf.position.set(0.9, 1.1, -1.8); st.add(loaf); const lf = mesh(new THREE.CapsuleGeometry(0.22, 0.5, 6, 12), '#d9954a', loaf); lf.rotation.z = Math.PI / 2; for (let i = 0; i < 3; i++) box(0.04, 0.02, 0.3, '#8a5220', loaf, -0.2 + i * 0.2, 0.2, 0).rotation.y = 0.5;
for (let i = 0; i < 8; i++) sph(0.03, '#e0b070', st, 0.2 + rnd() * 0.6, 1.03, -1.4 + rnd() * 0.3);
const candle = new THREE.Group(); candle.position.set(-1.1, 1.0, -2.0); st.add(candle); cyl(0.18, 0.2, 0.06, '#c9a040', candle, 0, 0.03, 0, 14); cyl(0.06, 0.06, 0.4, '#f4ecd8', candle, 0, 0.25, 0, 10);
const flame = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd27a').multiplyScalar(3) })); flame.position.set(0, 0.52, 0); flame.scale.y = 1.8; flame.layers.set(NOINK); candle.add(flame);
cyl(0.08, 0.1, 0.14, '#2a2440', st, -0.9, 1.08, -1.3, 10); const quill = box(0.02, 0.5, 0.06, '#fbf6ee', st, -0.88, 1.35, -1.3); quill.rotation.z = 0.3;
box(2.6, 3.2, 0.5, '#5a3a24', st, -3.4, 1.6, -3.2); for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) box(0.22, 0.5, 0.3, ['#7a2a3a', '#2a4a3a', '#5a4a2a', '#2a3a5a'][(i + r) % 4], st, -4.4 + i * 0.28, 0.45 + r * 0.75, -3.0);
const easel = new THREE.Group(); easel.position.set(3.0, 0, -2.0); easel.rotation.y = -0.4; st.add(easel); for (const s of [-1, 1]) { const l = cyl(0.04, 0.04, 2.6, '#7a4a2a', easel, s * 0.5, 1.3, 0, 6); l.rotation.z = s * 0.12; }
box(1.4, 1.1, 0.06, '#ffffff', easel, 0, 1.8, 0.1, { map: canvasTex(256, 200, (g) => { g.fillStyle = '#d8c8a0'; g.fillRect(0, 0, 256, 200); g.fillStyle = '#6a8a5a'; g.beginPath(); g.moveTo(0, 150); g.quadraticCurveTo(120, 80, 256, 140); g.lineTo(256, 200); g.lineTo(0, 200); g.fill(); g.fillStyle = '#8ab0d8'; g.fillRect(0, 0, 256, 90); }) });
const sw = unlit(canvasTex(256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5a5aa8'); gr.addColorStop(1, '#ffb27a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#3a3a6a'; g.fillRect(0, 200, 256, 56); }), 1.4, 1.6, st, -4.88, 2.5, 0.5, Math.PI / 2); void sw;
box(0.12, 1.8, 0.12, '#5a3a24', st, -4.85, 2.5, 0.5); box(0.12, 0.12, 1.6, '#5a3a24', st, -4.85, 2.5, 0.5);
box(3.6, 0.03, 2.4, '#ffffff', st, 0, 0.02, 0.4, { map: stripes('#7a2a3a', '#8a3a4a', [4, 1]) });
for (const [x, c] of [[-1.6, '#6a8a5a'], [1.4, '#8a5a6a']]) { box(1.1, 0.8, 0.06, '#c9a040', st, x, 2.9, -3.45); box(0.95, 0.65, 0.07, c, st, x, 2.9, -3.42); }
{ const ch = new THREE.Group(); ch.position.set(-2.0, 0, -0.9); st.add(ch); box(0.6, 0.06, 0.6, '#7a4a2a', ch, 0, 0.5, 0); box(0.6, 0.8, 0.06, '#7a4a2a', ch, 0, 0.9, 0.3); }
for (let i = 0; i < 5; i++) { const sc = box(0.3, 0.005, 0.22, '#efe2c0', st, -2 + rnd() * 4, 0.02, -0.5 + rnd() * 2); sc.rotation.y = rnd() * 3; }
box(2.2, 0.08, 0.35, '#5a3a24', st, 1.6, 1.9, -3.3); for (let i = 0; i < 6; i++) cyl(0.1, 0.1, 0.24 + (i % 2) * 0.1, ['#8a6a4a', '#5a7a8a', '#a86a4a'][i % 3], st, 0.8 + i * 0.3, 2.06, -3.3, 10);
const stGlobe = new THREE.Group(); stGlobe.position.set(4, 0, 0.5); st.add(stGlobe); cyl(0.06, 0.25, 1.0, '#5a3a24', stGlobe, 0, 0.5, 0, 10); sph(0.36, '#c8a060', stGlobe, 0, 1.3, 0);

// ---------- character cards (people + doodles), contact blobs, real card shadows, effect cards
const geos = {};
const sizeOf = (kind) => CARD_SIZE[kind] || DOODLE_SIZE[kind];
function cardGeo(kind) { if (!geos[kind]) { const [w, h] = sizeOf(kind); const g = new THREE.PlaneGeometry(w / h, 1); g.translate(0, 0.5 - 25 / h, 0); geos[kind] = g; } return geos[kind]; }
const texCache = new Map();
function cardTex(kind, pose) { const key = kind + JSON.stringify(pose); if (texCache.has(key)) return texCache.get(key);
  const [w, h] = sizeOf(kind); const c = document.createElement('canvas'); c.width = w; c.height = h;
  if (CARD_SIZE[kind]) drawCard(c, kind, pose); else { drawDoodle(c, kind, pose); if (pose.erase) eraseDoodle(c, pose.erase, pose.eraseRight); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (texCache.size > 500) { for (const v of texCache.values()) v.dispose(); texCache.clear(); } texCache.set(key, t); return t; }
const NCARDS = 40;
const cards = Array.from({ length: NCARDS }, () => { const m = new THREE.Mesh(cardGeo('person'), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, fog: false }));
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.5, side: THREE.DoubleSide }); m.castShadow = true;
  m.layers.set(NOINK); m.renderOrder = 2; m.visible = false; root.add(m); return m; });
const blobs = Array.from({ length: NCARDS }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.layers.set(NOINK); root.add(m); return m; });
const glowTex = (col) => canvasTex(512, 512, (g) => { const gr = g.createRadialGradient(256, 256, 0, 256, 256, 256); gr.addColorStop(0, col); gr.addColorStop(0.45, col.replace(/[\d.]+\)$/, '0.25)')); gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); });
const sym = (draw) => canvasTex(512, 512, (g) => { g.lineJoin = 'round'; g.lineCap = 'round'; draw(g); });
const FONT = 'DejaVu Sans, Arial, sans-serif';
const fxTex = {
  glow: glowTex('rgba(255,226,120,0.95)'), warm: glowTex('rgba(255,190,110,0.8)'), moon: glowTex('rgba(170,190,255,0.7)'),
  spark: sym((g) => { for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (i / 13 - 0.5) * 2.2, r0 = 40 + (i % 3) * 20, r1 = 180 + (i * 37) % 70; g.strokeStyle = i % 2 ? '#fff3b0' : '#ffb347'; g.lineWidth = 14; g.beginPath(); g.moveTo(256 + Math.cos(a) * r0, 300 + Math.sin(a) * r0); g.lineTo(256 + Math.cos(a) * r1, 300 + Math.sin(a) * r1); g.stroke(); } }),
  puff: sym((g) => { for (let i = 0; i < 7; i++) { g.fillStyle = 'rgba(255,255,255,.92)'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.arc(256 + Math.cos(i * 0.9) * 130, 300 + Math.sin(i * 0.9) * 70, 60 + (i % 3) * 15, 0, 7); g.fill(); g.stroke(); } }),
  crumbsPink: sym((g) => { for (let i = 0; i < 26; i++) { g.fillStyle = i % 3 ? '#f28ab0' : '#e05a8a'; g.strokeStyle = INK; g.lineWidth = 5; g.save(); g.translate(256 + Math.cos(i * 2.4) * (40 + i * 7), 300 - Math.abs(Math.sin(i * 1.3)) * (60 + i * 6)); g.rotate(i); g.beginPath(); g.ellipse(0, 0, 16, 9, 0, 0, 7); g.fill(); g.stroke(); g.restore(); } }),
  crumbs: sym((g) => { for (let i = 0; i < 26; i++) { g.fillStyle = i % 3 ? '#e0a24a' : '#f6e2b8'; g.strokeStyle = INK; g.lineWidth = 5; g.save(); g.translate(256 + Math.cos(i * 2.4) * (40 + i * 7), 300 - Math.abs(Math.sin(i * 1.3)) * (60 + i * 6)); g.rotate(i); g.beginPath(); g.ellipse(0, 0, 18, 12, 0, 0, 7); g.fill(); g.stroke(); g.restore(); } }),
  bricks: sym((g) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#c8603e' : '#a8503a'; g.strokeStyle = INK; g.lineWidth = 6; g.save(); g.translate(256 + Math.cos(i * 2.1) * (50 + i * 10), 280 - Math.abs(Math.sin(i * 1.7)) * (60 + i * 8)); g.rotate(i * 0.7); g.fillRect(-30, -14, 60, 28); g.strokeRect(-30, -14, 60, 28); g.restore(); } }),
  wrappers: sym((g) => { for (let i = 0; i < 12; i++) { g.fillStyle = ['#e2453c', '#f2c14e', '#4c9be8', '#7b5ac9'][i % 4]; g.strokeStyle = INK; g.lineWidth = 6; g.save(); g.translate(256 + Math.cos(i * 2.6) * (60 + i * 12), 260 - Math.abs(Math.sin(i * 1.9)) * (70 + i * 9)); g.rotate(i); g.beginPath(); g.moveTo(-34, -18); g.lineTo(34, -12); g.lineTo(28, 18); g.lineTo(-30, 14); g.closePath(); g.fill(); g.stroke(); g.restore(); } }),
  exclaim: sym((g) => { g.fillStyle = '#ffd23f'; g.strokeStyle = INK; g.lineWidth = 18; g.beginPath(); g.moveTo(206, 60); g.lineTo(306, 60); g.lineTo(286, 330); g.lineTo(226, 330); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(256, 420, 46, 0, 7); g.fill(); g.stroke(); }),
  question: sym((g) => { g.font = `900 420px ${FONT}`; g.textAlign = 'center'; g.lineWidth = 22; g.strokeStyle = INK; g.strokeText('?', 256, 430); g.fillStyle = '#7fd1c7'; g.fillText('?', 256, 430); }),
  lines: sym((g) => { g.strokeStyle = INK; g.lineWidth = 16; for (let i = 0; i < 5; i++) { const a = (i / 4 - 0.5) * 1.4; g.beginPath(); g.moveTo(256 + Math.sin(a) * 150, 256 - Math.cos(a) * 150); g.lineTo(256 + Math.sin(a) * 230, 256 - Math.cos(a) * 230); g.stroke(); } }),
  ring: sym((g) => { g.strokeStyle = '#fff3b0'; for (let k = 0; k < 3; k++) { g.lineWidth = 16 - k * 4; g.globalAlpha = 1 - k * 0.3; g.beginPath(); g.arc(256, 256, 90 + k * 60, 0, 7); g.stroke(); } }),
  sweat: sym((g) => { for (const [x, y, s] of [[180, 200, 1], [330, 150, 0.8], [300, 330, 0.7]]) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#9fd4ff'; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.moveTo(0, -90); g.quadraticCurveTo(70, 10, 0, 60); g.quadraticCurveTo(-70, 10, 0, -90); g.fill(); g.stroke(); g.restore(); } }),
  confetti: sym((g) => { for (let i = 0; i < 70; i++) { g.fillStyle = ['#ff7aa8', '#f2c14e', '#7fd1c7', '#fff', '#86b6d9'][i % 5]; g.save(); g.translate(rnd() * 512, rnd() * 512); g.rotate(rnd() * 3); g.fillRect(-8, -14, 16, 28); g.restore(); } }),
  zzz: sym((g) => { g.font = `900 150px ${FONT}`; g.lineWidth = 14; g.strokeStyle = INK; g.fillStyle = '#e9f0ff'; g.strokeText('z', 120, 400); g.fillText('z', 120, 400); g.font = `900 110px ${FONT}`; g.strokeText('z', 260, 260); g.fillText('z', 260, 260); }),
  stars: sym((g) => { for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; g.save(); g.translate(256 + Math.cos(a) * 160, 256 + Math.sin(a) * 70); g.fillStyle = '#ffd23f'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); for (let k = 0; k < 10; k++) { const b = k / 10 * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 18 : 42; g.lineTo(Math.cos(b) * r, Math.sin(b) * r); } g.closePath(); g.fill(); g.stroke(); g.restore(); } }),
  goldstar: sym((g) => { g.translate(256, 256); g.fillStyle = '#ffd23f'; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); for (let k = 0; k < 10; k++) { const b = k / 10 * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 90 : 210; g.lineTo(Math.cos(b) * r, Math.sin(b) * r); } g.closePath(); g.fill(); g.stroke(); }),
  note: sym((g) => { g.fillStyle = '#ffe48a'; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.ellipse(200, 380, 70, 50, -0.4, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(262, 360); g.lineTo(262, 90); g.lineTo(380, 140); g.stroke(); }),
  shine: sym((g) => { g.strokeStyle = '#ffffff'; g.lineWidth = 18; for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4; g.beginPath(); g.moveTo(256 + Math.cos(a) * 40, 256 + Math.sin(a) * 40); g.lineTo(256 + Math.cos(a) * 200, 256 + Math.sin(a) * 200); g.stroke(); } }),
  smoke: sym((g) => { for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(235,235,245,.55)'; g.beginPath(); g.arc(256 + Math.sin(i) * 40, 420 - i * 80, 50 + i * 12, 0, 7); g.fill(); } }),
  paper: sym((g) => { for (let i = 0; i < 9; i++) { g.save(); g.translate(256 + Math.cos(i * 2.2) * (60 + i * 14), 260 - Math.abs(Math.sin(i * 1.6)) * (70 + i * 10)); g.rotate(i); g.fillStyle = '#fbf8ef'; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(-30, -22, 60, 44); g.strokeRect(-30, -22, 60, 44); g.strokeStyle = 'rgba(90,140,210,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-26, -6); g.lineTo(26, -6); g.moveTo(-26, 8); g.lineTo(26, 8); g.stroke(); g.restore(); } }),
};
const ADD = new Set(['glow', 'warm', 'shine', 'moon', 'ring']);
const fxPool = Array.from({ length: 70 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, fog: false, depthWrite: false })); m.renderOrder = 3; m.layers.set(NOINK); root.add(m); return m; });

// foreground framing props (story.js FOREGROUND), placed near a camera per shot
const fgs = {};
{ const b = new THREE.Group(); root.add(b); for (let i = 0; i < 5; i++) { const m = mesh(new THREE.IcosahedronGeometry(0.45 + (i % 2) * 0.2, 0), i % 2 ? '#4c8a5a' : '#5f9a4a', b); m.position.set(Math.cos(i * 1.3) * 0.5, 0.35 + (i % 3) * 0.2, Math.sin(i * 1.3) * 0.4); } for (let i = 0; i < 4; i++) sph(0.1, ['#e85a8a', '#f2c14e'][i % 2], b, Math.cos(i * 1.9) * 0.6, 0.75, Math.sin(i * 1.9) * 0.5); fgs.bush = b; }
{ const c = new THREE.Group(); root.add(c); cyl(0.09, 0.08, 0.2, '#e2453c', c, 0, 0.1, 0, 14); for (let i = 0; i < 6; i++) { const p = cyl(0.012, 0.012, 0.3, ['#f2c14e', '#4c9be8', '#4cae6a', '#e85a8a'][i % 4], c, Math.cos(i) * 0.04, 0.3, Math.sin(i) * 0.04, 6); p.rotation.z = (i - 2.5) * 0.12; } fgs.cup = c; }
{ const l = new THREE.Group(); root.add(l); cyl(0.08, 0.1, 4.2, '#3a3352', l, 0, 2.1, 0, 8); box(0.6, 0.06, 0.06, '#3a3352', l, 0.3, 4.15, 0); fgs.post = l; }
{ const f = new THREE.Group(); root.add(f); for (let i = 0; i < 6; i++) box(0.1, 0.9, 0.16, '#f4f1ea', f, 0, 0.45, i * 0.32); for (const y of [0.3, 0.7]) box(0.06, 0.08, 1.9, '#f4f1ea', f, 0.06, y, 0.8); fgs.fence = f; }
{ const k = new THREE.Group(); root.add(k); cyl(0.1, 0.09, 0.22, '#f4f1ea', k, 0, 0.11, 0, 14); const hd = mesh(new THREE.TorusGeometry(0.06, 0.018, 6, 12), '#f4f1ea', k); hd.position.set(0.12, 0.12, 0); cyl(0.09, 0.09, 0.01, '#6a4a3a', k, 0, 0.215, 0, 14); fgs.mug = k; }
Object.values(fgs).forEach((g) => (g.visible = false));

const SETS = { town, class: cls, kitchen: kit, study: st };
const api = {
  camera, setLight, fog,
  set(name) { curSet = name; for (const [k, g] of Object.entries(SETS)) g.visible = k === name;
    hole.visible = false; mess.visible = false; fDoor.rotation.y = 0; cupDoors.forEach((d) => (d.rotation.y = 0)); fridgeGlow.visible = false; pageGlow.material.opacity = 0;
    for (const e of Object.values(erasables)) { e.group.visible = true; e.paper.visible = false; } patches.forEach((p) => (p.visible = false)); bells.forEach((b) => (b.rotation.z = 0)); clockGlow.material.opacity = 0;
    api.clock(10.1); floorPaper.visible = false; Object.values(fgs).forEach((g) => (g.visible = false)); },
  fg(kind, pos, ry = 0) { const g = fgs[kind]; if (!g) return; g.visible = true; g.position.set(...pos); g.rotation.y = ry; },
  floorPaper(kind, k) { floorPaper.visible = true; floorPaper.material.map = pageTex(kind, k, 0); floorPaper.material.needsUpdate = true; },
  lampAt(p) { lampPos = p; },
  disc(dir) { discDir = dir; },
  frame(f = 0) { sky.position.copy(camera.position); stars.position.copy(camera.position); blades.rotation.z = f * 0.02; leaves.forEach((l, i) => (l.rotation.y = Math.sin(f * 0.04 + i) * 0.05)); },
  /** clock tower hands at hour h (decimal) */
  clock(h, glow = 0) { handH.rotation.z = -((h % 12) / 12) * Math.PI * 2; handM.rotation.z = -((h % 1)) * Math.PI * 2; clockGlow.material.opacity = glow; },
  hole(on) { hole.visible = on; },
  bells(k) { bells.forEach((b, i) => (b.rotation.z = Math.sin(k + i * 1.2) * 0.6 * Math.min(1, Math.abs(k) > 0 ? 1 : 0))); },
  /** erase a named thing: 0 whole, 1 gone (blank paper in its place) */
  erase(name, k) { const e = erasables[name]; if (!e) return; e.group.visible = k < 0.5; e.paper.visible = k >= 0.5; },
  patches(n) { patches.forEach((p, i) => (p.visible = i < n)); },
  page(kind, k, boil = 0) { rakaPage.material.map = pageTex(kind, k, boil); rakaPage.material.needsUpdate = true; },
  kitPage(kind, k, glow = 0, boil = 0) { kitPage.material.map = pageTex(kind, k, boil); kitPage.material.needsUpdate = true; pageGlow.material.opacity = glow; },
  fridge(k) { fDoor.rotation.y = k * 1.9; fridgeGlow.visible = k > 0.05; fridgeGlow.material.opacity = k * 0.5; },
  cupboards(k) { cupDoors.forEach((d, i) => (d.rotation.y = -k * (1.2 + (i % 2) * 0.5))); },
  mess(on) { mess.visible = on; },
  /** cards: {kind, pos, h, pose, flip, ry, roll, sq (vertical squash), hop (y offset), lit, shadow} */
  chars(list) {
    blobs.forEach((b) => (b.visible = false)); const e = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
    cards.forEach((m, i) => { const d = list[i]; if (!d) { m.visible = false; return; }
      m.visible = true; m.geometry = cardGeo(d.kind); const tex = cardTex(d.kind, d.pose || {}); m.material.map = tex; m.material.needsUpdate = true; m.customDepthMaterial.map = tex; m.customDepthMaterial.needsUpdate = true;
      m.material.color.setRGB(...(d.lit === false ? [1, 1, 1] : cardTint)); m.castShadow = d.castShadow !== false;
      const h = d.h, sq = d.sq ?? 1; m.position.set(d.pos[0], d.pos[1] + (d.hop || 0), d.pos[2]); m.scale.set(h * (d.flip ? -1 : 1) / Math.sqrt(sq), h * sq, 1); m.rotation.set(0, d.ry ?? e.y, d.roll || 0);
      const b = blobs[i]; const [cw, ch] = sizeOf(d.kind); if (b && d.shadow !== false) { b.visible = true; const sh = Math.max(0.4, 1 - (d.hop || 0) * 0.8 / Math.max(1, h / 2)); b.position.set(d.pos[0], (d.ground ?? d.pos[1]) + 0.03, d.pos[2]); b.scale.set(h * cw / ch * 0.5 * sh, h * 0.14 * sh, 1); } });
  },
  fx(list) { fxPool.forEach((m, i) => { const d = list[i]; if (!d) { m.visible = false; return; } m.visible = true; m.material.map = fxTex[d.kind]; m.material.blending = ADD.has(d.kind) ? THREE.AdditiveBlending : THREE.NormalBlending; m.material.opacity = d.o ?? 1; m.material.needsUpdate = true;
      m.position.set(...d.pos); m.scale.set(d.size * (d.ar || 1), d.size, 1); m.quaternion.copy(camera.quaternion); if (d.rot) m.rotateZ(d.rot); }); },
};
return api;
}
