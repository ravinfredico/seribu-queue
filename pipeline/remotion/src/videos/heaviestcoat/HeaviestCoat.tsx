// "In This Town #2: The Heaviest Coat". Blocky 3D town (rounded-box people with face decals), skill post chain without
// the ink pass (the blocky look has no outlines): lens blur pre + main (DOF per shot) -> bloom + NEUTRAL tone map + grade,
// MSAA 4, all in a plain postprocessing EffectComposer inside useFrame(..., 1). Crossfades stack a second canvas.
// Magic moments (a pebble dropping) get a gold flash. Word-by-word captions sit on top, the motif word in yellow.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { WordCaptions } from "../../lib/WordCaptions";
import words from "./words.json";
// @ts-ignore
import { buildWorld } from "./world.js";
// @ts-ignore
import { TOTAL, FLASHES, layersAt, dofAt, poseShot } from "./story.js";

export const HEAVIESTCOAT_FRAMES: number = TOTAL;
type PostToggles = { lens: boolean; bloom: boolean; grade: boolean };
const toggles = (): PostToggles => ({ lens: true, bloom: true, grade: true, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.45, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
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
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), []);
  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { frameBufferType: THREE.HalfFloatType, multisampling: 4 });
    c.addPass(new RenderPass(scene, camera));
    if (on.lens) c.addPass(new EffectPass(camera, fx.lens.pre));
    const last = [on.lens ? fx.lens.main : null, on.bloom ? fx.bloom : null, fx.tone, on.grade ? fx.grade : null].filter(Boolean) as any[];
    c.addPass(new EffectPass(camera, ...last));
    c.setSize(1080, 1920, false);
    return c;
  }, [gl, scene, camera, fx, on]);
  useFrame(() => { if (!(getInputProps() as { nopost?: boolean }).nopost) composer.render(); else gl.render(scene, camera); }, 1);
  const cam = camera as THREE.PerspectiveCamera;
  const portrait = (getInputProps() as { portrait?: string }).portrait;
  if (portrait) { world.api.portrait(portrait, cam); return <primitive object={world.root} dispose={null} />; }
  world.api.fog.near = 60; world.api.fog.far = 320;
  const { look, grade } = poseShot(world.api, id, f, cam);
  cam.getWorldDirection(fwd); fpt.set(look[0], look[1], look[2]);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = dofAt(id).cInf;
  gradeFor(fx.grade, grade);
  return <primitive object={world.root} dispose={null} />;
};

const ShotView: React.FC<{ id: number; alpha: number }> = ({ id, alpha }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 40, near: 0.2, far: 2000 }}>
      <Inner id={id} />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const HeaviestCoatShort: React.FC = () => {
  const f = useCurrentFrame();
  if ((getInputProps() as { portrait?: string }).portrait) return <AbsoluteFill style={{ background: "#ff00ff" }}><ShotView id={1} alpha={1} /></AbsoluteFill>;
  let flash = 0;
  for (const [at, col] of FLASHES as [number, string][]) if (f >= at && f < at + 5) flash = Math.max(flash, [0.85, 0.6, 0.4, 0.22, 0.1][f - at]);
  const flashCol = (FLASHES as [number, string][]).find(([at]) => f >= at && f < at + 5)?.[1] ?? "#fff6d0";
  return (
    <AbsoluteFill style={{ background: "#d6ecff" }}>
      {layersAt(f).map((l: { id: number; alpha: number }, i: number) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      {flash > 0 && <AbsoluteFill style={{ background: flashCol, opacity: flash }} />}
      <WordCaptions words={words.words} y={0.72} highlight={["pebble", "pebbles", "clack", "clacking"]} />
    </AbsoluteFill>
  );
};
