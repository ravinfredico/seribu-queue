// "In This Town #3: The Loose Thread". Woolbridge, a town knitted from yarn. Everything is a knit/felt material
// (Poly Haven CC0 knitted_fleece, wool_boucle, poly_wool_herringbone: diffuse turned to a bright grey detail map and
// tinted per object, plus the GL normal map for real stitches). Every unravelable thing is an "entity" with its own
// clipping plane: setU(name, u) eats it from the top (or along an axis), a spinning yarn ring marks the cut, and a
// yarn thread runs from the cut to Raka's hand, where a ball of yarn grows. Behind the knitted sky dome sits the room
// with the floorboards and the cat, revealed when the sky unravels.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { staticFile, delayRender, continueRender } from 'remotion';

const PI = Math.PI;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ------------------------------------------------------------------ textures (module cache, shared by both canvases)
function loadImg(url) { return new Promise((res, rej) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => res(im); im.onerror = rej; im.src = url; }); }
const PENDING = [];
const TX = {};
const BITMAPS = {};
function bitmap(url) {
  if (!BITMAPS[url]) BITMAPS[url] = fetch(url).then((r) => r.blob()).then((b) => createImageBitmap(b, { imageOrientation: 'flipY' })).catch((e) => { console.error('tex fail', url, String(e)); return null; });
  return BITMAPS[url];
}
function tex(id, rx, ry) {
  const k = `${id}|${rx}|${ry}`; if (TX[k]) return TX[k];
  const one = (file, srgb) => {
    const c = document.createElement('canvas'); c.width = c.height = 4; c.getContext('2d').fillStyle = srgb ? '#dddddd' : '#8080ff'; c.getContext('2d').fillRect(0, 0, 4, 4);
    const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
    PENDING.push(bitmap(staticFile(`assets/${id}/${id}_${file}_1k.jpg`)).then((bm) => { if (bm) { c.width = bm.width; c.height = bm.height; c.getContext('2d').drawImage(bm, 0, 0); t.dispose(); t.needsUpdate = true; } }));
    return t;
  };
  TX[k] = { map: one('grey', true), nor: one('nor_gl', false) }; return TX[k];
}
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
let GLTF_P = null;
function gltfs() {
  if (!GLTF_P) { const L = new GLTFLoader(); const one = (id) => new Promise((res, rej) => L.load(staticFile(`assets/${id}/${id}_1k.gltf`), res, undefined, rej)); GLTF_P = Promise.all([one('wicker_basket_01'), one('spinning_wheel_01')]); }
  return GLTF_P;
}
let HDR_P = null;
function hdri() { if (!HDR_P) HDR_P = new Promise((res, rej) => new RGBELoader().load(staticFile('assets/sunflowers_puresky/sunflowers_puresky_1k.hdr'), (t) => { t.mapping = THREE.EquirectangularReflectionMapping; res(t); }, undefined, rej)); return HDR_P; }

// ------------------------------------------------------------------ materials and entities
const STACK = [];
let ENTS = {};
function knit(color, o = {}) {
  const t = tex(o.tex || 'knitted_fleece', ...(o.rep || [2, 2]));
  const m = new THREE.MeshStandardMaterial({ color, map: o.nomap ? null : t.map, normalMap: t.nor, normalScale: new THREE.Vector2(o.ns ?? 1, o.ns ?? 1), roughness: o.rough ?? 1, metalness: o.metal ?? 0, vertexColors: !!o.vc, side: o.side ?? THREE.FrontSide });
  if (o.emissive) { m.emissive = new THREE.Color(o.emissive); m.emissiveIntensity = o.ei ?? 1; }
  const e = STACK[STACK.length - 1]; if (e) { m.clippingPlanes = [e.plane]; m.clipShadows = true; e.mats.push(m); }
  return m;
}
function plain(color, o = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.5, metalness: o.metal ?? 0 });
  if (o.emissive) { m.emissive = new THREE.Color(o.emissive); m.emissiveIntensity = o.ei ?? 1; }
  const e = STACK[STACK.length - 1]; if (e) { m.clippingPlanes = [e.plane]; m.clipShadows = true; e.mats.push(m); }
  return m;
}
function mesh(geo, mat, parent, pos, rot, scl) {
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true;
  if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); if (scl) (typeof scl === 'number' ? m.scale.setScalar(scl) : m.scale.set(...scl));
  parent.add(m); return m;
}
// begin collecting materials into a new entity, axis n (unit) with local range [lo, hi] along n, cut ring radius
function begin(name, group, o = {}) {
  const e = { name, group, mats: [], plane: new THREE.Plane(V3(0, -1, 0), 1e6), n: o.n || V3(0, 1, 0), lo: o.lo ?? 0, hi: o.hi ?? 2, ringR: o.ringR ?? 0.5, color: o.color || '#e0a0a0', center: o.center || V3(0, 1, 0), u: 0, ring: null, ringAxis: !o.n || Math.abs(o.n.y) === 1 };
  STACK.push(e); ENTS[name] = e; return e;
}
function end() { STACK.pop(); }

// ------------------------------------------------------------------ yarn helpers
function stripeLathe(profile, cols, stripeH, segs = 28) {
  const g = new THREE.LatheGeometry(profile, segs); const p = g.attributes.position; const c = new Float32Array(p.count * 3); const cs = cols.map((x) => new THREE.Color(x));
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); const k = cs[Math.floor((y + 10) / stripeH) % cs.length]; c[i * 3] = k.r; c[i * 3 + 1] = k.g; c[i * 3 + 2] = k.b; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
function bodyProfile(w, h = 1.0, belly = 0.08) {
  const pts = []; const N = 30;
  for (let i = 0; i <= N; i++) {
    const t = i / N; let r = w * (0.4 + belly * Math.sin(PI * t * 0.9));
    if (t < 0.14) r *= Math.sqrt(Math.max(0, 1 - Math.pow(1 - t / 0.14, 2)));
    if (t > 0.8) r *= 1 - 0.45 * Math.pow((t - 0.8) / 0.2, 1.6);
    pts.push(new THREE.Vector2(Math.max(0.001, r), t * h));
  }
  return pts;
}
function yarnBall(parent, r, cols, seed = 1) {
  const g = new THREE.Group(); parent.add(g);
  mesh(new THREE.SphereGeometry(r, 28, 20), knit(cols[0], { tex: 'wool_boucle', rep: [2, 1], ns: 1.4 }), g);
  let s = seed; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 9; i++) mesh(new THREE.TorusGeometry(r * 1.0, r * 0.07, 6, 40), knit(cols[(i + 1) % cols.length], { tex: 'wool_boucle', rep: [6, 1], ns: 1 }), g, [0, 0, 0], [rnd() * PI, rnd() * PI, rnd() * PI]);
  return g;
}

// ------------------------------------------------------------------ knitted dolls
const SKIN = '#f3c9a5';
function doll(spec) {
  const s = spec.s || 1, w = spec.w || 1;
  const root = new THREE.Group(); const sc = new THREE.Group(); sc.scale.setScalar(s); root.add(sc);
  const hips = new THREE.Group(); hips.position.y = 0.7; sc.add(hips);
  const P = { root, hips, spec };
  const bodyTex = spec.crochet ? 'poly_wool_herringbone' : 'knitted_fleece';
  P.body = mesh(stripeLathe(bodyProfile(w, 1.0, spec.belly ?? 0.08), spec.body, spec.stripe || 0.17), knit('#ffffff', { tex: bodyTex, rep: [5, 3], vc: true, ns: 1.1 }), hips);
  const head = new THREE.Group(); head.position.y = 1.34; hips.add(head); P.head = head;
  mesh(new THREE.SphereGeometry(0.42, 32, 24), knit(spec.skin || SKIN, { tex: 'wool_boucle', rep: [2, 1], ns: 0.25, nomap: true }), head);
  const eyeMat = plain('#141018', { rough: 0.25 }); const hi = plain('#ffffff', { emissive: '#ffffff', ei: 0.6 });
  P.eyes = [-1, 1].map((sd) => { const e = new THREE.Group(); e.position.set(sd * 0.145, 0.05, 0.385); head.add(e); mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.04, 20), eyeMat, e, [0, 0, 0], [PI / 2, 0, 0]); mesh(new THREE.SphereGeometry(0.02, 8, 6), hi, e, [0.022, 0.024, 0.024]); return e; });
  const mouthMat = plain('#5a2230', { rough: 0.6 });
  P.smile = mesh(new THREE.TorusGeometry(0.095, 0.017, 6, 14, PI), mouthMat, head, [0, -0.1, 0.39], [0.15, 0, PI]);
  P.frown = mesh(new THREE.TorusGeometry(0.08, 0.017, 6, 14, PI), mouthMat, head, [0, -0.17, 0.385], [-0.1, 0, 0]);
  P.oh = mesh(new THREE.SphereGeometry(0.07, 14, 10), mouthMat, head, [0, -0.15, 0.37], [0, 0, 0], [1, 1.25, 0.5]);
  const cheek = plain('#f29aa6', { rough: 0.9 });
  for (const sd of [-1, 1]) mesh(new THREE.SphereGeometry(0.065, 12, 8), cheek, head, [sd * 0.25, -0.07, 0.32], [0, sd * 0.6, 0], [1, 0.75, 0.35]);
  const browMat = plain(spec.brow || '#5b3a28', { rough: 0.8 });
  P.brows = [-1, 1].map((sd) => mesh(new THREE.CapsuleGeometry(0.018, 0.09, 3, 6), browMat, head, [sd * 0.145, 0.17, 0.38], [0, 0, PI / 2]));
  // arms and legs
  const armMat = knit(spec.arm || spec.body[0], { tex: bodyTex, rep: [2, 2] }); const handMat = knit(spec.hand || spec.skin || SKIN, { tex: 'wool_boucle', rep: [1, 1], ns: 0.3, nomap: true });
  P.arms = [-1, 1].map((sd) => { const a = new THREE.Group(); a.position.set(sd * 0.43 * w, 0.84, 0); hips.add(a); mesh(new THREE.CapsuleGeometry(0.11, 0.42, 4, 10), armMat, a, [0, -0.3, 0]); const hand = new THREE.Group(); hand.position.set(0, -0.6, 0); a.add(hand); mesh(new THREE.SphereGeometry(0.13, 14, 10), handMat, hand); a.userData.hand = hand; return a; });
  const legMat = knit(spec.legs || '#5b6c8f', { tex: bodyTex, rep: [2, 2] });
  P.legs = [-1, 1].map((sd) => { const l = new THREE.Group(); l.position.set(sd * 0.18 * w, 0.08, 0); hips.add(l); mesh(new THREE.CapsuleGeometry(0.13, 0.36, 4, 10), legMat, l, [0, -0.3, 0]); return l; });
  P.feet = [-1, 1].map((sd, i) => mesh(new THREE.SphereGeometry(0.17, 14, 10), knit((spec.feet && spec.feet[i]) || spec.shoe || '#7a4b3a', { tex: 'knitted_fleece', rep: [1, 1] }), P.legs[i], [0, -0.6, 0.07], [0, 0, 0], [1, 0.7, 1.35]));
  P.blink = 0;
  return P;
}
function poseDoll(P, o = {}, f = 0) {
  const sp = P.spec;
  P.root.position.set(...(o.pos || [0, 0, 0])); P.root.rotation.y = o.ry || 0;
  const step = o.step ?? null; const hop = o.hop || 0; const shiver = o.shiver ? Math.sin(f * 2.3) * 0.03 : 0;
  P.hips.position.y = 0.7 + hop + (step !== null ? Math.abs(Math.sin(step)) * 0.06 : 0);
  P.hips.rotation.set(o.lean || 0, 0, (step !== null ? Math.sin(step) * 0.05 : 0) + shiver);
  P.legs.forEach((l, i) => { l.rotation.x = step !== null ? Math.sin(step + i * PI) * 0.45 : 0; l.rotation.z = 0; });
  if (o.liftLeg !== undefined) { P.legs[o.liftLeg].rotation.x = -0.9; }
  const arms = o.arms || 'down';
  const A = { down: [[0, 0.12], [0, 0.12]], wave: [[0, 0.12], [-0.2, 2.5 + Math.sin(f * 0.5) * 0.3]], up: [[0, 2.6], [0, 2.6]], march: [[Math.sin((step || 0) + PI) * 0.6, 0.15], [Math.sin(step || 0) * 0.6, 0.15]], pinch: [[0, 0.12], [-1.2, 0.35]], hold: [[-1.15, 0.25], [-1.15, 0.25]], holdUp: [[-1.9, 0.2], [-1.9, 0.2]], knit: [[-1.1, 0.5], [-1.1, 0.5]], drum: [[-0.9 - Math.max(0, Math.sin(f * 0.9)) * 0.6, 0.35], [-0.9 - Math.max(0, Math.sin(f * 0.9 + PI)) * 0.6, 0.35]], hug: [[-0.4, 0.6], [-0.4, 0.6]], point: [[0, 0.12], [-1.5, 0.1]], kite: [[0, 0.12], [-2.2, 0.15]], tug: [[0, 0.12], [-0.6 + (o.tugK || 0) * 0.6, 0.2]], haul: [[-1.25 + Math.sin(f * 0.45) * 0.45, 0.32], [-1.25 - Math.sin(f * 0.45) * 0.45, 0.32]] }[arms] || [[0, 0.12], [0, 0.12]];
  P.arms.forEach((a, i) => { const sd = i ? 1 : -1; a.rotation.set(A[i][0], 0, sd * A[i][1]); });
  const e = o.expr || 'smile';
  P.smile.visible = e === 'smile' || e === 'happy'; P.frown.visible = e === 'worry' || e === 'cold' || e === 'stern'; P.oh.visible = e === 'shock';
  if (o.talk && (e === 'smile' || e === 'happy')) { const k = Math.abs(Math.sin(f * 0.9)); P.smile.visible = k < 0.5; P.oh.visible = k >= 0.5; P.oh.scale.set(0.8, 0.7 + k * 0.5, 0.5); } else P.oh.scale.set(1, 1.25, 0.5);
  P.smile.scale.setScalar(e === 'happy' ? 1.3 : 1);
  const bl = o.blink ? 0.12 : e === 'happy' ? 0.55 : 1; P.eyes.forEach((x) => x.scale.set(1, bl, 1));
  const browT = e === 'worry' || e === 'cold' ? 0.35 : e === 'stern' ? -0.35 : e === 'shock' ? 0 : 0.08; const browY = e === 'shock' ? 0.22 : 0.17;
  P.brows.forEach((b, i) => { b.rotation.z = PI / 2 + (i ? -1 : 1) * browT; b.position.y = browY; });
  P.head.rotation.set(o.headX || 0, o.headY || 0, o.headZ || 0);
  if (P.update) P.update(o, f);
}

function makeCast(root) {
  const C = {};
  // RAKA: knitted boy doll, striped jumper (teal / cream), too-long red scarf with one loose thread
  {
    const P = doll({ body: ['#2f9c95', '#f4ead2'], legs: '#3d4f7a', shoe: '#8a4b2f', brow: '#4a2a1a' });
    const hair = knit('#5a3420', { tex: 'wool_boucle', rep: [3, 2], ns: 1.5 });
    mesh(new THREE.SphereGeometry(0.44, 28, 16, 0, PI * 2, 0, PI * 0.42), hair, P.head, [0, 0.02, -0.02], [-0.25, 0, 0]);
    for (let i = 0; i < 6; i++) mesh(new THREE.TorusGeometry(0.08, 0.035, 6, 12), hair, P.head, [-0.2 + i * 0.08, 0.38 - Math.abs(i - 2.5) * 0.02, 0.12 - (i % 2) * 0.1], [0.4, i, 0]);
    const scarfG = new THREE.Group(); P.hips.add(scarfG); P.scarfG = scarfG;
    const ent = begin('scarf', scarfG, { n: V3(0, -1, 0), lo: -1.2, hi: 0.5, ringR: 0.42, color: '#d8343c', center: V3(0, 1.2, 0.3) });
    const sm = knit('#ffffff', { tex: 'knitted_fleece', rep: [6, 1], vc: true, ns: 1.2 });
    const ring = new THREE.TorusGeometry(0.37, 0.12, 10, 30); { const p = ring.attributes.position; const c = new Float32Array(p.count * 3); const A = new THREE.Color('#d8343c'), B = new THREE.Color('#f6e7c8'); for (let i = 0; i < p.count; i++) { const ang = Math.atan2(p.getY(i), p.getX(i)); const k = Math.floor((ang + PI) / (PI / 6)) % 2 ? A : B; c.set([k.r, k.g, k.b], i * 3); } ring.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
    mesh(ring, sm, scarfG, [0, 1.02, 0], [PI / 2, 0, 0]);
    const tailGeo = new THREE.BoxGeometry(0.24, 1.15, 0.07, 1, 12, 1); { const p = tailGeo.attributes.position; const c = new Float32Array(p.count * 3); const A = new THREE.Color('#d8343c'), B = new THREE.Color('#f6e7c8'); for (let i = 0; i < p.count; i++) { const k = Math.floor((p.getY(i) + 2) / 0.19) % 2 ? A : B; c.set([k.r, k.g, k.b], i * 3); } tailGeo.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
    mesh(tailGeo, sm, scarfG, [0.17, 0.48, 0.4], [0.12, 0, 0.08]);
    mesh(tailGeo, sm, scarfG, [-0.06, 0.62, 0.43], [0.18, 0, -0.04], [1, 0.82, 1]);
    // fringe and the ONE loose thread (clue 1)
    const fr = knit('#d8343c', { tex: 'wool_boucle', rep: [1, 1] });
    for (let i = 0; i < 4; i++) mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 4), fr, scarfG, [0.1 + i * 0.045, -0.15, 0.46], [0.1, 0, 0]);
    const lc = new THREE.CatmullRomCurve3([V3(0.27, -0.08, 0.46), V3(0.36, -0.2, 0.5), V3(0.33, -0.33, 0.56), V3(0.42, -0.42, 0.55)]);
    P.loose = mesh(new THREE.TubeGeometry(lc, 20, 0.014, 5), knit('#e8404a', { tex: 'wool_boucle', rep: [4, 1] }), scarfG);
    end();
    P.scarfEnt = ent;
    // ball of yarn in his hand
    P.ball = new THREE.Group(); P.hips.add(P.ball);
    P.ballCore = yarnBall(P.ball, 1, ['#e9a4b8', '#9ed2c6', '#f4d27a', '#a9b8e8', '#d8343c'], 3);
    // tiny roofs poking out of the final ball
    P.roofs = new THREE.Group(); P.ball.add(P.roofs);
    const roofCols = ['#e06b5c', '#6d8fd6', '#f2c14e', '#8fc98a', '#c48ad6'];
    for (let i = 0; i < 9; i++) { const g = new THREE.Group(); const a = i * 2.4, b = 0.4 + (i % 4) * 0.3; const d = V3(Math.cos(a) * Math.sin(b * 1.4), Math.cos(b * 1.4), Math.sin(a) * Math.sin(b * 1.4)).normalize(); g.position.copy(d.clone().multiplyScalar(0.92)); g.quaternion.setFromUnitVectors(V3(0, 1, 0), d); P.roofs.add(g); mesh(new THREE.BoxGeometry(0.16, 0.14, 0.16), knit('#f4ead2', { rep: [1, 1] }), g, [0, 0.07, 0]); mesh(new THREE.ConeGeometry(0.15, 0.14, 4), knit(roofCols[i % 5], { rep: [1, 1] }), g, [0, 0.2, 0], [0, PI / 4, 0]); }
    // Granny's tiny face peeking out of the ball (line 22)
    P.granny = new THREE.Group(); P.ball.add(P.granny); P.granny.position.set(0.12, 0.25, 0.9); P.granny.scale.setScalar(0.42);
    mesh(new THREE.SphereGeometry(0.42, 20, 14), knit(SKIN, { tex: 'wool_boucle', rep: [1, 1], ns: 0.3 }), P.granny);
    mesh(new THREE.SphereGeometry(0.3, 14, 10), knit('#d9dde3', { tex: 'wool_boucle', rep: [1, 1], ns: 1.2 }), P.granny, [0, 0.36, -0.1]);
    const gl = plain('#c9ccd4', { metal: 0.9, rough: 0.25 }); for (const sd of [-1, 1]) { mesh(new THREE.TorusGeometry(0.1, 0.018, 6, 18), gl, P.granny, [sd * 0.15, 0.05, 0.41]); mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 10), plain('#141018'), P.granny, [sd * 0.15, 0.05, 0.4], [PI / 2, 0, 0]); }
    mesh(new THREE.TorusGeometry(0.06, 0.015, 6, 12, PI), plain('#5a2230'), P.granny, [0, -0.12, 0.4], [0, 0, PI]);
    P.update = (o) => {
      const r = o.ball || 0; P.ball.visible = r > 0.01; P.ball.scale.setScalar(Math.max(r, 0.001)); P.ball.position.set(o.ballX ?? 0, o.ballY ?? 0.45, 0.6 + r);
      P.ball.rotation.set(0, (o.ballSpin || 0), 0);
      P.roofs.visible = !!o.roofs; P.granny.visible = !!o.grannyPeek; P.loose.visible = o.loose !== false;
    };
    C.raka = P;
  }
  // GRANNY PURL: plump felt grandma, lilac cardigan, silver bun, spectacles, silver needles
  {
    const P = doll({ body: ['#b49ad6', '#a68bc9'], stripe: 0.12, w: 1.38, belly: 0.12, legs: '#6a557f', shoe: '#5b3b4a', brow: '#b8bcc4', skin: '#f1c7a8' });
    mesh(new THREE.SphereGeometry(0.45, 28, 14, 0, PI * 2, 0, PI * 0.38), knit('#d9dde3', { tex: 'wool_boucle', rep: [3, 2], ns: 1.4 }), P.head, [0, 0.03, -0.03], [-0.3, 0, 0]);
    mesh(new THREE.SphereGeometry(0.22, 16, 12), knit('#d9dde3', { tex: 'wool_boucle', rep: [2, 1], ns: 1.4 }), P.head, [0, 0.38, -0.25]);
    const gm = plain('#c9ccd4', { metal: 0.9, rough: 0.25 });
    for (const sd of [-1, 1]) mesh(new THREE.TorusGeometry(0.105, 0.016, 6, 20), gm, P.head, [sd * 0.145, 0.05, 0.43]);
    mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 6), gm, P.head, [0, 0.06, 0.44], [0, 0, PI / 2]);
    // cardigan buttons
    for (let i = 0; i < 3; i++) mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 12), plain('#f2c14e', { rough: 0.4 }), P.hips, [0, 0.35 + i * 0.18, 0.52 - i * 0.015], [PI / 2 - 0.1, 0, 0]);
    // needles + knitting between the hands
    const nd = new THREE.Group(); P.hips.add(nd); nd.position.set(0, 0.36, 0.72); P.needles = nd;
    const nm = plain('#dfe3ea', { metal: 0.95, rough: 0.2 });
    P.n1 = new THREE.Group(); P.n2 = new THREE.Group(); nd.add(P.n1, P.n2);
    for (const [g, sd] of [[P.n1, -1], [P.n2, 1]]) { mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 8), nm, g, [0, 0.3, 0], [0, 0, 0]); mesh(new THREE.SphereGeometry(0.04, 8, 6), plain('#e06b8b'), g, [0, 0.75, 0]); g.position.x = sd * 0.12; g.rotation.z = -sd * 0.55; }
    P.knitting = mesh(new THREE.BoxGeometry(0.42, 0.3, 0.06), knit('#f29aa6', { rep: [2, 1.5], ns: 1.3 }), nd, [0, -0.08, 0]);
    P.update = (o, f) => { const sp = o.knitSpeed || 0; const ph = f * sp; P.n1.rotation.x = Math.sin(ph) * 0.35; P.n2.rotation.x = Math.sin(ph + PI) * 0.35; P.needles.visible = o.needles !== false; };
    C.granny = P;
  }
  // MAYOR BOBBLE: navy knit, red felt sash, giant striped bobble hat (its own entity), white moustache
  {
    const P = doll({ body: ['#2d3a6b', '#33437a'], stripe: 0.2, w: 1.22, belly: 0.1, legs: '#2a2a3c', shoe: '#1d1d26' });
    mesh(new THREE.TorusGeometry(0.5, 0.07, 8, 30), knit('#c8323c', { rep: [6, 1] }), P.hips, [0, 0.55, 0], [PI / 2 - 0.1, 0.55, 0], [1.08, 1, 1]);
    for (const sd of [-1, 1]) mesh(new THREE.CapsuleGeometry(0.05, 0.14, 4, 8), knit('#f4f1ea', { tex: 'wool_boucle', rep: [1, 1], ns: 1.2 }), P.head, [sd * 0.1, -0.05, 0.4], [0, 0, sd * 1.2]);
    const hat = new THREE.Group(); P.head.add(hat); hat.position.y = 0.22;
    begin('hat', hat, { lo: 0.0, hi: 1.75, ringR: 0.42, color: '#e04f5f', center: V3(0, 0.8, 0) });
    const hg = stripeLathe([0.47, 0.46, 0.44, 0.4, 0.34, 0.27, 0.2, 0.12].map((r, i) => new THREE.Vector2(r, i * 0.16)), ['#e04f5f', '#f6e7c8', '#f2c14e'], 0.16, 30);
    mesh(hg, knit('#ffffff', { rep: [5, 2], vc: true, ns: 1.2 }), hat, [0, 0, -0.04], [-0.12, 0, 0]);
    mesh(new THREE.TorusGeometry(0.44, 0.08, 8, 30), knit('#f6e7c8', { rep: [6, 1] }), hat, [0, 0.03, -0.04], [PI / 2 - 0.12, 0, 0]);
    mesh(new THREE.IcosahedronGeometry(0.4, 3), knit('#f2c14e', { tex: 'wool_boucle', rep: [2, 2], ns: 2.2 }), hat, [0, 1.32, -0.22]);
    end();
    P.hatEnt = ENTS.hat;
    P.update = () => {};
    C.mayor = P;
  }
  // TWINS ASH and LINA: crochet kids with pom-pom drums (each kid is its own entity)
  for (const [id, cols, legs, hairCol] of [['ash', ['#7cc9b0', '#e9f4ee'], '#4f6fa8', '#2c2c34'], ['lina', ['#f08a7a', '#fde3d8'], '#8d5ba8', '#7a3b24']]) {
    const g = new THREE.Group();
    begin(id, g, { lo: 0, hi: 1.95, ringR: 0.5, color: cols[0], center: V3(0, 1, 0) });
    const P = doll({ s: 0.8, body: cols, stripe: 0.14, crochet: true, legs, shoe: '#3a2a2a', skin: id === 'ash' ? '#d9a07c' : '#f1c4a0' });
    g.add(P.root);
    const hm = knit(hairCol, { tex: 'wool_boucle', rep: [2, 2], ns: 1.4 });
    if (id === 'ash') { mesh(new THREE.SphereGeometry(0.45, 24, 14, 0, PI * 2, 0, PI * 0.45), knit('#f2c14e', { tex: 'poly_wool_herringbone', rep: [4, 2] }), P.head, [0, 0.04, 0], [-0.15, 0, 0]); mesh(new THREE.IcosahedronGeometry(0.14, 2), knit('#e04f5f', { tex: 'wool_boucle', rep: [1, 1], ns: 2 }), P.head, [0, 0.47, -0.05]); }
    else { mesh(new THREE.SphereGeometry(0.44, 24, 14, 0, PI * 2, 0, PI * 0.4), hm, P.head, [0, 0.02, -0.02], [-0.25, 0, 0]); for (const sd of [-1, 1]) mesh(new THREE.SphereGeometry(0.15, 12, 10), hm, P.head, [sd * 0.38, 0.12, -0.08]); }
    const drum = new THREE.Group(); P.hips.add(drum); drum.position.set(0, 0.3, 0.62);
    mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.34, 24), knit(id === 'ash' ? '#f2c14e' : '#7cb7e8', { tex: 'poly_wool_herringbone', rep: [6, 1] }), drum, [0, 0, 0], [0.35, 0, 0]);
    mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.02, 24), knit('#fbf6ea', { tex: 'wool_boucle', rep: [1, 1], ns: 0.3 }), drum, [0, 0.17, 0.06], [0.35, 0, 0]);
    for (let i = 0; i < 6; i++) mesh(new THREE.IcosahedronGeometry(0.07, 1), knit(['#e04f5f', '#f6e7c8', '#8fc98a'][i % 3], { tex: 'wool_boucle', rep: [1, 1], ns: 2 }), drum, [Math.cos(i * PI / 3) * 0.37, -0.12, Math.sin(i * PI / 3) * 0.37 - 0.04]);
    for (const sd of [-1, 1]) mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 6), knit('#e8d4a8', { rep: [1, 1] }), P.arms[sd < 0 ? 0 : 1].userData.hand, [0, -0.15, 0.2], [1.2, 0, 0]);
    end();
    P.wrap = g; P.ent = ENTS[id];
    C[id] = P;
  }
  // MR. GRUFF: grumpy old doll, white pom beard, flat cap, red socks (the right sock is an entity)
  {
    const P = doll({ body: ['#8a7a68', '#7d6d5c'], stripe: 0.25, w: 1.1, legs: '#5d5246', feet: ['#d8343c', SKIN], brow: '#e8e8e8' });
    mesh(new THREE.IcosahedronGeometry(0.3, 3), knit('#f4f1ea', { tex: 'wool_boucle', rep: [2, 2], ns: 2 }), P.head, [0, -0.3, 0.2], [0, 0, 0], [1.1, 0.85, 0.8]);
    mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.12, 24), knit('#4a5a3c', { tex: 'poly_wool_herringbone', rep: [3, 1] }), P.head, [0, 0.3, 0.02], [-0.15, 0, 0]);
    mesh(new THREE.BoxGeometry(0.5, 0.04, 0.28), knit('#4a5a3c', { tex: 'poly_wool_herringbone', rep: [2, 1] }), P.head, [0, 0.27, 0.45], [0.1, 0, 0]);
    const sg = new THREE.Group(); P.legs[1].add(sg);
    begin('sock', sg, { lo: -0.85, hi: -0.2, ringR: 0.2, color: '#d8343c', center: V3(0, -0.5, 0.05) });
    mesh(new THREE.SphereGeometry(0.19, 14, 10), knit('#d8343c', { rep: [2, 2], ns: 1.3 }), sg, [0, -0.6, 0.07], [0, 0, 0], [1, 0.75, 1.38]);
    mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.32, 14), knit('#d8343c', { rep: [3, 1], ns: 1.3 }), sg, [0, -0.42, 0]);
    end();
    C.gruff = P;
  }
  // MIA, the kite girl
  {
    const P = doll({ s: 0.85, body: ['#f2c14e', '#f7d77e'], stripe: 0.3, legs: '#e9a4b8', shoe: '#c0475a', skin: '#c88b62', brow: '#2a1a12' });
    const hm = knit('#2a1a12', { tex: 'wool_boucle', rep: [2, 2], ns: 1.4 });
    mesh(new THREE.SphereGeometry(0.44, 24, 14, 0, PI * 2, 0, PI * 0.42), hm, P.head, [0, 0.02, -0.02], [-0.2, 0, 0]);
    for (const sd of [-1, 1]) mesh(new THREE.SphereGeometry(0.17, 12, 10), hm, P.head, [sd * 0.3, 0.35, -0.08]);
    C.mia = P;
  }
  // townsfolk
  C.folk = [['#e8a0b4', '#fbe3ea', '#6a4a7a'], ['#8fc98a', '#eaf6e6', '#3a5a6a'], ['#f2a65a', '#fde7cf', '#4a3a2a'], ['#9fb3e8', '#eef1fb', '#5a4a3a']].map(([a, b, l], i) => { const P = doll({ s: 0.95 - (i % 2) * 0.12, body: [a, b], legs: l, skin: ['#f3c9a5', '#b98361', '#e8b48c', '#8c5a3c'][i] }); if (i % 2 === 0) mesh(new THREE.SphereGeometry(0.45, 20, 12, 0, PI * 2, 0, PI * 0.42), knit(['#3a2a1a', '#c9a04a'][i / 2], { tex: 'wool_boucle', rep: [2, 2], ns: 1.4 }), P.head, [0, 0.02, -0.02], [-0.2, 0, 0]); else mesh(new THREE.ConeGeometry(0.4, 0.5, 20), knit(['#e04f5f', '#6d8fd6', '#f2c14e', '#8fc98a'][i], { rep: [3, 1] }), P.head, [0, 0.45, 0]); return P; });
  for (const k of ['raka', 'granny', 'mayor', 'gruff', 'mia']) root.add(C[k].root);
  root.add(C.ash.wrap, C.lina.wrap); C.folk.forEach((p) => root.add(p.root));
  return C;
}

// ------------------------------------------------------------------ the town
const ROOFS = ['#e06b5c', '#6d8fd6', '#f2a65a', '#8fc98a', '#c48ad6', '#e8a0b4'];
const WALLS = ['#fbe3c8', '#d9eef2', '#fde9a8', '#e6dcf5', '#f9d3d6', '#dff1d8'];
function house(root, name, x, z, ry, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; root.add(g);
  const w = o.w || 4, d = o.d || 3.6, h = o.h || 3.6;
  begin(name, g, { lo: 0, hi: h + 2.4, ringR: Math.max(w, d) * 0.6, color: o.roof || '#e06b5c', center: V3(0, h * 0.6, 0) });
  mesh(new THREE.BoxGeometry(w, h, d), knit(o.wall || '#fbe3c8', { rep: [w / 1.4, h / 1.4], ns: 1.2 }), g, [0, h / 2, 0]);
  mesh(new THREE.BoxGeometry(1, 1, 1), knit(o.roof || '#e06b5c', { tex: 'poly_wool_herringbone', rep: [3, 2], ns: 1.3 }), g, [0, h + 0.95, 0], [0, 0, PI / 4], [w * 0.62, w * 0.62, d + 0.5]).scale.set(w * 0.6, w * 0.6, d + 0.5);
  // windows and door (felt)
  const win = knit('#5b7fb3', { tex: 'wool_boucle', rep: [1, 1], ns: 0.3 }), fr = knit('#fbf6ea', { rep: [1, 1] });
  for (const sx of (o.door === false ? [-0.9, 0.9] : [-1.1, 1.1])) { mesh(new THREE.BoxGeometry(0.8, 0.8, 0.08), fr, g, [sx * w / 4, h * 0.68, d / 2 + 0.02]); mesh(new THREE.BoxGeometry(0.62, 0.62, 0.1), win, g, [sx * w / 4, h * 0.68, d / 2 + 0.03]); }
  if (o.door !== false) { mesh(new THREE.BoxGeometry(0.9, 1.6, 0.1), knit(o.doorCol || '#8a4b2f', { tex: 'poly_wool_herringbone', rep: [1, 2] }), g, [0, 0.8, d / 2 + 0.03]); mesh(new THREE.SphereGeometry(0.06, 8, 6), plain('#f2c14e', { metal: 0.6, rough: 0.3 }), g, [0.3, 0.8, d / 2 + 0.1]); }
  if (o.extra) o.extra(g, w, d, h);
  end();
  return g;
}
function textTex(lines, bg, fg, w = 1024, h = 256, font = 120) {
  return canvasTex(w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 ${font}px "Arial Black", Arial, sans-serif`; lines.forEach((l, i) => x.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * font * 1.05)); x.strokeStyle = fg; x.lineWidth = 10; x.setLineDash([26, 16]); x.strokeRect(22, 22, w - 44, h - 44); });
}

export function buildWorld(root, camera) {
  ENTS = {}; const ents = ENTS;
  const ids = ['knitted_fleece', 'wool_boucle', 'poly_wool_herringbone'];
  const api = { ents };

  // lights
  const hemi = new THREE.HemisphereLight('#dceaff', '#a7c48f', 0.55); root.add(hemi);
  const sun = new THREE.DirectionalLight('#fff0d8', 3.0); sun.position.set(42, 46, 34); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 200 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  root.add(sun, sun.target);
  const lamp = new THREE.PointLight('#ffc48a', 0, 0, 0); lamp.position.set(30, 70, 70); root.add(lamp);
  api.fog = new THREE.Fog('#cfe6f5', 60, 320);

  // floorboards (the room under the town) and the room wall
  const planks = canvasTex(1024, 1024, (x, w, h) => { const cols = ['#8a5a3a', '#94633f', '#7f5233', '#9a6a45']; for (let i = 0; i < 8; i++) { x.fillStyle = cols[i % 4]; x.fillRect(i * w / 8, 0, w / 8, h); x.fillStyle = 'rgba(40,20,10,.55)'; x.fillRect(i * w / 8, 0, 5, h); x.fillRect(i * w / 8, ((i * 37) % 8) * h / 8, w / 8, 4); for (let k = 0; k < 30; k++) { x.fillStyle = 'rgba(60,30,15,.12)'; x.fillRect(i * w / 8 + 10 + (k * 13) % (w / 8 - 20), 0, 2, h); } } });
  planks.wrapS = planks.wrapT = THREE.RepeatWrapping; planks.repeat.set(60, 60);
  mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: planks, roughness: 0.7 }), root, [0, -0.32, 0], [-PI / 2, 0, 0]);
  const wall = mesh(new THREE.CylinderGeometry(900, 900, 900, 40, 1, true), new THREE.MeshStandardMaterial({ color: '#c89a6e', side: THREE.BackSide, roughness: 1 }), root, [0, 449, 0]); wall.receiveShadow = false;

  // knitted sky dome (entity: unravels from the top)
  const skyG = new THREE.Group(); root.add(skyG);
  begin('sky', skyG, { lo: -65, hi: 330, ringR: 300, color: '#a9cdea', center: V3(0, 150, 0) });
  const skyGeo = new THREE.SphereGeometry(320, 64, 32, 0, PI * 2, 0, PI * 0.56); { const p = skyGeo.attributes.position; const c = new Float32Array(p.count * 3); const A = new THREE.Color('#8fc1ea'), B = new THREE.Color('#e3f1fb'); for (let i = 0; i < p.count; i++) { const k = A.clone().lerp(B, 1 - Math.max(0, p.getY(i)) / 320); c.set([k.r, k.g, k.b], i * 3); } skyGeo.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
  const skyMat = knit('#ffffff', { rep: [40, 14], vc: true, ns: 1.6, side: THREE.BackSide }); skyMat.emissive = new THREE.Color('#9cc8ee'); skyMat.emissiveIntensity = 0.55;
  const sky = mesh(skyGeo, skyMat, skyG); sky.castShadow = false; sky.receiveShadow = false;
  // felt clouds
  for (let i = 0; i < 9; i++) { const a = i * 0.7 - 1.2; const cg = new THREE.Group(); cg.position.set(Math.sin(a) * 230, 70 + (i % 3) * 22, -Math.cos(a) * 230); skyG.add(cg); for (let k = 0; k < 4; k++) { const m = mesh(new THREE.SphereGeometry(10 + (k % 2) * 5, 16, 12), knit('#ffffff', { tex: 'wool_boucle', rep: [2, 1], ns: 1.5, emissive: '#ffffff', ei: 0.35 }), cg, [k * 12 - 18, (k % 2) * 4, 0], [0, 0, 0], [1, 0.6, 0.6]); m.castShadow = false; } }
  end();
  // the orange mohair sun (inside the dome)
  const sunG = new THREE.Group(); sunG.position.set(55, 120, -230); root.add(sunG);
  begin('sun', sunG, { lo: -26, hi: 26, ringR: 24, color: '#f7a23b', center: V3(0, 0, 0) });
  const sunBall = mesh(new THREE.IcosahedronGeometry(22, 4), knit('#ffb347', { tex: 'wool_boucle', rep: [5, 3], ns: 2.4, emissive: '#ff9a2e', ei: 1.1 }), sunG); sunBall.castShadow = false;
  for (let i = 0; i < 12; i++) { const r = mesh(new THREE.CapsuleGeometry(1.6, 9, 4, 8), knit('#ffc861', { tex: 'wool_boucle', rep: [1, 2], ns: 2, emissive: '#ffa53a', ei: 1 }), sunG, [Math.cos(i * PI / 6) * 30, Math.sin(i * PI / 6) * 30, 0], [0, 0, i * PI / 6 + PI / 2]); r.castShadow = false; }
  end();
  sunG.traverse((m) => { if (m.material) m.material.fog = false; });
  // the whisker (clue 4): a long white whisker poking through the sky near the sun
  api.whisker = mesh(new THREE.CylinderGeometry(0.35, 1.1, 120, 8), plain('#fbf7ee', { rough: 0.6, emissive: '#ffffff', ei: 0.25 }), root, [0, 0, 0], [0, 0, 0]); api.whisker.castShadow = false; api.whisker.material.fog = false;

  // the knitted ground blanket (entity: unravels from far to near)
  const groundG = new THREE.Group(); root.add(groundG);
  begin('ground', groundG, { n: V3(0, 0, -1), lo: -130, hi: 130, color: '#8fc98a', center: V3(0, 0, 0) });
  mesh(new THREE.CylinderGeometry(125, 125, 0.3, 64), knit('#9fd492', { rep: [70, 70], ns: 1.4 }), groundG, [0, -0.15, 0]);
  // the square (felt cobbles)
  mesh(new THREE.CylinderGeometry(13, 13, 0.06, 48), knit('#efe1c4', { tex: 'wool_boucle', rep: [10, 10], ns: 0.6 }), groundG, [0, 0.02, 0]);
  for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2; mesh(new THREE.TorusGeometry(0.45, 0.12, 6, 14), knit('#d8c7a4', { rep: [1, 1] }), groundG, [Math.cos(a) * 12.6, 0.06, Math.sin(a) * 12.6], [PI / 2, 0, 0]); }
  end();

  // hills (cable stitch), each an entity
  api.hills = [];
  [[-45, -60, 26, '#8fc98a'], [0, -75, 34, '#a7d9a0'], [48, -62, 28, '#7dbb8a'], [-80, -40, 24, '#b5dfa0'], [85, -35, 22, '#9fcf8f']].forEach(([x, z, r, c], i) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); root.add(g);
    begin('hill' + i, g, { lo: -1, hi: r * 0.62 + 1, ringR: r * 0.8, color: c, center: V3(0, r * 0.3, 0) });
    mesh(new THREE.SphereGeometry(r, 48, 24, 0, PI * 2, 0, PI / 2), knit(c, { tex: 'poly_wool_herringbone', rep: [10, 4], ns: 2.2 }), g, [0, 0, 0], [0, 0, 0], [1, 0.62, 1]);
    for (let k = 0; k < 7; k++) mesh(new THREE.TorusGeometry(r * (0.25 + k * 0.11), r * 0.025, 6, 48), knit(new THREE.Color(c).offsetHSL(0, 0, -0.06), { tex: 'knitted_fleece', rep: [20, 1], ns: 2 }), g, [0, Math.sqrt(Math.max(0, 1 - Math.pow(0.25 + k * 0.11, 2))) * r * 0.62, 0], [PI / 2, 0, 0]);
    end(); api.hills.push(g);
  });

  // pom-pom forest (left), trees pop
  api.trees = [];
  for (let i = 0; i < 16; i++) {
    const x = -16 - (i % 4) * 5.2 - (i % 3), z = -6 - Math.floor(i / 4) * 6 + (i % 2) * 2;
    const g = new THREE.Group(); g.position.set(x, 0, z); root.add(g);
    mesh(new THREE.CylinderGeometry(0.35, 0.45, 3, 10), knit('#8a5a3a', { tex: 'poly_wool_herringbone', rep: [2, 2] }), g, [0, 1.5, 0]);
    const top = mesh(new THREE.IcosahedronGeometry(2.1 + (i % 3) * 0.4, 3), knit(['#6fbf73', '#8fd18a', '#f29ab5', '#5fae7a', '#b4e08e'][i % 5], { tex: 'wool_boucle', rep: [3, 3], ns: 2.6 }), g, [0, 4.2 + (i % 2) * 0.4, 0]);
    g.userData.top = top; api.trees.push(g);
  }

  // crochet river with button fish, and the bridge
  const riverG = new THREE.Group(); root.add(riverG);
  begin('river', riverG, { n: V3(1, 0, 0), lo: -90, hi: 90, color: '#6fa8dc', center: V3(0, 0.1, -17) });
  const riverTex = tex('poly_wool_herringbone', 40, 2);
  api.riverMat = knit('#6fb0e6', { tex: 'poly_wool_herringbone', rep: [40, 2], ns: 1.6, emissive: '#3a78b8', ei: 0.18 });
  mesh(new THREE.BoxGeometry(180, 0.2, 5), api.riverMat, riverG, [0, 0.05, -17]);
  for (const sz of [-1, 1]) mesh(new THREE.CylinderGeometry(0.28, 0.28, 180, 10), knit('#e9f4ee', { tex: 'wool_boucle', rep: [80, 1] }), riverG, [0, 0.2, -17 + sz * 2.6], [0, 0, PI / 2]);
  end();
  api.riverTex = riverTex;
  api.fish = [];
  const fishCols = ['#f2c14e', '#e06b5c', '#f29ab5', '#ffffff', '#8fc98a', '#c48ad6'];
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group(); root.add(g);
    mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 24), plain(fishCols[i], { rough: 0.35 }), g, [0, 0, 0], [PI / 2, 0, 0]);
    for (const [hx, hy] of [[-0.1, -0.1], [0.1, -0.1], [-0.1, 0.1], [0.1, 0.1]]) mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 8), plain('#2a1a22'), g, [hx, hy, 0], [PI / 2, 0, 0]);
    mesh(new THREE.ConeGeometry(0.28, 0.4, 3), plain(fishCols[i], { rough: 0.35 }), g, [-0.55, 0, 0], [0, 0, PI / 2], [1, 1, 0.3]);
    mesh(new THREE.SphereGeometry(0.06, 8, 6), plain('#141018'), g, [0.24, 0.16, 0.07]);
    g.userData.base = [-12 + i * 4.5, -17 + ((i * 7) % 3 - 1) * 1.2]; api.fish.push(g);
  }
  const bridgeG = new THREE.Group(); bridgeG.position.set(0, 0, -17); root.add(bridgeG);
  begin('bridge', bridgeG, { lo: -0.3, hi: 4.2, ringR: 3.4, color: '#e8a0b4', center: V3(0, 2, 0) });
  mesh(new THREE.TorusGeometry(3.4, 0.55, 12, 40, PI), knit('#e8a0b4', { rep: [12, 1], ns: 1.4 }), bridgeG, [0, 0, 0], [0, PI / 2, 0], [1, 1, 2.6]);
  for (const sx of [-1.25, 1.25]) mesh(new THREE.TorusGeometry(3.9, 0.12, 8, 40, PI), knit('#f6e7c8', { rep: [12, 1] }), bridgeG, [sx, 0.6, 0], [0, PI / 2, 0]);
  end();
  // Granny's rainbow bridge (builds from the bottom, then unravels)
  const nbG = new THREE.Group(); nbG.position.set(0, 0, -17); root.add(nbG);
  begin('newbridge', nbG, { lo: -0.3, hi: 4.2, ringR: 3.4, color: '#f2c14e', center: V3(0, 2, 0) });
  const nbGeo = new THREE.TorusGeometry(3.4, 0.55, 12, 60, PI); { const p = nbGeo.attributes.position; const c = new Float32Array(p.count * 3); const cs = ['#e06b5c', '#f2a65a', '#f2c14e', '#8fc98a', '#6d8fd6', '#c48ad6'].map((x) => new THREE.Color(x)); for (let i = 0; i < p.count; i++) { const ang = Math.atan2(p.getY(i), p.getX(i)); const k = cs[Math.floor(ang / PI * 12) % 6 < 0 ? 0 : Math.floor(ang / PI * 12) % 6]; c.set([k.r, k.g, k.b], i * 3); } nbGeo.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
  mesh(nbGeo, knit('#ffffff', { rep: [12, 1], vc: true, ns: 1.4 }), nbG, [0, 0, 0], [0, PI / 2, 0], [1, 1, 2.6]);
  end();
  api.newbridge = nbG;

  // houses around the square
  api.houses = [];
  const ring = [[-14, -8, 0.5], [14, -9, -0.5], [-16, 6, 1.2], [16, 6, -1.2], [-6, -14, 0.1], [7, -14, -0.1], [-11, 15, 2.5], [11, 15, -2.5], [24, -4, -1.3], [-26, 14, 1.8], [26, 14, -1.9], [22, -14, -0.6]];
  ring.forEach(([x, z, ry], i) => api.houses.push(house(root, 'house' + i, x, z, ry, { wall: WALLS[i % 6], roof: ROOFS[(i + 2) % 6], h: 3.2 + (i % 3) * 0.7, w: 3.8 + (i % 2) * 0.8, doorCol: ['#8a4b2f', '#6d8fd6', '#c0475a'][i % 3] })));
  // the bakery (clue 2: sign hanging by one stitch)
  api.bakery = house(root, 'bakery', -7, -6, 0.32, { wall: '#f9d3d6', roof: '#e06b5c', w: 5.2, d: 4, h: 4.2, doorCol: '#c0475a', extra: (g, w, d, h) => {
    // striped awning
    for (let i = 0; i < 8; i++) mesh(new THREE.BoxGeometry(w / 8, 0.08, 1.4), knit(i % 2 ? '#fbf6ea' : '#e04f5f', { rep: [1, 1] }), g, [-w / 2 + w / 16 + i * w / 8, h * 0.52, d / 2 + 0.6], [0.4, 0, 0]);
    // loaves in the window boxes and a cart of loaves (forty felt loaves)
    const lm = knit('#d99a4e', { tex: 'wool_boucle', rep: [1, 1], ns: 0.9 }); const lm2 = knit('#e8b46a', { tex: 'wool_boucle', rep: [1, 1], ns: 0.9 });
    for (let i = 0; i < 40; i++) { const row = Math.floor(i / 10), col = i % 10; mesh(new THREE.CapsuleGeometry(0.14, 0.32, 4, 8), i % 3 ? lm : lm2, g, [-1.9 + col * 0.42, 0.25 + row * 0.24, d / 2 + 1.0 + (row % 2) * 0.15], [0, 0, PI / 2]); }
    mesh(new THREE.BoxGeometry(4.6, 0.12, 0.9), knit('#a9764a', { tex: 'poly_wool_herringbone', rep: [3, 1] }), g, [0, 0.1, d / 2 + 1.05]);
    // sign: bracket, ONE stitch, tilted board
    mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 8), plain('#3a2a2a', { metal: 0.4 }), g, [w / 2 - 0.2, h * 0.86, d / 2 + 0.8], [PI / 2, 0, 0]);
    const sg = new THREE.Group(); sg.position.set(w / 2 - 0.2, h * 0.86, d / 2 + 1.45); g.add(sg); api.sign = sg;
    const board = new THREE.Group(); board.position.set(0, -0.1, 0); sg.add(board);
    const st = textTex(['BAKERY'], '#fbe7c6', '#8a3a2a', 512, 256, 110);
    mesh(new THREE.BoxGeometry(1.7, 0.85, 0.1), [knit('#c48a5a', { rep: [1, 1] }), knit('#c48a5a', { rep: [1, 1] }), knit('#c48a5a', { rep: [1, 1] }), knit('#c48a5a', { rep: [1, 1] }), new THREE.MeshStandardMaterial({ map: st, roughness: 1, clippingPlanes: [ENTS.bakery.plane] }), knit('#c48a5a', { rep: [1, 1] })], board, [0.75, -0.42, 0]);
    ENTS.bakery.mats.push(board.children[0].material[4]);
    mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 5), knit('#d8343c', { tex: 'wool_boucle', rep: [1, 1] }), board, [0, 0.0, 0]);
    board.rotation.z = -0.42; api.board = board;
  } });
  // Granny Purl's yarn shop
  api.shop = house(root, 'shop', 7.5, -6, -0.3, { wall: '#e6dcf5', roof: '#c48ad6', w: 4.6, d: 3.8, h: 3.8, doorCol: '#6d8fd6', extra: (g, w, d, h) => {
    const st = textTex(["PURL'S", 'YARN'], '#fbf6ea', '#6a3f8a', 512, 320, 100);
    const sm = new THREE.MeshStandardMaterial({ map: st, roughness: 1, clippingPlanes: [ENTS.shop.plane] }); ENTS.shop.mats.push(sm);
    mesh(new THREE.BoxGeometry(2.2, 1.35, 0.08), sm, g, [0, h + 0.15, d / 2 + 0.3]);
    for (let i = 0; i < 5; i++) yarnBall(g, 0.28, [['#e9a4b8', '#f6e7c8'], ['#9ed2c6', '#ffffff'], ['#f4d27a', '#e06b5c'], ['#a9b8e8', '#ffffff'], ['#c48ad6', '#f6e7c8']][i], i + 2).position.set(-1.6 + i * 0.4, 0.28, d / 2 + 1.6);
  } });
  api.shopG = api.shop;
  // bunting across the square
  const bunt = new THREE.Group(); root.add(bunt);
  begin('bunting', bunt, { lo: 3, hi: 8, ringR: 10, color: '#f2c14e', center: V3(0, 6, -2) });
  for (const [a, b] of [[V3(-12, 6.5, -6), V3(12, 6.5, -7)], [V3(-14, 6, 4), V3(14, 6, 3)]]) {
    const c = new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, 0.5).add(V3(0, -1.2, 0)), b);
    mesh(new THREE.TubeGeometry(c, 40, 0.04, 5), knit('#fbf6ea', { tex: 'wool_boucle', rep: [20, 1] }), bunt);
    for (let i = 1; i < 20; i++) { const p = c.getPoint(i / 20); mesh(new THREE.ConeGeometry(0.35, 0.7, 3), knit(ROOFS[i % 6], { rep: [1, 1] }), bunt, [p.x, p.y - 0.38, p.z], [PI, 0.2, 0], [1, 1, 0.15]); }
  }
  end();
  // rule banner over the square
  const banG = new THREE.Group(); banG.position.set(0, 0, -2); root.add(banG);
  begin('banner', banG, { lo: 0, hi: 8.5, ringR: 5, color: '#e04f5f', center: V3(0, 6.5, 0) });
  const bt = textTex(['NEVER PULL A', 'LOOSE THREAD'], '#fbf6ea', '#c0303c', 1024, 380, 128);
  const bm = new THREE.MeshStandardMaterial({ map: bt, roughness: 1, side: THREE.DoubleSide, clippingPlanes: [ENTS.banner.plane] }); ENTS.banner.mats.push(bm);
  mesh(new THREE.PlaneGeometry(8.4, 3.1), bm, banG, [0, 6.6, 0]);
  for (const sx of [-4.5, 4.5]) mesh(new THREE.CylinderGeometry(0.16, 0.16, 8.4, 10), knit('#8a5a3a', { tex: 'poly_wool_herringbone', rep: [1, 4] }), banG, [sx, 4.2, 0]);
  end();

  // the cast
  api.cast = makeCast(root);
  // Granny's spot: stool, wicker basket (Poly Haven), spinning wheel (Poly Haven)
  api.props = new THREE.Group(); root.add(api.props);
  mesh(new THREE.CylinderGeometry(0.55, 0.5, 0.7, 16), knit('#c48a5a', { tex: 'poly_wool_herringbone', rep: [2, 1] }), api.props, [6.2, 0.35, -1.0]);
  gltfs().then(([basket, wheel]) => {
    const b = basket.scene.clone(true); b.scale.setScalar(2.2); b.position.set(4.9, 0, -0.6); api.props.add(b);
    for (let i = 0; i < 4; i++) yarnBall(api.props, 0.17, [['#e9a4b8', '#fff'], ['#9ed2c6', '#fff'], ['#f4d27a', '#e06b5c'], ['#c48ad6', '#fff']][i], i + 5).position.set(4.75 + (i % 2) * 0.28, 0.62 + Math.floor(i / 2) * 0.12, -0.6 + (i % 3 - 1) * 0.2);
    const w = wheel.scene.clone(true); w.scale.setScalar(1.6); w.position.set(8.0, 0, -1.6); w.rotation.y = -0.9; api.props.add(w);
    for (const o of [b, w]) o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  });

  // the cat: giant ginger head beyond the sky, and the paw
  const furTex = { tex: 'wool_boucle', rep: [10, 6], ns: 2.6 };
  const cat = new THREE.Group(); cat.position.set(0, 170, -520); root.add(cat); api.cat = cat;
  mesh(new THREE.SphereGeometry(150, 48, 32), knit('#e8893a', furTex), cat, [0, 0, 0], [0, 0, 0], [1.15, 0.92, 0.9]);
  for (const sd of [-1, 1]) {
    mesh(new THREE.ConeGeometry(55, 110, 4), knit('#e07c30', furTex), cat, [sd * 105, 135, -20], [0, 0, -sd * 0.42]);
    mesh(new THREE.ConeGeometry(36, 70, 4), knit('#f2b6a0', { tex: 'wool_boucle', rep: [3, 2], ns: 2 }), cat, [sd * 101, 128, 8], [0, 0, -sd * 0.42]);
  }
  for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(70 + i * 14, 5, 8, 30, 1.2), knit('#c9621f', furTex), cat, [0, 40 + i * 12, 105 - i * 12], [-0.6, 0, PI / 2 - 0.6]);
  mesh(new THREE.SphereGeometry(55, 24, 16), knit('#fbf1e4', furTex), cat, [-35, -50, 115]); mesh(new THREE.SphereGeometry(55, 24, 16), knit('#fbf1e4', furTex), cat, [35, -50, 115]);
  mesh(new THREE.SphereGeometry(14, 16, 12), plain('#e88a9a', { rough: 0.4 }), cat, [0, -22, 158], [0, 0, 0], [1.3, 0.8, 0.8]);
  api.catEyes = [-1, 1].map((sd) => {
    const g = new THREE.Group(); g.position.set(sd * 60, 30, 112); cat.add(g);
    mesh(new THREE.SphereGeometry(30, 32, 24), plain('#f2b230', { rough: 0.15, emissive: '#c77a10', ei: 0.5 }), g);
    mesh(new THREE.SphereGeometry(30, 24, 16), plain('#0e0a08', { rough: 0.1 }), g, [0, 0, 3], [0, 0, 0], [0.16, 0.85, 1]);
    mesh(new THREE.SphereGeometry(5, 10, 8), plain('#ffffff', { emissive: '#ffffff', ei: 1 }), g, [9, 12, 28]);
    const lidU = mesh(new THREE.SphereGeometry(32, 32, 16, 0, PI * 2, 0, PI / 2), knit('#e8893a', furTex), g, [0, 0, 0], [0, 0, 0]);
    const lidD = mesh(new THREE.SphereGeometry(32, 32, 16, 0, PI * 2, 0, PI / 2), knit('#e8893a', furTex), g, [0, 0, 0], [PI, 0, 0]);
    g.userData = { lidU, lidD }; return g;
  });
  api.catWhiskers = [];
  for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const wk = mesh(new THREE.CylinderGeometry(0.8, 2, 260, 6), plain('#fbf7ee', { emissive: '#ffffff', ei: 0.3 }), cat, [sd * 150, -35 + k * 16, 150], [0, 0, sd * (PI / 2 + (k - 1) * 0.12)]); api.catWhiskers.push(wk); }
  const paw = new THREE.Group(); root.add(paw); api.paw = paw;
  mesh(new THREE.CapsuleGeometry(9, 60, 8, 24), knit('#e8893a', furTex), paw, [0, 40, 0]);
  mesh(new THREE.SphereGeometry(11, 24, 18), knit('#fbf1e4', furTex), paw, [0, 6, 0], [0, 0, 0], [1.2, 0.85, 1.2]);
  for (let i = 0; i < 4; i++) mesh(new THREE.SphereGeometry(2.6, 12, 10), plain('#ef9aa8', { rough: 0.5 }), paw, [(i - 1.5) * 5, -2.5, 6 - Math.abs(i - 1.5) * 1.6], [0, 0, 0], [1, 0.6, 1]);
  mesh(new THREE.SphereGeometry(5, 14, 12), plain('#ef9aa8', { rough: 0.5 }), paw, [0, -1.5, -1.5], [0, 0, 0], [1.4, 0.6, 1]);
  for (let i = 0; i < 5; i++) mesh(new THREE.BoxGeometry(4, 22, 2), knit('#c9621f', furTex), paw, [Math.cos(i) * 9.5, 30 + i * 8, Math.sin(i) * 9.5], [0, i, 0]);
  paw.scale.setScalar(0.42); paw.visible = false;

  // yarn threads (rebuilt per frame) and cut rings
  api.threadMats = {}; api.threads = new THREE.Group(); root.add(api.threads);
  api.puffs = new THREE.Group(); root.add(api.puffs);
  const puffMat = ['#f29ab5', '#8fd18a', '#f2c14e', '#ffffff', '#6fbf73'].map((c) => knit(c, { tex: 'wool_boucle', rep: [1, 1], ns: 1.5 }));
  for (let i = 0; i < 60; i++) { const m = mesh(new THREE.TorusGeometry(0.22, 0.05, 5, 10, PI * 1.3), puffMat[i % 5], api.puffs); m.visible = false; }
  // falling yarn rain (kite)
  api.rain = new THREE.Group(); root.add(api.rain);
  const rainM = ['#e9a4b8', '#f2c14e', '#9ed2c6', '#e06b5c'].map((c) => knit(c, { tex: 'wool_boucle', rep: [1, 1] }));
  for (let i = 0; i < 90; i++) { const c = new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(0.15, -0.35, 0.05), V3(-0.1, -0.7, 0), V3(0.1, -1.05, -0.05)]); mesh(new THREE.TubeGeometry(c, 10, 0.03, 4), rainM[i % 4], api.rain); }
  api.rain.visible = false;
  // the kite (entity)
  const kite = new THREE.Group(); root.add(kite); api.kite = kite;
  begin('kite', kite, { lo: -3.2, hi: 1.5, ringR: 0.9, color: '#e9a4b8', center: V3(0, 0, 0) });
  const ks = new THREE.Shape(); ks.moveTo(0, 1.4); ks.lineTo(0.9, 0.2); ks.lineTo(0, -1.4); ks.lineTo(-0.9, 0.2); ks.closePath();
  mesh(new THREE.ShapeGeometry(ks), knit('#e9a4b8', { rep: [1, 1], side: THREE.DoubleSide }), kite);
  for (let i = 0; i < 4; i++) mesh(new THREE.ConeGeometry(0.16, 0.3, 3), knit(['#f2c14e', '#9ed2c6'][i % 2], { rep: [1, 1] }), kite, [Math.sin(i) * 0.15, -1.6 - i * 0.4, 0], [PI, 0, 0]);
  end();
  api.kiteFrame = new THREE.Group(); root.add(api.kiteFrame);
  mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.8, 5), plain('#c9a06a'), api.kiteFrame); mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 5), plain('#c9a06a'), api.kiteFrame, [0, 0.2, 0], [0, 0, PI / 2]);
  api.kiteFrame.visible = false;

  // ---------------------------------------------------------------- per-frame API
  const tmp = V3(0, 0, 0), tq = new THREE.Quaternion();
  api.setU = (name, u, f = 0) => {
    const e = ents[name]; if (!e) return; e.u = u;
    if (u <= 0) { e.plane.constant = 1e6; e.group.visible = true; if (e.ring) e.ring.visible = false; return; }
    if (u >= 1) { e.group.visible = false; if (e.ring) e.ring.visible = false; return; }
    e.group.visible = true;
    e.group.updateWorldMatrix(true, false);
    const gp = e.group.getWorldPosition(tmp.set(0, 0, 0)); const sc = e.group.getWorldScale(V3(1, 1, 1)).x;
    const c = e.n.dot(gp) + (e.hi - u * (e.hi - e.lo)) * sc;
    e.plane.normal.copy(e.n).negate(); e.plane.constant = c;
    e.cutY = c; e.gp = gp.clone(); e.sc = sc;
    if (e.ringAxis) {
      if (!e.ring) { STACK.length = 0; e.ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 6, 40), knit(e.color, { tex: 'wool_boucle', rep: [8, 1], ns: 1 })); e.ring.castShadow = true; root.add(e.ring); }
      // ring radius from the entity's horizontal extent at the cut
      const r = e.ringR * sc * Math.max(0.35, Math.sin(Math.min(1, u * 1.15) * PI * 0.5 + 0.6));
      const cy = c / e.n.y; e.cutH = cy; e.ring.visible = true; e.ring.position.set(gp.x, cy + 0.02, gp.z); e.ring.rotation.set(PI / 2, 0, f * 0.6); e.ring.scale.set(r, r, sc * 1.3);
      e.cut = V3(gp.x + Math.cos(f * 0.6) * r, cy, gp.z + Math.sin(f * 0.6) * r);
    } else {
      const cw = e.center.clone().applyMatrix4(e.group.matrixWorld); const d = e.n.dot(cw); e.cut = cw.add(e.n.clone().multiplyScalar(c - d));
    }
  };
  api.cutOf = (name) => ents[name] && ents[name].cut;
  api.thread = (key, pts, color, r = 0.04) => {
    let m = api.threadMats[key];
    if (!m) { STACK.length = 0; m = new THREE.Mesh(new THREE.BufferGeometry(), knit(color, { tex: 'wool_boucle', rep: [30, 1], ns: 0.8 })); m.castShadow = true; api.threads.add(m); api.threadMats[key] = m; }
    m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V3(...p))), 64, r, 6); m.visible = true;
  };
  api.clearThreads = () => { for (const k in api.threadMats) api.threadMats[k].visible = false; };
  api.light = (k) => { // k = 0 day in Woolbridge, 1 room (sky gone)
    sun.intensity = 3.0 * (1 - k) + 0.6 * k; hemi.intensity = 0.55 * (1 - k) + 0.5 * k; lamp.intensity = 3.2 * k; lamp.decay = 0; lamp.distance = 0;
    sun.color.set('#fff0d8').lerp(new THREE.Color('#ffc68a'), k);
    hemi.color.set('#dceaff').lerp(new THREE.Color('#ffd9b0'), k); hemi.groundColor.set('#a7c48f').lerp(new THREE.Color('#8a5a3a'), k);
    api.fog.color.set('#d4e7f6').lerp(new THREE.Color('#c89a6e'), k);
    api.envK = 0.55 * (1 - k) + 0.25 * k; api.fog.near = 70 + k * 500; api.fog.far = 380 + k * 3000;
  };
  api.handPos = (P) => { P.root.updateWorldMatrix(true, true); return P.arms[1].userData.hand.getWorldPosition(V3(0, 0, 0)); };
  api.ballPos = (P) => { P.root.updateWorldMatrix(true, true); return P.ball.getWorldPosition(V3(0, 0, 0)); };
  api.wpos = (o) => { o.updateWorldMatrix(true, false); return o.getWorldPosition(V3(0, 0, 0)); };
  api.sun = sunG; api.sunLight = sun;

  // portrait mode: one doll alone, facing camera
  api.portrait = (id, cam) => {
    root.children.forEach((c) => (c.visible = false));
    const C = api.cast; const P = C[id] || C.raka; const obj = P.wrap || P.root; obj.visible = true; hemi.visible = sun.visible = true; root.children.forEach((c) => { if (c.isLight) c.visible = true; });
    obj.position.set(0, 0, 0); poseDoll(P, { pos: [0, 0, 0], expr: 'smile', arms: id === 'granny' ? 'knit' : 'down', knitSpeed: 0 }, 0);
    if (P.wrap) P.root.position.set(0, 0, 0);
    const h = id === 'mayor' ? 3.6 : 2.6;
    cam.position.set(0, h * 0.62, 5.2); cam.lookAt(0, h * 0.5, 0); cam.fov = 40; cam.updateProjectionMatrix();
  };

  // assets ready -> continue
  tex('wool_boucle', 8, 1); tex('wool_boucle', 30, 1);
  api.ready = Promise.all([...PENDING, gltfs(), hdri().then((t) => { api.env = t; })]).catch((err) => { console.error('asset load failed', String(err)); });
  STACK.length = 0;
  return api;
}

export { poseDoll };
