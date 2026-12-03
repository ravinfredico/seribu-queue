// "In This Town: The 4 A.M. Bell". mromidev cartoon-3d-short look: flat 2D cartoon cards in a toon-shaded, ink-lined 3D
// world. Post chain from the skill's Bridge.tsx in a plain postprocessing EffectComposer inside useFrame(..., 1):
//   InkPass (world only, cards are NOINK) -> lens blur pre + main (DOF per shot) -> bloom + NEUTRAL tone map + grade, MSAA 4.
// Place and time changes crossfade by stacking a second canvas, line 32 is a split screen (two canvases), last Lebaran
// gets a warm memory grade. Gold flashes when a bell rings, word-by-word captions on top (motif word: bell).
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
import { drawCard } from "./cast";
import words from "./words.json";
// @ts-ignore
import { buildWorld } from "./world.js";
// @ts-ignore
import { TOTAL, FLASHES, layersAt, dofAt, poseShot, lightAt, isSplit, memoryOf } from "./story.js";

export const FOURAM_FRAMES: number = TOTAL;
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
  const L = lightAt(id);
  gradeFor(fx.grade, L === "memory" || L === "kitchen" || L === "bakery" ? "golden" : "day");
  return <primitive object={world.root} dispose={null} />;
};

const Canvas3D: React.FC<{ id: number }> = ({ id }) => (
  <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 40, near: 0.05, far: 3000 }}>
    <Inner id={id} />
  </ThreeCanvas>
);

const ShotView: React.FC<{ id: number; alpha: number }> = ({ id, alpha }) => {
  if (isSplit(id)) return (
    <AbsoluteFill style={{ opacity: alpha }}>
      <AbsoluteFill style={{ clipPath: "inset(25% 0 25% 0)", transform: "translateY(-25%)" }}><Canvas3D id={100} /></AbsoluteFill>
      <AbsoluteFill style={{ clipPath: "inset(25% 0 25% 0)", transform: "translateY(25%)" }}><Canvas3D id={101} /></AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 940, height: 14, background: "#fff6d8", borderTop: "5px solid #241726", borderBottom: "5px solid #241726" }} />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ opacity: alpha, filter: memoryOf(id) ? "sepia(0.32) saturate(0.92) brightness(1.04)" : undefined }}>
      <Canvas3D id={id} />
      {memoryOf(id) ? <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 55%, rgba(60,30,20,.42) 100%)" }} /> : null}
    </AbsoluteFill>
  );
};

// cast portraits for the app (inputProps {portrait: who})
const Portrait: React.FC<{ who: string }> = ({ who }) => {
  const ref = React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(() => { const c = ref.current!; if (who === "cat") drawCard(c, "cat", { t: 1 }); else drawCard(c, "person", { who, expr: "happy" }); }, [who]);
  const [w, h] = who === "cat" ? [700, 700] : [600, 1000];
  return <canvas ref={ref} width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }} />;
};

export const FourAmBellShort: React.FC = () => {
  const f = useCurrentFrame();
  const portrait = (getInputProps() as { portrait?: string }).portrait;
  if (portrait) return <AbsoluteFill><Portrait who={portrait} /></AbsoluteFill>;
  let flash = 0, flashCol = "#fff6d0";
  for (const [at, col] of FLASHES as [number, string][]) if (f >= at && f < at + 5) { flash = Math.max(flash, [0.8, 0.55, 0.35, 0.2, 0.08][f - at]); flashCol = col; }
  return (
    <AbsoluteFill style={{ background: "#141a44" }}>
      {(layersAt(f) as { id: number; alpha: number }[]).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      {flash > 0 && <AbsoluteFill style={{ background: flashCol, opacity: flash }} />}
      <WordCaptions words={words.words} y={0.76} fontSize={120} highlight={["bell", "bells"]} />
    </AbsoluteFill>
  );
};
