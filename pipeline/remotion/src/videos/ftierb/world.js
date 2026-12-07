// "In This Town: F Tier" world, comic-book 3D toon. The skill's machinery (templates/bridge/): camera-relative frozen
// sun with long soft shadows, two-tone shading (shade.js, plus halftone dots in the shade), painted canvas textures on
// every surface (paint.ts + the painters below), built parts on every building (plinth, cornice, sills, hoods, door
// step, chimney + pot), sky shader, fog = horizon colour, painted cloud cards, light shafts, a living layer per set.
// Sets sit far apart, only the active one is visible:
//   town   (x 0)     superhero suburb: street with houses, Willow Park School behind its fence and gate, the Power
//                    Ranking board, the cracked playground, the bike shed and the thumbs-up anthill, the school bus
//   cafe   (x 1000)  school cafeteria: floating S-tier table with its glow ring, long tables, serving counter, the bins
//                    corner with Raka's crate, the crack in the wall where the crumbs go
//   hall   (x 2000)  locker corridor (Blaze corners Raka here)
//   class  (x 3000)  classroom: desks, chalkboard "POWERS 101", Raka's desk (pencil)
//   square (x 4000)  town square on Hero Day: clock tower with the giant stone hero statue, stage, bunting, shops,
//                    lawns, drains, cracks, the ant carpet + ant pillars
//   panel  (x 5000)  "You see," comic panel: sunburst, the ant counter, a globe, the giant balance scale
import * as THREE from 'three';
import { NOINK } from './ink';
import { ctex, rep, stoneHD, cobbleHD, roofHD, grassHD, planksHD, cloudHD, CLOUD_GOLD } from './paint';
import { TONE, LIGHTS, twoTone, untone } from './shade';
import { makeCast } from './people';

const INK = '#241726';
const FONT = 'Arial Black, DejaVu Sans, Arial';
export const X = { town: 0, cafe: 1000, hall: 2000, cls: 3000, square: 4000, panel: 5000 };

export function buildWorld(root, camera) {
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const U = (a, b) => a + (b - a) * rnd();
const mats = {};
const lam = (color, o = {}) => { const k = 'L' + color + JSON.stringify(o, (key, v) => (v && v.isTexture ? v.uuid : v && v.isColor ? v.getHexString() : v)); return mats[k] || (mats[k] = twoTone(new THREE.MeshLambertMaterial({ color, ...o }), 1, o.ht ?? 1)); };
const phong = (color, o = {}) => { const k = 'P' + color + JSON.stringify(o, (key, v) => (v && v.isColor ? v.getHexString() : v)); return mats[k] || (mats[k] = twoTone(new THREE.MeshPhongMaterial({ color, ...o }), 1, 0.5)); };
const basic = (map, o = {}) => new THREE.MeshBasicMaterial({ map, fog: false, ...o });
const add = (geo, mat, x, y, z, p, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; p.add(m); return m; };
const BOX = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const box = (w, h, d, mat, x, y, z, p, ry = 0) => add(BOX(w, h, d), mat, x, y, z, p, ry);
const cyl = (a, b, h, mat, x, y, z, p, s = 20) => add(new THREE.CylinderGeometry(a, b, h, s), mat, x, y, z, p);
const sph = (r, mat, x, y, z, p) => add(new THREE.SphereGeometry(r, 24, 16), mat, x, y, z, p);
function canvasTex(w, h, draw, repeat) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
const noInk = (o) => { o.traverse((c) => c.layers.set(NOINK)); return o; };

// ------------------------------------------------------------------ painted textures (textures.md 5: flat colour
// fields, thin painted joints 3-5 px at 1080p, seams as dark tints, blotches, never a flat ground)
const blot = (g, x, y, r, col, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
const asphalt = ctex('ft_asphalt', 1024, 1024, (g, r) => {
  g.fillStyle = '#6a6f82'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 40; i++) blot(g, r() * 1024, r() * 1024, 60 + r() * 120, r() > 0.5 ? '255,255,255' : '40,40,60', 0.06);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.18)' : 'rgba(30,30,45,.22)'; g.fillRect(r() * 1024, r() * 1024, 2, 2); }
  g.strokeStyle = 'rgba(40,38,55,.45)'; g.lineWidth = 2;
  for (let i = 0; i < 6; i++) { let x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 60; y += r() * 40; g.lineTo(x, y); } g.stroke(); }
});
const roadTex = ctex('ft_road', 1024, 256, (g, r) => {
  g.drawImage(asphalt.image, 0, 0, 1024, 256);
  g.fillStyle = '#f2f0e6'; g.fillRect(0, 14, 1024, 7); g.fillRect(0, 235, 1024, 7);
  g.fillStyle = '#ffcf3a'; for (let x = 0; x < 1024; x += 128) g.fillRect(x + 20, 124, 72, 8);
});
const paveTex = ctex('ft_pave', 1024, 1024, (g, r) => {
  g.fillStyle = '#b8b1a6'; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const c = ['#e9e3d6', '#ddd6c8', '#e3ddcf', '#d6cebf'][Math.floor(r() * 4)]; g.fillStyle = c; g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x * 128 + 5, y * 128 + 5, 118, 4); if (r() < 0.12) { g.strokeStyle = 'rgba(110,100,90,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x * 128 + r() * 128, y * 128); g.lineTo(x * 128 + r() * 128, y * 128 + 128); g.stroke(); } }
});
const courtTex = ctex('ft_court', 2048, 2048, (g, r) => { // cracked playground with painted games
  g.drawImage(asphalt.image, 0, 0, 2048, 2048); g.fillStyle = 'rgba(120,150,190,.18)'; g.fillRect(0, 0, 2048, 2048);
  g.lineWidth = 14; g.strokeStyle = '#ffffff'; g.strokeRect(120, 120, 1808, 1808); g.beginPath(); g.moveTo(1024, 120); g.lineTo(1024, 1928); g.stroke(); g.beginPath(); g.arc(1024, 1024, 220, 0, 7); g.stroke();
  const hop = [['#ff6f6f', 1], ['#ffd23a', 2], ['#5ad08a', 1], ['#6fb0ff', 2], ['#c58aff', 1]]; let y = 1700;
  for (const [c, n] of hop) { for (let k = 0; k < n; k++) { const x = 300 + (n === 2 ? (k ? 90 : -90) : 0); g.fillStyle = c; g.fillRect(x - 80, y - 80, 160, 160); g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(x - 80, y - 80, 160, 160); } y -= 170; }
  g.strokeStyle = 'rgba(30,25,40,.85)'; // the cracks
  for (let i = 0; i < 9; i++) { let x = r() * 2048, yy = r() * 2048; g.lineWidth = 6; g.beginPath(); g.moveTo(x, yy); for (let k = 0; k < 9; k++) { x += (r() - 0.5) * 180; yy += (r() - 0.3) * 160; g.lineTo(x, yy); if (r() < 0.3) { g.moveTo(x, yy); g.lineTo(x + (r() - 0.5) * 120, yy + (r() - 0.5) * 120); g.moveTo(x, yy); } } g.stroke(); }
});
const plaster = (key, col) => ctex('ft_pl' + key, 512, 512, (g, r) => { g.fillStyle = col; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 26; i++) blot(g, r() * 512, r() * 512, 40 + r() * 90, r() > 0.5 ? '255,255,255' : '110,80,60', r() > 0.5 ? 0.09 : 0.06); for (let i = 0; i < 3; i++) { let x = r() * 512, y = r() * 400; g.strokeStyle = 'rgba(110,90,70,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 30; y += 20 + r() * 30; g.lineTo(x, y); } g.stroke(); } });
const brickTex = ctex('ft_brick', 1024, 1024, (g, r) => { g.fillStyle = '#e8cfb0'; g.fillRect(0, 0, 1024, 1024); const bw = 128, bh = 44; for (let y = 0, row = 0; y < 1024; y += bh, row++) for (let x = -(row % 2) * bw / 2; x < 1024; x += bw) { g.fillStyle = ['#c9573a', '#bf4f36', '#d4633f', '#b84a33', '#cc5c3c'][Math.floor(r() * 5)]; g.fillRect(x + 3, y + 3, bw - 6, bh - 6); g.fillStyle = 'rgba(255,230,200,.18)'; g.fillRect(x + 4, y + 4, bw - 8, 4); } for (let i = 0; i < 14; i++) blot(g, r() * 1024, r() * 1024, 80 + r() * 100, '70,40,30', 0.08); });
const linoTex = ctex('ft_lino', 1024, 1024, (g, r) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#f1e6cf' : '#7fb8c9'; g.fillRect(x * 128, y * 128, 128, 128); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x * 128 + 6, y * 128 + 6, 50, 4); } g.strokeStyle = 'rgba(60,60,80,.35)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 1024); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(1024, i * 128); g.stroke(); } for (let i = 0; i < 30; i++) blot(g, r() * 1024, r() * 1024, 60, '80,70,60', 0.05); });
const lockerTex = (col) => ctex('ft_lock' + col, 512, 1024, (g, r) => { g.fillStyle = '#3b3f52'; g.fillRect(0, 0, 512, 1024); for (let i = 0; i < 2; i++) { const x = i * 256; g.fillStyle = col; g.fillRect(x + 8, 8, 240, 1008); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x + 12, 12, 232, 10); g.fillStyle = 'rgba(30,30,50,.45)'; for (let k = 0; k < 5; k++) g.fillRect(x + 70, 90 + k * 26, 116, 8); g.fillStyle = '#d8dbe6'; g.fillRect(x + 196, 480, 22, 80); g.fillStyle = INK; g.font = '700 40px DejaVu Sans'; g.fillText(String(100 + Math.floor(r() * 300)), x + 30, 980); for (let k = 0; k < 6; k++) blot(g, x + r() * 240, r() * 1024, 40, '20,20,40', 0.08); } });
const woodTex = planksHD();
const soilTex = ctex('ft_soil', 512, 512, (g, r) => { g.fillStyle = '#b07a48'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 1800; i++) { g.fillStyle = ['rgba(90,55,30,.5)', 'rgba(220,170,110,.5)', 'rgba(60,35,20,.45)'][Math.floor(r() * 3)]; g.beginPath(); g.arc(r() * 512, r() * 512, 1.5 + r() * 3, 0, 7); g.fill(); } });
const grass = grassHD();
const stoneT = stoneHD();
const cobble = cobbleHD();

// ------------------------------------------------------------------ sky, sun, fog, clouds
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, burst: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), new THREE.ShaderMaterial({ fog: false, side: THREE.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: 'varying vec3 vp; void main(){ vp=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform float burst; varying vec3 vp;
    void main(){ float h=clamp(vp.y*1.8,0.,1.); vec3 c=mix(hor,top,pow(h,.65));
      if(burst>0.){ float a=atan(vp.x,vp.z)*12.; float ray=step(0.,sin(a)); c=mix(c, mix(hor,top,.35+.3*ray), burst); }
      gl_FragColor=vec4(c,1.);}` }));
sky.renderOrder = -1; noInk(sky); root.add(sky);
const sun = new THREE.DirectionalLight(0xffffff, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02;
const sc = sun.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 260; root.add(sun); root.add(sun.target);
const hemi = new THREE.HemisphereLight(0xdcecff, 0xb49a78, 0.5); root.add(hemi);
const fog = new THREE.Fog(0xbfe0f5, 40, 340);
const fwd = new THREE.Vector3(), sdir = new THREE.Vector3();
let curLight = 'day';
function setLight(name, focus) {
  const L = LIGHTS[name]; curLight = name;
  untone(L.top, skyU.top.value); untone(L.hor, skyU.hor.value); untone(L.fog, fog.color); fog.near = L.fogNear; fog.far = L.fogFar;
  TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift); TONE.uTerm.value = L.term; TONE.uSat.value = L.sat;
  camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
  if (L.dir) sdir.set(...L.dir).normalize(); // interiors: world sun through the windows
  else { const az = L.az * Math.PI / 180, el = L.el * Math.PI / 180; sdir.copy(fwd).applyAxisAngle(new THREE.Vector3(0, 1, 0), -az); sdir.multiplyScalar(Math.cos(el)); sdir.y = Math.sin(el); }
  const fp = new THREE.Vector3(...focus); sun.target.position.copy(fp); sun.position.copy(fp).addScaledVector(sdir, 120); sun.target.updateMatrixWorld();
  for (const w of nightWin) w.material = name === 'night' ? winNight : name === 'golden' ? winGold : winDay;
  for (const c of clouds) c.material.map = name === 'golden' ? cloudGoldTex[c.userData.i % 3] : cloudDayTex[c.userData.i % 3];
  for (const s of shafts) s.material.opacity = name === 'night' ? 0.10 : name === 'indoor' ? 0.22 : 0.16;
  for (const s of shafts) s.material.color.set(name === 'night' ? '#9fb8ff' : '#fff2c8');
  return L.grade;
}
const cloudDayTex = [0, 1, 2].map((i) => cloudHD(i + 1)), cloudGoldTex = [0, 1, 2].map((i) => cloudHD(i + 1, CLOUD_GOLD));
const clouds = [];
function cloudRing(cx, cz, n, rad, y0) { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + U(-0.2, 0.2); const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshBasicMaterial({ map: cloudDayTex[0], transparent: true, depthWrite: false, fog: false })); const s = U(70, 130); m.scale.set(s, s, 1); m.position.set(cx + Math.cos(a) * rad, y0 + U(0, 60), cz + Math.sin(a) * rad); m.lookAt(cx, m.position.y, cz); m.userData.i = i; noInk(m); m.renderOrder = -0.5; root.add(m); clouds.push(m); } }
cloudRing(0, -20, 12, 520, 70); cloudRing(X.square, -10, 12, 520, 80);
const shafts = [];
function shaft(p, x, y, z, w, h, ry, rz) { const t = canvasTex(64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); const gx = g.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, 64, 256); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide, color: '#fff2c8' }));
  m.position.set(x, y, z); m.rotation.set(0, ry, rz); noInk(m); p.add(m); shafts.push(m); return m; }

// shared building parts
const winDay = phong('#8fc7f0', { shininess: 80, specular: new THREE.Color('#ffffff') }), winGold = lam('#ffd27a', { emissive: new THREE.Color('#ffb347'), emissiveIntensity: 0.9 }), winNight = lam('#ffd98a', { emissive: new THREE.Color('#ffc25a'), emissiveIntensity: 1.6 });
const nightWin = [];
const white = lam('#f6f1e6'), trim = lam('#fffaf0'), dark = lam('#3b3046');
function windowAt(p, x, y, z, w = 1.2, h = 1.5, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  box(w + 0.24, h + 0.24, 0.12, trim, 0, 0, 0, g);
  const gl = box(w, h, 0.14, winDay, 0, 0, 0.01, g); nightWin.push(gl);
  box(0.07, h, 0.18, trim, 0, 0, 0.02, g); box(w, 0.07, 0.18, trim, 0, 0.1, 0.02, g);
  box(w + 0.44, 0.12, 0.34, white, 0, -h / 2 - 0.16, 0.12, g); // sill
  box(w + 0.4, 0.14, 0.26, white, 0, h / 2 + 0.2, 0.08, g); // hood
  return g;
}
function gable(w, d, h, mat) { const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.4, 0); s.lineTo(0, h); s.lineTo(w / 2 + 0.4, 0); s.lineTo(-w / 2 - 0.4, 0); const geo = new THREE.ExtrudeGeometry(s, { depth: d + 0.6, bevelEnabled: false }); geo.translate(0, 0, -(d + 0.6) / 2); return new THREE.Mesh(geo, mat); }
function house(p, x, z, w, h, d, col, roofCol, ry, opts = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const wt = rep(plaster(col, col), w / 4, h / 4);
  box(w, h, d, lam('#ffffff', { map: wt }), 0, h / 2, 0, g);
  box(w + 0.16, 0.5, d + 0.16, lam('#8a7a70', { map: rep(stoneT, w / 3, 0.25) }), 0, 0.25, 0, g); // plinth
  box(w + 0.5, 0.28, d + 0.5, white, 0, h + 0.14, 0, g); // cornice
  const rt = rep(roofHD(roofCol), 2, 1.5); rt.wrapS = rt.wrapT = THREE.RepeatWrapping;
  const roof = gable(w, d, h * 0.42, lam('#ffffff', { map: rt })); roof.position.y = h + 0.28; roof.castShadow = roof.receiveShadow = true; g.add(roof);
  box(0.9, 2.2, 0.9, lam('#ffffff', { map: rep(brickTex, 0.5, 1.2) }), w * 0.28, h + h * 0.42, -d * 0.15, g); // chimney
  cyl(0.18, 0.2, 0.5, lam('#c9573a'), w * 0.28, h + h * 0.42 + 1.35, -d * 0.15, g, 10); // pot
  const dx = opts.door ?? 0;
  box(1.3, 2.3, 0.14, lam(opts.doorCol || '#7a4a8a'), dx, 1.65, d / 2 + 0.04, g);
  box(1.6, 0.18, 0.18, white, dx, 2.9, d / 2 + 0.1, g); box(1.9, 0.22, 0.9, lam('#c8bfae'), dx, 0.61, d / 2 + 0.45, g); // hood + step
  sph(0.06, lam('#ffd23a'), dx + 0.45, 1.6, d / 2 + 0.14, g);
  const floors = Math.max(1, Math.floor((h - 0.8) / 2.8));
  for (let fl = 0; fl < floors; fl++) for (const s of [-1, 1]) windowAt(g, s * (w / 2 - 1.3), 2.2 + fl * 2.8 + (fl ? 0 : 0.2), d / 2 + 0.05);
  if (floors > 1) windowAt(g, dx, 5.2, d / 2 + 0.05, 1.0, 1.2);
  return g;
}
function tree(p, x, z, s = 1, col = '#4fae4a') {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g);
  cyl(0.22, 0.32, 3, lam('#7a5030'), 0, 1.5, 0, g, 10);
  const leaf = lam(col), leaf2 = lam('#3f9a44');
  for (const [dx, dy, dz, r] of [[0, 3.6, 0, 1.6], [0.9, 3.2, 0.4, 1.1], [-0.9, 3.3, -0.3, 1.2], [0.2, 4.6, -0.2, 1.1], [-0.4, 3.1, 0.9, 1.0]]) { const m = add(new THREE.IcosahedronGeometry(r, 1), dx > 0 ? leaf : leaf2, dx, dy, dz, g); m.rotation.set(dx, dz, dy); }
  return g;
}
function hedge(p, x, z, w, ry = 0) { const m = add(new THREE.CapsuleGeometry(0.5, w, 4, 10), lam('#3f9a44'), x, 0.55, z, p); m.rotation.set(0, ry, Math.PI / 2); return m; }
function lampPost(p, x, z, glow = false) { cyl(0.09, 0.12, 4.6, dark, x, 2.3, z, p, 8); box(0.6, 0.12, 0.12, dark, x + 0.25, 4.55, z, p); const h = sph(0.28, lam('#fff4c8', { emissive: new THREE.Color('#ffd27a'), emissiveIntensity: glow ? 2.5 : 0.3 }), x + 0.5, 4.35, z, p); return h; }
const signTex = (text, w, h, bg, fg, size = 0.55, border = true) => canvasTex(w, h, (g) => { g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, h * 0.18); g.fill(); if (border) { g.lineWidth = Math.max(6, h * 0.05); g.strokeStyle = INK; g.stroke(); } g.fillStyle = fg; g.font = `900 ${Math.round(h * size)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + h * 0.04); });
const plane = (map, w, h, p, x, y, z, ry = 0, unlit = true) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), unlit ? basic(map, { transparent: true }) : lam('#ffffff', { map, transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; p.add(m); return m; };

// ===================================================================================== TOWN (x 0)
const town = new THREE.Group(); root.add(town);
{ const gp = add(new THREE.PlaneGeometry(600, 600), lam('#ffffff', { map: rep(grass, 120, 120) }), 0, 0, 0, town); gp.rotation.x = -Math.PI / 2; }
{ const rd = add(new THREE.PlaneGeometry(300, 8), lam('#ffffff', { map: rep(roadTex, 75, 1) }), 0, 0.01, 0, town); rd.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { box(300, 0.2, 0.3, lam('#d8d2c4'), 0, 0.1, s * 4.15, town); const sw = add(new THREE.PlaneGeometry(300, 3.2), lam('#ffffff', { map: rep(paveTex, 75, 0.8) }), 0, 0.2, s * 5.9, town); sw.rotation.x = -Math.PI / 2; } }
// south row of houses (face -z)
const hcols = ['#9cc7ef', '#f6df8e', '#f4a9b8', '#a8e2c3', '#f7c58e', '#c9b5ee', '#f0efe6'];
const rcols = ['#c4553a', '#5a6fae', '#3f8a6a', '#a8483a', '#6a5aa0'];
for (let i = -6; i <= 6; i++) { const h = 6 + ((i * 7 + 20) % 3) * 1.4; house(town, i * 11, 15, 8, h, 7, hcols[(i + 7) % 7], rcols[(i + 7) % 5], Math.PI, { doorCol: ['#7a4a8a', '#3b6fd9', '#2f9a6e', '#d6332a'][(i + 8) % 4] }); hedge(town, i * 11 - 2.6, 8.6, 2.6); hedge(town, i * 11 + 2.6, 8.6, 2.6);
  if (i % 2 === 0) tree(town, i * 11 + 5.5, 9.4, 0.9); }
for (let i = 0; i < 6; i++) { const mb = new THREE.Group(); mb.position.set(-60 + i * 22 + 3.5, 0, 8.4); town.add(mb); cyl(0.05, 0.05, 1.1, dark, 0, 0.55, 0, mb, 6); box(0.4, 0.35, 0.6, lam(['#e8463a', '#3b6fd9', '#2f9a6e'][i % 3]), 0, 1.25, 0, mb); }
for (const x of [-44, -22, 22, 44, 66]) lampPost(town, x, 7.6);
for (const x of [-33, 11, 55]) lampPost(town, x, -7.6);
{ const hy = new THREE.Group(); hy.position.set(-8, 0, 7.8); town.add(hy); cyl(0.2, 0.24, 0.8, lam('#e8322e'), 0, 0.4, 0, hy, 12); sph(0.2, lam('#e8322e'), 0, 0.85, 0, hy); for (const s of [-1, 1]) { const n = cyl(0.08, 0.08, 0.2, lam('#ffd23a'), s * 0.22, 0.55, 0, hy, 8); n.rotation.z = Math.PI / 2; } }
// north side west of the school: more houses
for (let i = -6; i <= -2; i++) house(town, i * 11 - 6, -15, 8, 6.4 + (i % 2) * 1.4, 7, hcols[(i + 9) % 7], rcols[(i + 9) % 5], 0);
// school fence, gate, building
const SCHOOL = { gate: [0, 0, -8], board: [-6.5, 0, -11], play: [19, 0, -16], shed: [34, 0, -14], hill: [38.5, 0, -10.5], bus: [-24, 0, 1.6] };
{ const fm = lam('#2f5fbf'); box(26, 0.9, 0.5, lam('#ffffff', { map: rep(brickTex, 12, 0.5) }), -16, 0.45, -8, town); box(42, 0.9, 0.5, lam('#ffffff', { map: rep(brickTex, 20, 0.5) }), 25, 0.45, -8, town);
  for (let x = -28; x <= 46; x += 0.6) { if (Math.abs(x) < 2.8) continue; cyl(0.03, 0.03, 1.4, fm, x, 1.6, -8, town, 6); }
  for (const s of [-1, 1]) { box(60, 0.08, 0.08, fm, s > 0 ? 25 : -16, 2.25, -8, town); }
  for (const s of [-1, 1]) { box(1.0, 4.4, 1.0, lam('#ffffff', { map: rep(brickTex, 0.5, 2) }), s * 3.0, 2.2, -8, town); sph(0.45, white, s * 3.0, 4.75, -8, town); }
  const arch = new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.14, 8, 32, Math.PI), fm); arch.position.set(0, 4.3, -8); arch.castShadow = true; town.add(arch);
  plane(signTex('WILLOW PARK SCHOOL', 1024, 160, '#ffd23a', INK, 0.5), 5.0, 0.8, town, 0, 5.6, -7.9);
  const path = add(new THREE.PlaneGeometry(5, 20), lam('#ffffff', { map: rep(paveTex, 1.2, 5) }), 0, 0.02, -18, town); path.rotation.x = -Math.PI / 2;
  // building
  const sb = new THREE.Group(); sb.position.set(6, 0, -34); town.add(sb);
  box(40, 10, 10, lam('#ffffff', { map: rep(brickTex, 10, 2.6) }), 0, 5, 0, sb);
  box(40.6, 0.6, 10.6, white, 0, 10.3, 0, sb); box(40.4, 0.7, 10.4, lam('#8a7a70', { map: rep(stoneT, 10, 0.25) }), 0, 0.35, 0, sb);
  box(41, 0.4, 11, white, 0, 5.1, 0, sb); // string course
  for (let i = -6; i <= 6; i++) { if (Math.abs(i) <= 1) continue; windowAt(sb, i * 2.9, 2.8, 5.05, 1.6, 2.0); windowAt(sb, i * 2.9, 7.6, 5.05, 1.6, 2.0); }
  box(6, 4, 1.2, lam('#2f5fbf'), 0, 2.2, 5.4, sb); box(4.4, 3.4, 0.2, lam('#7fc0e8', { emissive: new THREE.Color('#2a5a7a'), emissiveIntensity: 0.2 }), 0, 1.8, 6.0, sb);
  const ped = gable(10, 1.4, 2.4, white); ped.position.set(0, 10.6, 4.4); sb.add(ped);
  const cf = canvasTex(256, 256, (g) => { g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 50); g.moveTo(128, 128); g.lineTo(180, 140); g.stroke(); });
  plane(cf, 1.6, 1.6, sb, 0, 11.6, 5.15, 0, false);
  plane(signTex('EVERY POWER COUNTS', 1024, 140, '#2f5fbf', '#ffffff', 0.5), 6.4, 0.9, sb, 0, 4.7, 6.05);
  cyl(0.08, 0.08, 9, lam('#d8dbe6'), 14, 4.5, 7, sb, 8);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3, 12, 1), lam('#ffd23a', { side: THREE.DoubleSide })); flag.position.set(15.1, 8.3, 7); sb.add(flag); flag.userData.base = flag.geometry.attributes.position.array.slice(); SCHOOL.flag = flag;
  for (const x of [-18, 18]) tree(town, 6 + x, -26, 1.2);
}
// Power Ranking board (unlit face so the text stays readable, skill gotcha)
const rankTex = canvasTex(1024, 1280, (g) => {
  g.fillStyle = '#1d2a5c'; g.fillRect(0, 0, 1024, 1280); g.lineWidth = 24; g.strokeStyle = '#ffd23a'; g.strokeRect(12, 12, 1000, 1256);
  g.fillStyle = '#ffd23a'; g.font = `900 92px ${FONT}`; g.textAlign = 'center'; g.fillText('POWER RANKING', 512, 130);
  const rows = [['1', 'BLAZE', 'fire hands', 'S', '#ff7a1a'], ['2', 'THEO', 'super strength', 'S', '#ff7a1a'], ['3', 'MIA', 'flight', 'S', '#ff7a1a'], ['4', 'NOVA', 'flight', 'A', '#ffd23a'], ['5', 'IKE', 'ice breath', 'A', '#ffd23a']];
  g.textAlign = 'left'; let y = 250;
  for (const [n, name, pw, tier, c] of rows) { g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(50, y - 64, 924, 92); g.fillStyle = '#ffffff'; g.font = `900 60px ${FONT}`; g.fillText(n, 80, y); g.fillText(name, 190, y); g.font = '700 38px DejaVu Sans'; g.fillStyle = '#b8c4ee'; g.fillText(pw, 560, y - 4); g.fillStyle = c; g.font = `900 72px ${FONT}`; g.fillText(tier, 890, y + 4); y += 112; }
  g.fillStyle = '#b8c4ee'; g.font = `900 70px ${FONT}`; g.textAlign = 'center'; g.fillText('.  .  .', 512, y + 10); y += 120;
  g.textAlign = 'left'; g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(50, y - 64, 924, 92); g.fillStyle = '#ffffff'; g.font = `900 52px ${FONT}`; g.fillText('411', 70, y); g.fillText('GUS', 210, y); g.font = '700 38px DejaVu Sans'; g.fillStyle = '#b8c4ee'; g.fillText('glows a bit', 560, y - 4); g.fillStyle = '#9fd6a0'; g.font = `900 64px ${FONT}`; g.fillText('E', 890, y + 4); y += 130;
  g.fillStyle = '#e8322e'; g.fillRect(40, y - 76, 944, 116); g.fillStyle = '#ffffff'; g.font = `900 56px ${FONT}`; g.fillText('412', 70, y + 2); g.fillText('RAKA', 210, y + 2); g.font = '700 38px DejaVu Sans'; g.fillText('talks to ants', 520, y - 2); g.font = `900 84px ${FONT}`; g.fillStyle = '#ffd23a'; g.fillText('F', 886, y + 10);
});
{ const b = new THREE.Group(); b.position.set(...SCHOOL.board); b.rotation.y = 0.25; town.add(b);
  for (const s of [-1, 1]) cyl(0.12, 0.12, 3, dark, s * 2.0, 1.5, 0, b, 8);
  box(4.8, 6.0, 0.35, lam('#2f5fbf'), 0, 5.6, -0.1, b); const face = plane(rankTex, 4.4, 5.5, b, 0, 5.6, 0.09); face.castShadow = false;
  box(5.2, 0.35, 0.7, lam('#ffd23a'), 0, 8.75, 0, b); for (const s of [-1, 0, 1]) sph(0.16, lam('#fff4c8', { emissive: new THREE.Color('#ffd27a'), emissiveIntensity: 1.5 }), s * 1.6, 8.6, 0.4, b);
  SCHOOL.boardFace = face; }
// cracked playground
{ const P = SCHOOL.play; const ct = add(new THREE.PlaneGeometry(20, 14), lam('#ffffff', { map: courtTex }), P[0], 0.03, P[2], town); ct.rotation.x = -Math.PI / 2;
  // slide
  const sl = new THREE.Group(); sl.position.set(P[0] + 6, 0, P[2] - 4); town.add(sl);
  for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) cyl(0.07, 0.07, 3, lam('#e8463a'), x, 1.5, z, sl, 8);
  box(1.4, 0.15, 1.4, lam('#ffd23a'), 0, 2.9, 0, sl); for (let k = 0; k < 6; k++) box(1.2, 0.06, 0.1, lam('#e8463a'), 0, 0.5 + k * 0.45, -0.65, sl);
  const ch = box(1.0, 0.12, 4.2, lam('#3b9ad9'), 0, 1.5, 2.4, sl); ch.rotation.x = 0.68; for (const s of [-1, 1]) { const r2 = box(0.1, 0.3, 4.2, lam('#3b9ad9'), s * 0.5, 1.62, 2.4, sl); r2.rotation.x = 0.68; }
  // swing set: two ropes per seat, A-frame each end (skill readability trap)
  const sw = new THREE.Group(); sw.position.set(P[0] - 6, 0, P[2] - 3); town.add(sw);
  for (const s of [-1, 1]) for (const k of [-1, 1]) { const leg = cyl(0.08, 0.08, 3.6, lam('#2f9a6e'), s * 2.6, 1.7, k * 0.7, sw, 8); leg.rotation.x = -k * 0.38; }
  const bar = cyl(0.09, 0.09, 5.6, lam('#2f9a6e'), 0, 3.35, 0, sw, 8); bar.rotation.z = Math.PI / 2;
  for (const sx of [-1, 1]) { for (const k of [-0.35, 0.35]) cyl(0.015, 0.015, 2.5, dark, sx * 1.2 + k, 2.1, 0, sw, 4); box(0.9, 0.08, 0.35, lam('#e8463a'), sx * 1.2, 0.85, 0, sw); }
  // bench + basketball hoop
  box(2.4, 0.12, 0.5, lam('#ffffff', { map: woodTex }), P[0] + 1, 0.55, P[2] + 6.2, town); for (const s of [-1, 1]) box(0.1, 0.55, 0.4, dark, P[0] + 1 + s * 1.0, 0.28, P[2] + 6.2, town);
  cyl(0.1, 0.12, 4, dark, P[0] - 9.6, 2, P[2] + 2, town, 8); box(0.1, 1.2, 1.8, white, P[0] - 9.4, 3.9, P[2] + 2, town); const ring = add(new THREE.TorusGeometry(0.3, 0.03, 6, 20), lam('#e8632a'), P[0] - 9.05, 3.45, P[2] + 2, town); ring.rotation.x = Math.PI / 2;
}
// bike shed + bikes + the thumbs-up anthill
{ const S = SCHOOL.shed; const sh = new THREE.Group(); sh.position.set(...S); town.add(sh);
  for (const [x, z] of [[-4, -1.5], [4, -1.5], [-4, 1.5], [4, 1.5]]) cyl(0.09, 0.09, 2.8, dark, x, 1.4, z, sh, 8);
  const rf = box(9, 0.14, 3.8, lam('#3f8a6a', { map: rep(roofHD('#3f8a6a', true), 2, 1) }), 0, 2.95, 0, sh); rf.rotation.x = -0.12;
  box(9, 2.6, 0.12, lam('#ffffff', { map: rep(woodTex, 2, 0.6) }), 0, 1.3, -1.6, sh);
  for (let i = 0; i < 4; i++) { const bk = new THREE.Group(); bk.position.set(-3 + i * 2, 0, 0); bk.rotation.y = 0.1 * i; sh.add(bk);
    for (const s of [-1, 1]) { const w = add(new THREE.TorusGeometry(0.34, 0.04, 6, 20), dark, 0, 0.36, s * 0.55, bk); w.rotation.y = Math.PI / 2; }
    const fr = box(0.06, 0.06, 1.1, lam(['#e8463a', '#3b6fd9', '#ffd23a', '#2f9a6e'][i]), 0, 0.6, 0, bk); const st = box(0.06, 0.5, 0.06, lam(['#e8463a', '#3b6fd9', '#ffd23a', '#2f9a6e'][i]), 0, 0.75, -0.25, bk); box(0.15, 0.06, 0.3, dark, 0, 1.0, -0.25, bk); box(0.5, 0.05, 0.05, dark, 0, 0.95, 0.5, bk); }
  const H = SCHOOL.hill; const hill = new THREE.Group(); hill.position.set(...H); hill.scale.setScalar(0.42); town.add(hill); SCHOOL.hillG = hill;
  const sm = lam('#ffffff', { map: rep(soilTex, 2, 2) });
  const mound = sph(1.1, sm, 0, 0, 0, hill); mound.scale.set(1.25, 0.35, 1.1);
  const fist = add(new THREE.BoxGeometry(0.9, 0.7, 0.62), sm, 0, 0.62, 0, hill);
  for (let k = 0; k < 4; k++) { const fg = add(new THREE.CapsuleGeometry(0.11, 0.42, 4, 10), sm, 0.06, 0.38 + k * 0.17, 0.32, hill); fg.rotation.z = Math.PI / 2; } // curled fingers
  const th = add(new THREE.CapsuleGeometry(0.15, 0.55, 6, 12), sm, -0.32, 1.25, 0.05, hill); th.rotation.z = 0.08; // the thumb, straight up
  const nail = sph(0.1, lam('#c99060'), -0.32, 1.55, 0.14, hill); nail.scale.set(1, 0.7, 0.4);
  const hole = add(new THREE.CircleGeometry(0.09, 16), lam('#2a1a10'), 0.25, 0.3, 0.86, hill); hole.rotation.x = -0.4;
  for (let i = 0; i < 40; i++) { const c = sph(0.03 + rnd() * 0.04, sm, (rnd() - 0.5) * 2.8, 0.02, (rnd() - 0.5) * 2.4, hill); }
  // grass tufts + flowers around
  for (let i = 0; i < 18; i++) { const a = rnd() * 7, r = 1.4 + rnd() * 1.6; const t = add(new THREE.ConeGeometry(0.08, 0.35, 4), lam('#5aa83f'), Math.cos(a) * r, 0.17, Math.sin(a) * r, hill); }
}
// school bus (Theo lifts it); front-left tyre flat
const bus = new THREE.Group(); bus.position.set(...SCHOOL.bus); town.add(bus);
const busBody = new THREE.Group(); bus.add(busBody);
{ const y = lam('#ffc21a');
  box(9.6, 2.5, 2.6, y, 0, 1.75, 0, busBody); box(1.6, 1.4, 2.5, y, 5.4, 1.2, 0, busBody); box(9.7, 0.22, 2.7, dark, 0, 0.62, 0, busBody); box(9.7, 0.14, 2.7, dark, 0, 2.05, 0, busBody);
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const w = box(1.0, 0.85, 0.06, winDay, -4.0 + i * 1.25, 2.45, s * 1.31, busBody); }
  box(0.06, 1.0, 2.2, winDay, 4.82, 2.45, 0, busBody); box(0.06, 0.7, 2.2, winDay, 6.22, 1.6, 0, busBody);
  plane(signTex('SCHOOL BUS', 512, 96, '#ffc21a', INK, 0.62, false), 3.2, 0.6, busBody, 0, 3.2, 1.32);
  for (const s of [-1, 1]) sph(0.15, lam('#fff4c8', { emissive: new THREE.Color('#ffe28a'), emissiveIntensity: 1 }), 6.2, 1.1, s * 0.95, busBody);
  const stop = box(0.06, 0.6, 0.6, lam('#e8322e'), -1, 1.9, -1.4, busBody);
  bus.userData.wheels = [];
  for (const [x, z, flat] of [[4.0, 1.3, true], [4.0, -1.3, false], [-3.2, 1.3, false], [-3.2, -1.3, false]]) { const w = add(new THREE.CylinderGeometry(0.62, 0.62, 0.45, 20), lam('#2a2733'), x, 0.62, z, bus); w.rotation.x = Math.PI / 2; if (flat) { w.scale.set(1.15, 1, 0.62); w.position.y = 0.4; } add(new THREE.CylinderGeometry(0.28, 0.28, 0.47, 12), lam('#c0c6cc'), x, w.position.y, z, bus).rotation.x = Math.PI / 2; } }
// living layer: flying kids far away + birds
const flyers = []; for (let i = 0; i < 5; i++) { const fg = new THREE.Group(); const c = lam(['#e8463a', '#3b6fd9', '#ffd23a', '#c58aff', '#2f9a6e'][i]); const b = add(new THREE.CapsuleGeometry(0.18, 0.5, 4, 8), c, 0, 0, 0, fg); b.rotation.x = Math.PI / 2; sph(0.2, lam('#e0a882'), 0, 0.05, 0.5, fg); const cp = box(0.5, 0.02, 0.7, lam('#ffd23a'), 0, 0.14, -0.5, fg); fg.userData.i = i; town.add(fg); flyers.push(fg); }

// ===================================================================================== CAFETERIA (x 1000)
const cafe = new THREE.Group(); root.add(cafe);
const CAFE = { x: X.cafe, sTable: [X.cafe + 3, 5.4, -2], bins: [X.cafe + 14.2, 0, 6], crack: [X.cafe + 15.9, 0, 9.2], counter: [X.cafe, 0, -10.5] };
{ const C = X.cafe; const fl = add(new THREE.PlaneGeometry(32, 26), lam('#ffffff', { map: rep(linoTex, 6, 5) }), C, 0, 0, cafe); fl.rotation.x = -Math.PI / 2;
  const wall = lam('#ffffff', { map: rep(plaster('cafeW', '#f4d58a'), 6, 2) }), wain = lam('#ffffff', { map: rep(woodTex, 8, 0.4) });
  box(32, 9, 0.4, wall, C, 4.5, -13, cafe); box(32, 9, 0.4, wall, C, 4.5, 13, cafe); box(0.4, 9, 26, wall, C + 16, 4.5, 0, cafe);
  // left wall with tall windows (light shafts)
  for (const z of [-13, 13]) {} box(0.4, 1.6, 26, wall, C - 16, 0.8, 0, cafe); box(0.4, 1.8, 26, wall, C - 16, 8.1, 0, cafe);
  for (let i = 0; i < 5; i++) { const z = -10 + i * 5; box(0.4, 5.6, 1.4, wall, C - 16, 4.4, z - 2.5 + 0.7 - 0.0, cafe); const gw = box(0.2, 5.6, 3.6, lam('#cfe9ff', { emissive: new THREE.Color('#bfe4ff'), emissiveIntensity: 0.6 }), C - 16.1, 4.4, z, cafe); nightWin.push(gw); box(0.3, 0.12, 3.6, trim, C - 15.95, 4.4, z, cafe); }
  box(0.4, 5.6, 1.4, wall, C - 16, 4.4, 12.3, cafe);
  for (let i = 0; i < 5; i++) shaft(cafe, C - 10, 3.2, -10 + i * 5, 3.4, 13, Math.PI / 2, 0.85);
  for (const z of [-12.75, 12.75]) box(31.5, 1.4, 0.1, wain, C, 0.7, z, cafe); box(0.1, 1.4, 25.5, wain, C + 15.75, 0.7, 0, cafe);
  const ceil = add(new THREE.PlaneGeometry(32, 26), lam('#f6f1e6'), C, 9, 0, cafe); ceil.rotation.x = Math.PI / 2;
  for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) box(3, 0.1, 1, lam('#ffffff', { emissive: new THREE.Color('#fff6dc'), emissiveIntensity: 1.6 }), C + i * 8, 8.94, k * 7, cafe);
  // serving counter + trays + food pans + menu board
  const ct = CAFE.counter; box(16, 1.2, 1.4, lam('#ffffff', { map: rep(lockerTex('#c9d6e3'), 4, 0.5) }), ct[0], 0.6, ct[2], cafe); box(16.2, 0.12, 1.6, lam('#d8dbe6'), ct[0], 1.26, ct[2], cafe);
  for (let i = 0; i < 6; i++) { box(1.8, 0.2, 0.9, lam('#c0c6cc'), ct[0] - 6 + i * 2.4, 1.38, ct[2], cafe); const fd = box(1.6, 0.12, 0.7, lam(['#e8a33a', '#5aa83f', '#f2e2b0', '#d6332a', '#ffd23a', '#9c5a3b'][i]), ct[0] - 6 + i * 2.4, 1.48, ct[2], cafe); }
  for (let k = 0; k < 8; k++) box(0.5, 0.03, 0.34, lam('#8fb3c9'), ct[0] + 8.6, 1.3 + k * 0.035, ct[2] + 0.3, cafe);
  box(16, 0.1, 0.1, lam('#c0c6cc'), ct[0], 2.2, ct[2] + 0.5, cafe); // sneeze guard rail
  plane(signTex('TODAY: POWER PASTA', 1024, 200, '#2f5fbf', '#ffffff', 0.4), 7, 1.3, cafe, ct[0], 6.4, -12.75);
  // HERO OF THE MONTH poster (Blaze, flames)
  const pst = canvasTex(512, 700, (g) => { g.fillStyle = '#ffd23a'; g.fillRect(0, 0, 512, 700); g.lineWidth = 16; g.strokeStyle = INK; g.strokeRect(8, 8, 496, 684); g.fillStyle = INK; g.font = `900 54px ${FONT}`; g.textAlign = 'center'; g.fillText('HERO OF', 256, 90); g.fillText('THE MONTH', 256, 150);
    g.fillStyle = '#ff7a1a'; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(130 + i * 42, 330); g.lineTo(150 + i * 42, 200 + (i % 2) * 40); g.lineTo(170 + i * 42, 330); g.fill(); }
    g.fillStyle = '#f0c49e'; g.beginPath(); g.arc(256, 400, 110, 0, 7); g.fill(); g.lineWidth = 8; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(216, 390, 14, 0, 7); g.arc(296, 390, 14, 0, 7); g.fill(); g.beginPath(); g.lineWidth = 8; g.moveTo(206, 450); g.quadraticCurveTo(256, 480, 316, 440); g.stroke(); g.font = `900 80px ${FONT}`; g.fillStyle = '#d6332a'; g.fillText('BLAZE', 256, 640); });
  plane(pst, 2.4, 3.3, cafe, C + 15.75, 4.6, -4, -Math.PI / 2); plane(signTex('NO POWERS AT THE TABLE', 1024, 180, '#e8463a', '#ffffff', 0.38), 5, 0.9, cafe, C + 15.75, 7.2, 3, -Math.PI / 2);
  // long tables with benches
  for (const x of [-9, -3]) for (const z of [-4, 4]) { const tg = new THREE.Group(); tg.position.set(C + x, 0, z); cafe.add(tg); box(3.6, 0.12, 6, lam('#ffffff', { map: rep(woodTex, 1, 2) }), 0, 1.05, 0, tg); for (const s of [-1, 1]) for (const k of [-1, 1]) box(0.12, 1.0, 0.12, dark, s * 1.5, 0.5, k * 2.6, tg); for (const s of [-1, 1]) { box(0.6, 0.1, 6, lam('#3b9ad9'), s * 2.3, 0.6, 0, tg); box(0.1, 0.6, 0.1, dark, s * 2.3, 0.3, 2.6, tg); box(0.1, 0.6, 0.1, dark, s * 2.3, 0.3, -2.6, tg); }
    for (let i = 0; i < 4; i++) { box(0.5, 0.03, 0.34, lam('#8fb3c9'), (i % 2 ? 0.9 : -0.9), 1.13, -2 + i * 1.3, tg); sph(0.07, lam(['#e8322e', '#5aa83f', '#ffd23a'][i % 3]), (i % 2 ? 0.9 : -0.9) + 0.15, 1.2, -2 + i * 1.3, tg); } }
  // the floating S-tier table: round, glow ring under it, chairs floating too
  const st = new THREE.Group(); st.position.set(...CAFE.sTable); cafe.add(st); CAFE.sGroup = st;
  cyl(1.8, 1.8, 0.16, lam('#ffffff', { map: rep(woodTex, 1, 1) }), 0, 0, 0, st, 32); cyl(0.25, 0.4, 0.8, lam('#ffd23a'), 0, -0.45, 0, st, 16);
  const gl = add(new THREE.TorusGeometry(1.3, 0.08, 8, 40), lam('#9ff4ff', { emissive: new THREE.Color('#38d8ff'), emissiveIntensity: 2.6 }), 0, -0.95, 0, st); gl.rotation.x = Math.PI / 2;
  plane(signTex('S', 256, 256, '#ffd23a', INK, 0.8), 0.9, 0.9, st, 0, 1.4, 0).rotation.x = 0;
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4; const ch = new THREE.Group(); ch.position.set(Math.cos(a) * 2.3, -0.5, Math.sin(a) * 2.3); ch.rotation.y = -a - Math.PI / 2; st.add(ch); box(0.8, 0.1, 0.8, lam('#e8463a'), 0, 0, 0, ch); box(0.8, 0.9, 0.1, lam('#e8463a'), 0, 0.45, -0.38, ch); const cg = add(new THREE.TorusGeometry(0.35, 0.04, 6, 20), lam('#9ff4ff', { emissive: new THREE.Color('#38d8ff'), emissiveIntensity: 2 }), 0, -0.3, 0, ch); cg.rotation.x = Math.PI / 2; }
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; box(0.5, 0.03, 0.34, lam('#8fb3c9'), Math.cos(a) * 1.2, 0.1, Math.sin(a) * 1.2, st); }
  // bins corner + crate + crack in the wall
  const B = CAFE.bins;
  for (let i = 0; i < 3; i++) { const bg = new THREE.Group(); bg.position.set(B[0] + 0.6, 0, B[2] - 2.2 + i * 1.7); cafe.add(bg); cyl(0.6, 0.5, 1.5, lam(['#3f9a5a', '#3b6fd9', '#e8a33a'][i]), 0, 0.75, 0, bg, 18); cyl(0.66, 0.66, 0.14, lam(['#2f7a46', '#2f5fbf', '#c4882a'][i]), 0, 1.55, 0, bg, 18); const lbl = plane(signTex(['FOOD', 'PAPER', 'CANS'][i], 256, 96, '#ffffff', INK, 0.5), 0.6, 0.22, bg, -0.58, 0.9, 0, -Math.PI / 2); }
  box(0.9, 0.6, 0.7, lam('#ffffff', { map: rep(woodTex, 0.5, 0.3) }), B[0] - 1.2, 0.3, B[2] + 2.6, cafe); // Raka's crate
  const cr = canvasTex(256, 256, (g) => { g.fillStyle = 'rgba(0,0,0,0)'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1a1018'; g.beginPath(); g.moveTo(100, 256); g.lineTo(118, 170); g.lineTo(104, 120); g.lineTo(128, 70); g.lineTo(150, 130); g.lineTo(138, 180); g.lineTo(160, 256); g.fill(); g.strokeStyle = '#1a1018'; g.lineWidth = 5; g.beginPath(); g.moveTo(128, 70); g.lineTo(140, 20); g.moveTo(104, 120); g.lineTo(70, 100); g.stroke(); });
  plane(cr, 0.7, 0.7, cafe, CAFE.crack[0] - 0.12, 0.35, CAFE.crack[2], -Math.PI / 2, false);
  // ---- dressing (Ravin: cafeteria too plain): bunting, tier chart, trophies, clock, fans, vending, cooler, tray stacks, food
  const flagCols = ['#e8463a', '#ffd23a', '#3b9ad9', '#5ad08a', '#c58aff', '#ff8a3d'];
  const triG = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.28, 0), new THREE.Vector2(0.28, 0), new THREE.Vector2(0, -0.6)]));
  const bunting = (a, b, sag, n) => { // a,b = [x,y,z]; triangles hang along a sagging string
    const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t)); }
    const str = add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.02, 4), dark, 0, 0, 0, cafe);
    const dir = new THREE.Vector3(b[0] - a[0], 0, b[2] - a[2]).normalize(), ry = Math.atan2(-dir.z, dir.x);
    for (let i = 1; i < n; i++) { const t = i / n, y = a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag;
      const fl = add(triG, lam(flagCols[i % 6], { side: THREE.DoubleSide }), a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t, cafe); fl.rotation.y = ry; fl.castShadow = false; }
  };
  bunting([C - 15.6, 8.6, -12.6], [C + 15.6, 8.6, 12.6], 1.4, 26); bunting([C - 15.6, 8.6, 12.6], [C + 15.6, 8.6, -12.6], 1.4, 26);
  bunting([C - 15.6, 8.4, 0], [C + 15.6, 8.4, 0], 1.1, 22);
  // the cafeteria tier chart on the far wall: columns S A B C F, kid stickers, one lonely sticker under F
  const tierT = canvasTex(1024, 640, (g) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 1024, 640); g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, 1010, 626);
    g.fillStyle = INK; g.font = `900 64px ${FONT}`; g.textAlign = 'center'; g.fillText('LUNCH TIERS', 512, 80);
    const cols = [['S', '#ffd23a', 3], ['A', '#5ad08a', 6], ['B', '#3b9ad9', 9], ['C', '#c58aff', 8], ['F', '#e8463a', 1]];
    cols.forEach(([L, c, n], i) => { const x = 40 + i * 192; g.fillStyle = c; g.fillRect(x, 110, 176, 90); g.strokeRect(x, 110, 176, 90); g.fillStyle = INK; g.font = `900 70px ${FONT}`; g.fillText(L, x + 88, 182);
      for (let k = 0; k < n; k++) { const cx = x + 44 + (k % 3) * 44, cy = 250 + Math.floor(k / 3) * 64; g.fillStyle = ['#f0c49e', '#c98b5e', '#8a5a3c', '#f2c8a8'][(k + i) % 4]; g.beginPath(); g.arc(cx, cy, 20, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(cx - 6, cy - 3, 3, 0, 7); g.arc(cx + 6, cy - 3, 3, 0, 7); g.fill(); }
      g.lineWidth = 14; });
  });
  plane(tierT, 5.2, 3.25, cafe, C + 15.75, 4.6, 5.2, -Math.PI / 2, false);
  // trophy shelf + gold cups, wall clock, fire alarm, bulletin board
  box(0.5, 0.12, 4.2, trim, C + 15.5, 2.6, -9.5, cafe);
  for (let i = 0; i < 5; i++) { const z = -11.2 + i * 0.85, h = 0.35 + (i % 3) * 0.14; const gold = lam('#ffc93a'); cyl(0.12, 0.08, h, gold, C + 15.45, 2.66 + h / 2, z, cafe, 14); sph(0.15, gold, C + 15.45, 2.72 + h, z, cafe); box(0.24, 0.1, 0.24, lam('#5a3a2a'), C + 15.45, 2.71, z, cafe); }
  const clk = canvasTex(256, 256, (g) => { g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = '#e8463a'; g.stroke(); g.strokeStyle = INK; g.lineWidth = 6; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); g.lineTo(128 + Math.cos(a) * 104, 128 + Math.sin(a) * 104); g.stroke(); } g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 60); g.moveTo(128, 128); g.lineTo(176, 128); g.stroke(); });
  plane(clk, 1.3, 1.3, cafe, C + 15.75, 7.3, -9.5, -Math.PI / 2, false);
  box(0.12, 0.45, 0.35, lam('#e8322e'), C + 15.74, 1.9, -6.2, cafe);
  const bb = canvasTex(512, 384, (g) => { g.fillStyle = '#b8864f'; g.fillRect(0, 0, 512, 384); g.lineWidth = 16; g.strokeStyle = '#7a5230'; g.strokeRect(8, 8, 496, 368);
    const notes = [['#fff27a', 'CAPE\nSWAP'], ['#9fe6ff', 'LOST:\nGOGGLES'], ['#ffb3c7', 'FLY\nCLUB'], ['#c8f5a8', 'NO\nLASERS'], ['#ffd8a0', 'BUS\nFLAT?\nASK THEO']];
    notes.forEach(([c, t], i) => { const x = 40 + (i % 3) * 150, y = 40 + Math.floor(i / 3) * 170; g.save(); g.translate(x + 60, y + 60); g.rotate((i % 2 ? 1 : -1) * 0.08); g.fillStyle = c; g.fillRect(-60, -60, 120, 130); g.fillStyle = '#e8322e'; g.beginPath(); g.arc(0, -50, 8, 0, 7); g.fill(); g.fillStyle = INK; g.font = `900 22px ${FONT}`; g.textAlign = 'center'; t.split('\n').forEach((l, k) => g.fillText(l, 0, -14 + k * 26)); g.restore(); }); });
  plane(bb, 3.2, 2.4, cafe, C + 6, 4.4, 12.75, Math.PI, false);
  // ceiling fans
  for (const [fx, fz] of [[-6, -4], [6, 4]]) { cyl(0.05, 0.05, 1.0, dark, C + fx, 8.5, fz, cafe, 6); cyl(0.3, 0.3, 0.2, trim, C + fx, 8.0, fz, cafe, 16); for (let i = 0; i < 4; i++) { const bl = box(1.6, 0.05, 0.36, lam('#c9a26b'), C + fx + Math.cos(i * Math.PI / 2 + 0.3) * 0.9, 7.95, fz + Math.sin(i * Math.PI / 2 + 0.3) * 0.9, cafe); bl.rotation.y = -(i * Math.PI / 2 + 0.3); } }
  // vending machine + milk cooler in the counter corner, stacks of trays, wet floor sign
  const vm = canvasTex(256, 512, (g) => { g.fillStyle = '#e8463a'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#1d2a44'; g.fillRect(20, 40, 160, 340); for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) { g.fillStyle = ['#ffd23a', '#5ad08a', '#3b9ad9', '#ff8a3d', '#c58aff'][(r + c) % 5]; g.fillRect(34 + c * 50, 56 + r * 64, 36, 44); } g.fillStyle = '#fffaf0'; g.fillRect(196, 120, 44, 120); g.fillStyle = INK; g.fillRect(40, 410, 140, 50); g.fillStyle = '#fffaf0'; g.font = `900 34px ${FONT}`; g.fillText('POW!', 30, 30); });
  const vmG = new THREE.Group(); vmG.position.set(C + 12.6, 0, -12.2); cafe.add(vmG); box(1.8, 3.4, 1.2, lam('#e8463a'), 0, 1.7, 0, vmG); plane(vm, 1.7, 3.3, vmG, 0, 1.7, 0.61, 0, false);
  const coolG = new THREE.Group(); coolG.position.set(C + 9.8, 0, -12.3); cafe.add(coolG); box(2.2, 1.6, 1.0, lam('#d8dbe6'), 0, 0.8, 0, coolG); box(2.0, 1.1, 0.05, lam('#bfe8ff', { emissive: new THREE.Color('#9fd8ff'), emissiveIntensity: 0.4 }), 0, 0.95, 0.5, coolG);
  for (let i = 0; i < 12; i++) box(0.22, 0.32, 0.22, lam(i % 3 ? '#ffffff' : '#ffd23a'), -0.8 + (i % 6) * 0.32, 0.65 + Math.floor(i / 6) * 0.45, 0.25, coolG);
  plane(signTex('MILK', 256, 90, '#3b9ad9', '#ffffff', 0.55), 1.0, 0.35, coolG, 0, 1.85, 0.52, 0, false);
  const ws = new THREE.Group(); ws.position.set(C + 2, 0, 8.5); ws.rotation.y = 0.5; cafe.add(ws);
  for (const s of [-1, 1]) { const pnl = box(0.6, 1.0, 0.04, lam('#ffd23a'), 0, 0.48, s * 0.16, ws); pnl.rotation.x = s * 0.32; }
  const sp = add(new THREE.CircleGeometry(0.9, 24), lam('#bfe8ff', { transparent: true, opacity: 0.55 }), C + 2.6, 0.015, 9.2, cafe); sp.rotation.x = -Math.PI / 2; sp.castShadow = false;
  // food and drinks on the long tables + a few dropped things
  const foodCols = ['#e8a33a', '#5aa83f', '#f2e2b0', '#d6332a', '#ffd23a'];
  for (const x of [-9, -3]) for (const z of [-4, 4]) for (let i = 0; i < 4; i++) { const tx = C + x + (i % 2 ? 0.9 : -0.9), tz = z - 2 + i * 1.3;
    const pl = cyl(0.16, 0.13, 0.04, lam('#fffaf0'), tx - 0.05, 1.16, tz, cafe, 16); const fd = sph(0.1, lam(foodCols[(i + x + z) & 3]), tx - 0.05, 1.2, tz, cafe); fd.scale.y = 0.5;
    box(0.09, 0.15, 0.09, lam(i % 2 ? '#ffffff' : '#ff9ec4'), tx + 0.16, 1.22, tz - 0.08, cafe); }
  const ap = sph(0.08, lam('#e8322e'), C - 5.2, 0.08, 1.2, cafe); const nap = box(0.3, 0.01, 0.3, lam('#fffaf0'), C - 1.4, 0.012, 6.4, cafe); nap.rotation.y = 0.6;
  // extra round tables near the windows (fills the empty floor between the long tables and the bins)
  for (const [x, z] of [[6.5, 6.5], [9.5, -5.5], [3.5, 9.8]]) { const tg = new THREE.Group(); tg.position.set(C + x, 0, z); cafe.add(tg); cyl(1.1, 1.1, 0.1, lam('#ffffff', { map: rep(woodTex, 1, 1) }), 0, 1.0, 0, tg, 24); cyl(0.1, 0.1, 1.0, dark, 0, 0.5, 0, tg, 8); cyl(0.5, 0.5, 0.05, dark, 0, 0.03, 0, tg, 12);
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.6, sx = Math.cos(a) * 1.5, sz = Math.sin(a) * 1.5; cyl(0.3, 0.3, 0.08, lam(['#e8463a', '#3b9ad9', '#ffd23a', '#5ad08a'][i]), sx, 0.62, sz, tg, 16); cyl(0.04, 0.04, 0.6, dark, sx, 0.3, sz, tg, 6); }
    box(0.5, 0.03, 0.34, lam('#8fb3c9'), 0.3, 1.06, 0.1, tg); }

}

// ===================================================================================== LOCKER HALL (x 2000)
const hall = new THREE.Group(); root.add(hall);
const HALL = { x: X.hall };
{ const C = X.hall; const fl = add(new THREE.PlaneGeometry(9, 50), lam('#ffffff', { map: rep(linoTex, 1.5, 8) }), C, 0, 0, hall); fl.rotation.x = -Math.PI / 2;
  const wall = lam('#ffffff', { map: rep(plaster('hallW', '#cfe3d6'), 2, 10) });
  for (const s of [-1, 1]) { box(0.4, 7, 50, wall, C + s * 4.5, 3.5, 0, hall);
    for (let i = 0; i < 24; i++) { const z = -22 + i * 1.9; const lk = box(0.5, 4.0, 1.8, lam('#ffffff', { map: lockerTex(s > 0 ? '#e8463a' : '#3b6fd9') }), C + s * 4.05, 2.1, z, hall); lk.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; lk.rotation.y = 0; }
    box(0.6, 0.15, 50, dark, C + s * 4.0, 0.08, 0, hall); }
  const ceil = add(new THREE.PlaneGeometry(9, 50), lam('#f6f1e6'), C, 7, 0, hall); ceil.rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) box(1.2, 0.1, 2.4, lam('#ffffff', { emissive: new THREE.Color('#fff6dc'), emissiveIntensity: 1.6 }), C, 6.94, -21 + i * 6, hall);
  box(9, 7, 0.4, wall, C, 3.5, -25, hall); hall.userData.noCast = true; const ew = box(5, 3.6, 0.2, lam('#cfe9ff', { emissive: new THREE.Color('#bfe4ff'), emissiveIntensity: 0.9 }), C, 3.8, -24.75, hall); nightWin.push(ew);
  plane(signTex('NO FLYING IN THE HALLS', 1024, 180, '#ffd23a', INK, 0.4), 3.6, 0.65, hall, C - 4.26, 5.3, -6, Math.PI / 2);
  plane(signTex('TRY-OUTS FRIDAY', 1024, 180, '#2f9a6e', '#ffffff', 0.45), 3.2, 0.6, hall, C + 4.26, 5.3, 4, -Math.PI / 2);
  // trophy case
  box(0.6, 2.6, 3, lam('#7a4a2e'), C - 4.0, 5.5, 10, hall); for (let k = 0; k < 3; k++) { const tr = cyl(0.12, 0.2, 0.5, phong('#ffcc33', { shininess: 90, specular: new THREE.Color('#fff2b0') }), C - 3.7, 5.0, 9 + k, hall, 10); }
}

// ===================================================================================== CLASSROOM (x 3000)
const cls = new THREE.Group(); root.add(cls);
const CLS = { x: X.cls, desk: [X.cls + 2.6, 0, 1.2] };
{ const C = X.cls; const fl = add(new THREE.PlaneGeometry(18, 16), lam('#ffffff', { map: rep(woodTex, 3, 3) }), C, 0, 0, cls); fl.rotation.x = -Math.PI / 2;
  const wall = lam('#ffffff', { map: rep(plaster('clsW', '#f3d9a4'), 3, 2) });
  box(18, 7, 0.4, wall, C, 3.5, -8, cls); box(18, 7, 0.4, wall, C, 3.5, 8, cls); box(0.4, 7, 16, wall, C + 9, 3.5, 0, cls);
  box(0.4, 1.4, 16, wall, C - 9, 0.7, 0, cls); box(0.4, 1.4, 16, wall, C - 9, 6.3, 0, cls);
  for (let i = 0; i < 3; i++) { const z = -5 + i * 5; box(0.4, 4.2, 1.6, wall, C - 9, 3.5, z - 2.5, cls); const gw = box(0.2, 4.2, 3.4, lam('#cfe9ff', { emissive: new THREE.Color('#bfe4ff'), emissiveIntensity: 0.6 }), C - 9.1, 3.5, z, cls); nightWin.push(gw); shaft(cls, C - 5, 2.4, z, 3.0, 9, Math.PI / 2, 0.8); }
  box(0.4, 4.2, 1.6, wall, C - 9, 3.5, 7.4, cls);
  const ceil = add(new THREE.PlaneGeometry(18, 16), lam('#f6f1e6'), C, 7, 0, cls); ceil.rotation.x = Math.PI / 2;
  const cb = canvasTex(1536, 640, (g) => { g.fillStyle = '#2f4a3a'; g.fillRect(0, 0, 1536, 640); for (let i = 0; i < 20; i++) blot(g, Math.random() * 1536, Math.random() * 640, 120, '255,255,255', 0.04); g.strokeStyle = 'rgba(255,255,255,.9)'; g.fillStyle = 'rgba(255,255,255,.92)'; g.font = '700 80px DejaVu Sans'; g.fillText('POWERS 101', 70, 120); g.font = '600 52px DejaVu Sans'; g.fillText('S  A  B  C  D  E  F', 70, 230); g.lineWidth = 6;
    g.beginPath(); g.arc(1100, 220, 40, 0, 7); g.moveTo(1100, 260); g.lineTo(1100, 380); g.moveTo(1100, 300); g.lineTo(1020, 260); g.moveTo(1100, 300); g.lineTo(1190, 250); g.moveTo(1100, 380); g.lineTo(1150, 450); g.moveTo(1100, 380); g.lineTo(1050, 450); g.stroke(); g.beginPath(); g.moveTo(1180, 260); g.lineTo(1320, 180); g.moveTo(1180, 280); g.lineTo(1320, 220); g.stroke();
    g.font = '600 46px DejaVu Sans'; g.fillText('Homework: practise your power', 70, 560); });
  plane(cb, 9, 3.75, cls, C, 3.9, -7.78, 0, false); box(9.4, 4.1, 0.1, lam('#7a4a2e'), C, 3.9, -7.85, cls); box(9, 0.12, 0.3, lam('#7a4a2e'), C, 1.95, -7.65, cls);
  box(3, 0.1, 1.4, lam('#ffffff', { map: woodTex }), C - 2, 1.5, -5.5, cls); box(2.8, 1.4, 1.2, lam('#a8743f'), C - 2, 0.7, -5.5, cls); // teacher's desk
  sph(0.18, lam('#e8322e'), C - 1.4, 1.72, -5.4, cls); // apple
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const dg = new THREE.Group(); dg.position.set(C - 4.8 + c * 3.2 + (r === 2 && c === 3 ? 0 : 0), 0, -1.8 + r * 3.0); cls.add(dg); box(1.6, 0.08, 1.0, lam('#ffffff', { map: rep(woodTex, 0.4, 0.3) }), 0, 1.15, 0, dg); for (const s of [-1, 1]) for (const k of [-1, 1]) cyl(0.04, 0.04, 1.15, dark, s * 0.7, 0.57, k * 0.4, dg, 6); box(0.8, 0.08, 0.7, lam('#3b9ad9'), 0, 0.7, 0.85, dg); box(0.8, 0.8, 0.08, lam('#3b9ad9'), 0, 1.1, 1.22, dg); for (const s of [-1, 1]) cyl(0.03, 0.03, 0.7, dark, s * 0.35, 0.35, 0.85, dg, 6);
    if (!(r === 1 && c === 3)) { box(0.5, 0.04, 0.65, lam(['#e8463a', '#2f9a6e', '#ffd23a'][(r + c) % 3]), (c % 2 ? 0.3 : -0.3), 1.21, 0.05, dg); } }
  CLS.desk = [C - 4.8 + 3 * 3.2, 0, -1.8 + 3.0]; // row 1, col 3: Raka's desk
  const pen = new THREE.Group(); pen.position.set(CLS.desk[0] + 0.2, 1.22, CLS.desk[2] - 0.1); cls.add(pen); CLS.pencil = pen; CLS.penHome = pen.position.clone();
  const pp = cyl(0.025, 0.025, 0.36, lam('#ffd23a'), 0, 0, 0, pen, 8); pp.rotation.z = Math.PI / 2; const tip = add(new THREE.ConeGeometry(0.025, 0.07, 8), lam('#f2d2a0'), 0.215, 0, 0, pen); tip.rotation.z = -Math.PI / 2; const er = cyl(0.026, 0.026, 0.05, lam('#ff8fa8'), -0.2, 0, 0, pen, 8); er.rotation.z = Math.PI / 2;
  box(0.9, 1.6, 0.1, lam('#ffffff', { map: signTex('TIER LIST RULES', 512, 900, '#fff6dc', INK, 0.08) }), C + 8.75, 3.6, -3, cls).rotation.y = -Math.PI / 2;
  const globeTex = canvasTex(512, 256, (g) => { g.fillStyle = '#4a9ae8'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#5ab84a'; for (const [x, y, rx, ry] of [[90, 90, 60, 40], [130, 170, 30, 50], [250, 80, 50, 30], [270, 150, 35, 55], [380, 90, 70, 40], [420, 190, 35, 22]]) { g.beginPath(); g.ellipse(x, y, rx, ry, 0.3, 0, 7); g.fill(); } g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 14); g.fillRect(0, 242, 512, 14); });
  CLS.globeTex = globeTex;
  sph(0.35, lam('#ffffff', { map: globeTex }), C + 8.2, 2.4, 4, cls); cyl(0.05, 0.25, 0.6, lam('#7a4a2e'), C + 8.2, 1.7, 4, cls, 10); box(1.2, 1.4, 1.0, lam('#a8743f'), C + 8.2, 0.7, 4, cls);
}

// ===================================================================================== SQUARE (x 4000)
const square = new THREE.Group(); root.add(square);
const SQ = { x: X.square, tower: [X.square, 0, -20], stage: [X.square, 0, -11], top: 22.4 };
{ const C = X.square;
  const gp = add(new THREE.PlaneGeometry(600, 600), lam('#ffffff', { map: rep(grass, 120, 120) }), C, -0.01, 0, square); gp.rotation.x = -Math.PI / 2;
  const pl = add(new THREE.PlaneGeometry(90, 90), lam('#ffffff', { map: rep(cobble, 11, 11) }), C, 0.01, 0, square); pl.rotation.x = -Math.PI / 2;
  // lawns with flower beds (where ants come out), drains, cracks
  SQ.lawns = [[C - 16, 8], [C + 16, 8], [C - 18, -6], [C + 18, -6]]; SQ.drains = [[C - 6, 4], [C + 7, 2], [C - 2, 14], [C + 10, 12], [C - 11, -4]];
  for (const [x, z] of SQ.lawns) { const l = add(new THREE.CircleGeometry(4.5, 40), lam('#ffffff', { map: rep(grass, 2, 2) }), x, 0.03, z, square); l.rotation.x = -Math.PI / 2; const curb = add(new THREE.TorusGeometry(4.5, 0.15, 6, 40), lam('#d8d2c4'), x, 0.08, z, square); curb.rotation.x = Math.PI / 2;
    for (let i = 0; i < 26; i++) { const a = rnd() * 7, r = 1 + rnd() * 3.2; sph(0.12, lam(['#ff6fa8', '#ffd23a', '#ffffff', '#e8463a'][i % 4]), x + Math.cos(a) * r, 0.25, z + Math.sin(a) * r, square); add(new THREE.ConeGeometry(0.08, 0.3, 4), lam('#3f9a44'), x + Math.cos(a) * r, 0.12, z + Math.sin(a) * r, square); } tree(square, x + 1, z - 1, 0.8); }
  const grate = canvasTex(256, 256, (g) => { g.fillStyle = '#2a2733'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#4a4756'; for (let i = 0; i < 7; i++) g.fillRect(20 + i * 32, 20, 18, 216); g.lineWidth = 12; g.strokeStyle = '#5a5766'; g.strokeRect(6, 6, 244, 244); });
  for (const [x, z] of SQ.drains) { const d = add(new THREE.PlaneGeometry(1.2, 1.2), lam('#ffffff', { map: grate }), x, 0.04, z, square); d.rotation.x = -Math.PI / 2; }
  const crackT = canvasTex(512, 512, (g) => { g.strokeStyle = 'rgba(25,20,30,.9)'; g.lineWidth = 7; let x = 256, y = 256; for (let b = 0; b < 4; b++) { x = 256; y = 256; g.beginPath(); g.moveTo(x, y); const a = b * 1.6 + 0.4; for (let k = 0; k < 7; k++) { x += Math.cos(a + (Math.random() - 0.5)) * 34; y += Math.sin(a + (Math.random() - 0.5)) * 34; g.lineTo(x, y); } g.stroke(); } });
  SQ.cracks = [[C + 3, 7], [C - 9, 10], [C + 13, -2], [C - 3, -3]];
  for (const [x, z] of SQ.cracks) { const c = add(new THREE.PlaneGeometry(3, 3), lam('#ffffff', { map: crackT, transparent: true }), x, 0.035, z, square); c.rotation.x = -Math.PI / 2; c.receiveShadow = true; }
  // clock tower
  const T = SQ.tower; const tw = new THREE.Group(); tw.position.set(...T); square.add(tw);
  const tst = lam('#ffffff', { map: rep(stoneHD('towerHD'), 1.5, 5) });
  box(7, 1.2, 7, lam('#8a7a70', { map: rep(stoneT, 2, 0.3) }), 0, 0.6, 0, tw); box(6, 20, 6, tst, 0, 10, 0, tw);
  for (const y of [7, 13.5]) box(6.5, 0.4, 6.5, white, 0, y, 0, tw);
  box(7, 0.8, 7, white, 0, 20.4, 0, tw); box(7.4, 0.3, 7.4, white, 0, 20.95, 0, tw);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; const cfT = canvasTex(512, 512, (g) => { g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(256, 256, 240, 0, 7); g.fill(); g.lineWidth = 22; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.font = `900 60px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let k = 1; k <= 12; k++) { const aa = k / 12 * Math.PI * 2 - Math.PI / 2; g.fillText(String(k), 256 + Math.cos(aa) * 185, 256 + Math.sin(aa) * 185); } g.lineWidth = 16; g.beginPath(); g.moveTo(256, 256); g.lineTo(256, 110); g.moveTo(256, 256); g.lineTo(350, 256); g.stroke(); });
    const cf = new THREE.Mesh(new THREE.CircleGeometry(1.9, 40), lam('#ffffff', { map: cfT })); cf.position.set(Math.sin(a) * 3.02, 16.8, Math.cos(a) * 3.02); cf.rotation.y = a; tw.add(cf);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.14, 8, 40), lam('#ffd23a')); rim.position.copy(cf.position); rim.rotation.y = a; tw.add(rim);
    for (const y of [3.5, 10]) windowAt(tw, Math.sin(a) * 3.02, y, Math.cos(a) * 3.02, 1.1, 2.2, a); }
  for (let i = 0; i < 4; i++) for (let k = -3; k <= 3; k++) { const a = i * Math.PI / 2; const x = Math.sin(a) * 3.5 + Math.cos(a) * k * 1.0, z = Math.cos(a) * 3.5 - Math.sin(a) * k * 1.0; cyl(0.08, 0.08, 1.0, white, x, 21.6, z, tw, 6); }
  box(7.2, 0.14, 0.14, white, 0, 22.1, 3.5, tw); box(7.2, 0.14, 0.14, white, 0, 22.1, -3.5, tw); box(0.14, 0.14, 7.2, white, 3.5, 22.1, 0, tw); box(0.14, 0.14, 7.2, white, -3.5, 22.1, 0, tw);
  plane(signTex('HERO DAY', 1024, 220, '#e8463a', '#ffffff', 0.6), 5.6, 1.2, tw, 0, 12.2, 3.05);
  // the statue (a stone hero the size of a house), on its own pedestal so it can snap off
  const statue = new THREE.Group(); statue.position.set(T[0], SQ.top - 0.0, T[2]); square.add(statue); SQ.statue = statue; SQ.statueHome = statue.position.clone();
  const sgrp = new THREE.Group(); statue.add(sgrp); SQ.statueBody = sgrp; // pivot at the pedestal bottom
  const sm = lam('#ffffff', { map: rep(stoneHD('tstoneHD'), 0.6, 0.6) }), sm2 = lam('#d8cfbf');
  box(3.4, 1.2, 3.4, sm, 0, 0.6, 0, sgrp); box(3.8, 0.3, 3.8, sm2, 0, 1.25, 0, sgrp);
  const fig = new THREE.Group(); fig.position.y = 1.4; sgrp.add(fig);
  for (const s of [-1, 1]) { const lg = add(new THREE.CapsuleGeometry(0.42, 1.6, 6, 12), sm2, s * 0.55, 1.2, 0, fig); lg.rotation.z = -s * 0.12; const bt = sph(0.55, sm2, s * 0.62, 0.3, 0.2, fig); bt.scale.set(0.9, 0.6, 1.3); }
  const tor = add(new THREE.CapsuleGeometry(0.9, 1.2, 8, 16), sm2, 0, 3.2, 0, fig); tor.scale.set(1.25, 1, 0.8);
  const emb = add(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 5), lam('#c9bea8'), 0, 3.6, 0.72, fig); emb.rotation.x = Math.PI / 2;
  const hd = sph(0.75, sm2, 0, 5.0, 0, fig); hd.scale.set(0.95, 1.05, 0.95); box(0.9, 0.4, 0.5, sm2, 0, 4.6, 0.35, fig); // jaw
  const capeS = add(new THREE.CylinderGeometry(0.8, 1.9, 4.4, 16, 1, true, Math.PI * 0.6, Math.PI * 0.8), lam('#cbbfa9', { side: THREE.DoubleSide }), 0, 2.6, -0.2, fig);
  const armR = new THREE.Group(); armR.position.set(1.15, 4.0, 0); fig.add(armR); armR.rotation.z = 2.7; add(new THREE.CapsuleGeometry(0.33, 1.4, 6, 12), sm2, 0, -0.9, 0, armR); sph(0.46, sm2, 0, -1.85, 0, armR);
  const armL = new THREE.Group(); armL.position.set(-1.15, 4.0, 0); fig.add(armL); armL.rotation.z = -0.5; add(new THREE.CapsuleGeometry(0.33, 1.3, 6, 12), sm2, 0, -0.85, 0, armL); sph(0.4, sm2, 0, -1.7, 0, armL);
  const sface = canvasTex(512, 256, (g) => { g.fillStyle = '#d8cfbf'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#6a5e50'; g.lineWidth = 8; g.beginPath(); g.moveTo(98, 110); g.lineTo(122, 106); g.moveTo(134, 106); g.lineTo(158, 110); g.stroke(); g.beginPath(); g.moveTo(108, 160); g.quadraticCurveTo(128, 172, 150, 158); g.stroke(); });
  hd.material = lam('#ffffff', { map: sface }); hd.rotation.y = 0;
  // stage + podium + bunting + shops
  const S = SQ.stage; box(12, 1.0, 5, lam('#ffffff', { map: rep(woodTex, 3, 1.2) }), S[0], 0.5, S[2], square); box(12.2, 0.6, 0.12, lam('#e8463a'), S[0], 0.5, S[2] + 2.56, square);
  for (let k = 0; k < 3; k++) box(4, 0.33, 0.6, lam('#c8bfae'), S[0], 0.17 + k * 0.33, S[2] + 3.2 - k * 0.3, square);
  box(1.2, 1.4, 0.8, lam('#2f5fbf'), S[0] + 3.5, 1.7, S[2] + 0.8, square); plane(signTex('★', 128, 128, '#ffd23a', INK, 0.7), 0.6, 0.6, square, S[0] + 3.5, 1.9, S[2] + 1.22);
  const bunt = (a, b, cols) => { const n = 18; for (let i = 0; i <= n; i++) { const t = i / n; const x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t, y = a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 1.6; if (i < n) { const fl = add(new THREE.ConeGeometry(0.28, 0.6, 3), lam(cols[i % cols.length], { side: THREE.DoubleSide }), x, y - 0.32, z, square); fl.rotation.set(Math.PI, Math.atan2(b[0] - a[0], b[2] - a[2]) + Math.PI / 2, 0); fl.scale.z = 0.15; } } };
  const BC = ['#e8463a', '#ffd23a', '#3b6fd9', '#2f9a6e', '#ff6fa8'];
  for (const [x, z] of [[-18, 4], [18, 4], [-12, 16], [12, 16], [0, 20]]) { cyl(0.12, 0.14, 7, dark, C + x, 3.5, z, square, 8); bunt([C, 13.5, -17], [C + x, 6.8, z], BC); }
  for (const [x, z] of [[-24, -14], [24, -14], [-26, 10], [26, 10]]) lampPost(square, C + x, z);
  const shop = (x, z, ry, col, name, aw) => { const g = house(square, x, z, 10, 8.4, 8, col, '#5a6fae', ry, { doorCol: '#2f9a6e' }); const awT = canvasTex(256, 64, (gg) => { for (let i = 0; i < 8; i++) { gg.fillStyle = i % 2 ? '#ffffff' : aw; gg.fillRect(i * 32, 0, 32, 64); } }); const a = box(9, 0.12, 2.2, lam('#ffffff', { map: awT }), 0, 3.4, 5.0, g); a.rotation.x = 0.3; plane(signTex(name, 1024, 180, aw, '#ffffff', 0.45), 6, 1.0, g, 0, 4.4, 4.06); return g; };
  shop(C - 30, -2, Math.PI / 2, '#f6df8e', 'CAPE REPAIRS', '#e8463a'); shop(C - 30, 14, Math.PI / 2, '#a8e2c3', 'SUPER SNACKS', '#2f9a6e'); shop(C + 30, -2, -Math.PI / 2, '#f4a9b8', 'MASKS & MORE', '#3b6fd9'); shop(C + 30, 14, -Math.PI / 2, '#c9b5ee', 'BOOTS', '#7a4a8a');
  shop(C - 14, -30, 0, '#9cc7ef', 'TOWN HALL', '#2f5fbf'); shop(C + 14, -30, 0, '#f7c58e', 'BAKERY', '#e8632a');
  for (let i = -3; i <= 3; i++) house(square, C + i * 13, 40, 9, 7 + (i % 2) * 1.6, 8, hcols[(i + 7) % 7], rcols[(i + 7) % 5], Math.PI);
  // balloons (living layer) held by the crowd
  SQ.balloons = [];
  for (let i = 0; i < 10; i++) { const b = new THREE.Group(); square.add(b); sph(0.4, lam(BC[i % 5]), 0, 0, 0, b).scale.y = 1.15; cyl(0.008, 0.008, 2.2, dark, 0, -1.4, 0, b, 3); SQ.balloons.push(b); }
}
// debris chunks (statue snapping) and the ant carpet + pillars
const debris = []; for (let i = 0; i < 14; i++) { const d = add(new THREE.DodecahedronGeometry(0.25 + rnd() * 0.35, 0), lam('#d8cfbf'), 0, -50, 0, square); d.visible = false; debris.push(d); }
const antU = { uT: { value: 0 }, uR: { value: 0 }, uSrc: { value: [] }, uN: { value: 0 }, uScale: { value: new THREE.Vector2(1, 1) }, uSolid: { value: 0 }, fogColor: { value: new THREE.Color() }, fogNear: { value: 1 }, fogFar: { value: 1000 } };
for (let i = 0; i < 12; i++) antU.uSrc.value.push(new THREE.Vector3());
const ANT_VS = `varying vec2 vUv; varying vec3 vW; varying float vFogDepth; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vec4 mv=viewMatrix*w; vFogDepth=-mv.z; gl_Position=projectionMatrix*mv; }`;
const ANT_FS = `uniform float uT; uniform float uR; uniform vec3 uSrc[12]; uniform int uN; uniform vec2 uScale; uniform float uSolid; uniform vec3 fogColor; uniform float fogNear; uniform float fogFar;
  varying vec2 vUv; varying vec3 vW; varying float vFogDepth;
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
  float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  void main(){
    vec2 p = uSolid > 0.5 ? vUv*uScale : vW.xz;
    float m = uSolid;
    if (uSolid < 0.5) { for (int i=0;i<12;i++){ if(i>=uN) break; float r = uR*uSrc[i].z; float d = length(vW.xz-uSrc[i].xy) + (n2(vW.xz*0.7)-.5)*2.2; m = max(m, 1.-smoothstep(r-1.2, r, d)); } }
    if (m < 0.01) discard;
    // ants (Ravin: the first carpet read as a dark sheet): warm glossy brown-black ants on a dark bed, one per cell,
    // crawling outward; comic motion ripples travel away from the sources so the carpet reads as moving even in a still;
    // the outer rim breaks up into single ants on the bare ground.
    vec2 flow = vec2(0., 1.); float dmin = 1e3;
    if (uSolid < 0.5) { for (int i=0;i<12;i++){ if(i>=uN) break; vec2 dv = vW.xz-uSrc[i].xy; float dl = length(dv); if (dl < dmin) { dmin = dl; flow = dv/max(dl,1e-3); } } }
    float far = smoothstep(8., 40., vFogDepth);
    float cs = mix(0.26, 0.42, far); vec2 q = p/cs; vec2 id = floor(q); float rr = h(id);
    float ang = atan(flow.y, flow.x) + (rr-.5)*1.4 + sin(uT*0.05+rr*9.)*.3;
    vec2 dir = vec2(cos(ang), sin(ang)); vec2 c = fract(q) - .5 + dir*0.16*sin(uT*0.3+rr*20.);
    vec2 lc = vec2(dot(c,dir), dot(c,vec2(-dir.y,dir.x)));
    float body = smoothstep(.05,.0, length(lc*vec2(1.,2.2)-vec2(.12,0.))-.13) + smoothstep(.05,0., length(lc*vec2(1.,2.)+vec2(.16,0.))-.1) + smoothstep(.04,0.,length(lc*vec2(1.,1.6)-vec2(-.02,0.))-.06);
    body = clamp(body, 0., 1.);
    float legs = smoothstep(.025,0., abs(lc.y) - .3 + abs(fract(lc.x*9.)-.5)*.6) * step(abs(lc.x), .2) * (1.-body);
    float spec = smoothstep(.06,0., length(lc - vec2(.13,-.05))-.025) + .6*smoothstep(.05,0., length(lc - vec2(-.15,-.04))-.02);
    float full = smoothstep(.6, .97, m);
    float along = (uSolid > 0.5 ? vUv.y*30. : dmin) + n2(p*0.35)*3.;
    float rip = smoothstep(.0, .12, fract(along*0.55 - uT*0.06)) * smoothstep(.45, .2, fract(along*0.55 - uT*0.06));
    float streak = n2(vec2(along*0.8 - uT*0.05, (uSolid > 0.5 ? vUv.x*40. : atan(flow.y, flow.x)*14.)));
    vec3 bed = vec3(.03,.028,.045) + vec3(.03,.03,.05)*streak;
    vec3 antC = mix(vec3(.10,.09,.14), vec3(.16,.13,.19), rr);
    vec3 col = mix(bed, antC, body*.85) + vec3(.07,.07,.1)*legs + vec3(.85,.92,1.)*spec*body*(.7+.6*rr);
    col += vec3(.07,.08,.12)*rip*streak*full; // travelling ripples
    col = mix(col, antC*1.1 + vec3(.05,.05,.08)*streak + vec3(.1,.11,.16)*rip*streak + vec3(.12,.13,.16)*h(id+7.)*step(.7,h(id+3.)), far*.7); // far: keep the warm texture, no black hole
    float a = max(full, max(body, legs*.8)*m*1.6);
    if (a < 0.05) discard;
    float fk = smoothstep(fogNear, fogFar, vFogDepth); col = mix(col, fogColor, fk);
    gl_FragColor = vec4(col, 1.);
  }`;
const antMatFloor = new THREE.ShaderMaterial({ uniforms: antU, vertexShader: ANT_VS, fragmentShader: ANT_FS });
const carpet = new THREE.Mesh(new THREE.PlaneGeometry(90, 90, 1, 1), antMatFloor); carpet.rotation.x = -Math.PI / 2; carpet.position.set(X.square, 0.06, 0); carpet.receiveShadow = true; square.add(carpet); carpet.visible = false;
const antUP = { ...antU, uSolid: { value: 1 }, uScale: { value: new THREE.Vector2(40, 30) } };
const antMatSolid = new THREE.ShaderMaterial({ uniforms: antUP, vertexShader: ANT_VS, fragmentShader: ANT_FS });
const pillars = []; for (let i = 0; i < 4; i++) { const pm = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.8, 1, 24, 6, true), antMatSolid); pm.castShadow = true; pm.visible = false; square.add(pm); pillars.push(pm); }
const tray = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.0, 0.8, 32), antMatSolid); tray.visible = false; square.add(tray); // the "carpet that walks" bed under the statue

// ===================================================================================== PANEL (x 5000)
const panel = new THREE.Group(); root.add(panel);
const PN = { x: X.panel };
{ const C = X.panel;
  const fl = add(new THREE.CircleGeometry(30, 64), lam('#ffffff', { map: rep(ctex('ft_dots', 512, 512, (g) => { g.fillStyle = '#ffe27a'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#ffc93a'; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { g.beginPath(); g.arc(x * 32 + (y % 2) * 16, y * 32, 9, 0, 7); g.fill(); } }), 10, 10) }), C, 0, 0, panel); fl.rotation.x = -Math.PI / 2;
  // the counter board
  const cnt = document.createElement('canvas'); cnt.width = 1600; cnt.height = 520; const cntT = new THREE.CanvasTexture(cnt); cntT.colorSpace = THREE.SRGBColorSpace; PN.counter = { cv: cnt, tex: cntT, last: '' };
  const cb = new THREE.Mesh(new THREE.PlaneGeometry(8, 2.6), basic(cntT)); cb.position.set(C, 8.6, -3); panel.add(cb); PN.counterMesh = cb;
  box(8.4, 3.0, 0.3, lam('#2f5fbf'), C, 8.6, -3.18, panel);
  // globe (Earth, stylised), with an ant crawling over it
  const gtex = canvasTex(1024, 512, (g) => { g.fillStyle = '#3f8fe8'; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 20; i++) blot(g, Math.random() * 1024, Math.random() * 512, 80, '255,255,255', 0.06); g.fillStyle = '#5ab84a'; g.strokeStyle = '#2f7a2e'; g.lineWidth = 6; for (const [x, y, rx, ry, rot] of [[180, 170, 120, 80, 0.4], [250, 340, 60, 100, 0.2], [500, 150, 70, 45, 0], [530, 300, 70, 110, 0.1], [740, 170, 150, 80, -0.1], [840, 360, 70, 45, 0.3], [600, 470, 300, 30, 0]]) { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fill(); g.stroke(); } g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 26); });
  const globe = new THREE.Group(); globe.position.set(C - 4.2, 3.6, 0); panel.add(globe); PN.globe = globe;
  sph(2.2, lam('#ffffff', { map: gtex }), 0, 0, 0, globe);
  // balance scale
  const sc2 = new THREE.Group(); sc2.position.set(C + 3, 0, 0); panel.add(sc2); PN.scale = sc2;
  const gold = phong('#ffcc33', { shininess: 70, specular: new THREE.Color('#fff2b0') });
  cyl(1.2, 1.5, 0.5, lam('#7a4a2e'), 0, 0.25, 0, sc2, 24); cyl(0.18, 0.22, 6, gold, 0, 3.25, 0, sc2, 12); sph(0.35, gold, 0, 6.3, 0, sc2);
  const beam = new THREE.Group(); beam.position.set(0, 6.2, 0); sc2.add(beam); PN.beam = beam;
  const bm = cyl(0.12, 0.12, 7, gold, 0, 0, 0, beam, 10); bm.rotation.z = Math.PI / 2;
  PN.pans = [];
  for (const s of [-1, 1]) { const hang = new THREE.Group(); hang.position.set(s * 3.4, 0, 0); beam.add(hang); for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; const ch = cyl(0.02, 0.02, 2.4, dark, Math.cos(a) * 0.6, -1.2, Math.sin(a) * 0.6, hang, 4); ch.rotation.set(Math.sin(a) * 0.24, 0, -Math.cos(a) * 0.24); }
    const pan = new THREE.Group(); pan.position.y = -2.4; hang.add(pan); cyl(1.4, 1.0, 0.3, gold, 0, 0, 0, pan, 28); PN.pans.push({ hang, pan }); }
  // left pan: every wild bird and wild mammal (a pile: elephant, bear, deer, whale-tail, birds)
  const L = PN.pans[0].pan; const grey = lam('#9aa0ad'), brown = lam('#8a5a32'), tan = lam('#d9a86a');
  { const el = new THREE.Group(); el.position.set(-0.2, 0.75, 0); el.scale.setScalar(0.85); L.add(el); const b = sph(0.7, grey, 0, 0, 0, el); b.scale.set(1.3, 0.9, 0.9); sph(0.45, grey, 0.85, 0.3, 0, el); const tr = add(new THREE.CapsuleGeometry(0.12, 0.6, 4, 8), grey, 1.25, -0.1, 0, el); tr.rotation.z = 0.3; for (const s of [-1, 1]) { const e = sph(0.32, grey, 0.7, 0.4, s * 0.4, el); e.scale.set(0.3, 1, 1); } for (const [x, z] of [[-0.5, 0.35], [0.5, 0.35], [-0.5, -0.35], [0.5, -0.35]]) cyl(0.18, 0.18, 0.6, grey, x, -0.65, z, el, 10); sph(0.06, lam(INK), 1.05, 0.45, 0.25, el); }
  { const be = new THREE.Group(); be.position.set(0.6, 1.4, 0.4); be.scale.setScalar(0.55); L.add(be); sph(0.6, brown, 0, 0, 0, be).scale.set(1, 1.1, 0.9); sph(0.4, brown, 0, 0.8, 0.1, be); for (const s of [-1, 1]) sph(0.14, brown, s * 0.3, 1.15, 0, be); sph(0.15, tan, 0, 0.72, 0.45, be); }
  { const de = new THREE.Group(); de.position.set(-0.7, 1.35, -0.3); de.scale.setScalar(0.5); L.add(de); add(new THREE.CapsuleGeometry(0.35, 0.8, 4, 10), tan, 0, 0, 0, de).rotation.z = Math.PI / 2; sph(0.28, tan, 0.75, 0.5, 0, de); for (const s of [-1, 1]) { const an = cyl(0.03, 0.03, 0.6, brown, 0.7, 0.95, s * 0.15, de, 4); an.rotation.x = s * 0.4; } }
  for (let i = 0; i < 5; i++) { const bd = new THREE.Group(); bd.position.set(-0.8 + i * 0.4, 1.9 + (i % 2) * 0.35, 0.3 - (i % 3) * 0.3); bd.scale.setScalar(0.28); L.add(bd); sph(0.5, lam(['#e8463a', '#3b6fd9', '#ffd23a', '#ffffff', '#2f9a6e'][i]), 0, 0, 0, bd).scale.set(1.2, 0.9, 0.9); sph(0.32, lam(['#e8463a', '#3b6fd9', '#ffd23a', '#ffffff', '#2f9a6e'][i]), 0.55, 0.35, 0, bd); add(new THREE.ConeGeometry(0.12, 0.3, 6), lam('#ffb02e'), 0.9, 0.35, 0, bd).rotation.z = -Math.PI / 2; }
  // right pan: a heap of ants (ant shader dome) with a few big ants on top
  const R = PN.pans[1].pan; const heap = new THREE.Mesh(new THREE.SphereGeometry(1.25, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), antMatSolid); heap.scale.y = 0.75; heap.position.y = 0.15; R.add(heap); PN.heap = heap;
}

// ------------------------------------------------------------------ characters, ants, Queen Pip
const cast = makeCast(root, { lam, phong, canvasTex, rnd });

// ------------------------------------------------------------------ effect sprites (NOINK)
const spriteTex = {};
function fxTex(kind) {
  if (spriteTex[kind]) return spriteTex[kind];
  return (spriteTex[kind] = canvasTex(256, 256, (g) => {
    g.lineJoin = 'round'; g.lineCap = 'round';
    const star = (n, r1, r2, fill, stroke, lw = 10) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? r2 : r1; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.closePath(); g.fillStyle = fill; g.fill(); if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); } };
    if (kind === 'flash') { const rg = g.createRadialGradient(128, 128, 4, 128, 128, 126); rg.addColorStop(0, 'rgba(255,255,240,1)'); rg.addColorStop(0.3, 'rgba(255,228,120,.9)'); rg.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = rg; g.fillRect(0, 0, 256, 256); }
    if (kind === 'sparkle') star(4, 120, 18, '#ffffff', '#ffe066', 6);
    if (kind === 'burst') star(12, 124, 70, '#fff26b', INK, 8);
    if (kind === 'fire') { g.fillStyle = '#ff5a1a'; g.beginPath(); g.moveTo(128, 10); g.bezierCurveTo(230, 120, 220, 240, 128, 248); g.bezierCurveTo(36, 240, 26, 130, 90, 70); g.bezierCurveTo(96, 120, 120, 120, 128, 10); g.fill(); g.fillStyle = '#ffb02e'; g.beginPath(); g.moveTo(128, 80); g.bezierCurveTo(190, 150, 186, 236, 128, 240); g.bezierCurveTo(70, 236, 70, 160, 128, 80); g.fill(); g.fillStyle = '#fff6a0'; g.beginPath(); g.ellipse(128, 200, 30, 40, 0, 0, 7); g.fill(); }
    if (kind.startsWith('fw')) { const c = { fwR: '#ff4a5a', fwY: '#ffd23a', fwB: '#5ac8ff', fwG: '#7aff8a' }[kind]; g.strokeStyle = c; g.lineWidth = 8; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.cos(a) * 30, 128 + Math.sin(a) * 30); g.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128 + Math.cos(a) * 116, 128 + Math.sin(a) * 116, 6, 0, 7); g.fill(); } }
    if (kind === 'smoke') { g.fillStyle = 'rgba(240,236,228,.95)'; for (const [x, y, r] of [[90, 150, 60], [150, 140, 66], [120, 100, 56], [170, 180, 44], [80, 190, 40]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.fillStyle = 'rgba(180,170,190,.5)'; g.beginPath(); g.arc(150, 190, 50, 0, 7); g.fill(); }
    if (kind === 'dust') { g.fillStyle = 'rgba(214,196,168,.9)'; for (const [x, y, r] of [[80, 170, 50], [140, 160, 60], [190, 180, 44], [120, 120, 40]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
    if (kind === 'speed') { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 10; for (let i = 0; i < 6; i++) { const y = 40 + i * 34; g.beginPath(); g.moveTo(20 + (i % 2) * 40, y); g.lineTo(236 - (i % 3) * 30, y); g.stroke(); } }
    if (kind === 'crack') { g.strokeStyle = '#ffffff'; g.lineWidth = 12; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.cos(a) * 40, 128 + Math.sin(a) * 40); g.lineTo(128 + Math.cos(a + 0.2) * 80, 128 + Math.sin(a + 0.2) * 80); g.lineTo(128 + Math.cos(a) * 120, 128 + Math.sin(a) * 120); g.stroke(); } }
    if (kind === 'question') { g.font = `900 220px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 18; g.strokeStyle = INK; g.strokeText('?', 128, 136); g.fillStyle = '#ffd84a'; g.fillText('?', 128, 136); }
    if (kind === 'excl') { g.font = `900 220px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 18; g.strokeStyle = INK; g.strokeText('!', 128, 136); g.fillStyle = '#ff5a4a'; g.fillText('!', 128, 136); }
    if (kind === 'sweat') { g.fillStyle = '#9fd6ff'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 30); g.quadraticCurveTo(200, 150, 128, 220); g.quadraticCurveTo(56, 150, 128, 30); g.fill(); g.stroke(); }
    if (kind === 'heart') { g.fillStyle = '#e2564a'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 210); g.bezierCurveTo(10, 130, 50, 30, 128, 80); g.bezierCurveTo(206, 30, 246, 130, 128, 210); g.fill(); g.stroke(); }
    if (kind === 'glow') { const rg = g.createRadialGradient(128, 128, 2, 128, 128, 126); rg.addColorStop(0, 'rgba(255,200,120,.9)'); rg.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = rg; g.fillRect(0, 0, 256, 256); }
    if (kind === 'zzz') { g.font = `900 120px ${FONT}`; g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 10; g.strokeText('z', 40, 200); g.fillText('z', 40, 200); g.font = `900 80px ${FONT}`; g.strokeText('z', 140, 110); g.fillText('z', 140, 110); }
    if (kind === 'bubble') { g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.ellipse(128, 110, 110, 80, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(90, 180); g.lineTo(70, 240); g.lineTo(130, 186); g.fill(); g.stroke(); }
    if (kind === 'thumb') { g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.ellipse(128, 110, 110, 80, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ffd23a'; g.beginPath(); g.roundRect(84, 100, 70, 60, 14); g.fill(); g.stroke(); g.beginPath(); g.roundRect(104, 46, 26, 66, 12); g.fill(); g.stroke(); }
    if (kind === 'heartB') { g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.ellipse(128, 110, 110, 80, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e2564a'; g.beginPath(); g.moveTo(128, 160); g.bezierCurveTo(60, 116, 80, 56, 128, 84); g.bezierCurveTo(176, 56, 196, 116, 128, 160); g.fill(); }
  }));
}
const sprites = []; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, toneMapped: false })); m.renderOrder = 10; m.visible = false; m.layers.set(NOINK); root.add(m); sprites.push(m); }

const SETS = { town, cafe, hall, cls, square, panel };
for (const g of [hall]) g.traverse((o) => { if (o.isMesh && o.geometry.type === 'BoxGeometry' && o.position.y > 2.5 && Math.abs(o.position.x - X.hall) > 3.8) o.castShadow = false; });
// flat ground pieces never cast shadows (they only receive)
root.traverse((o) => { if (o.isMesh && (o.geometry.type === 'PlaneGeometry' || o.geometry.type === 'CircleGeometry')) o.castShadow = false; });
const api = {
  camera, fog, setLight, X, SCHOOL, CAFE, HALL, CLS, SQ, PN, bus, busBody, cast, ants: cast.ants, carpet, antU, pillars, tray, debris, flyers,
  set(name) { for (const [k, g] of Object.entries(SETS)) g.visible = k === name; cast.hideAll(); },
  frame(f) {
    sky.position.copy(camera.position); antU.uT.value = f; skyU.burst.value = 0;
    if (SCHOOL.flag) { const fl = SCHOOL.flag, p = fl.geometry.attributes.position, b = fl.userData.base; for (let i = 0; i < p.count; i++) { const x = b[i * 3] + 1.1; p.array[i * 3 + 2] = Math.sin(f * 0.25 + x * 2.5) * 0.12 * x; } p.needsUpdate = true; }
    flyers.forEach((fg) => { const i = fg.userData.i; const t = (f * 0.25 + i * 70) % 260 - 130; fg.position.set(t, 24 + i * 4 + Math.sin(f * 0.05 + i) * 1.5, -40 - i * 18); fg.rotation.y = Math.PI / 2; });
    SQ.balloons.forEach((b, i) => { b.position.set(X.square - 12 + (i % 5) * 6 + Math.sin(f * 0.04 + i) * 0.3, 4.6 + Math.sin(f * 0.06 + i * 2) * 0.2, 2 + Math.floor(i / 5) * 6); });
    fog.near = LIGHTS[curLight].fogNear; fog.far = LIGHTS[curLight].fogFar;
    antU.fogColor.value.copy(fog.color); antU.fogNear.value = fog.near; antU.fogFar.value = fog.far;
  },
  reset() {
    bus.position.set(...SCHOOL.bus); bus.rotation.set(0, 0, 0);
    SQ.statue.position.copy(SQ.statueHome); SQ.statue.rotation.set(0, 0, 0); SQ.statueBody.rotation.set(0, 0, 0); SQ.statue.visible = true;
    carpet.visible = false; antU.uR.value = 0; antU.uN.value = 0; for (const p of pillars) p.visible = false; tray.visible = false; for (const d of debris) d.visible = false;
    CLS.pencil.position.copy(CLS.penHome); CLS.pencil.rotation.set(0, 0, 0); CLS.pencil.visible = true;
    PN.beam.rotation.z = 0; for (const p of PN.pans) p.hang.rotation.z = 0;
    cast.ants.begin(); cast.ants.end();
  },
  setCounter(text, sub) { const C = PN.counter; const key = text + '|' + sub; if (C.last === key) return; C.last = key; const g = C.cv.getContext('2d'); g.fillStyle = '#1d2a5c'; g.fillRect(0, 0, 1600, 520); g.lineWidth = 20; g.strokeStyle = '#ffd23a'; g.strokeRect(10, 10, 1580, 500); g.fillStyle = '#ffffff'; { let fs = 150; g.font = `900 ${fs}px ${FONT}`; while (fs > 60 && g.measureText(text).width > 1460) { fs -= 4; g.font = `900 ${fs}px ${FONT}`; } } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 800, 210); g.fillStyle = '#ffd23a'; g.font = `900 90px ${FONT}`; g.fillText(sub, 800, 400); C.tex.needsUpdate = true; },
  // statue pose: drop 0..1 (snapped off and falling), tilt (rad), y override
  statue(pos, rx, rz) { SQ.statue.position.set(...pos); SQ.statue.rotation.set(rx || 0, 0, rz || 0); },
  // ant carpet spread: r = metres from each source, sources [[x,z,weight]]
  carpetAt(r, sources) { carpet.visible = r > 0; antU.uR.value = r; antU.uN.value = sources.length; sources.forEach((s, i) => antU.uSrc.value[i].set(s[0], s[1], s[2] ?? 1)); },
  pillar(i, x, z, y0, y1, r0 = 0.9, r1 = 1.8) { const p = pillars[i]; p.visible = y1 > y0 + 0.05; const h = Math.max(0.05, y1 - y0); p.scale.set(1, h, 1); p.position.set(x, y0 + h / 2, z); p.geometry.dispose; },
  chars(list, f) { cast.chars(list, f); },
  // fx: {kind, pos, size, rot, alpha}
  fx(list) {
    let si = 0; for (const s of sprites) s.visible = false;
    for (const e of list) { const s = sprites[si++]; if (!s) continue; s.visible = true; s.material.map = fxTex(e.kind); s.material.opacity = e.alpha ?? 1; s.material.blending = e.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.material.needsUpdate = true; s.position.set(...e.pos); s.quaternion.copy(camera.quaternion); s.rotateZ(e.rot || 0); const sz = e.size || 1; s.scale.set(sz * (e.sx || 1), sz, 1); }
  },
  debrisAt(list) { debris.forEach((d, i) => { const e = list[i]; d.visible = !!e; if (e) { d.position.set(...e.pos); d.rotation.set(e.rot, e.rot * 0.7, e.rot * 0.3); } }); },
};
return api;
}
