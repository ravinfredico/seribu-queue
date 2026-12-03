// "In This Town: The 4 A.M. Bell". 2D flat cartoon drawn as SVG (no WebGL, no post chain needed): plum ink, two-tone
// fills, pre-dawn multiply tint with screen-blended lamp glows, eased camera per shot, crossfades at place changes,
// a sepia memory grade for last Lebaran, gold flashes when a bell rings, word-by-word captions on top (motif: bell).
import React from "react";
import { AbsoluteFill, getInputProps, useCurrentFrame } from "remotion";
import { WordCaptions } from "../../lib/WordCaptions";
import words from "./words.json";
import { SETS, Defs } from "./sets";
import { Person, LOOKS, Bell, Cat } from "./cast";
// @ts-ignore
import { TOTAL, SHOTS, FLASHES, W, layersAt, camAt } from "./story.js";

export const FOURAM_FRAMES: number = TOTAL;
type Shot = { id: number; set: string; mode: string; a: number; b: number; memory: number };

const ShotView: React.FC<{ id: number; alpha: number; f: number }> = ({ id, alpha, f }) => {
  const s = (SHOTS as Shot[])[id];
  const Set = SETS[s.set];
  const c = camAt(id, f) as { x: number; y: number; z: number };
  return (
    <AbsoluteFill style={{ opacity: alpha, filter: s.memory ? "sepia(0.38) saturate(0.9) brightness(1.04)" : undefined }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <Defs />
        <g transform={`translate(540,960) scale(${c.z}) translate(${-c.x},${-c.y})`}>
          <Set lf={f - s.a} t={f} mode={s.mode} W={W} len={s.b - s.a} />
        </g>
      </svg>
      {s.memory ? <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 55%, rgba(60,30,20,.45) 100%)" }} /> : null}
    </AbsoluteFill>
  );
};

const Portrait: React.FC<{ id: string }> = ({ id }) => (
  <svg width={1080} height={1920} viewBox="0 0 600 1000" style={{ position: "absolute", inset: 0 }}>
    <Defs />
    {id === "bell" ? <Bell x={300} y={520} s={2.4} /> : id === "cat" ? <Cat x={300} y={900} s={2.2} stare={1} /> : <Person look={LOOKS[id] ?? LOOKS.raka} x={300} y={975} h={LOOKS[id]?.adult ? 900 : 760} expr="happy" pose="down" />}
  </svg>
);

export const FourAmBellShort: React.FC = () => {
  const f = useCurrentFrame();
  const portrait = (getInputProps() as { portrait?: string }).portrait;
  if (portrait) return <AbsoluteFill><Portrait id={portrait} /></AbsoluteFill>;
  let flash = 0, flashCol = "#fff6d0";
  for (const [at, col] of FLASHES as [number, string][]) if (f >= at && f < at + 5) { flash = Math.max(flash, [0.8, 0.55, 0.35, 0.2, 0.08][f - at]); flashCol = col; }
  return (
    <AbsoluteFill style={{ background: "#1a2150" }}>
      {(layersAt(f) as { id: number; alpha: number }[]).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} f={f} />)}
      {flash > 0 && <AbsoluteFill style={{ background: flashCol, opacity: flash }} />}
      <WordCaptions words={words.words} y={0.76} fontSize={120} highlight={["bell", "bells"]} />
    </AbsoluteFill>
  );
};
