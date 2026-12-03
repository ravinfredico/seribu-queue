// "In This Town #2: The Heaviest Coat": blocky 3D town (design/style-samples/round2/blocky.html look).
// Rounded-box people with drawn face decals, bright houses, brick paths, sky gradient, strong sun, warm grade.
// Sets (one scene, toggled with api.set): 'town' (Raka's street, school gate, beach-chair corner, town hall, warung)
// and 'home' (Raka's house inside: coat hook, dinner table, sideboard with rice pot and jar, payday calendar, kitchen door).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const HOME_X = 200;
const INK = '#241726';

export function buildWorld(root, camera) {
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const matCache = {};
const S = (c, o = {}) => { const k = String(c) + JSON.stringify(o, (key, v) => (v && v.isTexture ? v.uuid : v)); return matCache[k] || (matCache[k] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.65, ...o })); };
const geoCache = {};
const RB = (w, h, d, r = 0.08) => { const k = [w, h, d, r].join(','); return geoCache[k] || (geoCache[k] = new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.05, h / 2.05, d / 2.05))); };
const BOX = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const add = (geo, mat, x, y, z, p) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
function canvasTex(w, h, draw, repeat) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
const signTex = (text, w, h, bg, fg, font = 900, size = 0.55, radius = 0.2) => canvasTex(w, h, (g) => {
  g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, h * radius); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.fillStyle = fg; g.font = `${font} ${Math.round(h * size)}px Arial Black, DejaVu Sans, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + h * 0.03);
});
const plane = (tex, w, h, p, x, y, z, ry = 0, basic = false) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: tex, transparent: true }) : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; p.add(m); return m; };

// ---------- sky, lights
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({ fog: false, side: THREE.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: 'varying vec3 vp; void main(){ vp=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform vec3 top; uniform vec3 hor; varying vec3 vp; void main(){ float h=clamp(vp.y*2.2,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,.7)),1.);}' }));
sky.renderOrder = -1; root.add(sky);
const sun = new THREE.DirectionalLight(0xffffff, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
const sc = sun.shadow.camera; sc.left = -22; sc.right = 22; sc.top = 22; sc.bottom = -22; sc.near = 1; sc.far = 200; root.add(sun); root.add(sun.target);
const hemi = new THREE.HemisphereLight(0xcfe4ff, 0x8a6a4a, 1.0); root.add(hemi);
const lamp = new THREE.PointLight(0xffc27a, 0, 30, 1.6); lamp.castShadow = false; root.add(lamp);
const fog = new THREE.Fog(0xbfe0f5, 60, 320);
const LIGHTS = {
  day: { top: '#3f8fe8', hor: '#d6ecff', sun: '#fff0d8', si: 2.8, sky: '#cfe4ff', gnd: '#b39a7a', hi: 1.05, dir: [20, 36, 26], lamp: 0, grade: 'day' },
  dusk: { top: '#5a4fa8', hor: '#ffb47a', sun: '#ffae6a', si: 2.4, sky: '#b9a2e6', gnd: '#c4804b', hi: 0.95, dir: [-36, 14, 20], lamp: 0, grade: 'golden' },
  indoor: { top: '#0e1840', hor: '#24366e', sun: '#ffd9a8', si: 1.15, sky: '#ffd6a8', gnd: '#6a4a3a', hi: 0.85, dir: [8, 30, 22], lamp: 26, grade: 'golden' },
  indoorDay: { top: '#3f8fe8', hor: '#d6ecff', sun: '#fff0d8', si: 1.9, sky: '#ffe9cf', gnd: '#8a6a52', hi: 1.15, dir: [10, 30, 24], lamp: 6, grade: 'day' },
};
function setLight(name, focus) {
  const L = LIGHTS[name]; skyU.top.value.set(L.top); skyU.hor.value.set(L.hor);
  sun.color.set(L.sun); sun.intensity = L.si; hemi.color.set(L.sky); hemi.groundColor.set(L.gnd); hemi.intensity = L.hi;
  fog.color.set(L.hor);
  const fp = new THREE.Vector3(...focus); sun.target.position.copy(fp); sun.position.set(fp.x + L.dir[0], fp.y + L.dir[1], fp.z + L.dir[2]);
  lamp.intensity = L.lamp; lamp.position.set(HOME_X, 6.2, -1.0);
  bulb.material.emissiveIntensity = L.lamp ? 2.2 : 0.2;
  for (const w of nightWindows) w.material = name === 'dusk' ? winDusk : winDay;
  homeWindow.material = name === 'indoor' ? winNightIn : winDayIn;
  return L.grade;
}

// ---------- shared textures
const pave = canvasTex(512, 512, (g, w) => { g.fillStyle = '#d8d2c4'; g.fillRect(0, 0, w, w); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = ['#e6e0d2', '#cfc8b8', '#ddd6c6'][(x * 7 + y * 3) % 3]; g.fillRect(x * 64 + (y % 2) * 32 + 3, y * 64 + 3, 58, 58); } }, [30, 30]);
const brick = canvasTex(256, 256, (g, w) => { g.fillStyle = '#9c4a33'; g.fillRect(0, 0, w, w); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#c4603f' : '#b5553a'; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28); } }, [30, 1.6]);
const sand = canvasTex(256, 256, (g, w) => { g.fillStyle = '#f0d9a0'; g.fillRect(0, 0, w, w); for (let i = 0; i < 400; i++) { g.fillStyle = rnd() > 0.5 ? '#e6c98a' : '#f7e6b8'; g.fillRect(rnd() * w, rnd() * w, 3, 3); } }, [4, 4]);
const wood = canvasTex(256, 256, (g, w) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#b9824f', '#a8743f', '#c48d58'][i % 3]; g.fillRect(0, i * 32, w, 31); g.fillStyle = 'rgba(80,45,20,.35)'; g.fillRect(0, i * 32 + 30, w, 2); } }, [5, 5]);
const tiles = canvasTex(256, 256, (g, w) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#e9e1cf' : '#d9c9a8'; g.fillRect(x * 64, y * 64, 64, 64); } }, [6, 6]);
const winDay = S('#8cc3ea', { roughness: 0.15, metalness: 0.1 }), winDusk = S('#ffd27a', { emissive: '#ffb347', emissiveIntensity: 1.1 });
const nightWindows = [];

// =====================================================================  TOWN
const town = new THREE.Group(); root.add(town);
add(new THREE.PlaneGeometry(260, 260), S('#ffffff', { map: pave }), 0, 0, 0, town).rotation.x = -Math.PI / 2;
add(new THREE.PlaneGeometry(120, 3.4), S('#ffffff', { map: brick }), 0, 0.01, 0, town).rotation.x = -Math.PI / 2;
const brick2 = brick.clone(); brick2.repeat.set(1.6, 20); brick2.needsUpdate = true;
const p2 = add(new THREE.PlaneGeometry(3.4, 40), S('#ffffff', { map: brick2 }), 0, 0.012, -18, town); p2.rotation.x = -Math.PI / 2;
function house(x, z, w, h, col, trim, ry = 0, door = '#7a4a2e') {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; town.add(g);
  add(BOX(w, h, 5), S(col), 0, h / 2, 0, g);
  add(BOX(w + 0.5, 0.4, 5.5), S(trim), 0, h + 0.2, 0, g);
  const roof = add(new THREE.ConeGeometry(w * 0.78, 2.4, 4), S('#c4553a'), 0, h + 1.5, 0, g); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.7;
  add(RB(1.4, 2.6, 0.2, 0.05), S(door), 0, 1.3, 2.52, g);
  for (const s of [-1, 1]) for (let fy = 0; fy < Math.max(1, Math.floor((h - 1) / 2.6)); fy++) {
    const wx = s * (w / 2 - 1.2), wy = 2.2 + fy * 2.6;
    add(BOX(1.3, 1.4, 0.12), S('#ffffff'), wx, wy, 2.52, g);
    const glass = add(BOX(1.05, 1.15, 0.14), winDay, wx, wy, 2.54, g); nightWindows.push(glass);
    add(BOX(1.4, 0.18, 0.45), S('#9c5a3b'), wx, wy - 0.78, 2.7, g);
  }
  return g;
}
function tree(x, z, s = 1, p = town) {
  add(RB(0.5 * s, 2.6 * s, 0.5 * s, 0.1), S('#7a5030'), x, 1.3 * s, z, p);
  add(RB(2.4 * s, 2.0 * s, 2.4 * s, 0.4), S('#4fa34a'), x, 3.2 * s, z, p);
  add(RB(1.7 * s, 1.4 * s, 1.7 * s, 0.35), S('#62b85a'), x + 0.2 * s, 4.5 * s, z - 0.1, p);
}
function lampPost(x, z) { add(RB(0.25, 5.2, 0.25, 0.06), S('#3b3f52'), x, 2.6, z, town); add(RB(0.7, 0.5, 0.7, 0.12), S('#ffe9a8', { emissive: '#ffd27a', emissiveIntensity: 0.6 }), x, 5.35, z, town); }
// Raka's street (north side z=-8, houses face +z); Raka's house at x=0
const cols = [['#8fb6e6', '#ffffff'], ['#f2e19a', '#ffffff'], ['#f3a6b8', '#ffffff'], ['#a6e0c0', '#ffffff'], ['#f5c28a', '#ffffff'], ['#c7b3ec', '#ffffff']];
for (let i = -5; i <= 5; i++) { if (i === 0) continue; const c = cols[(i + 6) % 6]; house(i * 7, -8, 5.6, 5 + ((i * 7 + 13) % 3) * 1.2, c[0], c[1]); }
const rakaHouse = house(0, -8, 6, 5.4, '#7fc8c0', '#fff6e0', 0, '#c4553a');
add(RB(2.4, 0.5, 0.8, 0.1), S('#c4b6a0'), 0, 0.25, -5.0, town); // doorstep
plane(signTex('No. 7', 256, 128, '#fff6e0', INK), 0.9, 0.45, town, 1.3, 3.0, -5.42);
// south side houses (z=+10, facing -z), with gaps
for (const i of [-3, -1, 4]) { const c = cols[(i + 9) % 6]; house(i * 7, 11, 5.6, 5 + ((i * 5 + 3) % 3) * 1.2, c[0], c[1], Math.PI); }
for (const x of [-9, 9, 23]) lampPost(x, -4.4);
for (const x of [-16, 16]) tree(x, -4.6, 0.9);
// school gate at x=-30 (gate faces +z, kid stands in front)
const SCHOOL = [-30, 0, -2];
add(RB(1.0, 5.2, 1.0, 0.1), S('#e9e1cf'), SCHOOL[0] - 3.2, 2.6, SCHOOL[2] - 2, town); add(RB(1.0, 5.2, 1.0, 0.1), S('#e9e1cf'), SCHOOL[0] + 3.2, 2.6, SCHOOL[2] - 2, town);
add(RB(7.6, 1.1, 0.6, 0.1), S('#3b6fd9'), SCHOOL[0], 5.4, SCHOOL[2] - 2, town);
plane(signTex('SEKOLAH', 512, 96, '#3b6fd9', '#ffffff', 900, 0.62, 0.1), 6.6, 0.95, town, SCHOOL[0], 5.4, SCHOOL[2] - 1.68);
add(BOX(16, 6, 6), S('#f2e6c8'), SCHOOL[0], 3, SCHOOL[2] - 9, town); add(BOX(16.6, 0.5, 6.6), S('#c4553a'), SCHOOL[0], 6.2, SCHOOL[2] - 9, town);
for (let i = -3; i <= 3; i++) { const g = add(BOX(1.4, 1.5, 0.14), winDay, SCHOOL[0] + i * 2.2, 3.4, SCHOOL[2] - 5.95, town); nightWindows.push(g); }
const flagPole = add(RB(0.14, 7, 0.14, 0.04), S('#cccccc'), SCHOOL[0] + 5.5, 3.5, SCHOOL[2] - 3.6, town);
add(BOX(1.6, 0.5, 0.04), S('#d8343b'), SCHOOL[0] + 6.3, 6.6, SCHOOL[2] - 3.6, town); add(BOX(1.6, 0.5, 0.04), S('#ffffff'), SCHOOL[0] + 6.3, 6.1, SCHOOL[2] - 3.6, town);
// beach-chair corner at x=34, z=4: sand patch, palm, umbrella, deck chair, little pool
const BEACH = [34, 0, 5];
const sp = add(new THREE.CircleGeometry(7, 40), S('#ffffff', { map: sand }), BEACH[0], 0.02, BEACH[2], town); sp.rotation.x = -Math.PI / 2;
const pool = add(new THREE.CircleGeometry(2.6, 40), S('#4cc3e6', { roughness: 0.1, metalness: 0.1 }), BEACH[0] + 3.2, 0.04, BEACH[2] - 2.4, town); pool.rotation.x = -Math.PI / 2;
for (let i = 0; i < 6; i++) { const t = i / 5; add(RB(0.55, 1.2, 0.55, 0.15), S('#a8743f'), BEACH[0] - 4 + t * 0.9, 0.6 + i * 1.15, BEACH[2] - 3 - t * 0.4, town).rotation.z = -0.12; }
for (let i = 0; i < 5; i++) { const lf = add(RB(3.2, 0.25, 0.9, 0.12), S('#3f9a46'), BEACH[0] - 3, 7.3, BEACH[2] - 3.5, town); lf.rotation.y = i * 1.25; lf.rotation.z = -0.35; lf.translateX(1.4); }
const umb = add(new THREE.ConeGeometry(2.6, 1.1, 8), S('#e2564a'), BEACH[0] + 1.8, 4.2, BEACH[2] + 0.4, town);
add(RB(0.12, 4.0, 0.12, 0.04), S('#ffffff'), BEACH[0] + 1.8, 2.0, BEACH[2] + 0.4, town);
const chair = new THREE.Group(); chair.position.set(BEACH[0], 0, BEACH[2] + 1); town.add(chair);
add(RB(1.8, 0.2, 3.2, 0.06), S('#2fa3c4'), 0, 0.9, 0.3, chair); const back = add(RB(1.8, 0.2, 2.4, 0.06), S('#2fa3c4'), 0, 1.75, -1.6, chair); back.rotation.x = -0.95;
for (const [x, z] of [[-0.8, 1.6], [0.8, 1.6], [-0.8, -1.2], [0.8, -1.2]]) add(RB(0.14, 0.9, 0.14, 0.04), S('#ffffff'), x, 0.45, z, chair);
// town hall at (0,0,-36): columns, steps, banner
const HALL = [0, 0, -34];
add(BOX(22, 9, 8), S('#f4efe2'), HALL[0], 4.5, HALL[2] - 6, town); add(BOX(23, 1.0, 9), S('#e0d6bd'), HALL[0], 9.5, HALL[2] - 6, town);
const ped = add(new THREE.ConeGeometry(12, 3, 3), S('#e0d6bd'), HALL[0], 11.4, HALL[2] - 2.2, town); ped.rotation.y = Math.PI / 2; ped.rotation.z = 0; ped.scale.set(1, 1, 0.12); ped.rotation.x = 0;
for (let i = -4; i <= 4; i++) add(RB(0.9, 8, 0.9, 0.2), S('#ffffff'), HALL[0] + i * 2.4, 4.0, HALL[2] - 1.6, town);
for (let s = 0; s < 3; s++) add(BOX(22 - s, 0.35, 1.2), S('#d6ccb4'), HALL[0], 0.17 + s * 0.35, HALL[2] - 0.2 - s * 0.6, town);
plane(signTex('BALAI KOTA', 512, 110, '#c4553a', '#ffffff', 900, 0.6, 0.1), 9, 1.9, town, HALL[0], 8.4, HALL[2] - 1.0);
for (const x of [-12, 12]) tree(HALL[0] + x, HALL[2] + 1, 1.1);
// warung at (18, 0, 6) on the south side, counter faces -z (toward the street)
const WARUNG = [18, 0, 7];
const wg = new THREE.Group(); wg.position.set(...WARUNG); wg.rotation.y = Math.PI; town.add(wg);
add(RB(6.4, 1.9, 1.4, 0.08), S('#ffffff', { map: wood }), 0, 0.95, 1.2, wg); // counter (front at local z=+1.9)
add(RB(6.6, 0.18, 1.7, 0.05), S('#f4efe2'), 0, 1.98, 1.2, wg);
add(BOX(6.4, 4.6, 0.3), S('#e9c46a'), 0, 2.3, -1.6, wg); // back wall
for (const s of [-1, 1]) add(RB(0.3, 4.8, 0.3, 0.06), S('#7a4a2e'), s * 3.1, 2.4, 2.0, wg);
const awn = canvasTex(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#2f9a6e'; g.fillRect(i * 32, 0, 32, h); } });
const aw = add(BOX(7.2, 0.15, 2.6), S('#ffffff', { map: awn }), 0, 4.9, 1.0, wg); aw.rotation.x = 0.25;
plane(signTex('WARUNG BU WATI', 768, 120, '#2f9a6e', '#ffffff', 900, 0.5, 0.1), 5.8, 0.9, wg, 0, 5.4, 2.32);
for (let r = 0; r < 2; r++) { add(BOX(5.6, 0.12, 0.6), S('#7a4a2e'), 0, 2.7 + r * 1.0, -1.25, wg); for (let i = 0; i < 9; i++) add(RB(0.4, 0.55, 0.4, 0.08), S(['#e2564a', '#f2c14e', '#3b6fd9', '#2fa36b', '#ff8a3d'][(i + r * 2) % 5]), -2.4 + i * 0.6, 3.05 + r * 1.0, -1.2, wg); }
for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.28, 0.28, 0.5, 20), S('#d9e6ee', { transparent: true, opacity: 0.85 }), -2.4 + i * 0.5, 2.32, 1.0, wg); // jars of crackers
const kettle = add(RB(0.7, 0.6, 0.6, 0.25), S('#c0c6cc', { metalness: 0.5, roughness: 0.3 }), 2.2, 2.4, 1.0, wg);
const bench = add(RB(4.0, 0.25, 0.9, 0.08), S('#a8743f'), 0, 1.0, 3.4, wg); for (const s of [-1, 1]) add(RB(0.2, 1.0, 0.7, 0.05), S('#7a4a2e'), s * 1.7, 0.5, 3.4, wg);
const WAR_TEA = new THREE.Vector3(WARUNG[0] - 0.6, 2.3, WARUNG[2] - 1.0);

// =====================================================================  HOME (inside)
const home = new THREE.Group(); root.add(home);
const H = HOME_X;
add(new THREE.PlaneGeometry(20, 16), S('#ffffff', { map: wood }), H, 0, 0, home).rotation.x = -Math.PI / 2;
const wallTex = canvasTex(256, 256, (g, w) => { g.fillStyle = '#f3d9a4'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 8; i++) g.fillRect(i * 32 + 14, 0, 4, w); }, [6, 3]);
const wallM = S('#ffffff', { map: wallTex });
add(BOX(20, 8, 0.4), wallM, H, 4, -6.2, home); // back wall
add(BOX(0.4, 8, 16), wallM, H - 9.2, 4, 0, home); // left wall (front door side)
// right wall with kitchen doorway at z 0.6..3.0
add(BOX(0.4, 8, 6.8), wallM, H + 8.2, 4, -2.8, home); add(BOX(0.4, 8, 4.6), wallM, H + 8.2, 4, 5.3, home); add(BOX(0.4, 2.6, 2.4), wallM, H + 8.2, 6.7, 1.8, home);
add(RB(0.3, 5.6, 0.3, 0.05), S('#7a4a2e'), H + 8.0, 2.7, 0.55, home); add(RB(0.3, 5.6, 0.3, 0.05), S('#7a4a2e'), H + 8.0, 2.7, 3.05, home); add(RB(0.3, 0.3, 2.8, 0.05), S('#7a4a2e'), H + 8.0, 5.45, 1.8, home);
const kdoor = new THREE.Group(); kdoor.position.set(H + 8.3, 0, 3.0); home.add(kdoor); add(RB(0.12, 5.3, 2.3, 0.04), S('#b9824f'), 0, 2.65, -1.15, kdoor); kdoor.rotation.y = -1.3;
// kitchen beyond the doorway
add(new THREE.PlaneGeometry(8, 10), S('#ffffff', { map: tiles }), H + 12.4, 0.01, 1, home).rotation.x = -Math.PI / 2;
add(BOX(0.4, 8, 10), S('#cfe3d6'), H + 16.4, 4, 1, home);
add(RB(3, 2.0, 1.2, 0.06), S('#e9e1cf'), H + 13, 1.0, 4.6, home);
// wainscot + skirting
add(BOX(20, 1.6, 0.1), S('#c48d58'), H, 0.8, -5.98, home);
// window on the back wall
const winDayIn = S('#bfe4f7', { emissive: '#bfe4f7', emissiveIntensity: 0.5 }), winNightIn = S('#1e2c5e', { emissive: '#1e2c5e', emissiveIntensity: 0.4 });
add(RB(3.4, 2.8, 0.3, 0.05), S('#ffffff'), H + 0.5, 4.6, -5.98, home);
const homeWindow = add(BOX(3.0, 2.4, 0.32), winNightIn, H + 0.5, 4.6, -5.96, home);
add(BOX(0.12, 2.4, 0.36), S('#ffffff'), H + 0.5, 4.6, -5.9, home); add(BOX(3.0, 0.12, 0.36), S('#ffffff'), H + 0.5, 4.6, -5.9, home);
// front door (left wall), opens inward
const fdoor = new THREE.Group(); fdoor.position.set(H - 9.0, 0, -0.4); home.add(fdoor); add(RB(0.15, 5.2, 2.4, 0.04), S('#c4553a'), 0, 2.6, -1.2, fdoor);
add(RB(0.3, 5.6, 2.9, 0.05), S('#7a4a2e'), H - 9.05, 2.8, -1.6, home).scale.set(1, 1, 1);
// coat hook rail + the coat (on the back wall, left)
const HOOK = [H - 6.2, 5.6, -5.75];
add(RB(2.2, 0.3, 0.2, 0.06), S('#7a4a2e'), HOOK[0], HOOK[1], HOOK[2] - 0.1, home);
const hookPeg = add(RB(0.16, 0.16, 0.5, 0.05), S('#3b3f52', { metalness: 0.5, roughness: 0.3 }), HOOK[0], HOOK[1] - 0.05, HOOK[2] + 0.2, home);
// clock on the wall
const clockFace = canvasTex(256, 256, (g, w) => { g.fillStyle = '#fffdf3'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = INK; g.fillRect(128 + Math.cos(a) * 96 - 5, 128 + Math.sin(a) * 96 - 5, 10, 10); } });
const clock = new THREE.Group(); clock.position.set(H - 2.6, 5.8, -5.9); home.add(clock);
const cf = new THREE.Mesh(new THREE.CircleGeometry(0.8, 40), new THREE.MeshStandardMaterial({ map: clockFace, roughness: 0.6 })); cf.position.z = 0.02; clock.add(cf);
const hHand = add(BOX(0.08, 0.42, 0.03), S(INK), 0, 0, 0.06, clock), mHand = add(BOX(0.06, 0.62, 0.03), S(INK), 0, 0, 0.08, clock);
hHand.geometry = hHand.geometry.clone().translate(0, 0.21, 0); mHand.geometry = mHand.geometry.clone().translate(0, 0.31, 0);
const setClock = (h, m) => { hHand.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; mHand.rotation.z = -m / 60 * Math.PI * 2; };
// sideboard with rice pot and rice jar (back wall, right), calendar above
const SIDE = [H + 5.2, 0, -5.0];
add(RB(4.6, 2.2, 1.6, 0.08), S('#ffffff', { map: wood }), SIDE[0], 1.1, SIDE[2], home);
add(RB(4.8, 0.16, 1.8, 0.05), S('#f4efe2'), SIDE[0], 2.26, SIDE[2], home);
const pot = new THREE.Group(); pot.position.set(SIDE[0] - 0.9, 2.34, SIDE[2] + 0.1); home.add(pot);
add(new THREE.CylinderGeometry(0.75, 0.65, 0.9, 28, 1, true), S('#d8343b', { side: THREE.DoubleSide }), 0, 0.45, 0, pot);
add(new THREE.CylinderGeometry(0.65, 0.65, 0.06, 28), S('#4a2a2a'), 0, 0.03, 0, pot);
const potRice = add(new THREE.CylinderGeometry(0.7, 0.7, 0.3, 28), S('#fbfaf3', { roughness: 0.95 }), 0, 0.2, 0, pot);
for (const s of [-1, 1]) add(RB(0.3, 0.12, 0.2, 0.04), S('#4a2a2a'), s * 0.85, 0.75, 0, pot);
const jar = new THREE.Group(); jar.position.set(SIDE[0] + 1.2, 2.34, SIDE[2] + 0.1); home.add(jar);
add(new THREE.CylinderGeometry(0.62, 0.62, 1.8, 28, 1, true), S('#d9eef5', { transparent: true, opacity: 0.45, side: THREE.DoubleSide, roughness: 0.1 }), 0, 0.9, 0, jar);
add(new THREE.CylinderGeometry(0.66, 0.66, 0.22, 28), S('#2f9a6e'), 0, 1.9, 0, jar);
const jarRice = add(new THREE.CylinderGeometry(0.58, 0.58, 1, 28), S('#fbfaf3', { roughness: 0.95 }), 0, 0.5, 0, jar);
plane(signTex('BERAS', 256, 96, '#f2c14e', INK, 900, 0.6), 0.9, 0.34, jar, 0, 1.1, 0.64);
const setJar = (k) => { const h = Math.max(0.05, 1.7 * k); jarRice.scale.y = h; jarRice.position.y = h / 2 + 0.02; };
const calTex = (pay) => canvasTex(512, 640, (g, w, h) => {
  g.fillStyle = '#fffdf3'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8343b'; g.fillRect(0, 0, w, 120);
  g.fillStyle = '#fff'; g.font = '900 72px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DESEMBER', w / 2, 64);
  for (let i = 0; i < 35; i++) { const x = 36 + (i % 7) * 66, y = 160 + Math.floor(i / 7) * 92; g.fillStyle = i < 31 ? INK : '#bbb'; g.font = '700 36px Arial'; g.fillText(String((i % 31) + 1), x + 20, y + 30); }
  if (pay) { g.lineWidth = 12; g.strokeStyle = '#2f9a6e'; g.beginPath(); g.ellipse(36 + 3 * 66 + 20, 160 + 3 * 92 + 28, 50, 40, 0, 0, 7); g.stroke(); g.fillStyle = '#2f9a6e'; g.font = '900 56px Arial Black, Arial'; g.fillText('GAJIAN!', w / 2, 610); }
});
const cal = plane(calTex(true), 1.7, 2.1, home, SIDE[0] + 0.2, 4.6, -5.96);
// dinner table + stools + lamp
const TABLE = [H, 0, -1.2];
add(RB(5.2, 0.24, 2.8, 0.08), S('#ffffff', { map: wood }), TABLE[0], 1.9, TABLE[2], home);
for (const [x, z] of [[-2.3, -1.1], [2.3, -1.1], [-2.3, 1.1], [2.3, 1.1]]) add(RB(0.26, 1.8, 0.26, 0.05), S('#7a4a2e'), TABLE[0] + x, 0.9, TABLE[2] + z, home);
const cloth = add(RB(3.6, 0.04, 2.0, 0.02), S('#e9f0f7'), TABLE[0], 2.03, TABLE[2], home);
const stools = []; for (const [x, z, hh] of [[0, -2.8, 1.1], [-3.4, 0, 1.3], [3.4, 0, 1.3]]) { stools.push(add(RB(1.1, hh, 1.1, 0.12), S('#c4553a'), TABLE[0] + x, hh / 2, TABLE[2] + z, home)); }
const bulb = add(new THREE.SphereGeometry(0.35, 20, 12), new THREE.MeshStandardMaterial({ color: '#fff2c8', emissive: '#ffcf7a', emissiveIntensity: 2 }), H, 6.6, TABLE[2], home);
add(new THREE.ConeGeometry(1.2, 0.8, 24, 1, true), S('#2f9a6e', { side: THREE.DoubleSide }), H, 7.0, TABLE[2], home);
add(RB(0.06, 1.2, 0.06, 0.02), S(INK), H, 7.9, TABLE[2], home);
// plates (dad back-centre, raka left end, nisa right end, plus a spare by the pot)
function plate(p, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  add(new THREE.CylinderGeometry(0.62, 0.48, 0.1, 32), S('#ffffff', { roughness: 0.3 }), 0, 0.05, 0, g);
  const rice = add(new THREE.SphereGeometry(0.42, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), S('#fbfaf3', { roughness: 0.95 }), -0.05, 0.08, 0, g); rice.scale.y = 0.7;
  const side = add(RB(0.32, 0.16, 0.22, 0.06), S('#c97a3a'), 0.28, 0.14, 0.18, g); // tempe
  const greens = add(RB(0.3, 0.14, 0.22, 0.06), S('#4fa34a'), -0.32, 0.14, 0.2, g);
  const api2 = { g, set(k, withSides = true) { rice.visible = k > 0.02; rice.scale.set(Math.max(0.2, Math.sqrt(k)), 0.7 * Math.max(0.2, k), Math.max(0.2, Math.sqrt(k))); side.visible = greens.visible = withSides && k > 0.02; } };
  return api2;
}
const TY = 2.05;
const plates = { dad: plate(home, TABLE[0], TY, TABLE[2] - 0.75), raka: plate(home, TABLE[0] - 1.75, TY, TABLE[2] + 0.1), nisa: plate(home, TABLE[0] + 1.75, TY, TABLE[2] + 0.1) };
for (const p of Object.values(plates)) p.home = p.g.position.clone();
const glass = new THREE.Group(); home.add(glass); add(new THREE.CylinderGeometry(0.2, 0.16, 0.5, 16), S('#c46a2a', { transparent: true, opacity: 0.85, roughness: 0.1 }), 0, 0.25, 0, glass);
// broccoli prop on Raka's plate
const broc = new THREE.Group(); plates.raka.g.add(broc); broc.position.set(0.05, 0.12, 0.02);
add(RB(0.12, 0.3, 0.12, 0.04), S('#9cc46a'), 0, 0.12, 0, broc); for (const [x, y, z] of [[0, 0.34, 0], [0.13, 0.28, 0.06], [-0.12, 0.29, 0.05], [0.02, 0.3, -0.12]]) add(new THREE.IcosahedronGeometry(0.14, 1), S('#2f8a3a', { flatShading: true }), x, y, z, broc);
// notebook with the list (for Raka's suspect list)
const listTex = canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#fffdf3'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9fc3e6'; g.lineWidth = 3; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(0, i * 48); g.lineTo(w, i * 48); g.stroke(); } g.fillStyle = INK; g.font = '700 40px DejaVu Sans, Arial'; g.fillText('DAD\'S LIE?', 30, 40); g.font = '600 34px DejaVu Sans, Arial'; g.fillText('1. secret debt?', 30, 130); g.fillText('2. second family?', 30, 226); g.fillText('3. a spy?', 30, 322); });
const notebook = plane(listTex, 1.1, 0.82, home, 0, 0, 0); notebook.rotation.x = -Math.PI / 2;

// =====================================================================  PEOPLE (rounded-box bodies + face decals)
const faceTexCache = {};
function faceTex(f) {
  const key = JSON.stringify(f); if (faceTexCache[key]) return faceTexCache[key];
  const t = canvasTex(256, 256, (g, w) => {
    g.fillStyle = f.skin; g.fillRect(0, 0, w, w);
    const cx = 128, cy = 124, ex = f.expr;
    g.strokeStyle = INK; g.fillStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round';
    // brows
    g.lineWidth = 9;
    for (const k of [-1, 1]) {
      g.beginPath();
      if (ex === 'worried' || ex === 'sad') { g.moveTo(cx + k * 58 - k * 20, cy - 42); g.lineTo(cx + k * 58 + k * 22, cy - 54 + (ex === 'sad' ? 4 : 0)); g.moveTo(cx + k * 36, cy - 40); }
      else if (ex === 'angry' || ex === 'stern') { g.moveTo(cx + k * 34, cy - 40); g.lineTo(cx + k * 78, cy - 54); }
      else if (ex === 'shock') { g.moveTo(cx + k * 36, cy - 66); g.quadraticCurveTo(cx + k * 58, cy - 78, cx + k * 80, cy - 66); }
      else { g.moveTo(cx + k * 36, cy - 50); g.quadraticCurveTo(cx + k * 58, cy - 60, cx + k * 80, cy - 50); }
      g.stroke();
    }
    // eyes
    for (const k of [-1, 1]) {
      const x = cx + k * 56;
      if (f.blink || ex === 'smile' || ex === 'laugh') { g.lineWidth = 8; g.beginPath(); g.arc(x, cy + 6, 14, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); continue; }
      const big = ex === 'shock' ? 1.35 : 1;
      if (ex === 'shock') { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, cy, 20, 26, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); }
      g.fillStyle = INK; g.beginPath(); g.ellipse(x, cy + (ex === 'shock' ? 2 : 0), 13 * (ex === 'shock' ? 0.8 : big), 19 * (ex === 'shock' ? 0.8 : big), 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 5, cy - 7, 5, 0, 7); g.fill();
    }
    if (f.glasses) { g.lineWidth = 6; g.strokeStyle = f.glasses; for (const k of [-1, 1]) { g.beginPath(); g.roundRect(cx + k * 56 - 30, cy - 26, 60, 50, 12); g.stroke(); } g.beginPath(); g.moveTo(cx - 26, cy - 4); g.lineTo(cx + 26, cy - 4); g.stroke(); g.strokeStyle = INK; }
    if (f.shades) { g.fillStyle = '#1a1a24'; for (const k of [-1, 1]) { g.beginPath(); g.roundRect(cx + k * 56 - 34, cy - 24, 68, 42, 14); g.fill(); } g.fillRect(cx - 24, cy - 14, 48, 8); g.fillStyle = 'rgba(255,255,255,.5)'; for (const k of [-1, 1]) g.fillRect(cx + k * 56 - 20, cy - 16, 14, 6); }
    // blush
    if (f.blush !== false) { g.fillStyle = 'rgba(224,110,90,.4)'; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(cx + k * 92, cy + 34, 18, 9, 0, 0, 7); g.fill(); } }
    // mustache
    const my = cy + 60;
    if (f.mustache) { g.fillStyle = f.mustache; g.beginPath(); g.moveTo(cx - 52, my - 6); g.quadraticCurveTo(cx - 26, my - 28, cx, my - 16); g.quadraticCurveTo(cx + 26, my - 28, cx + 52, my - 6); g.quadraticCurveTo(cx + 26, my - 6, cx, my - 8); g.quadraticCurveTo(cx - 26, my - 6, cx - 52, my - 6); g.fill(); }
    // mouth
    g.lineWidth = 8; g.strokeStyle = INK;
    const m = f.talk ? 'talk' : ex;
    if (m === 'shock') { g.fillStyle = '#6e1d28'; g.beginPath(); g.ellipse(cx, my + 14, 16, 22, 0, 0, 7); g.fill(); }
    else if (m === 'talk') { g.fillStyle = '#6e1d28'; g.beginPath(); g.ellipse(cx, my + 8, 22, 14, 0, 0, 7); g.fill(); g.fillStyle = '#e8737a'; g.beginPath(); g.ellipse(cx, my + 14, 10, 5, 0, 0, 7); g.fill(); }
    else if (m === 'happy' || m === 'laugh') { g.fillStyle = '#6e1d28'; g.beginPath(); g.moveTo(cx - 40, my - 2); g.quadraticCurveTo(cx, my + 50, cx + 40, my - 2); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(cx - 30, my, 60, 9); }
    else if (m === 'smile' || m === 'smug') { g.beginPath(); g.moveTo(cx - 30, my + 2); g.quadraticCurveTo(cx, my + 24, cx + 30, my + 2); g.stroke(); }
    else if (m === 'worried' || m === 'sad' || m === 'stern' || m === 'angry') { g.beginPath(); g.moveTo(cx - 24, my + 16); g.quadraticCurveTo(cx, my + 2, cx + 24, my + 16); g.stroke(); }
    else if (m === 'strain') { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(cx - 30, my, 60, 22, 6); g.fill(); g.stroke(); g.beginPath(); g.moveTo(cx - 30, my + 11); g.lineTo(cx + 30, my + 11); g.lineWidth = 4; g.stroke(); }
    else if (m === 'chew') { g.beginPath(); g.ellipse(cx, my + 8, 14, 8, 0, 0, 7); g.fillStyle = '#6e1d28'; g.fill(); }
    else { g.beginPath(); g.moveTo(cx - 20, my + 8); g.lineTo(cx + 20, my + 8); g.stroke(); }
  });
  return (faceTexCache[key] = t);
}
const PEOPLE = {
  raka: { s: 0.74, skin: '#c98b5e', shirt: '#f2c14e', pants: '#3b5ba5', shoes: '#5a3b2a', hair: 'spiky', hairCol: '#4a3222' },
  dad: { s: 1.0, skin: '#b57a4f', shirt: '#e9e1cf', pants: '#4a4f5e', shoes: '#3a2a20', hair: 'short', hairCol: '#2b2230', mustache: '#2b2230', coat: '#6d7a3e', grey: true },
  nisa: { s: 0.6, skin: '#c98b5e', shirt: '#f3a6b8', pants: '#f3a6b8', skirt: '#e0457b', shoes: '#e0457b', hair: 'pigtails', hairCol: '#2b2230' },
  wati: { s: 0.95, skin: '#c48056', shirt: '#e8803a', pattern: true, pants: '#5a3b5e', shoes: '#5a3b2a', hair: 'hijab', hairCol: '#2f8a7e', apron: '#fff6e0' },
  dodi: { s: 0.7, skin: '#a8714a', shirt: '#ffffff', pants: '#d23a3a', shoes: '#1a1a24', hair: 'short', hairCol: '#1a1a24', bag: '#3b6fd9', tie: '#d23a3a' },
  guru: { s: 0.98, skin: '#d29a6e', shirt: '#a8865a', pants: '#a8865a', skirt: '#7a5e3e', shoes: '#3a2a20', hair: 'bun', hairCol: '#2b2230', glasses: '#7a2e2e' },
  beni: { s: 1.0, skin: '#c98b5e', shirt: '#ff8a3d', pattern: 'flowers', pants: '#f2e19a', shoes: '#f4f4f4', hair: 'short', hairCol: '#5a3b2a', shades: true },
  mayor: { s: 1.05, skin: '#d6a27a', shirt: '#3b3f52', pants: '#6a7fae', shoes: '#1a1a24', hair: 'slick', hairCol: '#1a1a24', mustache: '#1a1a24', sash: '#f2c14e', belly: 1.3, bigPants: true },
};
const patternTex = (base, kind) => canvasTex(128, 128, (g, w) => {
  g.fillStyle = base; g.fillRect(0, 0, w, w);
  if (kind === 'flowers') { for (const [x, y, c] of [[24, 24, '#fff36b'], [88, 40, '#ffffff'], [52, 96, '#4fc3a0'], [110, 108, '#fff36b']]) { g.fillStyle = c; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; g.beginPath(); g.arc(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 7, 0, 7); g.fill(); } g.fillStyle = '#e2564a'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } }
  else { g.fillStyle = '#7a2e1e'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const cx = x * 32 + 16 + (y % 2) * 16, cy = y * 32 + 16; g.beginPath(); g.moveTo(cx, cy - 10); g.lineTo(cx + 10, cy); g.lineTo(cx, cy + 10); g.lineTo(cx - 10, cy); g.fill(); } g.fillStyle = '#f2c14e'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(x * 32 + 16 + (y % 2) * 16, y * 32 + 16, 3, 0, 7); g.fill(); } }
}, [1.5, 1.5]);

function makePerson(id) {
  const P = PEOPLE[id];
  const g = new THREE.Group(); g.visible = false; root.add(g);
  const body = new THREE.Group(); body.scale.setScalar(P.s); g.add(body);
  const skin = S(P.skin), shirt = P.pattern ? S('#ffffff', { map: patternTex(P.shirt, P.pattern) }) : S(P.shirt), pants = S(P.pants), shoe = S(P.shoes);
  const legs = [];
  const hipY = 1.82;
  for (const s of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(s * 0.33, hipY, 0); body.add(leg);
    if (P.bigPants) { add(RB(1.5, 1.6, 1.6, 0.35), pants, s * 0.5, -0.8, 0.1, leg); }
    else add(RB(0.62, 1.55, 0.66, 0.06), pants, 0, -0.8, 0, leg);
    add(RB(0.68, 0.3, 0.86, 0.1), shoe, 0, -1.66, 0.08, leg);
    legs.push(leg);
  }
  const upper = new THREE.Group(); upper.position.y = hipY; body.add(upper); // pivot at the hips for bending
  const tw = 1.36 * (P.belly || 1);
  add(RB(tw, 1.5, 0.7 * (P.belly || 1), 0.12), shirt, 0, 0.73, 0, upper);
  if (P.skirt) add(RB(1.6, 0.75, 1.0, 0.12), S(P.skirt), 0, 0.02, 0, upper);
  if (P.apron) add(RB(1.2, 1.5, 0.06, 0.03), S(P.apron), 0, 0.35, 0.42, upper);
  if (P.tie) add(RB(0.2, 0.7, 0.06, 0.03), S(P.tie), 0, 1.05, 0.38, upper);
  if (P.sash) { const sh = add(RB(0.32, 2.1, 0.08, 0.03), S(P.sash, { metalness: 0.3, roughness: 0.4 }), 0, 0.75, 0.34 * (P.belly || 1) + 0.12, upper); sh.rotation.z = 0.62; }
  if (P.bag) add(RB(1.1, 1.2, 0.5, 0.12), S(P.bag), 0, 0.75, -0.6, upper);
  let coat = null, pockets = [];
  if (P.coat) { // the work coat: longer, darker, two big patch pockets that bulge with pebbles
    coat = new THREE.Group(); upper.add(coat);
    const cm = S(P.coat, { roughness: 0.85 });
    add(RB(1.5, 1.6, 0.8, 0.1), cm, 0, 0.75, 0, coat);
    add(RB(1.5, 0.9, 0.8, 0.1), cm, 0, -0.35, 0, coat); // skirt of the coat to mid thigh
    add(RB(0.5, 0.9, 0.05, 0.02), S(P.shirt), 0, 1.1, 0.41, coat); // shirt showing at the neck
    for (const s of [-1, 1]) { const lap = add(RB(0.32, 0.9, 0.06, 0.02), S(THREE.Color.prototype.isColor ? P.coat : P.coat, { roughness: 0.85 }), s * 0.3, 1.1, 0.43, coat); lap.rotation.z = s * 0.25; lap.material = S('#56622f', { roughness: 0.85 }); }
    for (const s of [-1, 1]) { const pk = new THREE.Group(); pk.position.set(s * 0.42, -0.25, 0.42); coat.add(pk); add(RB(0.55, 0.6, 0.18, 0.08), S('#5a6630', { roughness: 0.9 }), 0, 0, 0, pk); add(RB(0.6, 0.12, 0.2, 0.04), S('#4a5528', { roughness: 0.9 }), 0, 0.3, 0.02, pk); pockets.push(pk); }
    add(RB(0.6, 0.18, 0.06, 0.03), S('#e9e1cf'), -0.4, 1.35, 0.42, coat).visible = false;
  }
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(s * (tw / 2 + 0.32), 1.38, 0); upper.add(arm);
    add(RB(0.6, 1.45, 0.64, 0.08), coat ? S(P.coat, { roughness: 0.85 }) : shirt, 0, -0.62, 0, arm);
    const hand = add(RB(0.56, 0.42, 0.6, 0.1), skin, 0, -1.5, 0, arm);
    arms.push({ arm, hand });
  }
  const head = new THREE.Group(); head.position.y = 1.5; upper.add(head);
  const faceMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7, map: faceTex({ skin: P.skin, expr: 'neutral', blink: false, talk: false, mustache: P.mustache || null, glasses: P.glasses || null, shades: !!P.shades }) });
  add(RB(1.25, 1.2, 1.15, 0.22), [skin, skin, skin, skin, faceMat, skin], 0, 0.6, 0, head);
  const hc = S(P.hairCol, { roughness: 0.85 });
  if (P.hair === 'short' || P.hair === 'spiky' || P.hair === 'pigtails' || P.hair === 'bun' || P.hair === 'slick') {
    add(RB(1.32, 0.3, 1.22, 0.1), hc, 0, 1.2, -0.02, head);
    add(RB(1.32, 0.8, 0.3, 0.1), hc, 0, 0.85, -0.5, head);
    if (P.grey) for (const s of [-1, 1]) add(RB(0.08, 0.5, 0.5, 0.03), S('#b8b8c0'), s * 0.64, 0.85, -0.2, head);
  }
  if (P.hair === 'spiky') for (let i = 0; i < 4; i++) { const sp2 = add(new THREE.ConeGeometry(0.22, 0.5, 4), hc, -0.45 + i * 0.3, 1.45, -0.1 - (i % 2) * 0.2, head); sp2.rotation.z = (i - 1.5) * 0.2; }
  if (P.hair === 'pigtails') for (const s of [-1, 1]) { add(RB(0.36, 0.7, 0.36, 0.15), hc, s * 0.82, 0.75, -0.15, head); add(RB(0.4, 0.14, 0.4, 0.05), S('#f2c14e'), s * 0.82, 1.08, -0.15, head); }
  if (P.hair === 'bun') add(new THREE.SphereGeometry(0.34, 16, 10), hc, 0, 1.45, -0.4, head);
  if (P.hair === 'slick') add(RB(1.36, 0.16, 1.26, 0.06), S('#2b2230', { roughness: 0.2, metalness: 0.2 }), 0, 1.32, -0.02, head);
  if (P.hair === 'hijab') {
    const hm = S(P.hairCol, { roughness: 0.9 });
    add(RB(1.45, 0.4, 1.35, 0.18), hm, 0, 1.22, -0.02, head);
    for (const s of [-1, 1]) add(RB(0.14, 1.3, 1.35, 0.06), hm, s * 0.7, 0.55, -0.02, head);
    add(RB(1.45, 1.3, 0.2, 0.08), hm, 0, 0.6, -0.65, head);
    add(RB(1.7, 0.7, 1.0, 0.25), hm, 0, -0.15, -0.05, head); // drape over the shoulders
  }
  // held props
  const props = {};
  const phone = add(RB(0.2, 0.5, 0.08, 0.03), S('#1a1a24'), 0.1, -1.6, 0.35, arms[1].arm); props.phone = phone;
  const paper = add(BOX(0.7, 0.9, 0.02), S('#ffffff'), 0, -1.6, 0.45, arms[1].arm); paper.rotation.x = 0.3; props.paper = paper;
  const teaG = new THREE.Group(); teaG.position.set(0, -1.75, 0.45); arms[1].arm.add(teaG); add(new THREE.CylinderGeometry(0.2, 0.16, 0.45, 16), S('#c46a2a', { transparent: true, opacity: 0.85, roughness: 0.1 }), 0, 0.15, 0, teaG); props.tea = teaG;
  const scoop = new THREE.Group(); scoop.position.set(0, -1.75, 0.35); arms[1].arm.add(scoop); add(RB(0.12, 0.8, 0.08, 0.03), S('#e9e1cf'), 0, 0.2, 0, scoop); add(new THREE.SphereGeometry(0.2, 12, 8, 0, 7, 0, 1.4), S('#e9e1cf', { side: THREE.DoubleSide }), 0, -0.25, 0.05, scoop); props.scoop = scoop;
  const pebHand = new THREE.Group(); pebHand.position.set(0, -1.78, 0.38); arms[1].arm.add(pebHand); props.pebbles = pebHand;
  for (const k of [-1, 0, 1]) { const pb = add(new THREE.IcosahedronGeometry(0.13, 1), S('#8a8f99', { flatShading: true, roughness: 0.9 }), k * 0.18, 0.02, 0.05, pebHand); pb.scale.set(1.2, 0.75, 1); }
  for (const k in props) props[k].visible = false;
  return { id, g, body, upper, legs, arms, head, faceMat, pockets, coat, props, P };
}
const ARMS = { // [shoulder rot x, rot z] per side (left, right); negative x = forward
  down: [[0.04, -0.06], [0.04, 0.06]],
  up: [[-0.1, -2.6], [-0.1, 2.6]],
  wave: [[0.04, -0.06], [0, 2.4]],
  hold: [[-1.3, -0.15], [-1.3, 0.15]],
  phone: [[0.04, -0.06], [-0.25, -2.85]],
  point: [[0.04, -0.06], [-1.5, 0.0]],
  lift: [[-2.7, -0.15], [-2.7, 0.15]],
  push: [[-1.2, -0.05], [-1.2, 0.05]],
  scoop: [[-1.2, 0.1], [-1.0, -0.3]],
  give: [[0.04, -0.06], [-1.25, -0.2]],
  hug: [[-1.0, 0.6], [-1.0, -0.6]],
  fists: [[0.2, -0.3], [0.2, 0.3]],
  table: [[-1.15, 0.25], [-1.15, -0.25]],
  eat: [[-1.15, 0.25], [-1.75, -0.1]],
};
const people = {}; for (const id of Object.keys(PEOPLE)) people[id] = makePerson(id);
function posePerson(p, c, f) {
  const pose = c.pose || {};
  p.g.visible = true; p.g.position.set(...c.pos); p.g.rotation.set(0, c.ry || 0, 0);
  if (c.scale) p.body.scale.setScalar(p.P.s * c.scale); else p.body.scale.setScalar(p.P.s);
  const sit = pose.sit; const step = pose.step;
  const a = ARMS[pose.arms || 'down'] || ARMS.down;
  for (let i = 0; i < 2; i++) {
    const swing = step !== undefined ? Math.sin(step) * 0.45 * (i ? 1 : -1) : 0;
    p.legs[i].rotation.set(sit ? -1.45 : swing, 0, 0);
    p.arms[i].arm.rotation.set(a[i][0] + (pose.arms ? 0 : -swing * 0.8) + (pose.armBob ? Math.sin(f / 3 + i) * 0.1 : 0), 0, a[i][1]);
  }
  if (pose.wave !== undefined && pose.arms === 'wave') p.arms[1].arm.rotation.z = 2.4 + Math.sin(pose.wave) * 0.35;
  p.upper.rotation.set(pose.bend || 0, 0, pose.tilt || 0);
  p.upper.position.y = 1.82 + (step !== undefined ? Math.abs(Math.cos(step)) * 0.08 : 0);
  const bs = p.P.s * (c.scale || 1); p.body.position.y = sit ? sit - 1.82 * bs : (pose.lift || 0);
  p.head.rotation.set(pose.nod || 0, pose.look || 0, pose.headTilt || 0);
  for (const k in p.props) p.props[k].visible = pose.prop === k;
  if (p.pockets.length) { const b = pose.bulge ?? 1; for (const pk of p.pockets) pk.scale.set(1 + 0.25 * b, 1 + 0.35 * b, 1 + 2.2 * b); }
  const talk = pose.talk && Math.floor(f / 3) % 3 !== 2;
  p.faceMat.map = faceTex({ skin: p.P.skin, expr: pose.expr || 'neutral', blink: !!pose.blink, talk: !!talk, mustache: p.P.mustache || null, glasses: p.P.glasses || null, shades: !!p.P.shades });
}

// coat on the hook (separate from Dad's): same coat, hanging, pockets bulging
const hookCoat = new THREE.Group(); hookCoat.position.set(HOOK[0], HOOK[1] - 0.15, HOOK[2] + 0.55); home.add(hookCoat);
{ const cm = S('#6d7a3e', { roughness: 0.85 });
  add(RB(1.7, 2.6, 0.6, 0.12), cm, 0, -1.3, 0, hookCoat); add(RB(0.5, 2.3, 0.5, 0.1), cm, -1.0, -1.35, -0.05, hookCoat); add(RB(0.5, 2.3, 0.5, 0.1), cm, 1.0, -1.35, -0.05, hookCoat);
  add(RB(1.0, 0.4, 0.5, 0.12), S('#56622f', { roughness: 0.85 }), 0, -0.1, 0.06, hookCoat);
  for (const s of [-1, 1]) add(RB(0.3, 1.1, 0.06, 0.02), S('#56622f'), s * 0.32, -0.7, 0.32, hookCoat).rotation.z = s * 0.25;
}
const hookPockets = [];
for (const s of [-1, 1]) { const pk = new THREE.Group(); pk.position.set(s * 0.45, -2.15, 0.32); hookCoat.add(pk); add(RB(0.62, 0.68, 0.2, 0.09), S('#5a6630', { roughness: 0.9 }), 0, 0, 0, pk); add(RB(0.66, 0.14, 0.22, 0.04), S('#4a5528', { roughness: 0.9 }), 0, 0.33, 0.02, pk); hookPockets.push(pk); }
for (const pk of hookPockets) pk.scale.set(1.25, 1.35, 3.2);
// the open pocket full of pebbles (reveal close-up)
const pebbleGeo = new THREE.IcosahedronGeometry(0.16, 1);
const pebbleMats = ['#8a8f99', '#9da3ad', '#7a7f88', '#a6a29a'].map((c) => S(c, { flatShading: true, roughness: 0.9 }));
const spill = new THREE.Group(); hookCoat.add(spill); spill.position.set(-0.45, -1.88, 0.55);
for (let i = 0; i < 26; i++) { const m = add(pebbleGeo, pebbleMats[i % 4], (rnd() - 0.5) * 0.6, (rnd() - 0.2) * 0.25, (rnd() - 0.5) * 0.25, spill); m.scale.set(0.8 + rnd() * 0.5, 0.6 + rnd() * 0.3, 0.8 + rnd() * 0.4); m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); }
spill.visible = false;

// wheelbarrow full of pebbles (the mayor)
const barrow = new THREE.Group(); town.add(barrow);
{ add(RB(2.4, 0.9, 1.6, 0.12), S('#2f9a6e'), 0, 1.2, 0, barrow); const w = add(new THREE.CylinderGeometry(0.45, 0.45, 0.25, 24), S('#1a1a24'), 0, 0.45, 1.0, barrow); w.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) { const h2 = add(RB(0.14, 0.14, 2.2, 0.04), S('#7a4a2e'), s * 0.75, 1.2, -1.7, barrow); h2.rotation.x = -0.25; add(RB(0.14, 0.8, 0.14, 0.04), S('#3b3f52'), s * 0.75, 0.4, -0.5, barrow); }
  for (let i = 0; i < 60; i++) { const m = add(pebbleGeo, pebbleMats[i % 4], (rnd() - 0.5) * 2.0, 1.6 + rnd() * 0.5 * (1 - Math.abs(rnd() - 0.5)), (rnd() - 0.5) * 1.3, barrow); m.scale.setScalar(1.3 + rnd() * 0.9); m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); }
}

// falling pebbles + sprite fx pool
const fallers = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(pebbleGeo, pebbleMats[i % 4]); m.castShadow = true; m.scale.set(1.2, 0.8, 1); m.visible = false; root.add(m); fallers.push(m); }
const spriteTex = {};
function fxTex(kind) {
  if (spriteTex[kind]) return spriteTex[kind];
  return (spriteTex[kind] = canvasTex(256, 256, (g, w, h) => {
    g.lineJoin = 'round';
    if (kind === 'flash') { const rg = g.createRadialGradient(128, 128, 4, 128, 128, 126); rg.addColorStop(0, 'rgba(255,255,240,1)'); rg.addColorStop(0.25, 'rgba(255,228,120,.95)'); rg.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,250,220,.95)'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? 26 : 118; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.fill(); }
    if (kind === 'sparkle') { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 14 : 116; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.fill(); g.strokeStyle = '#ffe066'; g.lineWidth = 6; g.stroke(); }
    if (kind === 'sweat') { g.fillStyle = '#9fd6ff'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 30); g.quadraticCurveTo(200, 150, 128, 220); g.quadraticCurveTo(56, 150, 128, 30); g.fill(); g.stroke(); }
    if (kind === 'question') { g.font = '900 220px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 18; g.strokeStyle = INK; g.strokeText('?', 128, 136); g.fillStyle = '#ffd84a'; g.fillText('?', 128, 136); }
    if (kind === 'steam') { g.lineCap = 'round'; for (const x of [80, 128, 176]) { g.beginPath(); for (let k = 0; k <= 16; k++) g.lineTo(x + 12 * Math.sin(k * 0.9), 230 - k * 12); g.lineWidth = 16; g.strokeStyle = 'rgba(255,255,255,.85)'; g.stroke(); } }
    if (kind === 'heart') { g.fillStyle = '#e2564a'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 210); g.bezierCurveTo(10, 130, 50, 30, 128, 80); g.bezierCurveTo(206, 30, 246, 130, 128, 210); g.fill(); g.stroke(); }
    if (kind === 'lines') { g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 12; for (let i = 0; i < 5; i++) { const y = 50 + i * 38; g.beginPath(); g.moveTo(30 + (i % 2) * 30, y); g.lineTo(220 - (i % 2) * 20, y); g.stroke(); } }
  }));
}
const tagTexCache = {};
const tagTex = (t, bg = '#fffdf3', fg = INK) => tagTexCache[t + bg] || (tagTexCache[t + bg] = signTex(t, 768, 192, bg, fg, 900, 0.42, 0.3));
const sprites = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, toneMapped: false })); m.renderOrder = 10; m.visible = false; root.add(m); sprites.push(m); }

const SETS = { town, home };
const api = {
  camera, fog, setLight, HOME_X, SCHOOL, BEACH, HALL, WARUNG, TABLE, HOOK, SIDE, WAR_TEA, plates, setClock, setJar, hookCoat, hookPockets, spill, pot, potRice, kdoor, fdoor, barrow, notebook, glass, broc, cal,
  set(name) { for (const [k, g] of Object.entries(SETS)) g.visible = k === name; for (const p of Object.values(people)) p.g.visible = false; },
  frame() { sky.position.copy(camera.position); },
  reset() { // per-frame defaults for movable props
    for (const k of ['dad', 'raka', 'nisa']) { plates[k].set(0, false); plates[k].g.position.copy(plates[k].home); } broc.visible = false; notebook.visible = false; glass.visible = false; spill.visible = false; barrow.visible = false;
    setJar(0.15); potRice.visible = true; potRice.position.y = 0.2; kdoor.rotation.y = -1.3; kdoor.visible = true; fdoor.rotation.y = 0; setClock(7, 0);
    hookCoat.visible = true; hookCoat.rotation.set(0, 0, 0); hookCoat.position.set(HOOK[0], HOOK[1] - 0.15, HOOK[2] + 0.55);
  },
  // cast-library portrait: the character alone on a flat magenta key (keyed out to a transparent PNG afterwards)
  portrait(kind, cam) {
    for (const g of Object.values(SETS)) g.visible = false; for (const p of Object.values(people)) p.g.visible = false; for (const sp of sprites) sp.visible = false; for (const m of fallers) m.visible = false;
    const pose = { expr: 'happy', arms: kind === 'beni' ? 'phone' : 'down', prop: kind === 'beni' ? 'phone' : kind === 'wati' ? 'tea' : null };
    if (kind === 'wati') pose.arms = 'give';
    posePerson(people[kind], { kind, pos: [0, 0, 0], ry: 0.35, pose }, 0);
    const h = PEOPLE[kind].s * (kind === 'mayor' ? 5.0 : 5.1);
    cam.position.set(0, h * 0.52, h * 2.15); cam.up.set(0, 1, 0); cam.lookAt(0, h * 0.5, 0); cam.fov = 30; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    sky.position.copy(cam.position); setLight('day', [0, 2, 0]); skyU.top.value.set('#ff00ff'); skyU.hor.value.set('#ff00ff'); fog.near = 1e5; fog.far = 1e6;
  },
  chars(list, f) { for (const c of list) posePerson(people[c.kind], c, f); },
  // fx: {kind, pos, size, rot, alpha, text, bg}; 'pebble' items are 3D pebbles
  fx(list) {
    let si = 0, pi = 0; for (const s of sprites) s.visible = false; for (const m of fallers) m.visible = false;
    for (const e of list) {
      if (e.kind === 'pebble') { const m = fallers[pi++]; if (!m) continue; m.visible = true; m.position.set(...e.pos); m.rotation.set(e.rot || 0, (e.rot || 0) * 0.7, 0); m.scale.set(1.2 * (e.size || 1), 0.8 * (e.size || 1), e.size || 1); continue; }
      const s = sprites[si++]; if (!s) continue; s.visible = true;
      s.material.map = e.kind === 'tag' ? tagTex(e.text, e.bg) : fxTex(e.kind); s.material.opacity = e.alpha ?? 1; s.material.needsUpdate = true;
      s.position.set(...e.pos); s.quaternion.copy(camera.quaternion); s.rotateZ(e.rot || 0);
      const sz = e.size || 1; s.scale.set(e.kind === 'tag' ? sz * 4 : sz, sz, 1);
    }
  },
};
return api;
}
