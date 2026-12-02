// "A Thousand Rupiah That Doubles": skill pipeline (claude-animated-shorts), post chain copied from Bridge.tsx:
//   InkPass (world + 3D characters) -> lens blur pre + main (DOF per shot) -> bloom + NEUTRAL tone map + grade, MSAA 4.
// Place/time changes crossfade by stacking a second canvas; the hook ends on a 4-frame white flash.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
// @ts-ignore
import { buildWorld } from "./world.js";
// @ts-ignore
import { TOTAL, FLASH_AT, SHOTS, layersAt, dofAt, poseShot } from "./story.js";

export const KRISMON_FRAMES: number = TOTAL;
type PostToggles = { ink: boolean; lens: boolean; bloom: boolean; grade: boolean };
const toggles = (): PostToggles => ({ ink: true, lens: true, bloom: true, grade: true, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass; const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const Inner: React.FC<{ id: number }> = ({ id }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => { const root = new THREE.Group(); const api = buildWorld(root, camera); return { root, api }; }, [camera]);
  useMemo(() => { gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; scene.fog = world.api.fog; }, [gl, scene, world]);
  const on = useMemo(toggles, []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  // same order as Bridge.tsx: ink -> lens pre -> lens main -> bloom + NEUTRAL tone map + grade, MSAA 4
  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { frameBufferType: THREE.HalfFloatType, multisampling: 4 });
    c.addPass(new RenderPass(scene, camera));
    if (on.ink) c.addPass(fx.ink);
    if (on.lens) c.addPass(new EffectPass(camera, fx.lens.pre));
    const last = [on.lens ? fx.lens.main : null, on.bloom ? fx.bloom : null, fx.tone, on.grade ? fx.grade : null].filter(Boolean) as any[];
    c.addPass(new EffectPass(camera, ...last));
    c.setSize(1080, 1920, false);
    return c;
  }, [gl, scene, camera, fx, on]);
  useFrame(() => { if (!(getInputProps() as { nopost?: boolean }).nopost) composer.render(); else gl.render(scene, camera); }, 1);
  const cam = camera as THREE.PerspectiveCamera;
  const look = poseShot(world.api, id, f, cam);
  cam.getWorldDirection(fwd); fpt.set(look[0], look[1], look[2]);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = dofAt(id).cInf;
  gradeFor(fx.grade, SHOTS[id - 1].light === "golden" ? "golden" : "day");
  return <primitive object={world.root} dispose={null} />;
};

const ShotView: React.FC<{ id: number; alpha: number }> = ({ id, alpha }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 40, near: 0.2, far: 1500 }}>
      <Inner id={id} />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const KrismonShort: React.FC = () => {
  const f = useCurrentFrame();
  const flash = f >= FLASH_AT && f < FLASH_AT + 4 ? [1, 0.75, 0.45, 0.2][f - FLASH_AT] : 0;
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      {layersAt(f).map((l: { id: number; alpha: number }, i: number) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
    </AbsoluteFill>
  );
};
