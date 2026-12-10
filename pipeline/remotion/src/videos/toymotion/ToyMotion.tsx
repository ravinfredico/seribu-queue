// Motion test (Ravin, 10 Dec 2026): 5 s of the Cats Choose designer-toy Raka in a small clay harbour corner (the
// Whistle Post look), moving only through src/lib/smoothMotion.ts: an eased walk in with a smooth gait, a turn to the
// camera, a wave that blends in and out, a hop with anticipation and landing squash, idle breathing and weight shift,
// a kite bobbing on its string. Same post chain as Cats.tsx (ink, tone map, grade) in a plain postprocessing
// EffectComposer inside useFrame(..., 1).
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "../cats/ink";
import { GradeEffect, GRADES, GRADE_STRENGTH } from "../cats/grade";
import { lam } from "../cats/build";
import { clayTex } from "../cats/sets";
import { TONE } from "../cats/shade";
import { LIGHTS } from "../cats/lights";
import { Figure } from "../cats/figures";
import { smoother } from "../../lib/smoothMotion";
import { rakaAt, FPS } from "./motion";
export { TOYMOTION_FRAMES } from "./motion";


// ---------------- the clay harbour corner ----------------
const TERRA = "#c9663e", MINT = "#8fd1b5", CREAM = "#f3e6c8", SEA = "#3f8fc4", ROOF = "#b5462e", STONE = "#d8b48a";
const box = (g: THREE.Group, c: string, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam("tm" + c, () => ({ map: clayTex(c) })));
  m.position.set(x, y + h / 2, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); return m;
};
const house = (g: THREE.Group, c: string, x: number, z: number, w: number, h: number, ry = 0) => {
  const hs = new THREE.Group(); hs.position.set(x, 0, z); hs.rotation.y = ry; g.add(hs);
  box(hs, c, w, h, w * 0.9, 0, 0, 0);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.52, w * 0.52, w * 0.95, 20, 1, false, 0, Math.PI), lam("tmRoof", () => ({ map: clayTex(ROOF) })));
  roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI / 2; roof.position.y = h; roof.castShadow = roof.receiveShadow = true; hs.add(roof);
  box(hs, "#4a6fa5", w * 0.22, h * 0.42, 0.05, -w * 0.18, 0, w * 0.45);       // door
  box(hs, CREAM, w * 0.3, 0.06, 0.12, -w * 0.18, h * 0.42, w * 0.47);          // door hood
  for (const s of [-1, 1]) if (s > 0 || w > 1.6) box(hs, "#2f4f7a", w * 0.18, w * 0.18, 0.05, s * w * 0.24 + (s < 0 ? 0 : 0.05), h * 0.6, w * 0.45); // windows
  box(hs, STONE, w * 1.04, 0.14, w * 0.94, 0, 0, 0);                            // plinth
  return hs;
};
const buildSet = () => {
  const g = new THREE.Group();
  const groundTex = clayTex("#d9a56e").clone(); groundTex.wrapS = groundTex.wrapT = THREE.RepeatWrapping; groundTex.repeat.set(10, 10); groundTex.needsUpdate = true;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), lam("tmGround", () => ({ map: groundTex })));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; g.add(ground);
  for (let i = 0; i < 9; i++) box(g, i % 2 ? "#c99a64" : "#d3a872", 0.9, 0.02, 0.9, -3.6 + i * 0.95, 0, 1.2); // paving slabs along the front
  house(g, TERRA, -2.6, -2.6, 2.0, 2.2, 0.15); house(g, MINT, 0.2, -3.4, 1.7, 2.8); house(g, CREAM, 2.6, -2.5, 1.9, 2.0, -0.2); house(g, TERRA, 4.8, -4.6, 1.6, 2.5, -0.3);
  // stairs climbing behind
  for (let i = 0; i < 7; i++) box(g, STONE, 0.9, 0.18 * (i + 1), 0.4, 1.35, 0, -1.2 - i * 0.4);
  // crates and a parcel stack (Whistle Post), a lamp post, a planter
  box(g, "#a8743e", 0.45, 0.45, 0.45, 1.3, 0, 0.3, 0.3); box(g, "#b98448", 0.36, 0.36, 0.36, 1.32, 0.45, 0.28, -0.2); box(g, CREAM, 0.26, 0.2, 0.3, 1.75, 0, 0.55, 0.5);
  box(g, "#8a5a32", 0.5, 0.4, 0.4, -1.4, 0, -0.9, -0.2);
  const post = box(g, "#3b4f6e", 0.07, 2.1, 0.07, 2.1, 0, -0.5); void post; box(g, "#f2c14e", 0.22, 0.26, 0.22, 2.1, 2.1, -0.5);
  box(g, TERRA, 0.5, 0.35, 0.5, -0.9, 0, -1.4); const bush = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 14), lam("tmBush", () => ({ map: clayTex("#5aa85a") }))); bush.position.set(-0.9, 0.6, -1.4); bush.castShadow = true; g.add(bush);
  // laundry line between the houses (the living layer)
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 3.2, 6), lam("tmLine", () => ({ color: "#5a4a40" }))); line.rotation.z = Math.PI / 2; line.position.set(-1.2, 1.95, -1.8); g.add(line);
  const cloths: THREE.Mesh[] = [];
  ["#e85d4a", "#ffffff", "#f2c14e", "#6fb0e0"].forEach((c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.42), lam("tmCloth" + c, () => ({ map: clayTex(c), side: THREE.DoubleSide }))); m.geometry.translate(0, -0.21, 0); m.position.set(-2.4 + i * 0.75, 1.95, -1.8); m.castShadow = true; g.add(m); cloths.push(m); });
  // the sea and a sail at the far end
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(80, 30), lam("tmSea", () => ({ map: clayTex(SEA) }))); sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.05, -20); g.add(sea);
  box(g, "#7a4a2a", 1.2, 0.3, 0.5, -5, -0.05, -12); const sail = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.4, 3), lam("tmSail", () => ({ map: clayTex(CREAM) }))); sail.position.set(-5, 0.95, -12); sail.castShadow = true; g.add(sail);
  // the kite on its string, tied to the lamp post
  const kite = new THREE.Group(); const kiteMesh = new THREE.Mesh(new THREE.CircleGeometry(0.32, 4), lam("tmKite", () => ({ map: clayTex("#e8473a"), side: THREE.DoubleSide }))); kiteMesh.scale.set(0.8, 1.15, 1); kite.add(kiteMesh);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.7, 5), lam("tmTail", () => ({ color: "#f2c14e" }))); tail.position.y = -0.6; kite.add(tail); g.add(kite);
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 1, 4), lam("tmString", () => ({ color: "#4a3a30" }))); g.add(string);
  return { g, cloths, kite, string };
};

const sz = new THREE.Vector2(), A = new THREE.Vector3(), B = new THREE.Vector3();
const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const L = LIGHTS.day;
  const rig = useMemo(() => {
    gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const root = new THREE.Group();
    const set = buildSet(); root.add(set.g);
    const raka = new Figure("rakaSea"); root.add(raka.root);
    const sun = new THREE.DirectionalLight(L.sunCol, L.sunI); sun.position.set(5, 7, 4); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 30 }); sun.shadow.bias = L.bias; sun.shadow.normalBias = L.normalBias;
    root.add(sun, new THREE.HemisphereLight(L.sky, L.ground, L.hemiI));
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uHt.value = 0;
    scene.background = new THREE.Color(L.hor); scene.fog = new THREE.Fog(L.fog, 12, 60);
    return { root, raka, ...set };
  }, [gl, scene, L]);
  const post = useMemo(() => {
    const c = new EffectComposer(gl, { frameBufferType: THREE.HalfFloatType, multisampling: 4 });
    c.addPass(new RenderPass(scene, cam));
    c.addPass(new InkPass(scene, cam));
    c.addPass(new EffectPass(cam, new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), new GradeEffect(GRADES.day, GRADE_STRENGTH.day)));
    gl.getDrawingBufferSize(sz); c.setSize(sz.x / gl.getPixelRatio(), sz.y / gl.getPixelRatio(), false);
    return c;
  }, [gl, scene, cam]);
  useFrame(() => post.render(), 1);

  // Raka
  const r = rakaAt(f);
  rig.raka.root.position.set(r.x, r.y, r.z); rig.raka.root.rotation.y = r.yaw; rig.raka.pose(r.pose, f / FPS);
  // living layer: laundry sways, the kite bobs, all smooth sines of the frame
  const t = f / FPS;
  rig.cloths.forEach((c, i) => { c.rotation.x = 0.18 * Math.sin(t * 2.2 + i * 1.3); c.rotation.y = 0.12 * Math.sin(t * 1.7 + i); });
  rig.kite.position.set(0.9 + 0.2 * Math.sin(t * 1.1), 2.75 + 0.15 * Math.sin(t * 1.9), -1.6); rig.kite.rotation.set(0, -0.4, 0.25 * Math.sin(t * 1.5));
  A.set(2.1, 2.3, -0.5); B.copy(rig.kite.position); rig.string.position.copy(A).add(B).multiplyScalar(0.5); rig.string.scale.y = A.distanceTo(B); rig.string.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  // camera: one slow smootherstep glide that follows him in, then creeps in on the hop (no static hold)
  const u = smoother(f / 70), k = smoother((f - 70) / 80);
  cam.position.set(-0.6 + 0.75 * u - 0.05 * k, 1.25 - 0.12 * k, 4.6 - 0.4 * u - 0.6 * k);
  cam.lookAt(-0.55 + 0.55 * u, 0.85 - 0.08 * k, 0); cam.updateProjectionMatrix();
  noInkFallback(rig.root);
  return <primitive object={rig.root} dispose={null} />;
};

export const ToyMotionTest: React.FC = () => (
  <AbsoluteFill style={{ background: "#b8d0ec" }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false }} camera={{ fov: 40, near: 0.05, far: 200 }}>
      <Scene />
    </ThreeCanvas>
  </AbsoluteFill>
);
