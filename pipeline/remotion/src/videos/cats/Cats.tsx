// "In This Town: The Cats Choose". mromidev cartoon-3d-short machinery in the idea's 3D clay Egypt, with Ravin's own
// designer-toy 3D figures as the cast (his exception for this video, 8 Dec 2026; figures.ts). Post chain from the
// skill's Bridge.tsx in a plain postprocessing EffectComposer inside useFrame(..., 1) (CLAUDE.md: the
// @react-three/postprocessing composer renders blank):
//   RenderPass -> InkPass (world + figures, cards are NOINK) -> lens blur pre -> [lens main + bloom + NEUTRAL tone map + grade]
//   HalfFloat buffers, MSAA 4. Every pixel parameter scales with the output height / 1920.
// Place and time changes crossfade by stacking a second canvas. White flash after the hook, gold flash as Ears lands
// on the throne. Word-by-word captions on top (motif words: fish, cats, cat).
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
import { Figure, EarsFig } from "./figures";
import words from "./words.json";
import { TOTAL, FLASHES, SHOTS, layersAt, dofAt } from "./story";

export const CATS_FRAMES: number = TOTAL;
type PostToggles = { ink: boolean; lens: boolean; bloom: boolean; grade: boolean };
const toggles = (): PostToggles => ({ ink: true, lens: true, bloom: true, grade: true, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass; const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3(), sz = new THREE.Vector2();
const KIT: Kit = {}; // code-built props only (the idea's "assets": "code shapes")

const usePost = () => {
  const { camera, scene, gl } = useThree();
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
  return { fx, camera: camera as THREE.PerspectiveCamera, scene, gl };
};

const Inner: React.FC<{ id: number }> = ({ id }) => {
  const f = useCurrentFrame();
  const world = useMemo(() => new World(KIT), []);
  const { fx, camera: cam, scene, gl } = usePost();
  gl.getDrawingBufferSize(sz);
  const look = world.update(id, f, cam, scene, sz.y / 1920);
  noInkFallback(world.root);
  cam.getWorldDirection(fwd); fpt.copy(look);
  fx.lens.focus = Math.max(0.05, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = dofAt(id).cInf;
  gradeFor(fx.grade, SHOTS[id - 1].light === "golden" ? "golden" : "day");
  return <primitive object={world.root} dispose={null} />;
};

const ShotView: React.FC<{ id: number; alpha: number }> = ({ id, alpha }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 40, near: 0.05, far: 1500 }}>
      <Inner id={id} />
    </ThreeCanvas>
  </AbsoluteFill>
);

// cast portraits for the app (inputProps {portrait: who}): the toy figure on a cream card, lit by a simple key
const PortraitScene: React.FC<{ who: string }> = ({ who }) => {
  const { camera, scene } = useThree();
  const g = useMemo(() => { const root = new THREE.Group(); if (who === "ears") { const e = new EarsFig(); e.pose({ mode: "sit", t: 0, glow: 0.6 }); e.root.scale.setScalar(2.4); e.root.rotation.y = -0.3; root.add(e.root); const key = new THREE.DirectionalLight("#fff3e0", 2.4); key.position.set(3, 5, 6); root.add(key, new THREE.HemisphereLight("#fff6e2", "#8a6a50", 1.2)); return { root, h: 1.3 }; } const fg = new Figure(who); fg.pose({ expr: "happy", arms: "down", held: who === "raka" ? "basket" : who === "sennu" ? "jar" : who === "baker" ? "loaf" : who === "trav" ? "scroll" : "none" }, 0); fg.root.rotation.y = -0.35; root.add(fg.root);
    const key = new THREE.DirectionalLight("#fff3e0", 2.4); key.position.set(3, 5, 6); const hemi = new THREE.HemisphereLight("#fff6e2", "#8a6a50", 1.2); root.add(key, hemi); return { root, h: fg.height }; }, [who]);
  useMemo(() => { scene.background = new THREE.Color("#fff6e2"); const c = camera as THREE.PerspectiveCamera; c.position.set(0, g.h * 0.55, g.h * 2.4); c.lookAt(0, g.h * 0.5, 0); c.updateProjectionMatrix(); }, [camera, scene, g]);
  return <primitive object={g.root} />;
};

const useFonts = () => {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => { (document as any).fonts?.ready?.then(() => continueRender(h)) ?? continueRender(h); }, [h]);
};

export const CatsChooseShort: React.FC = () => {
  const f = useCurrentFrame();
  useFonts();
  const portrait = (getInputProps() as { portrait?: string }).portrait;
  if (portrait) return (<AbsoluteFill><ThreeCanvas width={1080} height={1920} gl={{ antialias: true }} camera={{ fov: 30, near: 0.05, far: 100 }}><PortraitScene who={portrait} /></ThreeCanvas></AbsoluteFill>);
  let flash = 0, flashCol = "#ffffff";
  for (const [at, col] of FLASHES) if (f >= at && f < at + 4) { flash = Math.max(flash, [1, 0.75, 0.45, 0.2][f - at]); flashCol = col; }
  return (
    <AbsoluteFill style={{ background: "#e8cfa0" }}>
      {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} />)}
      {flash > 0 && <AbsoluteFill style={{ background: flashCol, opacity: flash }} />}
      <WordCaptions words={(words as { words: { w: string; s: number; e: number }[] }).words} y={0.8} fontSize={112} highlight={["fish", "cats", "cat"]} />
    </AbsoluteFill>
  );
};
