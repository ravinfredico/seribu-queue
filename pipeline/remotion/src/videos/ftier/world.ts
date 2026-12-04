// "In This Town: F Tier" world: the skill's world.ts rig (5-stop sky shader written through the tone-map inverse,
// fog in the horizon colour, camera-relative sun frozen per shot, two-tone uniforms from LIGHTS, sun disc + halo on
// golden shots, painted clouds, shadow fit to the shot) over the F Tier sets (sets.ts), the 2D cast cards (cast.ts,
// staged by stage.ts), the instanced ants and the crawling ant carpets (ants.ts). update(id, f, cam) is a pure
// function of shot + frame.
import * as THREE from "three";
import { Kit, Ray, V } from "./build";
import { ctex, cloudHD } from "./paint";
import { Pen } from "./toon";
import { LIGHTS, LOOK, LightPreset, LightName } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, SU } from "./cast";
import { cardShade, CARD_K } from "./cardshade";
import { buildSets, Sets, boardTex } from "./sets";
import { Ants, carpetMat } from "./ants";
import { stage } from "./stage";
import { FPS, SHOTS, ShotDef, camAt } from "./story";

const discTex = () => ctex("sunDisc", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128, a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});
/** per-shot sun override (az from the camera's forward axis, el) where the default preset leaves the subject in shade */
const SUN_SHOT: Record<string, { az?: number; el?: number }> = {
  hook: { az: 65, el: 18 }, heroday: { az: 35, el: 12 }, strand: { az: -40, el: 18 }, bow: { az: -50, el: 16 }, fall: { az: 55, el: 14 }, luckily: { az: 60, el: 14 },
  grab: { az: 70, el: 14 }, shoe: { az: 80, el: 16 }, please: { az: 70, el: 16 }, listen: { az: 70, el: 16 }, thanks: { az: 75, el: 15 }, nobody: { az: 100 },
  pip: { az: 110, el: 40 }, crack: { az: 100 }, final: { az: 70, el: 40 }, morning: { az: 80 }, rank: { az: 70 },
};
/** every lens position of the exterior shots looking at its subject (houses there are left out) */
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
const UNIT_CARD = (() => { const g = new THREE.PlaneGeometry(1, 1); g.translate(0, 0.5, 0); return g; })();
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
/** lit card with its own aspect (Queen Pip, the dog, mammals): unit plane, bottom at 0 */
class CardActor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; r: ReturnType<Pool["req"]> | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mesh = new THREE.Mesh(UNIT_CARD, this.mat); this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK); this.mesh.visible = false; this.mesh.receiveShadow = true;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    parent.add(this.mesh);
  }
  bind() { const t = this.r?.tex; if (t) this.mat.map = t; }
}

export class World {
  root = new THREE.Group();
  sets: Sets;
  private pool = new Pool();
  private actors: Actor[] = []; private cards: CardActor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private ants: Ants;
  private carpets: { disc: THREE.Mesh; pillar: THREE.Mesh }[] = [];
  private carpetM: THREE.MeshPhongMaterial;
  private statueMats: THREE.MeshLambertMaterial[] = [];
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
    R.add(this.hemi, this.sun, this.sun.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30; m.position.set(Math.cos(a) * d, 110 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1); m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    this.sets = buildSets(R, kit, sightLines());
    this.sets.statue.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !this.statueMats.includes(m.material as THREE.MeshLambertMaterial)) this.statueMats.push(m.material as THREE.MeshLambertMaterial); });
    this.ants = new Ants(R, 32000);
    this.carpetM = carpetMat();
    for (let i = 0; i < 6; i++) {
      const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2), this.carpetM); disc.receiveShadow = true; disc.visible = false;
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.15, 1, 24, 6, true).translate(0, 0.5, 0), this.carpetM); pillar.castShadow = true; pillar.receiveShadow = true; pillar.visible = false;
      // wobble the pillar surface so it reads as a heaving mass, not a tube
      const p = pillar.geometry.attributes.position as THREE.BufferAttribute; for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), a = Math.atan2(z, x), w = 1 + 0.12 * Math.sin(a * 5 + y * 9) + 0.06 * Math.sin(a * 11 - y * 17); p.setXYZ(k, x * w, y, z * w); } pillar.geometry.computeVertexNormals();
      R.add(disc, pillar); this.carpets.push({ disc, pillar });
    }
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
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private card(i: number) { while (this.cards.length <= i) this.cards.push(new CardActor(this.root)); return this.cards[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, pxScale: number) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light], K = LOOK[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = s.set === "out" && !["pip", "shoe", "pencil", "rpencil", "rlaces", "crumbs", "rcrumbs"].includes(s.key) ? 0.1 : 0.02; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    // ---- sets ----
    const S = this.sets;
    S.out.visible = s.set === "out"; S.cafe.visible = s.set === "cafe"; S.hall.visible = s.set === "hall"; S.class.visible = s.set === "class";
    // ---- light rig ----
    const sunDir = this.shotSun(s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 6, 4, 70);
    if (s.light === "golden") Rr = Math.max(Rr, 24);
    if (dist < 1.5) Rr = Math.max(3, dist * 2 + 2);
    this.sun.position.copy(focus).addScaledVector(sunDir, 160); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 10; sc.far = 360; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * Math.max(0.15, Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    TONE.uHtPx.value = 9 * pxScale;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun disc, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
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
    // ---- staging ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, f, { pos: cam.position, right, sunDir });
    const d = st.dyn;
    S.bus.position.y = d.busY; S.bus.rotation.z = d.busTilt;
    S.floatTable.position.y = 4.1 + d.tableBob;
    S.trays.scale.set(1, Math.max(0.05, 1 - d.melt * 0.9), 1); S.trays.children.forEach((m, i) => { ((m as THREE.Mesh).material as THREE.MeshLambertMaterial); m.visible = i < 5 - Math.floor(d.melt * 4); });
    if (d.pencil) { S.pencil.visible = true; S.pencil.position.set(...d.pencil); S.pencil.rotation.y = d.pencilYaw; } else S.pencil.visible = s.key !== "rpencil";
    S.crumbs.children.forEach((m, i) => (m.visible = i < d.crumbs));
    S.seesaw.rotation.z = d.seesaw;
    (S.boardFace.material as THREE.MeshBasicMaterial).map = boardTex(d.board);
    S.statue.position.set(...d.statue.pos); S.statue.rotation.set(-d.statue.tilt, d.statue.yaw, 0, "YXZ");
    for (const m of this.statueMats) m.emissive.setRGB(0.9 * d.statueGlow, 0.32 * d.statueGlow, 0.05 * d.statueGlow);
    // ants
    this.ants.begin();
    for (const a of st.ants) this.ants.add(a.x, a.y, a.z, a.yaw, a.s, a.pitch ?? 0);
    this.ants.end();
    // carpets: crawling texture
    const map = this.carpetM.map!; map.offset.set((t * 0.05) % 1, (t * 0.031) % 1);
    this.carpets.forEach((cp, i) => {
      const k = st.carpets[i];
      cp.disc.visible = !!k; cp.pillar.visible = !!k?.pillar;
      if (!k) return;
      cp.disc.position.set(k.x, (k.y ?? 0.06) + i * 0.002, k.z); cp.disc.scale.set(k.r * (k.sx ?? 1), 1, k.r * (k.sz ?? 1));
      if (k.pillar) { cp.disc.visible = k.pillar[0] < 0.2 || (k.y ?? 0) > 0.2; cp.pillar.position.set(k.x, k.pillar[0], k.z); cp.pillar.scale.set(k.r, Math.max(0.05, k.pillar[1] - k.pillar[0]), k.r); }
    });
    // cast cards + effects (frustum culled)
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0, ci = 0;
    const usedA: Actor[] = [], usedC: CardActor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5 * sc2 + 0.5))) continue;
      const [w, h, k] = p.size;
      const yaw = p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z);
      if (p.card) {
        const a = this.card(ci++); a.r = this.pool.req(p.key, w, h, k, p.draw);
        a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z); a.mesh.rotation.set(0, yaw, p.roll ?? 0);
        const ww = p.card[0] * SU * sc2, hh2 = p.card[1] * SU * sc2; a.mesh.scale.set(p.mirror ? -ww : ww, hh2, 1); usedC.push(a);
      } else {
        const a = this.actor(ai++); a.r = this.pool.req(p.key, w, h, k, p.draw);
        a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z); a.mesh.rotation.set(0, yaw, p.roll ?? 0);
        a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2); a.mesh.castShadow = L.actorShadow; usedA.push(a);
      }
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    for (let i = ci; i < this.cards.length; i++) this.cards[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const ef = this.fx(fi++); ef.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      ef.use(!!p.soft, p.glow ?? 1); ef.mesh.visible = true; ef.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) ef.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0); else { ef.mesh.quaternion.copy(cam.quaternion); ef.mesh.rotateZ(p.rot ?? 0); }
      ef.mesh.scale.set(p.w, p.h, 1); fused.push(ef);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of usedA) a.bind(); for (const a of usedC) a.bind(); for (const e2 of fused) e2.bind();
    void Pen;
    return focus;
  }
}
export type { LightName };
