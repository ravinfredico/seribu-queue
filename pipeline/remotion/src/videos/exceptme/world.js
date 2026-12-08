// "In This Town: Except Me" world, mromidev cartoon-3d-short look: toon-shaded 3D sets with painted canvas textures and
// the ink pass, flat 2D character cards on NOINK. Sets sit far apart, only the active one is visible:
//   street (x 0)     Raka's too-tidy street: houses with plinths, sills, chimneys, hinged front doors (they open, they
//                    slam), picket fences, Raka's porch, Mrs. Okafor's garden full of holes, lamps, trees, the town gate,
//                    the new family's moving truck
//   bakery (x 1000)  the bakery: counter, bread shelves, glowing oven, the grinding wheel for the giant bread knife
//   home   (x 2000)  Raka's new house: front door with far too many locks, the bored mirror, fridge, moving boxes
//   square (x 3000)  the town square: the long picnic table with its knives (they lower), the 25-candle cake, town hall,
//                    fountain, the hardware stall, bunting
//   desert (x 4000)  the "You see," rattlesnakes: sand, cacti, rocks, mesas
import * as THREE from 'three';
import { NOINK } from './ink';
import { drawCard, CARD_SIZE, PROPS } from './cast';

const FONT = 'DejaVu Sans, Arial, sans-serif';
const INK = '#241726';
export const ST = 0, BK = 1000, HM = 2000, SQ = 3000, DS = 4000;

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
function unlit(tex, w, h, parent, x, y, z, ry = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m; }
function decal(tex, w, h, parent, x, y, z, ry = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon('#ffffff', { map: tex, transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; parent.add(m); return m; }
// painted textures: a few flat colour fields + thin painted seams (textures.md)
const planks = (base, seam, rep) => canvasTex(512, 512, (g) => { g.fillStyle = base; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(0,0,0,${0.03 + (i % 3) * 0.025})`; g.fillRect(0, i * 64, 512, 64); g.fillStyle = seam; g.fillRect(0, i * 64, 512, 4); g.fillRect(((i * 197) % 400) + 40, i * 64, 4, 64); } }, rep);
const tiles = (base, seam, rep) => canvasTex(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.fillStyle = seam; for (let i = 0; i < 4; i++) { g.fillRect(0, i * 64, 256, 4); g.fillRect(i * 64, 0, 4, 256); } g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 16; i++) g.fillRect((i % 4) * 64 + 10, Math.floor(i / 4) * 64 + 10, 18, 6); }, rep);
const stripes = (a, b, rep) => canvasTex(256, 256, (g) => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = b; for (let i = 0; i < 8; i += 2) g.fillRect(i * 32, 0, 32, 256); g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(0, 200, 256, 56); }, rep);
const bricks = (base, seam, rep) => canvasTex(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.fillStyle = seam; for (let r = 0; r < 8; r++) { g.fillRect(0, r * 32, 256, 3); for (let c = 0; c < 4; c++) g.fillRect(c * 64 + (r % 2) * 32, r * 32, 3, 32); } for (let i = 0; i < 20; i++) { g.fillStyle = `rgba(0,0,0,${0.04 + rnd() * 0.05})`; g.fillRect(((i * 61) % 4) * 64 + ((i % 2) * 32), (i % 8) * 32 + 3, 61, 29); } }, rep);
const plaster = (base, rep) => canvasTex(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},.035)`; g.beginPath(); g.ellipse(rnd() * 256, rnd() * 256, 20 + rnd() * 40, 10 + rnd() * 20, rnd() * 3, 0, 7); g.fill(); } }, rep);
const grass = (base, rep) => canvasTex(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${i % 3 ? '20,60,20' : '255,255,200'},${0.08 + rnd() * 0.08})`; g.lineWidth = 3; const x = rnd() * 256, y = rnd() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 6 - 3, y - 8 - rnd() * 8); g.stroke(); } }, rep);
const sand = (rep) => canvasTex(256, 256, (g) => { g.fillStyle = '#e9c68a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(150,100,50,.18)'; g.lineWidth = 4; g.beginPath(); const y = i * 19 + rnd() * 6; g.moveTo(0, y); for (let x = 0; x <= 256; x += 32) g.quadraticCurveTo(x + 16, y + (rnd() * 10 - 5), x + 32, y); g.stroke(); } for (let i = 0; i < 80; i++) { g.fillStyle = 'rgba(120,80,40,.2)'; g.fillRect(rnd() * 256, rnd() * 256, 3, 3); } }, rep);
const dayView = canvasTex(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#6fa8e6'); gr.addColorStop(1, '#d8e8f4'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { const h = 140 + (i * 53) % 120, x = i * 66; g.fillStyle = ['#e8a25a', '#86b6d9', '#f2d06b', '#9fcf8a'][i % 4]; g.fillRect(x, 512 - h, 58, h); g.fillStyle = '#b54b4b'; g.beginPath(); g.moveTo(x - 6, 512 - h); g.lineTo(x + 29, 512 - h - 40); g.lineTo(x + 64, 512 - h); g.fill(); } g.fillStyle = '#4c8a5a'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(40 + i * 90, 470, 40, 0, 7); g.fill(); } });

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
const sunTex = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(0.35, 'rgba(255,236,170,1)'); gr.addColorStop(0.5, 'rgba(255,210,120,.5)'); gr.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const skyDisc = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: moonTex, transparent: true, fog: false, depthWrite: false })); skyDisc.material.color.setScalar(1.3); skyDisc.layers.set(NOINK); root.add(skyDisc);
const sun = new THREE.DirectionalLight(0xffffff, 2.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
const sc = sun.shadow.camera; sc.left = -22; sc.right = 22; sc.top = 22; sc.bottom = -22; sc.near = 1; sc.far = 220; root.add(sun); root.add(sun.target);
const hemi = new THREE.HemisphereLight(0xbfd8ff, 0x6a5a7a, 1.1); root.add(hemi);
const lamp = new THREE.PointLight(0xffb35a, 0, 14, 1.6); root.add(lamp);
const fog = new THREE.Fog(0xb8d0ec, 40, 520);
// day: clear and saturated; dusk: golden key + violet shade (creepy-cosy); night: moonlit blue with warm windows;
// memory: the warm replay grade for the reveal; interiors warm.
const LIGHTS = {
  day: { top: '#3e7fd2', hor: '#b8d0ec', sun: '#fff2dc', si: 2.3, sky: '#bfd8ff', gnd: '#7a8a5a', hi: 1.05, dir: [35, 45, 30], card: [1, 0.98, 0.95], stars: false, lamp: 0, disc: 'sun' },
  dusk: { top: '#5a5aa8', hor: '#ffb27a', sun: '#ffb36b', si: 2.2, sky: '#a8a0e0', gnd: '#6a4a6a', hi: 0.95, dir: [-60, 14, -30], card: [1, 0.9, 0.82], stars: false, lamp: 8, disc: 'sun' },
  night: { top: '#141a44', hor: '#3a4a8a', sun: '#9fb2ff', si: 1.2, sky: '#6a78c8', gnd: '#2a2440', hi: 0.9, dir: [-30, 60, 40], card: [0.74, 0.78, 0.98], stars: true, lamp: 10, disc: 'moon' },
  memory: { top: '#6a62b8', hor: '#ffc98a', sun: '#ffcf9a', si: 2.1, sky: '#ffe0c0', gnd: '#c08a5a', hi: 1.2, dir: [-40, 30, 40], card: [1, 0.93, 0.84], stars: false, lamp: 6, disc: 'sun' },
  bakery: { top: '#3e7fd2', hor: '#b8d0ec', sun: '#ffe2b8', si: 1.9, sky: '#ffe8c8', gnd: '#8a6a5a', hi: 1.2, dir: [20, 50, 60], card: [1, 0.96, 0.9], stars: false, lamp: 26, disc: null },
  home: { top: '#3e7fd2', hor: '#b8d0ec', sun: '#fff0d8', si: 1.8, sky: '#fff0e0', gnd: '#8a6a5a', hi: 1.25, dir: [30, 50, 50], card: [1, 0.97, 0.93], stars: false, lamp: 12, disc: null },
  homeDusk: { top: '#5a5aa8', hor: '#ffb27a', sun: '#ffb36b', si: 1.6, sky: '#c8b0e0', gnd: '#6a4a6a', hi: 1.0, dir: [-30, 30, 50], card: [1, 0.9, 0.84], stars: false, lamp: 18, disc: null },
  desert: { top: '#2f7ad6', hor: '#ffe2b0', sun: '#fff0c8', si: 2.6, sky: '#cfe4ff', gnd: '#c08a5a', hi: 1.0, dir: [30, 55, 25], card: [1, 0.98, 0.92], stars: false, lamp: 0, disc: 'sun' },
};
let cardTint = LIGHTS.day.card;
let lampPos = [0, 2.5, 0];
let discDir = [-200, 160, -500];
function setLight(name, focusPt) {
  const L = LIGHTS[name]; cardTint = L.card; skyU.top.value.set(L.top); skyU.hor.value.set(L.hor);
  sun.color.set(L.sun); sun.intensity = L.si; hemi.color.set(L.sky); hemi.groundColor.set(L.gnd); hemi.intensity = L.hi;
  fog.color.set(L.hor); fog.near = 40; fog.far = 520;
  sun.position.set(L.dir[0] + focusPt[0], L.dir[1] + focusPt[1], L.dir[2] + focusPt[2]); sun.target.position.set(...focusPt); sun.target.updateMatrixWorld();
  stars.visible = L.stars; lamp.intensity = L.lamp; lamp.position.set(...lampPos);
  winMat.color.copy(name === 'day' || name === 'desert' ? winDay : winNight);
  skyDisc.visible = !!L.disc && curSet !== 'bakery' && curSet !== 'home';
  if (skyDisc.visible) { skyDisc.material.map = L.disc === 'sun' ? sunTex : moonTex; skyDisc.material.color.setScalar(L.disc === 'sun' ? 1.6 : 1.3); const s = L.disc === 'sun' ? 140 : 60;
    skyDisc.position.set(camera.position.x + discDir[0], camera.position.y + discDir[1], camera.position.z + discDir[2]); skyDisc.scale.setScalar(s); skyDisc.quaternion.copy(camera.quaternion); }
}
let curSet = 'street';

// ---------- shared bits
const winDay = new THREE.Color('#8fc4ec'), winNight = new THREE.Color('#ffd27a').multiplyScalar(1.15);
const winMat = new THREE.MeshBasicMaterial({ color: winDay.clone() });
const darkWin = toon('#2d3560');
const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff1b8').multiplyScalar(2.2) });
const HOUSE_C = ['#e8a25a', '#86b6d9', '#f2d06b', '#9fcf8a', '#e89aa8', '#c9a0e0', '#f2b48a'];
const ROOF_C = ['#b54b4b', '#5b5fa8', '#c95c3c', '#4c7a5a', '#8a4a6a'];
const DOOR_C = ['#c0353a', '#2f5f8a', '#3f7a4a', '#7a4a8a', '#d9853a'];
function tree(parent, x, z, s = 1, col = '#5f9a4a') { cyl(0.14 * s, 0.18 * s, 1.8 * s, '#7a5a3a', parent, x, 0.9 * s, z, 8); const t = mesh(new THREE.IcosahedronGeometry(1.2 * s, 0), col, parent); t.position.set(x, 2.6 * s, z); t.scale.set(1, 1.15, 1); const t2 = mesh(new THREE.IcosahedronGeometry(0.8 * s, 0), col, parent); t2.position.set(x + 0.5 * s, 3.3 * s, z + 0.2); }
function lampPost(parent, x, z, side) { cyl(0.08, 0.1, 4.2, '#3a3352', parent, x, 2.1, z, 8); box(0.9, 0.08, 0.08, '#3a3352', parent, x - side * 0.4, 4.15, z); const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), bulbMat); b.position.set(x - side * 0.8, 3.95, z); b.layers.set(NOINK); parent.add(b); }
const doors = []; // street front doors: { pivot, home: [x, z] }
function house(parent, x, z, side, i, w = 6, h = 5 + (i % 3) * 1.2) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; parent.add(g);
  const c = HOUSE_C[i % HOUSE_C.length];
  box(w, h, 5, '#ffffff', g, 0, h / 2, 0, { map: plaster(c, [2, 2]) });
  box(w + 0.2, 0.5, 5.2, '#6a6480', g, 0, 0.25, 0);
  box(w + 0.4, 0.25, 5.4, '#f4ead8', g, 0, h + 0.1, 0);
  const roof = mesh(new THREE.CylinderGeometry(0.01, 3.9, 2.4, 4, 1), ROOF_C[i % ROOF_C.length], g); roof.position.set(0, h + 1.4, 0); roof.rotation.y = Math.PI / 4; roof.scale.set(w / 5.2, 1, 1);
  box(0.7, 1.8, 0.7, '#b07a5a', g, w * 0.28, h + 1.6, -1); box(0.85, 0.2, 0.85, '#6a4a3a', g, w * 0.28, h + 2.5, -1);
  // dark doorway behind a hinged door (the door swings open on its left hinge)
  box(1.3, 2.2, 0.06, '#1d1626', g, 0, 1.1, 2.51);
  const pivot = new THREE.Group(); pivot.position.set(-0.6, 0, 2.56); g.add(pivot);
  box(1.2, 2.1, 0.12, DOOR_C[i % DOOR_C.length], pivot, 0.6, 1.05, 0); sph(0.06, '#f2c14e', pivot, 1.0, 1.05, 0.08);
  box(1.7, 0.2, 0.6, '#d8d0c4', g, 0, 0.1, 2.85); box(1.6, 0.14, 0.3, '#f4ead8', g, 0, 2.3, 2.62);
  doors.push({ pivot });
  for (const [wx, wy] of [[-w * 0.3, h * 0.42], [w * 0.3, h * 0.42], [-w * 0.3, h * 0.78], [w * 0.3, h * 0.78]]) {
    if (wy > h - 0.6) continue; const lit = (i * 7 + Math.round(wx * 3) + Math.round(wy)) % 4 !== 0;
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.1), lit ? winMat : darkWin); m.position.set(wx, wy, 2.52); g.add(m);
    box(1.15, 0.14, 0.3, '#f4ead8', g, wx, wy - 0.62, 2.6); box(1.1, 0.12, 0.2, '#f4ead8', g, wx, wy + 0.62, 2.58);
    box(0.08, 1.1, 0.14, '#f4ead8', g, wx, wy, 2.56);
  }
  return g;
}
// picket fence along z (instanced), with a gate gap every house
function fence(parent, x, z0, z1, gaps, col = '#f4f1ea') {
  const zs = []; for (let z = z0; z > z1; z -= 0.32) if (!gaps.some((gz) => Math.abs(z - gz) < 0.9)) zs.push(z);
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.9, 0.16), toon(col), zs.length); im.castShadow = im.receiveShadow = true;
  const mm = new THREE.Matrix4(); zs.forEach((z, i) => { mm.makeTranslation(x, 0.45, z); im.setMatrixAt(i, mm); }); parent.add(im);
  for (const y of [0.3, 0.7]) box(0.06, 0.08, z0 - z1, col, parent, x + 0.06, y, (z0 + z1) / 2);
}

// ---------- STREET (x 0): road along -z, houses at x = +-12, fronts at +-9.5
const street = new THREE.Group(); root.add(street);
box(220, 0.2, 220, '#ffffff', street, 0, -0.1, -40, { map: grass('#7fb85a', [60, 60]) });
box(7, 0.22, 130, '#ffffff', street, 0, -0.08, -40, { map: canvasTex(256, 512, (g) => { g.fillStyle = '#6e6a86'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#f2ead8'; for (let i = 0; i < 4; i++) g.fillRect(122, i * 128 + 20, 12, 70); g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 30; i++) g.fillRect(rnd() * 256, rnd() * 512, 30, 4); }, [1, 12]) });
for (const s of [-1, 1]) { box(1.6, 0.18, 130, '#ffffff', street, s * 4.3, 0.0, -40, { map: tiles('#cfc8d8', '#aaa2b8', [1, 80]) }); box(0.25, 0.3, 130, '#b8b2c8', street, s * 3.5, 0.05, -40); }
const HZ = [4, -6, -16, -26, -36, -46, -56, -66];
HZ.forEach((z, i) => { house(street, -12, z, -1, i); house(street, 12, z - 3, 1, i + 3); });
// doors[0..7] are the left houses (Raka's is doors[0], z 4), doors[8..15] the right ones (Mrs. Okafor's is doors[9], z -9)
fence(street, -5.2, 12, -72, HZ); fence(street, 5.2, 12, -72, HZ.map((z) => z - 3));
// paths from the gates to the doors
HZ.forEach((z) => { box(4.4, 0.04, 1.2, '#ffffff', street, -7.3, 0.03, z, { map: tiles('#d8c8b0', '#b8a890', [3, 1]) }); box(4.4, 0.04, 1.2, '#ffffff', street, 7.3, 0.03, z - 3, { map: tiles('#d8c8b0', '#b8a890', [3, 1]) }); });
// Raka's porch (left house at z 4): deck, steps, rail, lamp, doormat
box(2.6, 0.4, 3.2, '#ffffff', street, -8.6, 0.2, 4, { map: planks('#b07a46', '#7a4a2a', [1, 2]) });
box(0.6, 0.2, 1.6, '#b07a46', street, -7.0, 0.1, 4);
for (const dz of [-1.5, 1.5]) { box(0.12, 1.0, 0.12, '#f4ead8', street, -7.4, 0.9, 4 + dz); }
const porchBulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), bulbMat); porchBulb.position.set(-9.3, 2.5, 5.1); porchBulb.layers.set(NOINK); street.add(porchBulb);
box(0.9, 0.03, 0.6, '#c0353a', street, -8.2, 0.42, 4);
const porchCass = new THREE.Group(); porchCass.position.set(-8.0, 0.42, 3.0); street.add(porchCass);
cyl(0.34, 0.3, 0.2, '#d9573a', porchCass, 0, 0.1, 0, 24); cyl(0.33, 0.33, 0.06, '#f08a5a', porchCass, 0, 0.23, 0, 24); sph(0.07, '#c4462e', porchCass, 0, 0.29, 0);
porchCass.visible = false;
// Mrs. Okafor's garden (right house at z -9): fresh holes with dirt mounds, a wheelbarrow, no tulips
const holes = new THREE.Group(); street.add(holes);
for (let i = 0; i < 7; i++) { const x = 6.4 + (i % 3) * 1.0 + (i > 2 ? 0.4 : 0), z = -6.2 - Math.floor(i / 2) * 1.4 - (i % 2) * 0.5;
  const h = new THREE.Mesh(new THREE.CircleGeometry(0.36, 20), toon('#2a1a14')); h.rotation.x = -Math.PI / 2; h.position.set(x, 0.02, z); holes.add(h);
  sph(0.32, '#7a4e32', holes, x + 0.5, 0.05, z + 0.25, 1.2, 0.45, 1); }
const wb = new THREE.Group(); wb.position.set(8.4, 0, -12.4); wb.rotation.y = 0.6; street.add(wb);
box(1.0, 0.35, 0.6, '#3f7a4a', wb, 0, 0.55, 0); cyl(0.2, 0.2, 0.08, '#2a2440', wb, 0.55, 0.2, 0, 14).rotation.x = Math.PI / 2;
for (const s of [-1, 1]) box(0.9, 0.06, 0.06, '#7a5a3a', wb, -0.7, 0.55, s * 0.22);
const seedPack = decal(canvasTex(128, 180, (g) => { g.fillStyle = '#fff6e8'; g.fillRect(0, 0, 128, 180); g.fillStyle = '#e85a8a'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(34 + i * 30, 80, 18, 0, 7); g.fill(); g.fillStyle = '#4c8a5a'; g.fillRect(32 + i * 30, 96, 5, 50); g.fillStyle = '#e85a8a'; } g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, 120, 172); }), 0.32, 0.45, street, 7.0, 0.2, -11.0); seedPack.rotation.x = -1.2; // unopened tulip seeds
// lamps and trees along the sidewalks, flower pots
for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = 8 - i * 9 + (s > 0 ? 4 : 0); if ((i + (s > 0 ? 1 : 0)) % 2 === 0) lampPost(street, s * 4.6, z, s); else tree(street, s * 4.6, z, 0.95, i % 2 ? '#4c8a5a' : '#5f9a4a'); }
for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, z = 6 - i * 7; cyl(0.25, 0.2, 0.4, '#c95c3c', street, s * 5.6, 0.2, z, 12); sph(0.3, ['#e85a8a', '#f2c14e', '#a86fd0'][i % 3], street, s * 5.6, 0.55, z, 1, 0.7, 1); }
// bins and a mailbox for density
for (const z of [1, -19, -39]) { box(0.6, 0.9, 0.6, '#3f6a5a', street, -5.7, 0.45, z); box(0.66, 0.08, 0.66, '#2f5a4a', street, -5.7, 0.92, z); }
const mbox = new THREE.Group(); mbox.position.set(-5.7, 0, 10.5); street.add(mbox); cyl(0.05, 0.05, 1.1, '#3a3352', mbox, 0, 0.55, 0, 6); box(0.4, 0.35, 0.6, '#2f5f8a', mbox, 0, 1.2, 0); box(0.04, 0.2, 0.04, '#c0353a', mbox, 0.22, 1.35, 0.2);
// the town gate at the end of the street, hills beyond
const gate = new THREE.Group(); gate.position.set(0, 0, -80); street.add(gate);
for (const s of [-1, 1]) { box(1.2, 6, 1.2, '#ffffff', gate, s * 5, 3, 0, { map: bricks('#e8d6c0', '#c4ab8f', [1, 3]) }); box(1.5, 0.4, 1.5, '#f4ead8', gate, s * 5, 6.2, 0); sph(0.4, '#f2c14e', gate, s * 5, 6.7, 0); }
const arch = mesh(new THREE.TorusGeometry(5, 0.35, 10, 30, Math.PI), '#c95c3c', gate); arch.position.set(0, 6, 0);
for (let i = 0; i < 7; i++) { const h = mesh(new THREE.SphereGeometry(30 + rnd() * 20, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#6a9a6a', street); h.position.set(-140 + i * 45, -2, -170 - rnd() * 40); h.scale.y = 0.45; }
// the new family's moving truck (line 29) at the right house across from Raka's
const truck = new THREE.Group(); truck.position.set(2.0, 0, -21); street.add(truck);
box(2.4, 2.6, 5.2, '#f4f1ea', truck, 0, 1.75, -0.6); box(2.3, 1.8, 1.8, '#f6b8c8', truck, 0, 1.25, 2.9); box(2.0, 0.8, 0.1, '#bfe7ff', truck, 0, 1.6, 3.82);
for (const [x, z] of [[-1.15, 2.6], [1.15, 2.6], [-1.15, -2.2], [1.15, -2.2]]) { const w = cyl(0.42, 0.42, 0.3, '#2a2440', truck, x, 0.42, z, 16); w.rotation.z = Math.PI / 2; }
decal(canvasTex(256, 128, (g) => { g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#f6b8c8'; g.beginPath(); g.moveTo(128, 100); g.bezierCurveTo(60, 60, 80, 10, 128, 36); g.bezierCurveTo(176, 10, 196, 60, 128, 100); g.fill(); }), 2.4, 1.2, truck, -1.22, 2.0, -0.6, -Math.PI / 2);
for (let i = 0; i < 3; i++) box(0.8, 0.6, 0.8, '#c9925a', street, 4.2 + (i % 2) * 0.7, 0.3 + Math.floor(i / 2) * 0.6, -23 + i * 0.4);

// ---------- BAKERY (x 1000)
const bakery = new THREE.Group(); bakery.position.set(BK, 0, 0); root.add(bakery);
box(12, 0.2, 9, '#ffffff', bakery, 0, -0.1, 0, { map: tiles('#e8c9a0', '#c8a880', [6, 5]) });
box(12, 4.6, 0.2, '#ffffff', bakery, 0, 2.3, -3.2, { map: bricks('#f0d4b0', '#c9a67e', [6, 2]) });
box(0.2, 4.6, 9, '#ffffff', bakery, -6, 2.3, 1, { map: stripes('#f2e2c4', '#ead8b8', [4, 2]) });
const ovenG = new THREE.Group(); ovenG.position.set(3.8, 0, -2.4); bakery.add(ovenG);
box(2.6, 3.4, 1.2, '#ffffff', ovenG, 0, 1.7, 0, { map: bricks('#b5603c', '#8a4a2a', [2, 3]) });
const mouthMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff9a3a').multiplyScalar(1.8) });
const om = new THREE.Mesh(new THREE.CircleGeometry(0.6, 24, 0, Math.PI), mouthMat); om.position.set(0, 1.3, 0.61); ovenG.add(om); const om2 = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.4), mouthMat); om2.position.set(0, 1.1, 0.61); ovenG.add(om2);
for (const y of [1.5, 2.4, 3.3]) { box(4.2, 0.1, 0.5, '#8a5a3a', bakery, -2.8, y, -2.9); for (let i = 0; i < 6; i++) { const b = mesh(new THREE.CapsuleGeometry(0.15, 0.34, 4, 10), i % 2 ? '#d9954a' : '#e6a85a', bakery); b.rotation.z = Math.PI / 2; b.position.set(-4.5 + i * 0.68, y + 0.2, -2.9); } }
// counter across the room, pastries in a glass case
box(6, 1.0, 1.1, '#ffffff', bakery, 0, 0.5, 0.2, { map: planks('#c98f5a', '#8a5a3a', [3, 1]) }); box(6.2, 0.1, 1.2, '#f4ead8', bakery, 0, 1.05, 0.2);
const glass = new THREE.Mesh(new THREE.BoxGeometry(2, 0.6, 0.9), new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.25 })); glass.position.set(1.8, 1.4, 0.2); bakery.add(glass);
for (let i = 0; i < 5; i++) sph(0.14, ['#f2c14e', '#e85a8a', '#c98f5a'][i % 3], bakery, 1.1 + i * 0.35, 1.2, 0.2, 1, 0.6, 1);
// the grinding wheel on the counter (it spins while the baker sharpens)
const wheel = new THREE.Group(); wheel.position.set(-1.6, 1.1, 0.2); bakery.add(wheel);
box(0.8, 0.2, 0.5, '#5a5f78', wheel, 0, 0.1, 0); for (const s of [-1, 1]) box(0.08, 0.6, 0.08, '#3a3352', wheel, s * 0.3, 0.45, 0);
const stone = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.18, 28), '#9a948a', wheel); stone.rotation.z = Math.PI / 2; stone.position.set(0, 0.72, 0);
const stoneMark = box(0.2, 0.05, 0.1, '#6a645a', stone, 0, 0.1, 0.4);
for (let i = 0; i < 3; i++) { const s = mesh(new THREE.CylinderGeometry(0.35, 0.4, 0.8, 10), '#e8dcc4', bakery); s.position.set(-5.2 + i * 0.6, 0.4, 2.2 + (i % 2) * 0.4); }
const bwin = unlit(dayView, 2.4, 1.6, bakery, -6 + 0.12, 2.5, 0.8, Math.PI / 2); bwin.material.transparent = false;
for (let i = 0; i < 4; i++) { const p = cyl(0.25, 0.25, 0.04, '#9aa0b0', bakery, -3.2 + i * 0.7, 3.9, -2.95, 18); p.rotation.x = Math.PI / 2; }

// ---------- HOME (x 2000): Raka's front hall + kitchen, still full of moving boxes
const home = new THREE.Group(); home.position.set(HM, 0, 0); root.add(home);
box(12, 0.2, 9, '#ffffff', home, 0, -0.1, 0, { map: planks('#c49a6a', '#8a6a44', [4, 3]) });
box(12, 4.4, 0.2, '#ffffff', home, 0, 2.2, -3.2, { map: stripes('#a8c8b8', '#9cbcac', [6, 2]) });
box(0.2, 4.4, 9, '#ffffff', home, -6, 2.2, 1, { map: stripes('#a8c8b8', '#9cbcac', [4, 2]) });
box(12, 0.3, 0.25, '#f4ead8', home, 0, 0.15, -3.05);
// front door with far too many locks (and a chain); the door can rattle
const hDoor = new THREE.Group(); hDoor.position.set(-3.2, 0, -3.05); home.add(hDoor);
box(1.6, 2.6, 0.12, '#f4ead8', hDoor, 0, 1.3, -0.02); box(1.3, 2.3, 0.12, '#2f5f8a', hDoor, 0, 1.15, 0.04);
const locks = []; for (let i = 0; i < 7; i++) { const l = box(0.22, 0.14, 0.1, i % 2 ? '#f2c14e' : '#c9ccd2', hDoor, 0.42, 0.5 + i * 0.27, 0.14); locks.push(l); }
for (let i = 0; i < 6; i++) { const c = mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 10), '#c9ccd2', hDoor); c.position.set(0.0 + i * 0.07, 1.6 - Math.sin(i / 5 * Math.PI) * 0.1, 0.16); }
sph(0.06, '#f2c14e', hDoor, 0.45, 1.15, 0.14);
// the mirror (Raka's reflection is a card face drawn onto the glass)
const mirror = new THREE.Group(); mirror.position.set(1.6, 1.75, -3.05); home.add(mirror);
box(1.25, 1.6, 0.1, '#c98f5a', mirror, 0, 0, 0);
const mirrorTex = document.createElement('canvas'); mirrorTex.width = 400; mirrorTex.height = 512;
const mirrorMap = new THREE.CanvasTexture(mirrorTex); mirrorMap.colorSpace = THREE.SRGBColorSpace;
const mglass = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.4), new THREE.MeshBasicMaterial({ map: mirrorMap })); mglass.position.z = 0.06; mglass.layers.set(NOINK); mirror.add(mglass);
let mirrorState = '';
function drawMirror(expr) { const g = mirrorTex.getContext('2d'); const gr = g.createLinearGradient(0, 0, 400, 512); gr.addColorStop(0, '#d8eef4'); gr.addColorStop(1, '#a8cbd8'); g.fillStyle = gr; g.fillRect(0, 0, 400, 512);
  if (expr) { const h = document.createElement('canvas'); h.width = 400; h.height = 400; drawCard(h, 'head', { who: 'raka', expr }); g.save(); g.translate(400, 0); g.scale(-1, 1); g.drawImage(h, 10, 90, 380, 380); g.restore(); }
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(40, 0); g.lineTo(110, 0); g.lineTo(20, 140); g.lineTo(0, 140); g.fill(); mirrorMap.needsUpdate = true; }
drawMirror('');
// kitchen side: fridge, counter, kettle, table, moving boxes, coat rack, rug, window
box(1.1, 2.3, 0.9, '#e8eef4', home, 4.6, 1.15, -2.6); box(0.06, 0.6, 0.06, '#9aa0b0', home, 4.15, 1.6, -2.12);
box(2.6, 1.0, 0.8, '#ffffff', home, 2.6, 0.5, -2.7, { map: planks('#d9a46a', '#a87046', [2, 1]) }); box(2.7, 0.08, 0.9, '#5a6a8a', home, 2.6, 1.04, -2.7);
cyl(0.16, 0.18, 0.3, '#e36f4c', home, 2.2, 1.23, -2.7, 14);
box(1.6, 0.08, 1.0, '#d98f4a', home, 3.2, 0.85, 0.6); for (const [x, z] of [[2.5, 0.2], [3.9, 0.2], [2.5, 1.0], [3.9, 1.0]]) box(0.08, 0.85, 0.08, '#a8653a', home, x, 0.42, z);
const boxes = [[-5, 0.4, -1.8, 0.9], [-5.1, 1.15, -1.8, 0.7], [-4.2, 0.35, -2.4, 0.7], [-5.2, 0.35, 0.4, 0.8], [5.2, 0.35, 1.2, 0.7], [5.0, 0.95, 1.2, 0.55]];
boxes.forEach(([x, y, z, s], i) => { box(s, s * 0.85, s, '#c9925a', home, x, y, z).rotation.y = i * 0.3; box(s * 0.2, 0.02, s * 1.01, '#e8d6a0', home, x, y + s * 0.43, z).rotation.y = i * 0.3; });
cyl(0.05, 0.06, 1.9, '#7a4a2a', home, -1.6, 0.95, -2.7, 8); sph(0.25, '#c0353a', home, -1.5, 1.7, -2.6, 1, 1.3, 0.6);
box(3.4, 0.03, 2.0, '#ffffff', home, -1.0, 0.02, -0.2, { map: stripes('#e36f4c', '#f2a33a', [3, 1]) });
const hwin = unlit(dayView, 1.6, 1.4, home, -6 + 0.12, 2.3, -0.6, Math.PI / 2); hwin.material.transparent = false;
const doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.4), new THREE.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); doorGlow.position.set(-3.2, 1.2, -2.9); doorGlow.layers.set(NOINK); home.add(doorGlow);

// ---------- SQUARE (x 3000): the picnic, the party, the hardware stall
const square = new THREE.Group(); square.position.set(SQ, 0, 0); root.add(square);
box(80, 0.2, 80, '#ffffff', square, 0, -0.1, -10, { map: tiles('#d8c8b0', '#b8a890', [40, 40]) });
const hall = new THREE.Group(); hall.position.set(0, 0, -18); square.add(hall);
box(18, 9, 4, '#ffffff', hall, 0, 4.5, 0, { map: plaster('#f2e2c4', [4, 3]) });
for (let i = 0; i < 6; i++) cyl(0.35, 0.4, 6.5, '#f4f1ea', hall, -6.25 + i * 2.5, 3.25, 2.4, 14);
box(18.6, 0.7, 5, '#f4ead8', hall, 0, 6.8, 0.4); const ped = mesh(new THREE.CylinderGeometry(0.01, 4.2, 2.6, 3, 1), '#c95c3c', hall); ped.position.set(0, 8.2, 0.8); ped.rotation.y = Math.PI / 2; ped.scale.set(1, 1, 2.4);
const hallClock = cyl(1, 1, 0.2, '#fffaf0', hall, 0, 8.0, 2.2, 30); hallClock.rotation.x = Math.PI / 2;
box(0.1, 0.8, 0.05, INK, hall, 0, 8.25, 2.32); box(0.55, 0.1, 0.05, INK, hall, 0.25, 8.0, 2.32);
for (const s of [-1]) { house(square, s * 24, -8, -s, 5, 7, 6.5); house(square, s * 24, 2, -s, 1, 7, 5.2); }
doors.length = 16; // the square's houses are scenery only (their doors are never animated)
const fount = new THREE.Group(); fount.position.set(0, 0, -10); square.add(fount);
cyl(2.4, 2.6, 0.7, '#c9c2d8', fount, 0, 0.35, 0, 30); const water = cyl(2.2, 2.2, 0.05, '#7fc8e8', fount, 0, 0.66, 0, 30); void water; cyl(0.3, 0.4, 1.8, '#c9c2d8', fount, 0, 1.3, 0, 14); cyl(1.0, 0.6, 0.3, '#c9c2d8', fount, 0, 2.2, 0, 20);
for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; tree(square, Math.cos(a) * 13, -6 + Math.sin(a) * 6 - 6, 1.1, i % 2 ? '#4c8a5a' : '#5f9a4a'); }
for (const s of [-1, 1]) for (let i = 0; i < 3; i++) lampPost(square, s * 13, 6 - i * 8, -s);
const bunt = new THREE.Group(); bunt.position.set(0, 0, -3); square.add(bunt);
for (let r = 0; r < 2; r++) for (let i = 0; i < 26; i++) { const x = -13 + i, y = 6.2 - Math.sin((i / 25) * Math.PI) * 1.2 - r * 0.3; const f = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.5, 3), toon(['#ff5c8a', '#f2c14e', '#7fd1c7', '#86b6d9'][(i + r) % 4])); f.rotation.x = Math.PI; f.position.set(x, y, r * 5); bunt.add(f); }
// the long picnic table: cloth, plates, cups, the salt, and the knives (InstancedMesh, upright -> flat)
const TABLE_X0 = -10, TABLE_X1 = 10;
box(TABLE_X1 - TABLE_X0, 0.08, 1.4, '#ffffff', square, 0, 0.86, 0, { map: canvasTex(256, 256, (g) => { g.fillStyle = '#fbf6ee'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(217,67,58,.55)'; for (let i = 0; i < 8; i += 2) { g.fillRect(i * 32, 0, 32, 256); g.fillRect(0, i * 32, 256, 32); } }, [10, 1]) });
for (let x = TABLE_X0 + 0.5; x < TABLE_X1; x += 2.4) for (const z of [-0.55, 0.55]) box(0.1, 0.85, 0.1, '#8a5a3a', square, x, 0.42, z);
for (let x = TABLE_X0 + 0.6; x < TABLE_X1 - 0.3; x += 1.1) { cyl(0.2, 0.2, 0.03, '#ffffff', square, x, 0.92, -0.25, 18); cyl(0.07, 0.06, 0.18, ['#86b6d9', '#f2c14e', '#e89aa8'][Math.round(x) & 1 ? 0 : 1], square, x + 0.3, 1.0, 0.05, 10); }
for (let i = 0; i < 4; i++) { cyl(0.2, 0.16, 0.1, ['#e36f4c', '#9fcf8a', '#f2c14e', '#c9a0e0'][i], square, -6 + i * 4.2, 0.95, -0.35, 18); }
const saltG = new THREE.Group(); saltG.position.set(8.6, 0.9, 0.25); square.add(saltG); cyl(0.07, 0.08, 0.2, '#f7f4ee', saltG, 0, 0.1, 0, 12); sph(0.07, '#c9ccd2', saltG, 0, 0.22, 0);
const KN = 36, knifeGeo = new THREE.BoxGeometry(0.05, 0.34, 0.012); knifeGeo.translate(0, 0.17, 0);
const knives = new THREE.InstancedMesh(knifeGeo, toon('#dfe4ea'), KN); knives.castShadow = true; square.add(knives);
const knifeHandles = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.14, 0.03).translate(0, -0.07, 0), toon('#3a3352'), KN); square.add(knifeHandles);
const knifeX = Array.from({ length: KN }, (_, i) => TABLE_X0 + 0.5 + (i / (KN - 1)) * (TABLE_X1 - TABLE_X0 - 1.6));
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler(), tmpS = new THREE.Vector3(1, 1, 1), tmpP = new THREE.Vector3();
function setKnives(kfn, show = true) { knives.visible = knifeHandles.visible = show; if (!show) return;
  for (let i = 0; i < KN; i++) { const k = Math.max(0, Math.min(1, kfn(i))); tmpE.set(-k * Math.PI / 2, 0, (i % 3 - 1) * 0.08 * (1 - k)); tmpQ.setFromEuler(tmpE);
    tmpP.set(knifeX[i], 0.92 + 0.16 * (1 - k), -0.42 + (1 - k) * 0.0); tmpM.compose(tmpP, tmpQ, tmpS); knives.setMatrixAt(i, tmpM); knifeHandles.setMatrixAt(i, tmpM); }
  knives.instanceMatrix.needsUpdate = true; knifeHandles.instanceMatrix.needsUpdate = true; }
setKnives(() => 0);
// the mayor's 25-candle cake (night party)
const cake = new THREE.Group(); cake.position.set(-2.0, 0.9, 0); square.add(cake); // left of centre so the crowd behind it stays in view
cyl(0.9, 0.9, 0.5, '#f6b8c8', cake, 0, 0.25, 0, 32); cyl(0.65, 0.65, 0.45, '#fbf6ee', cake, 0, 0.72, 0, 32); cyl(0.4, 0.4, 0.4, '#f6b8c8', cake, 0, 1.14, 0, 32);
for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; sph(0.06, '#e85a8a', cake, Math.cos(a) * 0.9, 0.5, Math.sin(a) * 0.9); }
const flames = []; for (let i = 0; i < 25; i++) { const r = i < 14 ? 0.78 : i < 22 ? 0.55 : 0.2, n = i < 14 ? 14 : i < 22 ? 8 : 3, j = i < 14 ? i : i < 22 ? i - 14 : i - 22, y = i < 14 ? 0.5 : i < 22 ? 0.95 : 1.34;
  const a = j / n * Math.PI * 2 + (i < 14 ? 0 : 0.3); cyl(0.025, 0.025, 0.22, ['#86b6d9', '#f2c14e', '#9fcf8a'][i % 3], cake, Math.cos(a) * r, y + 0.11, Math.sin(a) * r, 6);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), bulbMat); fl.position.set(Math.cos(a) * r, y + 0.27, Math.sin(a) * r); fl.scale.y = 1.6; fl.layers.set(NOINK); cake.add(fl); flames.push(fl); }
cake.visible = false;
// hardware stall at the side of the square (line 6: the butter knife)
const stall = new THREE.Group(); stall.position.set(-14, 0, 8); stall.rotation.y = Math.PI / 2.6; square.add(stall);
box(3.6, 1.0, 1.0, '#ffffff', stall, 0, 0.5, 0, { map: planks('#b07a46', '#7a4a2a', [2, 1]) });
for (const s of [-1, 1]) cyl(0.06, 0.06, 3, '#7a4a2a', stall, s * 1.75, 1.5, -0.4, 8);
const awn2 = box(4.0, 0.1, 1.8, '#ffffff', stall, 0, 3.0, 0.2, { map: stripes('#2f8a8a', '#f4f1ea', [3, 1]) }); awn2.rotation.x = 0.25;
box(3.4, 1.6, 0.06, '#ffffff', stall, 0, 2.0, -0.45, { map: canvasTex(512, 256, (g) => { g.fillStyle = '#c9a46a'; g.fillRect(0, 0, 512, 256); g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 16; y < 256; y += 24) for (let x = 16; x < 512; x += 24) g.fillRect(x, y, 4, 4);
  g.lineWidth = 10; g.lineCap = 'round'; g.strokeStyle = '#7a4a2a'; for (const x of [60, 200]) { g.beginPath(); g.moveTo(x, 200); g.lineTo(x, 80); g.stroke(); } g.fillStyle = '#6a6a7a'; g.fillRect(40, 60, 40, 30); g.fillRect(180, 60, 40, 30);
  g.strokeStyle = '#8a8a9a'; g.lineWidth = 14; g.beginPath(); g.moveTo(300, 70); g.lineTo(330, 200); g.stroke(); g.beginPath(); g.arc(300, 70, 20, 0, 7); g.stroke(); g.strokeStyle = '#d94a3a'; g.lineWidth = 10; g.beginPath(); g.moveTo(420, 60); g.lineTo(420, 200); g.stroke(); g.fillStyle = '#d9dde4'; g.fillRect(400, 40, 40, 30); }) });
for (let i = 0; i < 4; i++) box(0.5, 0.35, 0.4, ['#c0353a', '#2f5f8a', '#f2c14e', '#3f7a4a'][i], stall, -1.3 + i * 0.8, 1.18, 0.1);
// far town roofs behind the square
for (let i = 0; i < 12; i++) { const x = -40 + i * 7, h = 6 + (i * 37) % 6; box(6, h, 5, '#ffffff', square, x, h / 2, -32 - (i % 2) * 4, { map: plaster(HOUSE_C[i % 7], [2, 2]) }); }

// ---------- DESERT (x 4000): the rattlesnakes
const desert = new THREE.Group(); desert.position.set(DS, 0, 0); root.add(desert);
box(260, 0.2, 260, '#ffffff', desert, 0, -0.1, -60, { map: sand([40, 40]) });
function cactus(x, z, s) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); desert.add(g); cyl(0.32, 0.36, 3, '#5f9a4a', g, 0, 1.5, 0, 12); sph(0.32, '#5f9a4a', g, 0, 3, 0);
  for (const sd of [-1, 1]) { const a = cyl(0.2, 0.2, 0.8, '#5f9a4a', g, sd * 0.55, 1.3 + (sd > 0 ? 0.4 : 0), 0, 10); a.rotation.z = Math.PI / 2; cyl(0.2, 0.2, 1.0, '#5f9a4a', g, sd * 0.9, 1.75 + (sd > 0 ? 0.4 : 0), 0, 10); sph(0.2, '#5f9a4a', g, sd * 0.9, 2.25 + (sd > 0 ? 0.4 : 0), 0); }
  for (let i = 0; i < 8; i++) box(0.04, 2.6, 0.04, '#4c8a3a', g, Math.cos(i) * 0.33, 1.5, Math.sin(i) * 0.33); }
[[-4, -5, 1], [5, -8, 1.3], [-9, -14, 1.6], [12, -20, 1.8], [-2, -26, 1.4], [3, 3, 0.7]].forEach(([x, z, s]) => cactus(x, z, s));
for (let i = 0; i < 14; i++) { const r = mesh(new THREE.DodecahedronGeometry(0.4 + rnd() * 0.9, 0), i % 2 ? '#c98a5a' : '#b87a4a', desert); r.position.set(-14 + rnd() * 28, 0.2, -2 - rnd() * 26); r.scale.y = 0.6; }
for (let i = 0; i < 6; i++) { const m = mesh(new THREE.CylinderGeometry(10 + rnd() * 8, 14 + rnd() * 8, 18 + rnd() * 14, 7), '#d9844a', desert); m.position.set(-120 + i * 50, 8, -180 - rnd() * 60); }
const tumble = mesh(new THREE.IcosahedronGeometry(0.5, 1), toon('#a87a4a', { wireframe: true }), desert); tumble.position.set(-6, 0.5, -3);

// ---------- character cards, contact blobs, effect cards
const geos = {};
function cardGeo(kind) { if (!geos[kind]) { const [w, h] = CARD_SIZE[kind]; const g = new THREE.PlaneGeometry(w / h, 1); g.translate(0, 0.5 - 25 / h, 0); geos[kind] = g; } return geos[kind]; }
const texCache = new Map();
function cardTex(kind, pose) { const key = kind + JSON.stringify(pose); if (texCache.has(key)) return texCache.get(key);
  const [w, h] = CARD_SIZE[kind]; const c = document.createElement('canvas'); c.width = w; c.height = h; drawCard(c, kind, pose);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (texCache.size > 400) { for (const v of texCache.values()) v.dispose(); texCache.clear(); } texCache.set(key, t); return t; }
const NCARDS = 40;
const cards = Array.from({ length: NCARDS }, () => { const m = new THREE.Mesh(cardGeo('person'), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, fog: false })); m.layers.set(NOINK); m.renderOrder = 2; m.visible = false; root.add(m); return m; });
const blobs = Array.from({ length: NCARDS }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.layers.set(NOINK); root.add(m); return m; });
const glowTex = (col) => canvasTex(512, 512, (g) => { const gr = g.createRadialGradient(256, 256, 0, 256, 256, 256); gr.addColorStop(0, col); gr.addColorStop(0.45, col.replace(/[\d.]+\)$/, '0.25)')); gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); });
const sym = (draw) => canvasTex(512, 512, (g) => { g.lineJoin = 'round'; g.lineCap = 'round'; draw(g); });
const fxTex = {
  glow: glowTex('rgba(255,226,120,0.95)'), warm: glowTex('rgba(255,190,110,0.8)'),
  spark: sym((g) => { for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (i / 13 - 0.5) * 2.2, r0 = 40 + (i % 3) * 20, r1 = 180 + (i * 37) % 70; g.strokeStyle = i % 2 ? '#fff3b0' : '#ffb347'; g.lineWidth = 14; g.beginPath(); g.moveTo(256 + Math.cos(a) * r0, 300 + Math.sin(a) * r0); g.lineTo(256 + Math.cos(a) * r1, 300 + Math.sin(a) * r1); g.stroke(); } }),
  dirt: sym((g) => { for (let i = 0; i < 18; i++) { g.fillStyle = i % 3 ? '#7a4e32' : '#5a3a24'; g.beginPath(); g.arc(256 + Math.cos(i * 2.1) * (60 + i * 9), 300 - Math.abs(Math.sin(i * 1.3)) * (80 + i * 8), 14 + (i % 4) * 6, 0, 7); g.fill(); } }),
  puff: sym((g) => { for (let i = 0; i < 7; i++) { g.fillStyle = 'rgba(255,255,255,.9)'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.arc(256 + Math.cos(i * 0.9) * 130, 300 + Math.sin(i * 0.9) * 70, 60 + (i % 3) * 15, 0, 7); g.fill(); g.stroke(); } }),
  exclaim: sym((g) => { g.fillStyle = '#ffd23f'; g.strokeStyle = INK; g.lineWidth = 18; g.beginPath(); g.moveTo(206, 60); g.lineTo(306, 60); g.lineTo(286, 330); g.lineTo(226, 330); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(256, 420, 46, 0, 7); g.fill(); g.stroke(); }),
  question: sym((g) => { g.font = `900 420px ${FONT}`; g.textAlign = 'center'; g.lineWidth = 22; g.strokeStyle = INK; g.strokeText('?', 256, 430); g.fillStyle = '#7fd1c7'; g.fillText('?', 256, 430); }),
  lines: sym((g) => { g.strokeStyle = INK; g.lineWidth = 16; for (let i = 0; i < 5; i++) { const a = (i / 4 - 0.5) * 1.4; g.beginPath(); g.moveTo(256 + Math.sin(a) * 150, 256 - Math.cos(a) * 150); g.lineTo(256 + Math.sin(a) * 230, 256 - Math.cos(a) * 230); g.stroke(); } }),
  sweat: sym((g) => { for (const [x, y, s] of [[180, 200, 1], [330, 150, 0.8], [300, 330, 0.7]]) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#9fd4ff'; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.moveTo(0, -90); g.quadraticCurveTo(70, 10, 0, 60); g.quadraticCurveTo(-70, 10, 0, -90); g.fill(); g.stroke(); g.restore(); } }),
  confetti: sym((g) => { for (let i = 0; i < 70; i++) { g.fillStyle = ['#ff7aa8', '#f2c14e', '#7fd1c7', '#fff', '#86b6d9'][i % 5]; g.save(); g.translate(rnd() * 512, rnd() * 512); g.rotate(rnd() * 3); g.fillRect(-8, -14, 16, 28); g.restore(); } }),
  zzz: sym((g) => { g.font = `900 150px ${FONT}`; g.lineWidth = 14; g.strokeStyle = INK; g.fillStyle = '#e9f0ff'; g.strokeText('z', 120, 400); g.fillText('z', 120, 400); g.font = `900 110px ${FONT}`; g.strokeText('z', 260, 260); g.fillText('z', 260, 260); }),
  stars: sym((g) => { for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; g.save(); g.translate(256 + Math.cos(a) * 160, 256 + Math.sin(a) * 70); g.fillStyle = '#ffd23f'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); for (let k = 0; k < 10; k++) { const b = k / 10 * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 18 : 42; g.lineTo(Math.cos(b) * r, Math.sin(b) * r); } g.closePath(); g.fill(); g.stroke(); g.restore(); } }),
  casserole: canvasTex(400, 300, (g) => { g.translate(0, 0); PROPS.casserole(g, 200, 190); }),
  heart: sym((g) => { g.translate(256, 290); g.scale(3, 3); const h = new Path2D('M0,22 C-30,0 -62,-8 -62,-34 C-62,-56 -34,-62 -16,-46 L0,-32 L16,-46 C34,-62 62,-56 62,-34 C62,-8 30,0 0,22 Z'); g.fillStyle = '#ff5c8a'; g.fill(h); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(h); }),
  shine: sym((g) => { g.strokeStyle = '#ffffff'; g.lineWidth = 18; for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4; g.beginPath(); g.moveTo(256 + Math.cos(a) * 40, 256 + Math.sin(a) * 40); g.lineTo(256 + Math.cos(a) * 200, 256 + Math.sin(a) * 200); g.stroke(); } }),
};
const ADD = new Set(['glow', 'warm', 'shine']);
const fxPool = Array.from({ length: 60 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, fog: false, depthWrite: false })); m.renderOrder = 3; m.layers.set(NOINK); root.add(m); return m; });

const SETS = { street, bakery, home, square, desert };
const api = {
  camera, setLight, fog,
  set(name) { curSet = name; for (const [k, g] of Object.entries(SETS)) g.visible = k === name; porchCass.visible = false; truck.visible = false; cake.visible = false; setKnives(() => 0, false); doorGlow.material.opacity = 0;
    doors.forEach((d) => (d.pivot.rotation.y = 0)); hDoor.position.x = -3.2; stone.rotation.x = 0; },
  lampAt(p) { lampPos = p; },
  disc(dir) { discDir = dir; },
  frame() { sky.position.copy(camera.position); stars.position.copy(camera.position); },
  /** street doors: fn(i) -> 0 closed .. 1 open (i 0..7 left houses from Raka's, 8..15 right houses) */
  doors(fn) { doors.forEach((d, i) => { const k = Math.max(0, Math.min(1, fn(i))); d.pivot.rotation.y = -k * 1.7; }); },
  windows(on) { if (!on) winMat.color.set('#2d3560'); },
  porch(on, k = 1) { porchCass.visible = on; porchCass.scale.setScalar(Math.max(0.001, k)); },
  truck(on) { truck.visible = on; },
  knives(fn) { setKnives(fn, true); },
  cake(on, f = 0) { cake.visible = on; flames.forEach((fl, i) => { fl.scale.set(1, 1.4 + 0.4 * Math.sin(f * 0.7 + i), 1); }); },
  wheel(f) { stone.rotation.x = f * 0.9; },
  rattle(k) { hDoor.position.x = -3.2 + k; locks.forEach((l, i) => (l.rotation.z = Math.sin(i * 2 + k * 90) * 0.3 * Math.min(1, Math.abs(k) * 30))); },
  doorLight(o) { doorGlow.material.opacity = o; },
  mirror(expr) { if (expr !== mirrorState) { mirrorState = expr; drawMirror(expr); } },
  tumble(f) { tumble.position.set(-6 + f * 0.05, 0.5 + Math.abs(Math.sin(f * 0.2)) * 0.4, -3); tumble.rotation.z = -f * 0.1; },
  /** cards: {kind, pos, h, pose, flip, ry, roll, sq (vertical squash), hop (y offset), lit, shadow} */
  chars(list) {
    blobs.forEach((b) => (b.visible = false)); const e = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
    cards.forEach((m, i) => { const d = list[i]; if (!d) { m.visible = false; return; }
      m.visible = true; m.geometry = cardGeo(d.kind); m.material.map = cardTex(d.kind, d.pose || {}); m.material.needsUpdate = true; m.material.color.setRGB(...(d.lit === false ? [1, 1, 1] : cardTint));
      const h = d.h, sq = d.sq ?? 1; m.position.set(d.pos[0], d.pos[1] + (d.hop || 0), d.pos[2]); m.scale.set(h * (d.flip ? -1 : 1) / Math.sqrt(sq), h * sq, 1); m.rotation.set(0, d.ry ?? e.y, d.roll || 0);
      const b = blobs[i]; const [cw, ch] = CARD_SIZE[d.kind]; if (b && d.shadow !== false) { b.visible = true; const sh = Math.max(0.4, 1 - (d.hop || 0) * 0.8); b.position.set(d.pos[0], d.pos[1] + 0.02, d.pos[2]); b.scale.set(h * cw / ch * 0.5 * sh, h * 0.14 * sh, 1); } });
  },
  fx(list) { fxPool.forEach((m, i) => { const d = list[i]; if (!d) { m.visible = false; return; } m.visible = true; m.material.map = fxTex[d.kind]; m.material.blending = ADD.has(d.kind) ? THREE.AdditiveBlending : THREE.NormalBlending; m.material.opacity = d.o ?? 1; m.material.needsUpdate = true;
      m.position.set(...d.pos); m.scale.set(d.size * (d.ar || 1), d.size, 1); m.quaternion.copy(camera.quaternion); if (d.rot) m.rotateZ(d.rot); }); },
};
return api;
}
