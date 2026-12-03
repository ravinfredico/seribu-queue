// "In This Town #3: The Loose Thread". Woolbridge, a town knitted from yarn (knit/felt materials from Poly Haven CC0
// textures, HDRI light, Poly Haven basket and spinning wheel). Skill post chain without the ink pass: lens blur pre + main
// (DOF per shot) -> bloom + NEUTRAL tone map + grade, MSAA 4, in a plain postprocessing EffectComposer inside
// useFrame(..., 1). Unravelling uses per-entity clipping planes (localClippingEnabled). Every big unravel gets a flash.
// Word-by-word captions on top, the motif words (thread, yarn, stitch) in yellow.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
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

export const LOOSETHREAD_FRAMES: number = TOTAL;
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
  const advance = useThree((s) => s.advance);
  const world = useMemo(() => { const root = new THREE.Group(); const api = buildWorld(root, camera); const handle = delayRender("loose thread assets", { timeoutInMilliseconds: 110000 }); return { root, api, handle }; }, [camera]);
  // assets arrive after the first draw: redraw once they are in, then let Remotion take the frame
  useEffect(() => { world.api.ready.then(() => { advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(world.handle); }); }); }, [world, advance]);
  useMemo(() => { gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.localClippingEnabled = true; scene.fog = world.api.fog; scene.background = new THREE.Color('#3a2418'); }, [gl, scene, world]);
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
  const { look, grade } = poseShot(world.api, id, f, cam);
  cam.getWorldDirection(fwd); fpt.set(look[0], look[1], look[2]);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = dofAt(id).cInf;
  gradeFor(fx.grade, grade);
  if (world.api.env) { scene.environment = world.api.env; scene.environmentIntensity = world.api.envK ?? 1; }
  return <primitive object={world.root} dispose={null} />;
};

const ShotView: React.FC<{ id: number; alpha: number }> = ({ id, alpha }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 40, near: 0.2, far: 2000 }}>
      <Inner id={id} />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const LooseThreadShort: React.FC = () => {
  const f = useCurrentFrame();
  if ((getInputProps() as { portrait?: string }).portrait) return <AbsoluteFill style={{ background: "#ff00ff" }}><ShotView id={1} alpha={1} /></AbsoluteFill>;
  let flash = 0;
  for (const [at, col] of FLASHES as [number, string][]) if (f >= at && f < at + 5) flash = Math.max(flash, [0.85, 0.6, 0.4, 0.22, 0.1][f - at]);
  const flashCol = (FLASHES as [number, string][]).find(([at]) => f >= at && f < at + 5)?.[1] ?? "#fff6d0";
  return (
    <AbsoluteFill style={{ background: "#3a2418" }}>
      {layersAt(f).map((l: { id: number; alpha: number }, i: number) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      {flash > 0 && <AbsoluteFill style={{ background: flashCol, opacity: flash }} />}
      <WordCaptions words={words.words} y={0.72} highlight={["thread", "yarn", "stitch", "unravel"]} />
    </AbsoluteFill>
  );
};
