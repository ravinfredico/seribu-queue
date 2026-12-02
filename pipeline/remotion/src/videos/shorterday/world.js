// "In This Town #1: The Shorter Day" world. Four sets far apart, only the active one is visible per shot:
//   town   (x 0)    a Late Cretaceous reef town on a warm shallow sea: sand island, shell huts with leaf roofs, cycads,
//          a rudist reef of pint-glass shells, Raka's hut with porch bed + alarm clock + stone day tablet, Hadi's fruit
//          stall, the birthday stage the morning after, a merry-go-round, a volcano on the horizon.
//   lab    (x 1000) a lab 70 million years later: bench, laser slicing a fossil shell section, wall screen.
//   space  (x 2000) Sun, Earth with its tide bulge, orbit ring (the Moon is a character card).
//   home   (x 3000) Raka's modern bedroom and a Jakarta rooftop at night with a telescope.
// Built once, posed per frame by story.js through the returned api. Character cards are camera-facing on NOINK.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { NOINK } from './ink';
import { drawFx } from './fx2d.js';
import { drawCard, CARD_SIZE } from './cast';

const FONT = 'DejaVu Sans, Arial, sans-serif';

export function buildWorld(root, camera) {
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const grad = new THREE.DataTexture(new Uint8Array([95, 95, 95, 255, 180, 180, 180, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const mats = {};
function toon(color, opts = {}) { const k = color + JSON.stringify(Object.keys(opts)) + (opts.map ? opts.map.uuid : ''); if (!mats[k]) mats[k] = new THREE.MeshToonMaterial({ color, gradientMap: grad, ...opts }); return mats[k]; }
function mesh(geo, color, parent, opts) { const m = new THREE.Mesh(geo, toon(color, opts || {})); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), c); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function unlit(tex, w, h, parent, x, y, z) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })); m.position.set(x, y, z); parent.add(m); return m; }

// ---------- sky (follows the camera), stars, sky moon, lights
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 32, 16), new THREE.ShaderMaterial({ fog: false, side: THREE.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: `varying vec3 vp; void main(){ vp=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform vec3 top; uniform vec3 hor; varying vec3 vp; void main(){ float h=clamp(vp.y*2.4,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,.6)),1.);}` }));
sky.layers.set(NOINK); sky.renderOrder = -1; root.add(sky);
const starPos = []; for (let i = 0; i < 900; i++) { const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - u * u); const y = Math.abs(u) * 0.9 + 0.05; starPos.push(Math.cos(a) * r * 1000, (i % 3 ? y : u) * 1000, Math.sin(a) * r * 1000); }
const starGeo = new THREE.BufferGeometry(); starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#fff8e0', size: 2.6, sizeAttenuation: false, fog: false, depthWrite: false })); stars.layers.set(NOINK); root.add(stars);
const moonTex = canvasTex(256, 256, (g) => { g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.fillStyle = 'rgba(190,170,140,.55)'; for (const [x, y, r] of [[90, 80, 26], [160, 100, 16], [150, 170, 30], [80, 160, 18], [120, 210, 12]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
const skyMoon = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: moonTex, transparent: true, fog: false, depthWrite: false })); skyMoon.material.color.setScalar(1.25); skyMoon.layers.set(NOINK); root.add(skyMoon);
const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
const sc = sun.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 300; root.add(sun); root.add(sun.target);
const hemi = new THREE.HemisphereLight(0xbfd8ff, 0x6a5a7a, 1.1); root.add(hemi);
const fog = new THREE.Fog(0xb8d0ec, 30, 520);
const LIGHTS = {
  day: { top: '#2f86d6', hor: '#bfe6ef', sun: '#fff1d8', si: 2.4, sky: '#c6e4ff', gnd: '#c9a46a', hi: 1.1, dir: [40, 80, 60], card: [1, 0.985, 0.97], stars: false },
  golden: { top: '#6a62b8', hor: '#ffc98a', sun: '#ffbf7a', si: 2.3, sky: '#b2a2e6', gnd: '#d08a4b', hi: 1.05, dir: [-70, 24, 60], card: [1, 0.93, 0.86], stars: false },
  night: { top: '#0b1236', hor: '#27407a', sun: '#a8c2ff', si: 1.0, sky: '#4a5fa8', gnd: '#1c1a3a', hi: 0.75, dir: [-40, 70, 50], card: [0.62, 0.68, 0.92], stars: true },
  space: { top: '#05040f', hor: '#120d2e', sun: '#fff1d8', si: 2.6, sky: '#3a3f7a', gnd: '#0a0a1a', hi: 0.55, dir: [0, 30, 60], card: [1, 0.98, 0.96], stars: true },
  lab: { top: '#dfeaf2', hor: '#f4f8fb', sun: '#ffffff', si: 1.7, sky: '#eaf3ff', gnd: '#9aa4b8', hi: 1.45, dir: [20, 80, 50], card: [1, 1, 1], stars: false },
  morning: { top: '#3a8ee0', hor: '#d6ecf7', sun: '#fff4e0', si: 2.0, sky: '#d6e8ff', gnd: '#b39a7a', hi: 1.3, dir: [-30, 50, 60], card: [1, 0.985, 0.97], stars: false },
};
let cardTint = LIGHTS.day.card;
function setLight(name, focusPt) {
  const L = LIGHTS[name]; cardTint = L.card; skyU.top.value.set(L.top); skyU.hor.value.set(L.hor);
  sun.color.set(L.sun); sun.intensity = L.si; hemi.color.set(L.sky); hemi.groundColor.set(L.gnd); hemi.intensity = L.hi;
  fog.color.set(L.hor); fog.near = name === 'space' ? 2000 : 30; fog.far = name === 'space' ? 4000 : 760;
  sun.position.set(L.dir[0] + focusPt[0], L.dir[1] + focusPt[1], L.dir[2] + focusPt[2]); sun.target.position.set(...focusPt); sun.target.updateMatrixWorld();
  stars.visible = L.stars; sea.material.color.set(name === 'night' ? '#1f5a86' : name === 'golden' ? '#5fb7b0' : '#2fb3c0'); shallows.material.color.set(name === 'night' ? '#2f7896' : '#7fe0d0');
  windows.color.setScalar(name === 'night' ? 2.2 : 0.7);
}

// ---------- TOWN
const town = new THREE.Group(); root.add(town);
const sea = new THREE.Mesh(new THREE.CircleGeometry(900, 64), toon('#2fb3c0')); sea.rotation.x = -Math.PI / 2; sea.receiveShadow = true; town.add(sea); sea.userData.keep = true;
const shallows = new THREE.Mesh(new THREE.CircleGeometry(70, 64), toon('#7fe0d0')); shallows.rotation.x = -Math.PI / 2; shallows.position.set(0, 0.02, -12); shallows.receiveShadow = true; town.add(shallows); shallows.userData.keep = true;
const sandTex = canvasTex(512, 512, (g) => { g.fillStyle = '#f1dcae'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 1400; i++) { g.fillStyle = i % 3 ? 'rgba(190,150,100,.18)' : 'rgba(255,255,255,.35)'; g.fillRect(Math.random() * 512, Math.random() * 512, 3, 3); } for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(180,140,90,.25)'; g.lineWidth = 3; g.beginPath(); g.arc(Math.random() * 512, Math.random() * 512, 30 + Math.random() * 60, 0, 1.5); g.stroke(); } });
sandTex.wrapS = sandTex.wrapT = THREE.RepeatWrapping; sandTex.repeat.set(10, 10);
const island = mesh(new THREE.CylinderGeometry(36, 40, 0.6, 64), '#ffffff', town, { map: sandTex }); island.position.set(0, 0, 0);
const ISL = 0.3; // island top
// huts: round wall, cone leaf roof, dark door
const thatch = canvasTex(256, 256, (g) => { g.fillStyle = '#7a9a3a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 60; i++) { g.strokeStyle = i % 2 ? '#5d7f2a' : '#9ab84a'; g.lineWidth = 6; g.beginPath(); const x = Math.random() * 256; g.moveTo(x, 0); g.lineTo(x + 10, 256); g.stroke(); } });
function hut(x, z, wall, s = 1, rotY = 0) {
  const h = new THREE.Group(); h.position.set(x, ISL, z); h.scale.setScalar(s); h.rotation.y = rotY; town.add(h);
  mesh(new THREE.CylinderGeometry(3.2, 3.4, 3, 28), wall, h).position.y = 1.5;
  const roof = mesh(new THREE.ConeGeometry(4.4, 3.2, 28), '#ffffff', h, { map: thatch }); roof.position.y = 4.5;
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.2), toon('#3a2a3a')); door.position.set(0, 1.1, 3.38); h.add(door);
  for (const s2 of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.45, 20), toon('#ffcf6a')); w.position.set(s2 * 1.95, 2.0, 2.72); w.rotation.y = s2 * 0.62; h.add(w); }
  return h;
}
const rakaHut = hut(-8, -7, '#f0e2c0');
const porch = mesh(new THREE.BoxGeometry(8, 0.3, 4), '#a8794a', town); porch.position.set(-8, ISL + 0.15, -1.6);
for (let i = 0; i < 8; i++) { const pl = mesh(new THREE.BoxGeometry(0.06, 0.32, 4), '#7a5432', town); pl.position.set(-11.5 + i, ISL + 0.16, -1.6); }
hut(9, -14, '#f4b8a8', 0.9, -0.4); hut(-20, -15, '#b9dcd2', 1.1, 0.5); hut(20, -4, '#d8c8ef', 0.85, -0.9); hut(-22, 2, '#f7e9a8', 0.9, 0.9); hut(2, -26, '#f3d39b', 0.8, 0);
// stone day tablet by Raka's door
const dayTex = {};
function tabletTex(n) { if (!dayTex[n]) dayTex[n] = canvasTex(256, 320, (g) => { g.fillStyle = '#9a9488'; g.fillRect(0, 0, 256, 320); g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * 256, Math.random() * 320, 10, 4); g.lineWidth = 14; g.strokeStyle = '#241726'; g.strokeRect(7, 7, 242, 306); g.fillStyle = '#3a3040'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 64px ${FONT}`; g.fillText('DAY', 128, 92); g.font = `900 ${String(n).length > 1 ? 140 : 160}px ${FONT}`; g.fillText(String(n), 128, 215); }); return dayTex[n]; }
const tabletStone = mesh(new THREE.BoxGeometry(1.5, 1.9, 0.3), '#8a8478', town); tabletStone.position.set(-3.0, ISL + 1.15, -0.6); tabletStone.rotation.y = -0.15; tabletStone.userData.keep = true;
const tablet = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.65), new THREE.MeshBasicMaterial({ map: tabletTex(1) })); tablet.position.set(0, 0, 0.16); tabletStone.add(tablet); tablet.userData.keep = true;
function setDay(n) { tablet.material.map = tabletTex(n); }
// alarm clock prop (also used in the modern bedroom)
const clockTex = {};
function clockFace(h, m) { const k = h + ':' + m; if (!clockTex[k]) clockTex[k] = canvasTex(256, 256, (g) => { g.fillStyle = '#fbfaf3'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#241726'; g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = i % 3 ? 5 : 10; g.beginPath(); g.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); g.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); g.stroke(); } const ah = ((h % 12) + m / 60) / 12 * Math.PI * 2, am = m / 60 * Math.PI * 2; g.lineCap = 'round'; g.lineWidth = 14; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ah) * 58, 128 - Math.cos(ah) * 58); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(am) * 88, 128 - Math.cos(am) * 88); g.stroke(); g.fillStyle = '#d8343b'; g.beginPath(); g.arc(128, 128, 12, 0, 7); g.fill(); }); return clockTex[k]; }
function makeClock(parent) {
  const c = new THREE.Group(); parent.add(c); c.userData.dynamic = true;
  const body = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 28), '#d8343b', c); body.rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.28, 28), new THREE.MeshBasicMaterial({ map: clockFace(7, 0) })); face.position.z = 0.105; c.add(face);
  for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.15, 16, 10), '#f2c14e', c); b.position.set(s * 0.24, 0.32, 0); b.scale.y = 0.7; const l = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 6), '#241726', c); l.position.set(s * 0.22, -0.36, 0); l.rotation.z = s * 0.4; }
  return { group: c, set: (h, m) => { face.material.map = clockFace(h, m); } };
}
const stool = mesh(new THREE.CylinderGeometry(0.5, 0.45, 0.8, 16), '#8c6a45', town); stool.position.set(-6.0, ISL + 0.7, -1.0);
const hutClock = makeClock(town); hutClock.group.position.set(-6.0, ISL + 1.53, -1.0);
// Hadi's fruit stall
const stall = new THREE.Group(); stall.position.set(0, ISL, -3.5); town.add(stall);
mesh(new THREE.BoxGeometry(3.4, 1.1, 1.4), '#b9854f', stall).position.y = 0.55;
const fruitCols = ['#e8643b', '#f2c14e', '#c4508a', '#7fb04a'];
for (let i = 0; i < 14; i++) { const f = mesh(new THREE.SphereGeometry(0.2, 12, 8), fruitCols[i % 4], stall); f.position.set(-1.4 + (i % 7) * 0.46, 1.25 + Math.floor(i / 7) * 0.12, -0.25 + Math.floor(i / 7) * 0.4); }
const stripe = canvasTex(256, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fbfaf3' : '#e2564a'; g.fillRect(i * 32, 0, 32, 64); } });
const awn = mesh(new THREE.BoxGeometry(3.8, 0.12, 1.9), '#ffffff', stall, { map: stripe }); awn.position.set(0, 2.9, 0.1); awn.rotation.x = 0.18;
for (const sx of [-1.75, 1.75]) mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.9, 8), '#6d4f31', stall).position.set(sx, 1.45, 0.65);
// birthday stage the morning after
const stage = new THREE.Group(); stage.position.set(12, ISL, -6); town.add(stage);
mesh(new THREE.BoxGeometry(9, 0.45, 5), '#e48aa0', stage).position.y = 0.22;
for (const sx of [-4, 4]) mesh(new THREE.CylinderGeometry(0.12, 0.12, 5, 8), '#6d4f31', stage).position.set(sx, 2.5, -2);
const banner = unlit(canvasTex(1024, 192, (g) => { g.fillStyle = '#fff3c4'; g.fillRect(0, 0, 1024, 192); g.lineWidth = 16; g.strokeStyle = '#241726'; g.strokeRect(8, 8, 1008, 176); g.fillStyle = '#d8343b'; g.font = `900 92px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HAPPY BIRTHDAY RAKA', 512, 100, 960); }), 7.6, 1.4, stage, 0, 4.2, -2);
banner.userData.keep = true;
const ptable = mesh(new THREE.BoxGeometry(3, 1, 1.4), '#fbfaf3', stage); ptable.position.set(1.5, 0.95, -0.6);
const plate = mesh(new THREE.CylinderGeometry(0.6, 0.5, 0.06, 24), '#ffffff', stage); plate.position.set(1.5, 1.5, -0.6);
for (let i = 0; i < 5; i++) mesh(new THREE.SphereGeometry(0.06, 6, 4), '#f6d7a0', stage).position.set(1.2 + i * 0.15, 1.55, -0.5 + (i % 2) * 0.2);
const balloonCols = ['#e2564a', '#3fa7d6', '#f2c14e', '#7fb04a', '#c4508a'];
for (let i = 0; i < 5; i++) { // deflated balloons on the floor
  const b = mesh(new THREE.SphereGeometry(0.4, 16, 10), balloonCols[i], stage); b.position.set(-3.5 + i * 1.4, 0.55, 1.2 - (i % 2) * 1.6); b.scale.set(1.1, 0.25, 0.9); }
for (let i = 0; i < 2; i++) { const b = mesh(new THREE.SphereGeometry(0.45, 16, 10), balloonCols[i + 2], stage); b.position.set(-3.6 + i * 0.5, 3.2 - i * 0.8, -1.8); b.scale.y = 1.2; }
for (let i = 0; i < 26; i++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.1), toon(balloonCols[i % 5])); c.rotation.set(-Math.PI / 2, 0, rnd() * 3); c.position.set(-4 + rnd() * 8, 0.47, -2.2 + rnd() * 4.4); stage.add(c); }
// merry-go-round (dynamic)
const mgr = new THREE.Group(); mgr.position.set(5, ISL, 5); town.add(mgr); mgr.userData.dynamic = true;
const mgrTex = canvasTex(512, 512, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#e2564a', '#f2c14e', '#3fa7d6', '#7fb04a'][i % 4]; g.beginPath(); g.moveTo(256, 256); g.arc(256, 256, 256, i / 8 * Math.PI * 2, (i + 1) / 8 * Math.PI * 2); g.closePath(); g.fill(); } g.lineWidth = 10; g.strokeStyle = '#241726'; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.cos(i / 8 * Math.PI * 2) * 256, 256 + Math.sin(i / 8 * Math.PI * 2) * 256); g.stroke(); } });
const disc = mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.35, 40), '#ffffff', mgr, { map: mgrTex }); disc.position.y = 0.45;
mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.2, 10), '#cfd6e0', mgr).position.y = 1.1;
for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; const bar = mesh(new THREE.TorusGeometry(0.9, 0.06, 6, 16, Math.PI), '#cfd6e0', mgr); bar.position.set(Math.cos(a) * 1.4, 0.65, Math.sin(a) * 1.4); bar.rotation.y = -a + Math.PI / 2; }
mesh(new THREE.CylinderGeometry(0.6, 0.8, 0.3, 16), '#8a8478', town).position.set(5, ISL + 0.15, 5);
// cycads + tree ferns
function cycad(x, z, s = 1) {
  const t = new THREE.Group(); t.position.set(x, ISL, z); t.scale.setScalar(s); town.add(t);
  const trunk = mesh(new THREE.CylinderGeometry(0.35, 0.5, 3, 10), '#8a5e3a', t); trunk.position.y = 1.5;
  for (let i = 0; i < 9; i++) { const lf = mesh(new THREE.ConeGeometry(0.35, 3.4, 6), i % 2 ? '#4f8f3a' : '#6aab45', t); const a = i / 9 * Math.PI * 2; lf.position.set(Math.cos(a) * 1.3, 3.4, Math.sin(a) * 1.3); lf.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1); lf.scale.z = 0.35; }
}
for (const [x, z, s] of [[-14, -4, 1.1], [-3, -10, 0.9], [15, -12, 1.2], [-25, -8, 1.3], [24, 6, 1], [-16, 8, 0.9], [27, -14, 1.4], [-29, -20, 1.2], [6, -18, 0.8], [-12, -18, 1.0], [18, 12, 1.1], [-6, 14, 0.9]]) cycad(x, z, s);
// rudist reef: pint-glass shells with pastry lids in the shallows north of the island
const reefTopMat = toon('#d99a4a'); const reefCols = ['#efe0c4', '#e6cfa8', '#d8bf98', '#f2e6d0'];
for (let i = 0; i < 70; i++) {
  const x = -45 + rnd() * 90, z = -40 - rnd() * 35; if (Math.abs(x - 2) < 6 && z > -50) continue;
  const h = 1.2 + rnd() * 2.6, rt = 0.45 + rnd() * 0.7, s = new THREE.Group(); s.position.set(x, -0.4, z); s.rotation.set((rnd() - 0.5) * 0.3, 0, (rnd() - 0.5) * 0.3); town.add(s);
  mesh(new THREE.CylinderGeometry(rt, rt * 0.5, h, 14), reefCols[i % 4], s).position.y = h / 2;
  const lid = new THREE.Mesh(new THREE.SphereGeometry(rt * 1.02, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), reefTopMat); lid.position.y = h; lid.scale.y = 0.45; lid.castShadow = true; s.add(lid);
}
const torRock = mesh(new THREE.DodecahedronGeometry(2.6, 0), '#8a8478', town); torRock.position.set(2, -1.2, -44); torRock.scale.set(1.6, 0.7, 1.3);
// volcano on the horizon
const volc = mesh(new THREE.CylinderGeometry(8, 55, 52, 32), '#8a5a6a', town); volc.position.set(-190, 26, -330);
mesh(new THREE.CylinderGeometry(7.5, 7.5, 1.2, 24), '#e2603e', town).position.set(-190, 52.4, -330);
// distant islands
for (const [x, z, r] of [[160, -300, 40], [260, -420, 60], [-300, -260, 50]]) { const isl = mesh(new THREE.SphereGeometry(r, 20, 10), '#5d9a3a', town); isl.position.set(x, -r * 0.7, z); isl.scale.y = 0.6; }

// ---------- LAB (70 million years later)
const lab = new THREE.Group(); lab.position.set(1000, 0, 0); root.add(lab);
const tile = canvasTex(256, 256, (g) => { g.fillStyle = '#d9e2ea'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#b5c2cf'; g.lineWidth = 6; g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 128, 128, 128); g.strokeRect(128, 0, 128, 128); g.strokeRect(0, 128, 128, 128); }); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(10, 10);
mesh(new THREE.BoxGeometry(40, 0.2, 40), '#ffffff', lab, { map: tile }).position.y = -0.1;
mesh(new THREE.BoxGeometry(40, 9, 0.4), '#bfe0d6', lab).position.set(0, 4.5, -7);
mesh(new THREE.BoxGeometry(0.4, 9, 30), '#d2e6f0', lab).position.set(-9, 4.5, 6);
for (let i = 0; i < 5; i++) { const cab = mesh(new THREE.BoxGeometry(2.2, 2.6, 1), i % 2 ? '#f4f6f8' : '#e3ebf2', lab); cab.position.set(-7 + i * 2.3 + (i > 2 ? 6 : 0), 1.3, -6.3); }
for (let i = 0; i < 6; i++) { const jar = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.6, 12), ['#9fd4ff', '#c4e8a0', '#ffd7a0'][i % 3], lab); jar.position.set(-6.4 + i * 0.7, 2.9, -6.3); }
const bench = mesh(new THREE.BoxGeometry(6, 1.1, 1.8), '#f4f6f8', lab); bench.position.set(0, 0.55, -3);
mesh(new THREE.BoxGeometry(6.2, 0.1, 2), '#3a4458', lab).position.set(0, 1.15, -3);
const sliceTex = canvasTex(512, 512, (g) => { g.fillStyle = '#e8d6b4'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); for (let i = 0; i < 46; i++) { g.strokeStyle = i % 2 ? 'rgba(110,70,40,.55)' : 'rgba(110,70,40,.25)'; g.lineWidth = i % 2 ? 2 : 5; g.beginPath(); g.arc(256, 256, 30 + i * 4.8, 0, 7); g.stroke(); } g.lineWidth = 12; g.strokeStyle = '#241726'; g.beginPath(); g.arc(256, 256, 248, 0, 7); g.stroke(); });
const slice = mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.08, 40), '#e8d6b4', lab); slice.position.set(0.6, 1.24, -3);
const sliceTop = new THREE.Mesh(new THREE.CircleGeometry(0.74, 40), new THREE.MeshBasicMaterial({ map: sliceTex })); sliceTop.rotation.x = -Math.PI / 2; sliceTop.position.set(0.6, 1.29, -3); lab.add(sliceTop);
const laserBox = new THREE.Group(); laserBox.position.set(-1.0, 1.2, -3.2); lab.add(laserBox);
mesh(new THREE.BoxGeometry(0.9, 0.3, 0.9), '#3a4458', laserBox).position.y = 0.15;
mesh(new THREE.BoxGeometry(0.25, 1.6, 0.25), '#cfd6e0', laserBox).position.set(0, 0.95, 0);
const arm = mesh(new THREE.BoxGeometry(1.6, 0.3, 0.4), '#e2564a', laserBox); arm.position.set(0.7, 1.75, 0.1);
mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.35, 12), '#241726', laserBox).position.set(1.45, 1.5, 0.15);
const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 0.25, 0.25), fog: false })); beam.layers.set(NOINK); root.add(beam);
const screenTex = {};
function scrTex(v) { if (!screenTex[v]) screenTex[v] = canvasTex(640, 360, (g) => { g.fillStyle = '#122033'; g.fillRect(0, 0, 640, 360); g.lineWidth = 18; g.strokeStyle = '#3a4458'; g.strokeRect(9, 9, 622, 342); g.fillStyle = v === '372' ? '#ffe066' : '#9fd4ff'; g.font = `900 210px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(v, 320, 190); g.strokeStyle = 'rgba(159,212,255,.35)'; g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(70, 300, 14 + i * 7, 0, 7); g.stroke(); } }); return screenTex[v]; }
const screen = unlit(scrTex('365'), 4.2, 2.36, lab, 3.2, 4.0, -6.75); screen.material.color.setScalar(1.15);
function setScreen(v) { screen.material.map = scrTex(v); }

// ---------- SPACE
const space = new THREE.Group(); space.position.set(2000, 0, 0); root.add(space);
const earthTex = canvasTex(1024, 512, (g) => { g.fillStyle = '#2f7fd0'; g.fillRect(0, 0, 1024, 512); const r = (s) => { let x = Math.sin(s * 91.7) * 1e4; return x - Math.floor(x); };
  for (let i = 0; i < 9; i++) { g.fillStyle = i % 3 ? '#5d9a3a' : '#c9a46a'; g.beginPath(); const cx = r(i) * 1024, cy = 120 + r(i + 20) * 280; for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, rr = 50 + r(i * 14 + k) * 70; g.lineTo(cx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr); } g.closePath(); g.fill(); g.lineWidth = 6; g.strokeStyle = '#241726'; g.stroke(); }
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 26); g.fillRect(0, 486, 1024, 26); });
const earth = new THREE.Group(); space.add(earth); earth.userData.dynamic = true;
const earthBall = mesh(new THREE.SphereGeometry(6, 48, 32), '#ffffff', earth, { map: earthTex }); earthBall.receiveShadow = false; earthBall.castShadow = false;
const bulge = new THREE.Mesh(new THREE.SphereGeometry(6.25, 48, 32), new THREE.MeshToonMaterial({ color: '#7fd0ff', gradientMap: grad, transparent: true, opacity: 0.45, depthWrite: false })); bulge.layers.set(NOINK); earth.add(bulge);
const sunBall = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.2, 0.9), fog: false })); sunBall.position.set(0, 20, -70); sunBall.layers.set(NOINK); space.add(sunBall);
const orbit = new THREE.Mesh(new THREE.TorusGeometry(42, 0.12, 6, 160), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.1, 0.8), fog: false })); orbit.rotation.x = Math.PI / 2; orbit.position.copy(sunBall.position); orbit.layers.set(NOINK); space.add(orbit);
const ticks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.16, 1.4), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.3, 0.9), fog: false }), 372); ticks.layers.set(NOINK); space.add(ticks);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
function setTicks(n) { ticks.count = n; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; _e.set(0, -a, 0); _q.setFromEuler(_e); _m.compose(new THREE.Vector3(Math.cos(a) * 42, 20, -70 + Math.sin(a) * 42), _q, new THREE.Vector3(1, 1, 1)); ticks.setMatrixAt(i, _m); } ticks.instanceMatrix.needsUpdate = true; }
setTicks(365);

// ---------- HOME (bedroom + rooftop)
const home = new THREE.Group(); home.position.set(3000, 0, 0); root.add(home);
const wood = canvasTex(256, 256, (g) => { g.fillStyle = '#c99a66'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#a87a4a'; g.lineWidth = 4; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(0, i * 32); g.lineTo(256, i * 32); g.stroke(); } }); wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(4, 4);
mesh(new THREE.BoxGeometry(14, 0.2, 12), '#ffffff', home, { map: wood }).position.set(0, -0.1, 0);
const wallP = canvasTex(256, 256, (g) => { g.fillStyle = '#bfe0d6'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 8; i++) g.fillRect(i * 32, 0, 12, 256); }); wallP.wrapS = wallP.wrapT = THREE.RepeatWrapping; wallP.repeat.set(4, 2);
mesh(new THREE.BoxGeometry(14, 7, 0.3), '#ffffff', home, { map: wallP }).position.set(0, 3.5, -4.6);
mesh(new THREE.BoxGeometry(0.3, 7, 12), '#ffffff', home, { map: wallP }).position.set(-6.5, 3.5, 0);
const winView = canvasTex(512, 384, (g) => { const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#5aa8e8'); gr.addColorStop(1, '#d6ecf7'); g.fillStyle = gr; g.fillRect(0, 0, 512, 384); g.fillStyle = '#9ab0c8'; for (let i = 0; i < 9; i++) g.fillRect(i * 60, 240 - (i * 37) % 90, 50, 200); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(140, 90, 70, 26, 0, 0, 7); g.fill(); g.lineWidth = 18; g.strokeStyle = '#f4f1ea'; g.strokeRect(0, 0, 512, 384); g.fillStyle = '#f4f1ea'; g.fillRect(248, 0, 16, 384); g.fillRect(0, 186, 512, 14); });
const win = unlit(winView, 3.2, 2.4, home, 2.6, 3.6, -4.42); win.material.color.setScalar(1.05);
const poster = unlit(canvasTex(256, 360, (g) => { g.fillStyle = '#241726'; g.fillRect(0, 0, 256, 360); g.fillStyle = '#4fa58a'; g.beginPath(); g.ellipse(128, 220, 80, 100, 0, 0, 7); g.fill(); g.fillStyle = '#e8853b'; g.beginPath(); g.moveTo(90, 120); g.quadraticCurveTo(80, 40, 150, 40); g.quadraticCurveTo(130, 90, 160, 120); g.fill(); g.fillStyle = '#f0c35a'; g.fillRect(70, 150, 120, 28); }), 1.4, 1.95, home, -2.6, 3.9, -4.42);
const stand = mesh(new THREE.BoxGeometry(1.3, 1.2, 1.1), '#3b5ba5', home); stand.position.set(2.4, 0.6, -2.9);
const homeClock = makeClock(home); homeClock.group.position.set(2.4, 1.62, -2.8);
const lamp = mesh(new THREE.CylinderGeometry(0.25, 0.4, 0.5, 16), '#f2c14e', home); lamp.position.set(2.0, 1.45, -3.2);
// rooftop at night (x +60 inside home)
const roof = new THREE.Group(); roof.position.set(60, 0, 0); home.add(roof);
mesh(new THREE.BoxGeometry(24, 0.5, 24), '#8f8a99', roof).position.y = -0.25;
for (let i = 0; i < 12; i++) mesh(new THREE.BoxGeometry(0.1, 1.1, 0.1), '#cfd6e0', roof).position.set(-6 + i * 1.1, 0.55, -6);
mesh(new THREE.BoxGeometry(12.2, 0.1, 0.1), '#cfd6e0', roof).position.set(0, 1.1, -6);
const tank = mesh(new THREE.CylinderGeometry(1.2, 1.2, 2.4, 20), '#3fa7d6', roof); tank.position.set(-5, 1.6, -3.6); mesh(new THREE.BoxGeometry(2.4, 0.4, 2.4), '#5a5468', roof).position.set(-5, 0.2, -3.6);
const tele = new THREE.Group(); tele.position.set(1.8, 0, -2.6); roof.add(tele);
for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; const leg = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.9, 6), '#241726', tele); leg.position.set(Math.cos(a) * 0.35, 0.9, Math.sin(a) * 0.35); leg.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); }
const tube = mesh(new THREE.CylinderGeometry(0.18, 0.26, 2.0, 16), '#fbfaf3', tele); tube.position.set(0.35, 2.1, -0.35); tube.rotation.set(-0.75, 0, -0.25);
const winTex = canvasTex(128, 256, (g) => { g.fillStyle = '#1a2240'; g.fillRect(0, 0, 128, 256); for (let y = 8; y < 256; y += 24) for (let x = 8; x < 128; x += 24) if (Math.random() > 0.45) { g.fillStyle = Math.random() > 0.5 ? '#ffd37a' : '#ffe9b8'; g.fillRect(x, y, 12, 14); } });
const windows = new THREE.MeshBasicMaterial({ map: winTex, fog: true });
for (let i = 0; i < 26; i++) { const h = 20 + rnd() * 60, w = 8 + rnd() * 10; const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), windows); b.position.set(-120 + i * 10 + rnd() * 5, h / 2 - 20, -70 - rnd() * 90); roof.add(b); }
const greenBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 4, 0.6), fog: false, transparent: true, opacity: 0.9 })); greenBeam.layers.set(NOINK); root.add(greenBeam);

// ---------- merge static geometry by material per set (draw calls: hundreds -> tens)
function mergeStatic(group) {
  group.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(group.matrixWorld).invert(); const buckets = new Map(); const kill = [];
  group.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.keep || o.material.isMeshBasicMaterial || o.material.transparent) return;
    let q = o.parent, dyn = false; while (q && q !== group) { if (q.userData.dynamic) dyn = true; q = q.parent; } if (dyn || o.userData.dynamic) return;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    const key = o.material.uuid; if (!buckets.has(key)) buckets.set(key, { mat: o.material, geos: [] }); buckets.get(key).geos.push(g); kill.push(o);
  });
  for (const o of kill) o.parent.remove(o);
  for (const b of buckets.values()) { const m = new THREE.Mesh(mergeGeometries(b.geos, false), b.mat); m.castShadow = true; m.receiveShadow = true; group.add(m); }
}
for (const d of [mgr, hutClock.group, homeClock.group, earth, laserBox]) d.userData.dynamic = true;
for (const s of [town, lab, home]) mergeStatic(s);

// ---------- character cards, contact blobs, effect cards
const geos = {};
function cardGeo(kind) { if (!geos[kind]) { const [w, h] = CARD_SIZE[kind]; const g = new THREE.PlaneGeometry(w / h, 1); g.translate(0, 0.5 - 25 / h, 0); geos[kind] = g; } return geos[kind]; }
const texCache = new Map();
function cardTex(kind, pose) { const key = kind + JSON.stringify(pose); if (texCache.has(key)) return texCache.get(key);
  const [w, h] = CARD_SIZE[kind]; const c = document.createElement('canvas'); c.width = w; c.height = h; drawCard(c, kind, pose);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (texCache.size > 240) { for (const v of texCache.values()) v.dispose(); texCache.clear(); } texCache.set(key, t); return t; }
const cards = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(cardGeo('raka'), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, fog: false })); m.layers.set(NOINK); m.renderOrder = 2; m.visible = false; root.add(m); return m; });
const blobs = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.layers.set(NOINK); root.add(m); return m; });
const fxTex = {}; for (const k of ['smoke', 'boom', 'sparkle', 'question', 'zzz', 'ptero', 'star', 'confetti', 'heat', 'ring']) fxTex[k] = canvasTex(512, 512, (g, c) => drawFx(c, k));
const fxPool = Array.from({ length: 40 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.4, fog: false, depthTest: true })); m.renderOrder = 3; m.layers.set(NOINK); root.add(m); return m; });
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
function placeBeam(m, from, to) { _a.set(...from); _b.set(...to); const d = _b.clone().sub(_a); m.position.copy(_a).addScaledVector(d, 0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }

const SETS = { town, lab, space, home };
const api = {
  camera, setLight, fog, setDay, setScreen, setTicks, hutClock, homeClock, mgr, earth, bulge, earthBall, sunBall, orbit, ticks, roof, tele,
  set(name) { for (const [k, g] of Object.entries(SETS)) g.visible = k === name; beam.visible = false; greenBeam.visible = false; skyMoon.visible = false; ticks.visible = false; orbit.visible = false; sunBall.visible = false; },
  frame() { sky.position.copy(camera.position); stars.position.copy(camera.position); },
  skyMoon(dir, size = 60) { skyMoon.visible = true; skyMoon.position.set(camera.position.x + dir[0], camera.position.y + dir[1], camera.position.z + dir[2]); skyMoon.scale.setScalar(size); skyMoon.quaternion.copy(camera.quaternion); },
  laser(on, from, to) { beam.visible = on; if (on) placeBeam(beam, from, to); },
  green(on, from, to) { greenBeam.visible = on; if (on) placeBeam(greenBeam, from, to); },
  chars(list) {
    blobs.forEach((b) => (b.visible = false)); const e = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
    cards.forEach((m, i) => { const d = list[i]; if (!d) { m.visible = false; return; }
      m.visible = true; m.geometry = cardGeo(d.kind); m.material.map = cardTex(d.kind, d.pose || {}); m.material.needsUpdate = true; m.material.color.setRGB(...(d.lit === false ? [1, 1, 1] : cardTint));
      const h = d.h; m.position.set(...d.pos); m.scale.set(h * (d.flip ? -1 : 1), h, 1); m.rotation.set(0, e.y, d.roll || 0);
      const b = blobs[i]; const [cw, ch] = CARD_SIZE[d.kind]; if (b && d.shadow !== false) { b.visible = true; b.position.set(d.pos[0], d.pos[1] + 0.03, d.pos[2]); b.scale.set(h * cw / ch * 0.55, h * 0.13, 1); } });
  },
  fx(list) { fxPool.forEach((m, i) => { const d = list[i]; if (!d) { m.visible = false; return; } m.visible = true; m.material.map = fxTex[d.kind]; m.material.needsUpdate = true;
      m.position.set(...d.pos); m.scale.setScalar(d.size); m.quaternion.copy(camera.quaternion); if (d.rot) m.rotateZ(d.rot); }); },
};
return api;
}
