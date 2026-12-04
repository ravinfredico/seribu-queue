// "In This Town: F Tier". mromidev cartoon-3d-short look and machinery in the idea's comic-book 3D toon style:
// flat 2D cartoon cards (toon.ts / cast.ts, lit by cardshade.ts) in a painted, ink-lined 3D suburb with halftone
// shadows. Post chain from the skill's Bridge.tsx in a plain postprocessing EffectComposer inside useFrame(..., 1)
// (CLAUDE.md: @react-three/postprocessing's composer renders blank):
//   RenderPass -> InkPass (world only, cards are NOINK) -> lens blur pre -> [lens main + bloom + NEUTRAL tone map + grade]
//   HalfFloat buffers, MSAA 4. Every pixel parameter scales with the output height / 1920.
// Place and time changes crossfade by stacking a second canvas. White flash after the hook, gold flash when the
// ground turns black. Word-by-word captions on top (motif words: ants, ant, F).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { WordCaptions } from "../../lib/WordCaptions";
import { World } from "./world";
import { Kit } from "./build";
import { drawPerson, drawPip } from "./cast";
import { Pen } from "./toon";
import words from "./words.json";
import { TOTAL, FLASHES, SHOTS, layersAt, dofAt } from "./story";

export const FTIER_FRAMES: number = TOTAL;
type PostToggles = { ink: boolean; lens: boolean; bloom: boolean; grade: boolean };
const toggles = (): PostToggles => ({ ink: true, lens: true, bloom: true, grade: true, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass; const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3(), sz = new THREE.Vector2();
const KIT: Kit = {}; // code-built props only (the idea's "assets": "code shapes"); build.ts draws trees and bushes itself

const Inner: React.FC<{ id: number }> = ({ id }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new World(KIT), []);
  useMemo(() => { gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; }, [gl]);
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
    gl.getDrawingBufferSize(sz);
    c.setSize(sz.x / gl.getPixelRatio(), sz.y / gl.getPixelRatio(), false);
    return c;
  }, [gl, scene, camera, fx, on]);
  useFrame(() => { if (!(getInputProps() as { nopost?: boolean }).nopost) composer.render(); else gl.render(scene, camera); }, 1);
  const cam = camera as THREE.PerspectiveCamera;
  gl.getDrawingBufferSize(sz);
  const look = world.update(id, f, cam, scene, sz.y / 1920);
  noInkFallback(world.root);
  cam.getWorldDirection(fwd); fpt.copy(look);
  fx.lens.focus = Math.max(0.05, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = dofAt(id).cInf;
  const L = SHOTS[id - 1].light;
  gradeFor(fx.grade, L === "golden" ? "golden" : "day");
  return <primitive object={world.root} dispose={null} />;
};

const ShotView: React.FC<{ id: number; alpha: number }> = ({ id, alpha }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 40, near: 0.05, far: 1500 }}>
      <Inner id={id} />
    </ThreeCanvas>
  </AbsoluteFill>
);

// cast portraits for the app (inputProps {portrait: who})
const Portrait: React.FC<{ who: string }> = ({ who }) => {
  const ref = React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(() => { const c = ref.current!; const p = new Pen(c.getContext("2d")!); if (who === "pip") drawPip(p, { happy: true, look: 0.3, wave: 0.8 }); else drawPerson(p, who, { expr: "happy", glow: who === "blaze" ? 0.8 : 0, arms: who === "nova" ? "wave" : "down", wave: 1 }); }, [who]);
  const [w, h] = who === "pip" ? [600, 600] : [600, 1000];
  return <canvas ref={ref} width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }} />;
};

const useFonts = () => {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => { (document as any).fonts?.ready?.then(() => continueRender(h)) ?? continueRender(h); }, [h]);
};

export const FTierShort: React.FC = () => {
  const f = useCurrentFrame();
  useFonts();
  const portrait = (getInputProps() as { portrait?: string }).portrait;
  if (portrait) return <AbsoluteFill><Portrait who={portrait} /></AbsoluteFill>;
  let flash = 0, flashCol = "#ffffff";
  for (const [at, col] of FLASHES) if (f >= at && f < at + 4) { flash = Math.max(flash, [1, 0.75, 0.45, 0.2][f - at]); flashCol = col; }
  return (
    <AbsoluteFill style={{ background: "#9fc6ee" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      {flash > 0 && <AbsoluteFill style={{ background: flashCol, opacity: flash }} />}
      <WordCaptions words={(words as { words: { w: string; s: number; e: number }[] }).words} y={0.76} fontSize={120} highlight={["ants", "ant", "f"]} />
    </AbsoluteFill>
  );
};
