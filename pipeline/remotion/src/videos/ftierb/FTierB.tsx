// "In This Town: F Tier". Comic-book 3D toon look: rounded 3D toon kids and town, two-tone shading with halftone
// dots in the shade (shade.js), painted textures, bold ink. Post chain from the skill's Bridge.tsx in a plain
// postprocessing EffectComposer inside useFrame(..., 1):
//   InkPass (world + characters, sprites/sky are NOINK) -> lens blur pre + main (DOF per shot) -> bloom + NEUTRAL
//   tone map + grade, MSAA 4. Pixel sizes scale with output height / 1920 (ink, lens, bloom, halftone uPx).
// Place/time changes crossfade by stacking a second canvas. Word-by-word captions on top (motif words: ants, ant, F).
// inputProps {view: name} renders a review view (review.js) instead of the story.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { WordCaptions } from "../../lib/WordCaptions";
import words from "./words.json";
// @ts-ignore
import { buildWorld } from "./world.js";
// @ts-ignore
import { TONE } from "./shade.js";
// @ts-ignore
import { VIEWS } from "./review.js";
// @ts-ignore
import { TOTAL, FLASHES, layersAt, dofAt, poseShot } from "./story.js";

export const FTIERB_FRAMES: number = TOTAL;
type Props = { view?: string; post?: Partial<PostToggles>; nopost?: boolean; nocap?: boolean };
type PostToggles = { ink: boolean; lens: boolean; bloom: boolean; grade: boolean };
const props = () => getInputProps() as Props;
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass; const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

function poseView(api: any, name: string, f: number, cam: THREE.PerspectiveCamera) {
  const v = VIEWS[name];
  api.set(v.set); api.reset();
  cam.position.set(...(v.cam.pos as [number, number, number])); cam.up.set(0, 1, 0); cam.lookAt(...(v.cam.look as [number, number, number]));
  cam.fov = v.cam.fov || 40; cam.near = v.near || 0.05; cam.far = 3000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  api.frame(f);
  v.setup(api, f);
  const grade = api.setLight(v.light, v.cam.look);
  return { look: v.cam.look, grade, dof: v.dof ?? 0 };
}

const Inner: React.FC<{ id: number }> = ({ id }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => { const root = new THREE.Group(); const api = buildWorld(root, camera); return { root, api }; }, [camera]);
  useMemo(() => { gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; scene.fog = world.api.fog; }, [gl, scene, world]);
  const on = useMemo(() => ({ ink: true, lens: true, bloom: true, grade: true, ...(props().post ?? {}) }), []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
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
  useFrame(() => { TONE.uPx.value = gl.getPixelRatio(); if (!props().nopost) composer.render(); else gl.render(scene, camera); }, 1);
  const cam = camera as THREE.PerspectiveCamera;
  const view = props().view;
  const r = view ? poseView(world.api, view, f, cam) : poseShot(world.api, id, f, cam);
  cam.getWorldDirection(fwd); fpt.set(r.look[0], r.look[1], r.look[2]);
  fx.lens.focus = Math.max(0.05, fpt.sub(cam.position).dot(fwd) - (view ? 0 : dofAt(id).fo));
  fx.lens.cInf = view ? r.dof : dofAt(id).cInf;
  // postprocessing copies near/far into the effect shaders only once, at construction (near 0.05). Every shot sets its
  // own near (0.005 to 0.12), so sync them each frame or the lens blur decodes depth wrong (subjects blur, walls stay sharp).
  for (const p of composer.passes as any[]) { const u = p.fullscreenMaterial?.uniforms; if (u?.cameraNear) { u.cameraNear.value = cam.near; u.cameraFar.value = cam.far; } }
  gradeFor(fx.grade, r.grade === "golden" ? "golden" : "day");
  return <primitive object={world.root} dispose={null} />;
};

const ShotView: React.FC<{ id: number; alpha: number }> = ({ id, alpha }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 40, near: 0.05, far: 3000 }}>
      <Inner id={id} />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const FTierBShort: React.FC = () => {
  const f = useCurrentFrame();
  const p = props();
  if (p.view) return <AbsoluteFill style={{ background: "#bfe0fb" }}><ShotView id={0} alpha={1} /></AbsoluteFill>;
  let flash = 0, flashCol = "#fff6d0";
  for (const [at, col] of FLASHES as [number, string][]) if (f >= at && f < at + 5) { flash = Math.max(flash, [0.85, 0.6, 0.38, 0.2, 0.08][f - at]); flashCol = col; }
  return (
    <AbsoluteFill style={{ background: "#bfe0fb" }}>
      {(layersAt(f) as { id: number; alpha: number }[]).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      {flash > 0 && <AbsoluteFill style={{ background: flashCol, opacity: flash }} />}
      {!p.nocap && <WordCaptions words={words.words} y={0.74} fontSize={118} highlight={["ants", "ant", "f"]} />}
    </AbsoluteFill>
  );
};
