// "In This Town: The Cats Choose" world: the skill's world.ts rig (5-stop sky shader written through the tone-map
// inverse, fog in the horizon colour, camera-relative sun frozen per shot, two-tone uniforms from LIGHTS, sun disc +
// halo on golden shots, painted clouds, shadow fit to the shot) over the clay Egypt sets (sets.ts), Ravin's
// designer-toy figures (figures.ts, staged by stage.ts), the instanced toy-cat crowd, Ears, effect cards and the
// foreground framing props. update(id, f, cam) is a pure function of shot + frame.
import * as THREE from "three";
import { Kit, Ray, V } from "./build";
import { ctex, cloudHD } from "./paint";
import { LIGHTS, LOOK, LightPreset, LightName } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Fx } from "./cast";
import { buildSets, Sets, palmObj, jarObj, basketObj, columnObj, dressObj, DRESS_KINDS } from "./sets";
import { Figure, CatCrowd, EarsFig } from "./figures";
import { stage } from "./stage";
import { FPS, SHOTS, ShotDef, camAt, FOREGROUND } from "./story";

const discTex = () => ctex("sunDisc", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128, a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});
/** per-shot sun override (az from the camera's forward axis, el) where the preset leaves the subject in shade */
/** close and medium shots that get the dressing pass */
const DRESSED = new Set(["family", "trav", "evening", "sennu", "bath", "harbour", "pharaoh", "front", "wait", "impossible", "queen", "baker", "hungry", "lick", "steps"]);
const SUN_SHOT: Record<string, { az?: number; el?: number }> = {
  evening: { az: 135, el: 11 }, watched: { az: 120, el: 12 }, stream: { az: 120, el: 40 }, gates: { az: 110, el: 35 }, market: { az: 70, el: 42 },
  hungry: { az: 70, el: 35 }, family: { az: 80, el: 45 }, trav: { az: 90, el: 45 }, queen: { az: 125, el: 30 }, steps: { az: 120, el: 32 }, baker: { az: 120, el: 30 },
};
/** every lens position of the exterior shots looking at its subject (houses, palms and stalls there are left out) */
const sightLines = (): Ray[] => {
  const out: Ray[] = [];
  for (const s of SHOTS) {
    if (s.set !== "out") continue;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(s.id, f), o = V(...c.pos), look = V(...c.look);
      const fw = look.clone().sub(o), len = fw.length(); fw.normalize();
      const rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
      const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * (9 / 16);
      for (const [sx, sy] of [[0, 0], [-0.7, 0], [0.7, 0], [0, 0.7], [0, -0.5], [-0.7, 0.7], [0.7, 0.7]])
        out.push({ o, d: fw.clone().addScaledVector(rt, sx * tx).addScaledVector(up, sy * ty), len: Math.min(len, 60), core: sx === 0 && sy === 0 });
    }
  }
  return out;
};

export class World {
  root = new THREE.Group();
  sets: Sets;
  private pool = new Pool();
  private figs = new Map<string, Figure>();
  private fxs: Fx[] = [];
  private crowd: CatCrowd; private ears: EarsFig;
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private torchLight: THREE.PointLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#e8cfa0", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private fg: Record<string, THREE.Object3D> = {};
  private dress: THREE.Object3D[] = []; private dressCache = new Map<number, { k: number; x: number; y: number; z: number; ry: number }[]>(); private ray = new THREE.Raycaster();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(kit: Kit) {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el)); c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true, transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6); this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    this.torchLight = new THREE.PointLight("#ffb060", 0, 30, 1.6);
    R.add(this.hemi, this.sun, this.sun.target, this.torchLight);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30; m.position.set(Math.cos(a) * d, 90 + (i % 4) * 34, Math.sin(a) * d); m.scale.set(w, w / 2.4, 1); m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    this.sets = buildSets(R, kit, sightLines());
    this.crowd = new CatCrowd(R, 2600);
    this.ears = new EarsFig(); R.add(this.ears.root);
    const mkFg = (k: string, o: THREE.Object3D) => { o.visible = false; o.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) { m.castShadow = false; m.receiveShadow = true; } }); R.add(o); this.fg[k] = o; };
    for (let i = 0; i < 16; i++) { const o = dressObj(i % DRESS_KINDS); o.visible = false; o.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); R.add(o); this.dress.push(o); }
    mkFg("jar", jarObj()); mkFg("basket", basketObj()); mkFg("column", columnObj()); mkFg("palm", palmObj());
    const ear = new THREE.Group(); { const e = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 6), this.crowd.coat.material as THREE.Material); e.position.y = 0.52; const h = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), this.crowd.coat.material as THREE.Material); h.position.y = 0.38; ear.add(e, h); } mkFg("catEar", ear);
  }

  private shotSun(s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(s.id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) { const c = camAt(s.id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1; fx += x / n; fz += z / n; }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(SUN_SHOT[s.key]?.az ?? L.az), el = THREE.MathUtils.degToRad(SUN_SHOT[s.key]?.el ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(s.id, v);
    return v;
  }
  /** dressing positions for one shot, computed once from the shot's opening camera */
  private dressPlan(s: ShotDef, grp: THREE.Object3D) {
    let p = this.dressCache.get(s.id); if (p) return p; p = [];
    const c = camAt(s.id, s.a + 2), o = V(...c.pos), look = V(...c.look), fw = look.clone().sub(o); fw.y = 0; const d0 = fw.length(); fw.normalize();
    const rt = new THREE.Vector3(-fw.z, 0, fw.x), tanH = Math.tan(THREE.MathUtils.degToRad(c.fov / 2)) * (9 / 16);
    grp.updateMatrixWorld(true); const meshes: THREE.Object3D[] = []; grp.traverse((m) => { if ((m as THREE.Mesh).isMesh && m.layers.isEnabled(0)) meshes.push(m); });
    const down = new THREE.Vector3(0, -1, 0);
    for (let i = 0; i < 40 && p.length < 16; i++) {
      const row = i % 3, d = d0 + 0.6 + row * 0.8 + (i % 5) * 0.12, lat = ((i * 0.618) % 1 - 0.5) * 2 * tanH * d * 0.95;
      if (Math.abs(lat) < 0.4) continue; // keep the subject clear
      const tgt = o.clone().addScaledVector(fw, d).addScaledVector(rt, lat);
      const dir = tgt.clone().sub(o); dir.y = 0; const L = dir.length(); dir.normalize();
      this.ray.set(new THREE.Vector3(o.x, 0.45, o.z), dir); this.ray.far = L + 0.5;
      const hit = this.ray.intersectObjects(meshes, false)[0]; if (hit && hit.distance < L + 0.45) continue; // inside or behind a wall
      this.ray.set(new THREE.Vector3(tgt.x, 8, tgt.z), down); this.ray.far = 12;
      const fl = this.ray.intersectObjects(meshes, false)[0]; const y = fl ? fl.point.y : 0; if (y > (s.set === "out" ? 1.2 : 2.6)) continue;
      if (Math.hypot(tgt.x - c.look[0], tgt.z - c.look[2]) < 0.9) continue;
      p.push({ k: p.length, x: tgt.x, y, z: tgt.z, ry: i * 1.3 });
    }
    this.dressCache.set(s.id, p); return p;
  }
  private fig(id: string, who: string) { let g = this.figs.get(id); if (!g) { g = new Figure(who); this.figs.set(id, g); this.root.add(g.root); } return g; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, pxScale: number) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light], K = LOOK[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    const S = this.sets;
    S.out.visible = s.set === "out"; S.hall.visible = s.set === "hall";
    // ---- light rig ----
    const sunDir = this.shotSun(s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 6, 4, 70);
    if (s.light === "golden") Rr = Math.max(Rr, 20);
    this.sun.position.copy(focus).addScaledVector(sunDir, 160); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 10; sc.far = 360; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * Math.max(0.15, Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    TONE.uHtPx.value = 9 * pxScale;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // torch glow in the hall and at the night hut (warm pool on the figures)
    this.torchLight.intensity = s.set === "hall" ? 1.6 : s.light === "night" ? 2.0 : 0;
    this.torchLight.position.set(s.set === "hall" ? c.look[0] + 2.5 : 23.2, s.set === "hall" ? 3.2 : 1.4, s.set === "hall" ? c.look[2] + 1.5 : 28.0);
    // ---- sky, fog, sun disc, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(s.set === "hall" ? "#e9cfa2" : L.fog, this.fog.color); this.fog.near = s.set === "hall" ? 7 : L.fogNear; this.fog.far = s.set === "hall" ? 75 : L.fogFar; // warm dusty air in the hall: depth falloff
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden" && s.set === "out";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900); this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    const cl = s.light === "golden" ? "golden" : "day";
    for (let i = 0; i < this.clouds.length; i++) { const m = this.clouds[i]; m.visible = s.set === "out"; m.lookAt(cam.position.x, m.position.y, cam.position.z); (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[cl][i % 4]; (m.material as THREE.MeshBasicMaterial).color.setScalar(s.light === "night" ? 0.35 : 1.1); }
    // ---- living layer: the Nile drifts, light shafts breathe ----
    const wm = (S.water.material as THREE.MeshLambertMaterial).map; if (wm) wm.offset.set((t * 0.012) % 1, (t * 0.02) % 1);
    S.shafts.forEach((m, i) => { (m.material as THREE.MeshBasicMaterial).opacity = 0.75 + 0.25 * Math.sin(t * 0.8 + i); });
    // ---- staging ----
    const st = stage(id, f, { pos: cam.position });
    S.tub.visible = st.dyn.tubOn;
    (S.throneGlow.material as THREE.MeshBasicMaterial).color.setScalar(st.dyn.throneGlow * 0.45);
    // figures (frustum culled)
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const used = new Set<string>();
    for (const p of st.figs) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 0.8, p.z), 1.4))) continue;
      if (Math.hypot(p.x - cam.position.x, p.z - cam.position.z) < 1.5) continue; // nobody right in front of the lens
      const g = this.fig(p.id, p.who); g.root.visible = true; g.root.position.set(p.x, p.y, p.z);
      // cartoon cheat: every figure turns halfway toward the lens so faces read (cartoon-3d-short staging)
      const yc = Math.atan2(cam.position.x - p.x, cam.position.z - p.z); let dy = yc - p.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      g.root.rotation.set(0, p.yaw + dy * (p.pose.cheat ?? 0.6), 0); g.pose(p.pose, t); used.add(p.id);
    }
    for (const [k, g] of this.figs) if (!used.has(k)) g.root.visible = false;
    this.crowd.set(st.cats.map((k) => { const d = Math.hypot(k.x - cam.position.x, k.z - cam.position.z), u = Math.min(1, Math.max(0, (d - 1.2) / 1.0)), w = u * u * (3 - 2 * u); return { ...k, s: (k.s ?? 1) * w }; }).filter((k) => (k.s ?? 1) > 0.02)); // cats near the lens shrink away smoothly (no pops) // no cat right in front of the lens
    const E = st.ears; this.ears.root.visible = !!E;
    if (E) { this.ears.root.position.set(E.x, E.y, E.z); this.ears.root.rotation.set(0, E.yaw, 0); this.ears.root.scale.setScalar(E.s ?? 1.1); this.ears.pose({ mode: E.mode, t, blink: (f % 97) < 4 ? 1 : 0, glow: E.glow, jump: E.jump }); }
    // per-shot dressing pass (verifier: 12+ distinct items in close and medium framings): a band of distinct props
    // behind the subject across the frame width, raycast against the set so nothing sits inside a wall or floats
    const plan = DRESSED.has(s.key) ? this.dressPlan(s, s.set === "hall" ? S.hall : S.out) : [];
    this.dress.forEach((o, i) => { const p = plan[i]; o.visible = !!p; if (p) { o.position.set(p.x, p.y, p.z); o.rotation.y = p.ry; } });
    // foreground framing prop
    for (const k in this.fg) this.fg[k].visible = false;
    const F = FOREGROUND[s.key];
    if (F) { const o = this.fg[F.kind]; o.visible = true; o.position.set(...F.at); o.scale.setScalar(F.s); o.rotation.y = Math.atan2(cam.position.x - F.at[0], cam.position.z - F.at[2]); }
    // effect cards
    let fi = 0;
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const ef = this.fx(fi++); ef.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      ef.use(!!p.soft, p.glow ?? 1); ef.mesh.visible = true; ef.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) ef.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0); else { ef.mesh.quaternion.copy(cam.quaternion); ef.mesh.rotateZ(p.rot ?? 0); }
      ef.mesh.scale.set(p.w, p.h, 1);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (let i = 0; i < fi; i++) this.fxs[i].bind();
    return focus;
  }
}
export type { LightName };
