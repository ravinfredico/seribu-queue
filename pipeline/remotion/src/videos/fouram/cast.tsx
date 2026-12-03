// "The 4 A.M. Bell": 2D flat cartoon cast and props, drawn as SVG. Plum ink outlines (#241726, constant screen
// width via vector-effect), two-tone fills (flat base + one shade tone on the right side), bean heads.
import React from "react";

export const INK = "#241726";
export const sh = (hex: string, k = 0.74) => {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${c(r * k * 0.93)},${c(g * k * 0.9)},${c(b * k * 1.02 + 10)})`;
};
export const K = { stroke: INK, strokeWidth: 5, vectorEffect: "non-scaling-stroke" as const, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
export const Kt = (w: number) => ({ ...K, strokeWidth: w });

// ---------------------------------------------------------------- faces
export type Expr = "happy" | "neutral" | "sleep" | "shock" | "laugh" | "sad" | "think" | "smile" | "tired" | "stare" | "proud";
type HairStyle = "raka" | "bun" | "pony" | "spiky" | "bald" | "long" | "neat" | "none";

export const Face: React.FC<{ w: number; h: number; expr: Expr; look?: number; blink?: boolean; skin: string }> = ({ w, h, expr, look = 0, blink, skin }) => {
  const ex = w * 0.2, ey = -h * 0.02, lx = look * w * 0.06;
  const er = w * 0.055;
  const closed = blink || expr === "sleep" || expr === "think";
  const eyes = closed ? (
    <g fill="none" {...Kt(5)}>
      {expr === "sleep" || expr === "think" ? <>
        <path d={`M${-ex - er * 1.4 + lx},${ey} q${er * 1.4},${er * 1.3} ${er * 2.8},0`} />
        <path d={`M${ex - er * 1.4 + lx},${ey} q${er * 1.4},${er * 1.3} ${er * 2.8},0`} />
      </> : <>
        <path d={`M${-ex - er * 1.2 + lx},${ey} h${er * 2.4}`} /><path d={`M${ex - er * 1.2 + lx},${ey} h${er * 2.4}`} />
      </>}
    </g>
  ) : expr === "laugh" ? (
    <g fill="none" {...Kt(5)}>
      <path d={`M${-ex - er * 1.4},${ey + er} q${er * 1.4},${-er * 2} ${er * 2.8},0`} />
      <path d={`M${ex - er * 1.4},${ey + er} q${er * 1.4},${-er * 2} ${er * 2.8},0`} />
    </g>
  ) : expr === "shock" || expr === "stare" ? (
    <g>
      <circle cx={-ex} cy={ey} r={er * 2.1} fill="#fff" {...Kt(4)} /><circle cx={ex} cy={ey} r={er * 2.1} fill="#fff" {...Kt(4)} />
      <circle cx={-ex + lx * 1.5} cy={ey} r={er * (expr === "stare" ? 1.2 : 0.9)} fill={INK} /><circle cx={ex + lx * 1.5} cy={ey} r={er * (expr === "stare" ? 1.2 : 0.9)} fill={INK} />
    </g>
  ) : (
    <g fill={INK}>
      <ellipse cx={-ex + lx} cy={ey} rx={er} ry={er * 1.35} /><ellipse cx={ex + lx} cy={ey} rx={er} ry={er * 1.35} />
    </g>
  );
  const my = h * 0.2;
  const mouth = (() => {
    switch (expr) {
      case "happy": case "proud": return <path d={`M${-w * 0.14},${my - 4} q${w * 0.14},${w * 0.14} ${w * 0.28},0 z`} fill="#7a2c3c" {...Kt(4)} />;
      case "laugh": return <path d={`M${-w * 0.17},${my - 8} q${w * 0.17},${w * 0.24} ${w * 0.34},0 z`} fill="#7a2c3c" {...Kt(4)} />;
      case "shock": return <ellipse cx={0} cy={my + 4} rx={w * 0.06} ry={w * 0.09} fill="#7a2c3c" {...Kt(4)} />;
      case "sad": return <path d={`M${-w * 0.1},${my + 6} q${w * 0.1},${-w * 0.07} ${w * 0.2},0`} fill="none" {...Kt(5)} />;
      case "sleep": case "smile": case "think": return <path d={`M${-w * 0.09},${my} q${w * 0.09},${w * 0.07} ${w * 0.18},0`} fill="none" {...Kt(5)} />;
      case "tired": case "stare": return <path d={`M${-w * 0.07},${my + 2} h${w * 0.14}`} fill="none" {...Kt(5)} />;
      default: return <path d={`M${-w * 0.08},${my} q${w * 0.08},${w * 0.04} ${w * 0.16},0`} fill="none" {...Kt(5)} />;
    }
  })();
  const brows = expr === "shock" ? <g fill="none" {...Kt(5)}><path d={`M${-ex - er * 1.6},${ey - er * 4} q${er * 1.6},-${er} ${er * 3.2},0`} /><path d={`M${ex - er * 1.6},${ey - er * 4} q${er * 1.6},-${er} ${er * 3.2},0`} /></g>
    : expr === "sad" || expr === "tired" ? <g fill="none" {...Kt(5)}><path d={`M${-ex - er * 1.5},${ey - er * 2.4} l${er * 3},-${er * 0.9}`} /><path d={`M${ex + er * 1.5},${ey - er * 2.4} l-${er * 3},-${er * 0.9}`} /></g>
    : expr === "think" ? <g fill="none" {...Kt(5)}><path d={`M${-ex - er * 1.5},${ey - er * 3} h${er * 3}`} /><path d={`M${ex - er * 1.5},${ey - er * 3} h${er * 3}`} /></g> : null;
  return (
    <g>
      {eyes}{brows}{mouth}
      {(expr === "tired") && <g fill="none" stroke={sh(skin, 0.7)} strokeWidth={4}><path d={`M${-ex - er},${ey + er * 2.2} q${er},${er * 0.8} ${er * 2},0`} /><path d={`M${ex - er},${ey + er * 2.2} q${er},${er * 0.8} ${er * 2},0`} /></g>}
    </g>
  );
};

const Hair: React.FC<{ style: HairStyle; w: number; h: number; color: string; back?: boolean }> = ({ style, w, h, color, back }) => {
  const W = w / 2, H = h / 2;
  if (back) {
    if (style === "long") return <path d={`M${-W * 1.08},${-H * 0.3} Q${-W * 1.2},${H * 1.4} ${-W * 0.6},${H * 1.5} L${W * 0.6},${H * 1.5} Q${W * 1.2},${H * 1.4} ${W * 1.08},${-H * 0.3} Z`} fill={color} {...K} />;
    if (style === "bun") return <circle cx={0} cy={-H * 1.02} r={W * 0.42} fill={color} {...K} />;
    if (style === "pony") return <path d={`M${W * 0.5},${-H * 0.2} q${W * 0.9},${H * 0.3} ${W * 0.55},${H * 1.2} q-${W * 0.3},-${H * 0.6} -${W * 0.55},-${H * 0.9} z`} fill={color} {...K} />;
    return null;
  }
  switch (style) {
    case "raka": return <path d={`M${-W * 1.02},${H * 0.05} Q${-W * 1.05},${-H * 1.15} 0,${-H * 1.08} Q${W * 1.08},${-H * 1.1} ${W * 1.02},${H * 0.05} L${W * 0.8},${-H * 0.35} L${W * 0.55},${-H * 0.18} L${W * 0.3},${-H * 0.45} L${W * 0.02},${-H * 0.22} L${-W * 0.28},${-H * 0.48} L${-W * 0.55},${-H * 0.2} L${-W * 0.82},${-H * 0.38} Z`} fill={color} {...K} />;
    case "bun": case "pony": return <path d={`M${-W * 1.02},${H * 0.0} Q${-W * 1.0},${-H * 1.12} 0,${-H * 1.06} Q${W * 1.0},${-H * 1.12} ${W * 1.02},${H * 0.0} Q${W * 0.6},${-H * 0.6} ${W * 0.05},${-H * 0.62} Q${-W * 0.6},${-H * 0.6} ${-W * 1.02},${H * 0.0} Z`} fill={color} {...K} />;
    case "long": return <path d={`M${-W * 1.05},${H * 0.3} Q${-W * 1.1},${-H * 1.15} 0,${-H * 1.08} Q${W * 1.1},${-H * 1.15} ${W * 1.05},${H * 0.3} Q${W * 0.75},${-H * 0.5} ${-W * 0.1},${-H * 0.55} Q${-W * 0.7},${-H * 0.45} ${-W * 1.05},${H * 0.3} Z`} fill={color} {...K} />;
    case "neat": return <path d={`M${-W * 1.02},${-H * 0.05} Q${-W * 1.0},${-H * 1.1} 0,${-H * 1.07} Q${W * 1.0},${-H * 1.1} ${W * 1.02},${-H * 0.05} Q${W * 0.9},${-H * 0.55} ${W * 0.2},${-H * 0.6} L${-W * 0.1},${-H * 0.82} Q${-W * 0.5},${-H * 0.55} ${-W * 1.02},${-H * 0.05} Z`} fill={color} {...K} />;
    case "spiky": return <path d={`M${-W},${-H * 0.2} L${-W * 1.3},${-H * 0.9} L${-W * 0.6},${-H * 0.85} L${-W * 0.7},${-H * 1.6} L${-W * 0.1},${-H * 1.05} L${W * 0.2},${-H * 1.75} L${W * 0.45},${-H * 1.02} L${W * 1.2},${-H * 1.35} L${W * 0.9},${-H * 0.7} L${W * 1.35},${-H * 0.5} L${W},${-H * 0.2} Q0,${-H * 0.75} ${-W},${-H * 0.2} Z`} fill={color} {...K} />;
    case "bald": return <g fill={color} {...K}><path d={`M${-W * 1.02},${H * 0.1} q-${W * 0.05},-${H * 0.5} ${W * 0.25},-${H * 0.7} l${W * 0.05},${H * 0.6} z`} /><path d={`M${W * 1.02},${H * 0.1} q${W * 0.05},-${H * 0.5} -${W * 0.25},-${H * 0.7} l-${W * 0.05},${H * 0.6} z`} /></g>;
    default: return null;
  }
};

export const Head: React.FC<{ x?: number; y?: number; w: number; skin: string; hair: string; hairStyle: HairStyle; expr: Expr; look?: number; blink?: boolean; rot?: number; extras?: string[] }> = ({ x = 0, y = 0, w, skin, hair, hairStyle, expr, look, blink, rot = 0, extras = [] }) => {
  const h = w * 1.02;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot})`}>
      <Hair style={hairStyle} w={w} h={h} color={hair} back />
      {extras.includes("hijab") ? <path d={`M${-w * 0.62},${h * 0.1} Q${-w * 0.66},${-h * 0.66} 0,${-h * 0.64} Q${w * 0.66},${-h * 0.66} ${w * 0.62},${h * 0.1} Q${w * 0.7},${h * 0.75} 0,${h * 0.85} Q${-w * 0.7},${h * 0.75} ${-w * 0.62},${h * 0.1} Z`} fill={hair} {...K} /> : null}
      {/* ears */}
      <ellipse cx={-w * 0.5} cy={h * 0.04} rx={w * 0.08} ry={w * 0.11} fill={skin} {...K} />
      <ellipse cx={w * 0.5} cy={h * 0.04} rx={w * 0.08} ry={w * 0.11} fill={sh(skin)} {...K} />
      {/* bean head: shade tone, then the lit base shifted left, then the ink */}
      <path d={bean(w, h)} fill={sh(skin, 0.84)} />
      <path d={bean(w * 0.9, h * 0.95)} transform={`translate(${-w * 0.07},${-h * 0.02})`} fill={skin} />
      <path d={bean(w, h)} fill="none" {...K} />
      <Face w={w} h={h} expr={expr} look={look} blink={blink} skin={skin} />
      <Hair style={hairStyle} w={w} h={h} color={hair} />
      {extras.includes("glasses") && <g fill="rgba(255,255,255,.25)" {...Kt(4)}><circle cx={-w * 0.2} cy={-h * 0.02} r={w * 0.13} /><circle cx={w * 0.2} cy={-h * 0.02} r={w * 0.13} /><path d={`M${-w * 0.07},${-h * 0.03} h${w * 0.14}`} /></g>}
      {extras.includes("sunglasses") && <g fill={INK} {...Kt(4)}><path d={`M${-w * 0.38},${-h * 0.1} h${w * 0.3} l-${w * 0.04},${w * 0.16} h-${w * 0.22} z`} /><path d={`M${w * 0.38},${-h * 0.1} h-${w * 0.3} l${w * 0.04},${w * 0.16} h${w * 0.22} z`} /><path d={`M${-w * 0.08},${-h * 0.08} h${w * 0.16}`} /></g>}
      {extras.includes("bakerhat") && <path d={`M${-w * 0.42},${-h * 0.4} L${-w * 0.42},${-h * 0.62} Q${-w * 0.7},${-h * 0.9} ${-w * 0.35},${-h * 1.08} Q${-w * 0.1},${-h * 1.3} ${w * 0.15},${-h * 1.12} Q${w * 0.6},${-h * 1.2} ${w * 0.5},${-h * 0.82} Q${w * 0.62},${-h * 0.62} ${w * 0.42},${-h * 0.62} L${w * 0.42},${-h * 0.4} Z`} fill="#fbf6ee" {...K} />}
      {extras.includes("mustache") && <path d={`M0,${h * 0.12} q-${w * 0.12},-${w * 0.06} -${w * 0.22},${w * 0.04} q${w * 0.1},${w * 0.02} ${w * 0.22},-${w * 0.0} q${w * 0.12},-${w * 0.06} ${w * 0.22},${w * 0.04} q-${w * 0.1},${w * 0.02} -${w * 0.22},-${w * 0.0} z`} fill={hair} {...Kt(3)} />}
      {extras.includes("veil") && <path d={`M${-w * 0.45},${-h * 0.52} Q0,${-h * 0.8} ${w * 0.45},${-h * 0.52} Q${w * 0.95},${h * 0.6} ${w * 0.8},${h * 1.3} L${w * 0.55},${h * 0.2} Q0,${-h * 0.45} ${-w * 0.55},${h * 0.2} L${-w * 0.8},${h * 1.3} Q${-w * 0.95},${h * 0.6} ${-w * 0.45},${-h * 0.52} Z`} fill="rgba(255,255,255,.82)" {...Kt(3)} />}
      {extras.includes("bags") && <g fill="none" stroke={sh(skin, 0.62)} strokeWidth={5}><path d={`M${-w * 0.3},${h * 0.1} q${w * 0.1},${w * 0.07} ${w * 0.2},0`} /><path d={`M${w * 0.1},${h * 0.1} q${w * 0.1},${w * 0.07} ${w * 0.2},0`} /></g>}
    </g>
  );
};
const bean = (w: number, h: number) => {
  const W = w / 2, H = h / 2;
  return `M0,${-H} C${W * 0.75},${-H} ${W * 1.02},${-H * 0.55} ${W},${H * 0.05} C${W * 0.98},${H * 0.62} ${W * 0.55},${H} 0,${H} C${-W * 0.55},${H} ${-W * 0.98},${H * 0.62} ${-W},${H * 0.05} C${-W * 1.02},${-H * 0.55} ${-W * 0.75},${-H} 0,${-H} Z`;
};

// ---------------------------------------------------------------- people
export type Look = { skin: string; hair: string; hairStyle: HairStyle; top: string; bottom: string; shoes?: string; extras?: string[]; adult?: boolean; belly?: boolean; dress?: boolean; pattern?: string };
export const LOOKS: Record<string, Look> = {
  raka: { skin: "#c98c5e", hair: "#1e1720", hairStyle: "raka", top: "#f2a33a", bottom: "#3f4f8a", shoes: "#e9e3dc" },
  rakaPj: { skin: "#c98c5e", hair: "#1e1720", hairStyle: "raka", top: "#7fa6dd", bottom: "#5d79b8", shoes: "#c98c5e", pattern: "stripes" },
  mama: { skin: "#c48a62", hair: "#231a22", hairStyle: "pony", top: "#8ec5d6", bottom: "#8ec5d6", shoes: "#3a2c34", extras: ["collar"], adult: true, dress: true },
  mamaHome: { skin: "#c48a62", hair: "#231a22", hairStyle: "pony", top: "#d6577a", bottom: "#7a4e8f", shoes: "#3a2c34", adult: true, dress: true },
  grandma: { skin: "#b9805a", hair: "#d9d4d2", hairStyle: "bun", top: "#b8743a", bottom: "#6e3f2a", shoes: "#3a2c34", extras: ["glasses"], adult: true, dress: true, pattern: "batik" },
  baker: { skin: "#d39b72", hair: "#3a2a24", hairStyle: "bald", top: "#fbf6ee", bottom: "#5a5f78", shoes: "#3a2c34", extras: ["bakerhat", "mustache", "apron"], adult: true, belly: true },
  star: { skin: "#e3b28e", hair: "#9b5de5", hairStyle: "spiky", top: "#ff4f8b", bottom: "#2b2d42", shoes: "#fff", extras: ["sunglasses", "bags"], adult: true, pattern: "stars" },
  lady: { skin: "#e6b996", hair: "#8a4b2a", hairStyle: "long", top: "#3fb58a", bottom: "#2f5f7a", shoes: "#3a2c34", adult: true, dress: true },
  guy: { skin: "#8d5a3c", hair: "#1e1720", hairStyle: "neat", top: "#f2c14e", bottom: "#394a6d", shoes: "#3a2c34", adult: true },
  mayor: { skin: "#d7a17c", hair: "#5b4a44", hairStyle: "bald", top: "#3b3f78", bottom: "#2c2f52", shoes: "#1a1420", extras: ["sash", "mustache"], adult: true, belly: true },
  walker1: { skin: "#a86f4c", hair: "#2b2024", hairStyle: "neat", top: "#e0605a", bottom: "#3a4466", adult: true },
  walker2: { skin: "#efc6a4", hair: "#c9a04a", hairStyle: "long", top: "#6aa3e0", bottom: "#5b3f6e", adult: true, dress: true },
  walker3: { skin: "#7a4a32", hair: "#3a2c34", hairStyle: "none", top: "#9bd16a", bottom: "#41476a", adult: true, extras: ["hijab"] },
  walker4: { skin: "#d9a07a", hair: "#2b2024", hairStyle: "raka", top: "#f08bb5", bottom: "#3b5d8a" },
};

export type Pose = "down" | "wave" | "ears" | "stir" | "point" | "hips" | "hold" | "phone" | "chest" | "up" | "mop" | "pan" | "knead" | "cheer" | "pointUp";

export const Person: React.FC<{ look: Look | string; x?: number; y?: number; h?: number; expr?: Expr; pose?: Pose; look2?: number; blink?: boolean; flip?: boolean; bob?: number; lean?: number; extrasAdd?: string[]; noLegs?: boolean }> = (p) => {
  const L = typeof p.look === "string" ? LOOKS[p.look] : p.look;
  const H = p.h ?? 600, x = p.x ?? 0, y = p.y ?? 0;
  const hh = H / (L.adult ? 3.4 : 2.9); // head height
  const hw = hh / 1.02;
  const neckY = -H + hh * 0.98, hipY = -H * (L.adult ? 0.44 : 0.4), shW = hw * (L.adult ? 0.62 : 0.52), hipW = hw * (L.belly ? 0.7 : L.adult ? 0.5 : 0.42);
  const pose = p.pose ?? "down";
  const extras = [...(L.extras ?? []), ...(p.extrasAdd ?? [])];
  const legW = hw * 0.15;
  const armW = hw * 0.13;
  const sx = shW * 0.92, sy = neckY + hh * 0.18;
  const hands: Record<Pose, [number, number, number, number]> = {
    down: [-sx - hw * 0.12, hipY + hh * 0.1, sx + hw * 0.12, hipY + hh * 0.1],
    wave: [-sx - hw * 0.12, hipY + hh * 0.1, sx + hw * 0.55, neckY - hh * 0.55],
    ears: [-hw * 0.5, neckY - hh * 0.45, hw * 0.5, neckY - hh * 0.45],
    stir: [-sx - hw * 0.1, hipY, hw * 0.55, sy + hh * 0.5],
    point: [-sx - hw * 0.12, hipY + hh * 0.1, sx + hw * 0.9, neckY - hh * 0.2],
    hips: [-sx - hw * 0.05, hipY - hh * 0.05, sx + hw * 0.05, hipY - hh * 0.05],
    hold: [-hw * 0.32, sy + hh * 0.55, hw * 0.32, sy + hh * 0.55],
    phone: [-sx - hw * 0.1, hipY + hh * 0.05, hw * 0.12, neckY + hh * 0.1],
    chest: [-hw * 0.12, sy + hh * 0.4, hw * 0.12, sy + hh * 0.42],
    up: [-sx - hw * 0.5, neckY - hh * 0.9, sx + hw * 0.5, neckY - hh * 0.9],
    cheer: [-sx - hw * 0.6, neckY - hh * 0.6, sx + hw * 0.6, neckY - hh * 0.6],
    mop: [-hw * 0.1, sy + hh * 0.3, hw * 0.25, sy + hh * 0.75],
    pan: [-sx - hw * 0.12, hipY + hh * 0.1, sx + hw * 0.7, sy + hh * 0.45],
    pointUp: [-sx - hw * 0.12, hipY + hh * 0.1, sx + hw * 0.75, neckY - hh * 1.1],
    knead: [-hw * 0.38, hipY - hh * 0.05, hw * 0.38, hipY - hh * 0.05],
  };
  const [lhx, lhy, rhx, rhy] = hands[pose];
  const elbow = (x0: number, y0: number, x1: number, y1: number, side: number) => `M${x0},${y0} Q${(x0 + x1) / 2 + side * hw * 0.25},${(y0 + y1) / 2 + hh * 0.1} ${x1},${y1}`;
  const arm = (d: string, c: string) => <g fill="none"><path d={d} stroke={INK} strokeWidth={armW + 9} strokeLinecap="round" /><path d={d} stroke={c} strokeWidth={armW} strokeLinecap="round" /></g>;
  const bodyTop = L.top;
  const torso = L.dress
    ? `M${-shW},${sy - hh * 0.05} Q0,${neckY - hh * 0.04} ${shW},${sy - hh * 0.05} L${hipW * 1.9},${-hh * 0.42} L${-hipW * 1.9},${-hh * 0.42} Z`
    : `M${-shW},${sy - hh * 0.05} Q0,${neckY - hh * 0.04} ${shW},${sy - hh * 0.05} L${hipW * (L.belly ? 1.45 : 1.08)},${hipY + hh * 0.05} L${-hipW * (L.belly ? 1.45 : 1.08)},${hipY + hh * 0.05} Z`;
  const shadeTorso = L.dress
    ? `M${shW * 0.35},${sy - hh * 0.1} L${shW},${sy - hh * 0.05} L${hipW * 1.9},${-hh * 0.42} L${hipW * 0.7},${-hh * 0.42} Z`
    : `M${shW * 0.35},${sy - hh * 0.1} L${shW},${sy - hh * 0.05} L${hipW * (L.belly ? 1.45 : 1.08)},${hipY + hh * 0.05} L${hipW * 0.4},${hipY + hh * 0.05} Z`;
  const pid = `pat-${L.pattern ?? "x"}`;
  return (
    <g transform={`translate(${x},${y + (p.bob ?? 0)}) rotate(${p.lean ?? 0}) scale(${p.flip ? -1 : 1},1)`}>
      <defs>
        {L.pattern === "batik" && <pattern id={pid} width={34} height={34} patternUnits="userSpaceOnUse"><circle cx={17} cy={17} r={7} fill="none" stroke="#5a2f1c" strokeWidth={3} /><circle cx={0} cy={0} r={4} fill="#f2c14e" /><circle cx={34} cy={34} r={4} fill="#f2c14e" /><circle cx={34} cy={0} r={4} fill="#f2c14e" /><circle cx={0} cy={34} r={4} fill="#f2c14e" /></pattern>}
        {L.pattern === "stripes" && <pattern id={pid} width={30} height={30} patternUnits="userSpaceOnUse"><rect width={30} height={10} fill="#e9f0fb" opacity={0.7} /></pattern>}
        {L.pattern === "stars" && <pattern id={pid} width={60} height={60} patternUnits="userSpaceOnUse"><path d="M30,14 l4,10 10,1 -8,7 3,10 -9,-6 -9,6 3,-10 -8,-7 10,-1z" fill="#ffe066" /></pattern>}
      </defs>
      {/* legs */}
      {!p.noLegs && <g>
        {!L.dress && <>
          <rect x={-hipW * 0.85 - legW / 2} y={hipY} width={legW * 1.5} height={-hipY - hh * 0.12} fill={L.bottom} {...K} />
          <rect x={hipW * 0.85 - legW} y={hipY} width={legW * 1.5} height={-hipY - hh * 0.12} fill={sh(L.bottom)} {...K} />
        </>}
        {L.dress && <>
          <rect x={-hipW * 0.6 - legW / 2} y={-hh * 0.5} width={legW} height={hh * 0.4} fill={L.skin} {...K} />
          <rect x={hipW * 0.6 - legW / 2} y={-hh * 0.5} width={legW} height={hh * 0.4} fill={sh(L.skin)} {...K} />
        </>}
        <ellipse cx={-hipW * 0.8} cy={-hh * 0.08} rx={hw * 0.17} ry={hh * 0.08} fill={L.shoes ?? "#3a2c34"} {...K} />
        <ellipse cx={hipW * 0.8} cy={-hh * 0.08} rx={hw * 0.17} ry={hh * 0.08} fill={sh(L.shoes ?? "#3a2c34")} {...K} />
      </g>}
      {/* torso */}
      <path d={torso} fill={bodyTop} />
      {L.pattern && <path d={torso} fill={`url(#${pid})`} />}
      <path d={shadeTorso} fill={sh(bodyTop)} opacity={0.75} />
      {!L.dress && <path d={`M${-hipW * 1.1},${hipY + hh * 0.05} L${hipW * 1.1},${hipY + hh * 0.05} L${hipW * 1.15},${hipY + hh * 0.3} L${-hipW * 1.15},${hipY + hh * 0.3} Z`} fill={L.bottom} {...K} />}
      <path d={torso} fill="none" {...K} />
      {extras.includes("collar") && <path d={`M${-hw * 0.28},${neckY + hh * 0.05} L0,${neckY + hh * 0.3} L${hw * 0.28},${neckY + hh * 0.05} L${hw * 0.12},${neckY + hh * 0.02} L0,${neckY + hh * 0.14} L${-hw * 0.12},${neckY + hh * 0.02} Z`} fill="#ffffff" {...K} />}
      {extras.includes("apron") && <path d={`M${-hw * 0.3},${sy + hh * 0.15} h${hw * 0.6} l${hw * 0.12},${-hipY - (-hipY) * 0.25 + hipY * 0.25 + hh * 0.6} h-${hw * 0.84} z`} fill="#ffffff" {...K} />}
      {extras.includes("sash") && <path d={`M${-shW * 0.8},${sy - hh * 0.05} L${-shW * 0.4},${sy - hh * 0.12} L${hipW * 1.3},${hipY - hh * 0.05} L${hipW * 1.0},${hipY + hh * 0.08} Z`} fill="#f2c14e" {...K} />}
      {/* arms */}
      {arm(elbow(-sx, sy, lhx, lhy, -1), bodyTop)}
      {arm(elbow(sx, sy, rhx, rhy, 1), sh(bodyTop))}
      <circle cx={lhx} cy={lhy} r={armW * 0.75} fill={L.skin} {...K} />
      <circle cx={rhx} cy={rhy} r={armW * 0.75} fill={sh(L.skin, 0.88)} {...K} />
      {pose === "phone" && <g transform={`translate(${rhx},${rhy - hh * 0.05})`}><rect x={-hw * 0.09} y={-hh * 0.22} width={hw * 0.18} height={hh * 0.3} rx={6} fill="#2a2440" {...K} /><rect x={-hw * 0.06} y={-hh * 0.19} width={hw * 0.12} height={hh * 0.2} fill="#bfe7ff" /></g>}
      {pose === "stir" && <path d={`M${rhx},${rhy} L${rhx - hw * 0.1},${rhy + hh * 0.9}`} stroke="#9a6a3a" strokeWidth={14} strokeLinecap="round" />}
      {/* neck + head */}
      <rect x={-hw * 0.1} y={neckY - hh * 0.08} width={hw * 0.2} height={hh * 0.16} fill={sh(L.skin, 0.85)} {...K} />
      <Head x={0} y={-H + hh * 0.5} w={hw} skin={L.skin} hair={L.hair} hairStyle={L.hairStyle} expr={p.expr ?? "neutral"} look={p.look2} blink={p.blink} extras={extras} />
    </g>
  );
};

// ---------------------------------------------------------------- props
export const Bell: React.FC<{ x: number; y: number; s?: number; age?: number; pop?: number; dim?: boolean; ghost?: boolean }> = ({ x, y, s = 1, age = 999, pop = 1, dim, ghost }) => {
  const sw = age < 60 ? Math.sin(age * 0.75) * 24 * Math.exp(-age / 22) : 0;
  const ring = age >= 0 && age < 30;
  const o = Math.max(0, 1 - age / 30);
  const gold = dim ? "#b49a5a" : "#f6c443";
  if (ghost) return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={0.85}>
      <path d="M0,-60 C34,-60 40,-20 42,10 C44,30 56,38 60,46 L-60,46 C-56,38 -44,30 -42,10 C-40,-20 -34,-60 0,-60 Z" fill="rgba(255,255,255,.35)" stroke={INK} strokeWidth={6} strokeDasharray="16 12" />
    </g>
  );
  return (
    <g transform={`translate(${x},${y}) scale(${s * pop})`}>
      {ring && <circle cx={0} cy={0} r={150} fill="url(#bellglow)" opacity={o} />}
      {ring && <g fill="none" stroke="#fff3b0" strokeWidth={9} strokeLinecap="round" opacity={o}>
        <path d={`M-90,-40 q-${20 + age},30 0,${70 + age}`} /><path d={`M90,-40 q${20 + age},30 0,${70 + age}`} />
        <path d={`M-120,-70 q-${30 + age * 1.4},50 0,${120 + age}`} opacity={0.6} /><path d={`M120,-70 q${30 + age * 1.4},50 0,${120 + age}`} opacity={0.6} />
      </g>}
      <g transform={`rotate(${sw} 0 -70)`}>
        <circle cx={0} cy={-70} r={14} fill="none" {...Kt(6)} />
        <circle cx={0} cy={54} r={14} fill={sh(gold, 0.7)} {...K} />
        <path d="M0,-60 C34,-60 40,-20 42,10 C44,30 56,38 60,46 L-60,46 C-56,38 -44,30 -42,10 C-40,-20 -34,-60 0,-60 Z" fill={sh(gold, 0.8)} />
        <path d="M-6,-60 C24,-58 26,-20 26,10 C27,30 34,38 36,46 L-60,46 C-56,38 -44,30 -42,10 C-40,-20 -34,-60 -6,-60 Z" fill={gold} />
        <path d="M-24,-36 C-30,-10 -30,10 -30,22" stroke="#fff6d0" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} />
        <path d="M0,-60 C34,-60 40,-20 42,10 C44,30 56,38 60,46 L-60,46 C-56,38 -44,30 -42,10 C-40,-20 -34,-60 0,-60 Z" fill="none" {...K} />
        <rect x={-62} y={42} width={124} height={12} rx={6} fill={sh(gold, 0.7)} {...K} />
      </g>
    </g>
  );
};

const SEG: Record<string, string> = { "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcfgd" };
export const Digits: React.FC<{ x: number; y: number; s?: number; text: string; color?: string; off?: string }> = ({ x, y, s = 1, text, color = "#ff5a4f", off = "rgba(255,90,79,.10)" }) => {
  let cx = 0; const out: React.ReactNode[] = [];
  const seg = (k: string, on: boolean, ox: number) => {
    const W = 60, H = 110, t = 13;
    const d: Record<string, string> = {
      a: `M${ox + 8},0 h${W - 16} l-8,${t} h-${W - 32} z`, d: `M${ox + 8},${H} h${W - 16} l-8,-${t} h-${W - 32} z`,
      g: `M${ox + 6},${H / 2} l8,-${t / 2} h${W - 28} l8,${t / 2} l-8,${t / 2} h-${W - 28} z`,
      f: `M${ox},6 l${t},${t} v${H / 2 - t * 2} l-${t},${t / 2} z`, e: `M${ox},${H / 2 + 6} l${t},${t / 2} v${H / 2 - t * 2} l-${t},${t} z`,
      b: `M${ox + W},6 l-${t},${t} v${H / 2 - t * 2} l${t},${t / 2} z`, c: `M${ox + W},${H / 2 + 6} l-${t},${t / 2} v${H / 2 - t * 2} l${t},${t} z`,
    };
    return <path key={k + ox} d={d[k]} fill={on ? color : off} />;
  };
  for (const ch of text) {
    if (ch === ":") { out.push(<g key={"c" + cx} fill={color}><circle cx={cx + 12} cy={32} r={8} /><circle cx={cx + 12} cy={78} r={8} /></g>); cx += 34; continue; }
    for (const k of "abcdefg") out.push(seg(k, (SEG[ch] ?? "").includes(k), cx));
    cx += 80;
  }
  return <g transform={`translate(${x - (cx * s) / 2},${y - 55 * s}) scale(${s})`} style={{ filter: `drop-shadow(0 0 10px ${color})` }}>{out}</g>;
};

export const BedClock: React.FC<{ x: number; y: number; s?: number; text: string; glow?: number }> = ({ x, y, s = 1, text }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-170,-90 Q-170,-120 -140,-120 L140,-120 Q170,-120 170,-90 L180,90 L-180,90 Z" fill="#3a3352" />
    <path d="M60,-120 L140,-120 Q170,-120 170,-90 L180,90 L80,90 Z" fill={sh("#3a3352", 0.8)} />
    <path d="M-170,-90 Q-170,-120 -140,-120 L140,-120 Q170,-120 170,-90 L180,90 L-180,90 Z" fill="none" {...K} />
    <rect x={-145} y={-95} width={290} height={160} rx={12} fill="#120d18" {...K} />
    <Digits x={0} y={-15} s={0.95} text={text} />
    <rect x={-150} y={90} width={40} height={18} fill="#2a2440" {...K} /><rect x={110} y={90} width={40} height={18} fill="#2a2440" {...K} />
  </g>
);

export const WallClock: React.FC<{ x: number; y: number; r?: number; h: number; m: number; rim?: string; sticker?: boolean; glow?: number }> = ({ x, y, r = 120, h, m, rim = "#e36f4c", sticker, glow = 0 }) => {
  const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
  return (
    <g transform={`translate(${x},${y})`}>
      {glow > 0 && <circle r={r * 1.7} fill="url(#bellglow)" opacity={glow} />}
      <circle r={r} fill={sh(rim, 0.8)} {...K} />
      <circle r={r * 0.95} cx={-r * 0.04} cy={-r * 0.03} fill={rim} />
      <circle r={r * 0.8} fill="#fffaf0" {...K} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-r * 0.68} x2={0} y2={-r * (i % 3 ? 0.62 : 0.56)} transform={`rotate(${i * 30})`} stroke={INK} strokeWidth={i % 3 ? 5 : 9} strokeLinecap="round" />)}
      <line x1={0} y1={0} x2={0} y2={-r * 0.4} transform={`rotate(${ha})`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <line x1={0} y1={0} x2={0} y2={-r * 0.6} transform={`rotate(${ma})`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <circle r={9} fill="#e04a3a" {...Kt(3)} />
      {sticker && <g transform={`translate(${r * 0.05},${r * 0.98}) rotate(-6)`}>
        <path d="M0,22 C-30,0 -62,-8 -62,-34 C-62,-56 -34,-62 -16,-46 L0,-32 L16,-46 C34,-62 62,-56 62,-34 C62,-8 30,0 0,22 Z" transform="scale(1.55)" fill="#ff7aa8" {...K} />
        <text x={0} y={-34} textAnchor="middle" fontFamily="'Comic Sans MS','Chalkboard SE','DejaVu Sans',sans-serif" fontWeight={900} fontSize={44} fill="#fff" stroke={INK} strokeWidth={3} paintOrder="stroke">Mama</text>
      </g>}
    </g>
  );
};

export const Thought: React.FC<{ x: number; y: number; s?: number; children?: React.ReactNode; tail?: [number, number]; o?: number }> = ({ x, y, s = 1, children, tail = [-1, 1], o = 1 }) => (
  <g opacity={o}>
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <circle cx={tail[0] * 150} cy={tail[1] * 190} r={20} fill="#fff" {...K} />
      <circle cx={tail[0] * 205} cy={tail[1] * 255} r={12} fill="#fff" {...K} />
      <path d="M-120,-70 C-170,-140 -60,-190 -20,-150 C10,-210 120,-190 120,-130 C190,-120 190,-20 140,0 C180,60 100,130 40,100 C0,150 -100,140 -110,90 C-190,90 -200,-20 -140,-30 C-170,-50 -150,-80 -120,-70 Z" fill="#fff" {...K} />
      <g>{children}</g>
    </g>
  </g>
);

export const Cat: React.FC<{ x: number; y: number; s?: number; stare?: number }> = ({ x, y, s = 1, stare = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M60,0 C130,-10 150,-80 110,-110" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
    <path d="M60,0 C130,-10 150,-80 110,-110" fill="none" stroke="#e8973e" strokeWidth={19} strokeLinecap="round" />
    <path d="M-70,0 C-80,-90 -50,-150 0,-150 C50,-150 80,-90 70,0 Z" fill="#e8973e" />
    <path d="M20,-148 C60,-140 80,-90 70,0 L20,0 Z" fill={sh("#e8973e")} />
    <path d="M-30,-130 l20,25 M0,-140 l0,30 M30,-130 l-20,25" stroke="#b86a24" strokeWidth={8} strokeLinecap="round" />
    <path d="M-70,0 C-80,-90 -50,-150 0,-150 C50,-150 80,-90 70,0 Z" fill="none" {...K} />
    <g transform="translate(0,-185)">
      <path d="M-70,-20 L-62,-95 L-20,-55 Z" fill="#e8973e" {...K} /><path d="M70,-20 L62,-95 L20,-55 Z" fill={sh("#e8973e")} {...K} />
      <ellipse rx={78} ry={64} fill="#e8973e" />
      <ellipse rx={70} ry={58} cx={-8} cy={-4} fill="#f0a84e" />
      <ellipse rx={78} ry={64} fill="none" {...K} />
      <ellipse cx={-28} cy={-6} rx={20} ry={22} fill="#e9f27a" {...Kt(4)} /><ellipse cx={28} cy={-6} rx={20} ry={22} fill="#e9f27a" {...Kt(4)} />
      <ellipse cx={-28} cy={-6} rx={5 + 5 * stare} ry={16} fill={INK} /><ellipse cx={28} cy={-6} rx={5 + 5 * stare} ry={16} fill={INK} />
      <path d="M-8,18 h16 l-8,9 z" fill="#d45a6a" {...Kt(3)} />
      <path d="M0,27 q-10,10 -20,4 M0,27 q10,10 20,4" fill="none" {...Kt(4)} />
      <path d="M-40,20 h-50 M-40,30 l-46,12 M40,20 h50 M40,30 l46,12" {...Kt(3)} />
    </g>
  </g>
);

export const Ghost: React.FC<{ x: number; y: number; s?: number; wob?: number }> = ({ x, y, s = 1, wob = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d={`M-120,0 C-130,-160 -80,-260 0,-260 C80,-260 130,-160 120,0 L120,140 Q100,${110 + wob * 20} 80,140 Q60,${170 - wob * 20} 40,140 Q20,${110 + wob * 20} 0,140 Q-20,${170 - wob * 20} -40,140 Q-60,${110 + wob * 20} -80,140 Q-100,${170 - wob * 20} -120,140 Z`} fill="#f4f1fb" {...K} />
    <path d="M60,-240 C110,-200 125,-120 120,0 L120,140 L80,140 C100,40 95,-140 60,-240 Z" fill="#cfc9e6" />
    <ellipse cx={-40} cy={-150} rx={18} ry={28} fill={INK} /><ellipse cx={40} cy={-150} rx={18} ry={28} fill={INK} />
    <ellipse cx={0} cy={-90} rx={20} ry={26} fill={INK} />
    <path d={`M-120,0 C-130,-160 -80,-260 0,-260 C80,-260 130,-160 120,0 L120,140`} fill="none" {...K} />
  </g>
);

export const Ketupat: React.FC<{ x: number; y: number; s?: number; sway?: number }> = ({ x, y, s = 1, sway = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${sway}) scale(${s})`}>
    <line x1={0} y1={-200} x2={0} y2={-60} stroke={INK} strokeWidth={4} />
    <path d="M0,-60 L55,0 L0,60 L-55,0 Z" fill="#9cc94a" {...K} />
    <path d="M0,-60 L55,0 L0,60 Z" fill="#7aa83a" />
    <path d="M-27,-30 L28,30 M27,-30 L-28,30 M0,-60 L0,60" stroke="#5f8a2a" strokeWidth={4} />
    <path d="M0,-60 L55,0 L0,60 L-55,0 Z" fill="none" {...K} />
    <path d="M0,60 q-8,30 -20,50 M0,60 q8,30 22,46" fill="none" stroke="#7aa83a" strokeWidth={8} strokeLinecap="round" />
  </g>
);

export const Stamp: React.FC<{ x: number; y: number; s?: number; rot?: number; kind?: number }> = ({ x, y, s = 1, rot = 0, kind = 0 }) => {
  const bg = ["#ffe9b0", "#cfe8ff", "#ffd2dc"][kind % 3];
  const teeth = Array.from({ length: 10 }, (_, i) => i);
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-90} y={-110} width={180} height={220} fill="#fffaf2" {...K} />
      {teeth.map((i) => <g key={i} fill="#d9cfc4"><circle cx={-90 + i * 20} cy={-110} r={6} /><circle cx={-90 + i * 20} cy={110} r={6} /></g>)}
      <rect x={-72} y={-92} width={144} height={184} fill={bg} {...Kt(3)} />
      {kind % 3 === 0 && <g>
        <path d="M-60,40 v-60 h18 v-30 h14 v30 h10 v-70 h20 l8,-20 l8,20 v70 h12 v-40 h20 v100 Z" fill="#4c5a9a" {...Kt(3)} />
        <path d="M-72,60 q36,-14 72,0 t72,0 v32 h-144 Z" fill="#5fb1d9" />
        <path d="M-30,50 l10,-46 l26,40 z" fill="#d9584a" {...Kt(3)} /><path d="M-40,52 h50 l-8,10 h-34 z" fill="#7a4a2a" {...Kt(3)} />
      </g>}
      {kind % 3 === 1 && <g>
        <path d="M-72,30 l30,-50 l25,30 l25,-60 l64,80 v62 h-144 Z" fill="#5f9a6a" {...Kt(3)} />
        <circle cx={40} cy={-50} r={22} fill="#ffb347" {...Kt(3)} />
      </g>}
      {kind % 3 === 2 && <g>
        <path d="M0,30 C-50,0 -40,-60 0,-40 C40,-60 50,0 0,30 Z" fill="#e0465a" {...Kt(3)} />
        <path d="M-50,60 h100" {...Kt(4)} />
      </g>}
      <circle cx={60} cy={-80} r={46} fill="none" stroke="#3a3a6a" strokeWidth={4} opacity={0.55} />
      <path d="M10,-100 q20,-10 40,0 t40,0 M10,-80 q20,-10 40,0 t40,0" fill="none" stroke="#3a3a6a" strokeWidth={4} opacity={0.55} />
    </g>
  );
};

export const ChocoBox: React.FC<{ x: number; y: number; s?: number; open?: number }> = ({ x, y, s = 1, open = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-260,-60 L260,-60 L300,90 L-220,90 Z" fill="#c9925a" />
    <path d="M120,-60 L260,-60 L300,90 L160,90 Z" fill={sh("#c9925a")} />
    <path d="M-260,-60 L260,-60 L300,90 L-220,90 Z" fill="none" {...K} />
    <path d="M-220,90 L300,90 L300,170 L-220,170 Z" fill="#b07a46" {...K} />
    <path d="M-20,-60 L20,-60 L50,90 L10,90 Z" fill="#e8d6b8" opacity={0.8} />
    <Stamp x={180} y={8} s={0.42} rot={4} kind={0} />
    <Stamp x={88} y={14} s={0.42} rot={-5} kind={1} />
    <Stamp x={-60} y={10} s={0.4} rot={3} kind={2} />
    {open > 0 && <g opacity={open}>{[-170, -90, -10, 70, 150].map((cx, i) => <ellipse key={i} cx={cx + 30} cy={-80 - (i % 2) * 6} rx={34} ry={20} fill={["#5a2f22", "#7a3f2a", "#3a1f18"][i % 3]} {...K} />)}</g>}
  </g>
);

export const Bread: React.FC<{ x: number; y: number; s?: number; kind?: number }> = ({ x, y, s = 1, kind = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {kind === 0 ? <>
      <path d="M-90,30 C-100,-40 -40,-60 0,-60 C40,-60 100,-40 90,30 Z" fill="#d9954a" {...K} />
      <path d="M30,-56 C70,-48 98,-20 90,30 L40,30 Z" fill={sh("#d9954a", 0.82)} />
      <path d="M-40,-40 l14,28 M0,-48 l14,30 M40,-40 l14,28" stroke="#a8652a" strokeWidth={8} strokeLinecap="round" />
    </> : <>
      <ellipse rx={70} ry={42} fill="#e6a85a" {...K} />
      <path d="M-50,0 q50,-30 100,0" fill="none" stroke="#b5722a" strokeWidth={8} strokeLinecap="round" />
    </>}
  </g>
);

export const Calendar: React.FC<{ x: number; y: number; s?: number; crossed?: number; tilt?: number; color?: string }> = ({ x, y, s = 1, crossed = 0, tilt = 0, color = "#e36f4c" }) => (
  <g transform={`translate(${x},${y}) rotate(${tilt}) scale(${s})`}>
    <rect x={-160} y={-190} width={320} height={380} rx={10} fill="#fffaf2" {...K} />
    <rect x={-160} y={-190} width={320} height={90} rx={10} fill={color} {...K} />
    <circle cx={-90} cy={-190} r={10} fill={INK} /><circle cx={90} cy={-190} r={10} fill={INK} />
    {Array.from({ length: 30 }, (_, i) => {
      const cx = -130 + (i % 7) * 43, cy = -70 + Math.floor(i / 7) * 52;
      return <g key={i}><rect x={cx - 15} y={cy - 18} width={30} height={30} rx={4} fill="#efe6da" />{i < crossed && <path d={`M${cx - 14},${cy - 16} l28,26 M${cx + 14},${cy - 16} l-28,26`} stroke="#d9433a" strokeWidth={5} strokeLinecap="round" />}</g>;
    })}
  </g>
);

export const Notebook: React.FC<{ x: number; y: number; s?: number; children?: React.ReactNode }> = ({ x, y, s = 1, children }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-400} y={-520} width={800} height={1040} rx={18} fill="#fffdf6" {...K} />
    {Array.from({ length: 16 }, (_, i) => <line key={i} x1={-380} x2={380} y1={-400 + i * 60} y2={-400 + i * 60} stroke="#a9c4ea" strokeWidth={3} />)}
    <line x1={-300} x2={-300} y1={-520} y2={520} stroke="#f08a8a" strokeWidth={4} />
    {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={-360} cy={-460 + i * 115} r={14} fill="#d8cfc0" {...Kt(3)} />)}
    {children}
  </g>
);

export const Hand: React.FC<{ x: number; y: number; s?: number; t: string }> = ({ x, y, s = 1, t }) => (
  <text x={x} y={y} fontSize={70 * s} fontFamily="'Comic Sans MS','Chalkboard SE','DejaVu Sans',sans-serif" fontWeight={700} fill="#2b3a7a">{t}</text>
);
