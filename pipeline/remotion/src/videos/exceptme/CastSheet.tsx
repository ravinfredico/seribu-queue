// Cast review sheet and single portraits for "In This Town: Except Me".
// ExceptMeCast: every card on one sheet (2400x1900), all at the same scale. inputProps {portrait: "<who>"} renders one
// card alone for config/cast.json.
import React from "react";
import { AbsoluteFill, getInputProps } from "remotion";
import { drawCard, CARD_SIZE, CAST_SHEET } from "./cast";

export const SHEET_W = 2400, SHEET_H = 1900;
const COLS = 6, CW = SHEET_W / COLS, CH = 800, PAD = 300;

/** k = screen px per card unit; the card's bottom edge (feet line + 25 units) sits at y */
const Card: React.FC<{ kind: string; who: string; pose: any; x: number; y: number; k: number }> = ({ kind, who, pose, x, y, k }) => {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const [w0, h0] = CARD_SIZE[kind] ?? CARD_SIZE.person;
  React.useLayoutEffect(() => { drawCard(ref.current!, kind, { ...pose, who }); }, [kind, who, pose]);
  const left = kind === "baker" ? x - 340 * k : x - (w0 * k) / 2; // the baker's body sits at x 260..420 of his wide card
  return <canvas ref={ref} width={w0} height={h0} style={{ position: "absolute", left, top: y - h0 * k, width: w0 * k, height: h0 * k }} />;
};

export const ExceptMeCast: React.FC = () => {
  const portrait = (getInputProps() as { portrait?: string }).portrait;
  if (portrait) {
    const kind = portrait === "baker" ? "baker" : "person";
    return <AbsoluteFill><Card kind={kind} who={portrait} pose={{ expr: "smile" }} x={SHEET_W / 2} y={SHEET_H - 40} k={1.2} /></AbsoluteFill>;
  }
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#f7d9a8, #e9a87c 55%, #8a6f9a)", fontFamily: "Space Grotesk, Arial, sans-serif" }}>
      {CAST_SHEET.map(([kind, who, pose, label], i) => {
        const cx = (i % COLS) * CW + CW / 2, top = PAD + Math.floor(i / COLS) * CH;
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: cx - CW * 0.42, top: top + 600, width: CW * 0.84, height: 60, borderRadius: "50%", background: "rgba(60,30,70,.22)" }} />
            <Card kind={kind} who={who} pose={pose} x={cx} y={top + 645} k={0.61} />
            <div style={{ position: "absolute", left: cx - CW / 2, width: CW, top: top + 680, textAlign: "center", fontSize: 34, fontWeight: 700, color: "#241726" }}>{label}</div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
