// Word-by-word captions synced to voice/words.json ({ words: [{ w, s, e }] }, seconds).
// One word at a time, big and bold, with a small pop when each word lands. Put it last inside the composition:
//   import words from "../../../../shorter-day/voice/words.json";
//   <WordCaptions words={words.words} />
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export type CaptionWord = { w: string; s: number; e: number };

export const WordCaptions: React.FC<{
  words: CaptionWord[];
  /** vertical position of the word centre, 0 = top, 1 = bottom */
  y?: number;
  fontSize?: number;
  color?: string;
  /** words to highlight (lower case, no punctuation), e.g. the episode's key object */
  highlight?: string[];
  highlightColor?: string;
  /** hold the last word this many seconds into a gap before hiding it */
  hold?: number;
}> = ({ words, y = 0.6, fontSize = 128, color = "#ffffff", highlight = [], highlightColor = "#ffd84a", hold = 0.25 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let cur: CaptionWord | null = null;
  for (const w of words) {
    if (w.s <= t && t < w.e + hold) cur = w;
    if (w.s > t) break;
  }
  if (!cur) return null;
  const clean = cur.w.replace(/[^\p{L}\p{N}'-]/gu, "");
  const age = t - cur.s;
  const pop = interpolate(age, [0, 0.06, 0.14], [0.82, 1.08, 1], { extrapolateRight: "clamp" });
  const hot = highlight.includes(clean.toLowerCase());
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute", left: 0, right: 0, top: `${y * 100}%`, transform: `translateY(-50%) scale(${pop})`,
          textAlign: "center", fontFamily: "'Arial Black', 'Helvetica Neue', Arial, sans-serif", fontWeight: 900,
          fontSize, color: hot ? highlightColor : color, letterSpacing: 1,
          WebkitTextStroke: `${Math.round(fontSize / 9)}px #120c14`, paintOrder: "stroke fill",
          textShadow: "0 6px 0 rgba(0,0,0,.35)",
        }}
      >
        {clean}
      </div>
    </AbsoluteFill>
  );
};
