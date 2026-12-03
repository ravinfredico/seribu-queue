// "The 4 A.M. Bell": sets. Each set draws in a 1080x1920 world (the frame at camera zoom 1). Pre-dawn blues come
// from a multiply tint over the day-coloured drawing, lamp light from screen-blended radial glows on top.
import React from "react";
import { INK, K, Kt, sh, Person, Head, Bell, BedClock, WallClock, Thought, Cat, Ghost, Ketupat, ChocoBox, Bread, Calendar, Notebook, Hand, LOOKS, Digits } from "./cast";

export type SetProps = { lf: number; t: number; mode?: string; W: (line: number, i: number) => number; len: number };
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ramp = (t: number, a: number, d = 6) => clamp((t - a) / d);
const popIn = (age: number) => (age < 0 ? 0 : age < 5 ? 1.25 * (age / 5) : age < 9 ? 1.25 - 0.25 * ((age - 5) / 4) : 1);
const blinkAt = (t: number, seed = 0) => ((t + seed * 37) % 71) < 4;

export const Tint: React.FC<{ color: string; glows?: { x: number; y: number; r: number; c?: string; o?: number }[] }> = ({ color, glows = [] }) => (
  <g>
    <rect x={-3000} y={-3000} width={7080} height={7920} fill={color} style={{ mixBlendMode: "multiply" }} />
    {glows.map((g, i) => <circle key={i} cx={g.x} cy={g.y} r={g.r} fill={`url(#glow-${g.c ?? "warm"})`} opacity={g.o ?? 1} style={{ mixBlendMode: "screen" }} />)}
  </g>
);
const Sky: React.FC<{ top: string; bot: string; id: string; y0?: number; y1?: number }> = ({ top, bot, id, y0 = -400, y1 = 1300 }) => (
  <g><defs><linearGradient id={id} x1={0} y1={y0} x2={0} y2={y1} gradientUnits="userSpaceOnUse"><stop offset={0} stopColor={top} /><stop offset={1} stopColor={bot} /></linearGradient></defs>
    <rect x={-1500} y={-1500} width={4080} height={4920} fill={`url(#${id})`} /></g>
);
const Stars: React.FC<{ n?: number; y1?: number; t: number }> = ({ n = 40, y1 = 700, t }) => (
  <g fill="#fff6d8">{Array.from({ length: n }, (_, i) => { const x = (i * 337) % 1500 - 200, y = (i * 211) % y1 - 300; const tw = 0.5 + 0.5 * Math.sin(t * 0.08 + i); return <circle key={i} cx={x} cy={y} r={2 + (i % 3) * 1.5} opacity={0.4 + 0.6 * tw} />; })}</g>
);
const Moon: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 70 }) => (
  <g><circle cx={x} cy={y} r={r * 2.6} fill="url(#glow-moon)" /><path d={`M${x},${y - r} A${r},${r} 0 1,0 ${x},${y + r} A${r * 0.75},${r} 0 1,1 ${x},${y - r} Z`} fill="#fff1b8" {...K} /></g>
);
const House: React.FC<{ x: number; y: number; w: number; h: number; c: string; roof: string; lit?: number[]; door?: boolean }> = ({ x, y, w, h, c, roof, lit = [], door = true }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={0} y={-h} width={w} height={h} fill={c} />
    <rect x={w * 0.72} y={-h} width={w * 0.28} height={h} fill={sh(c, 0.82)} />
    <rect x={0} y={-h} width={w} height={h} fill="none" {...K} />
    <path d={`M${-w * 0.08},${-h} L${w * 0.5},${-h - w * 0.42} L${w * 1.08},${-h} Z`} fill={roof} {...K} />
    <path d={`M${w * 0.5},${-h - w * 0.42} L${w * 1.08},${-h} L${w * 0.75},${-h} Z`} fill={sh(roof, 0.8)} />
    {[0, 1].map((i) => <g key={i}><rect x={w * (0.14 + i * 0.44)} y={-h * 0.82} width={w * 0.28} height={h * 0.26} fill={lit.includes(i) ? "#ffd27a" : "#2d3560"} {...K} /><line x1={w * (0.28 + i * 0.44)} x2={w * (0.28 + i * 0.44)} y1={-h * 0.82} y2={-h * 0.56} stroke={INK} strokeWidth={4} /></g>)}
    {door && <rect x={w * 0.38} y={-h * 0.38} width={w * 0.24} height={h * 0.38} fill={sh(roof, 0.7)} {...K} />}
  </g>
);
const Lamp: React.FC<{ x: number; y: number; h?: number }> = ({ x, y, h = 520 }) => (
  <g><rect x={x - 8} y={y - h} width={16} height={h} fill="#3a3352" {...K} /><path d={`M${x - 40},${y - h} h80 l-14,-44 h-52 z`} fill="#3a3352" {...K} /><circle cx={x} cy={y - h + 14} r={16} fill="#fff1b8" {...Kt(3)} /></g>
);
const Floor: React.FC<{ y: number; c: string }> = ({ y, c }) => <g><rect x={-1500} y={y} width={4080} height={2500} fill={c} /><line x1={-1500} x2={2580} y1={y} y2={y} {...K} /></g>;
const Wall: React.FC<{ c: string }> = ({ c }) => <rect x={-1500} y={-1500} width={4080} height={4900} fill={c} />;
const Window: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode; id: string; frame?: string }> = ({ x, y, w, h, children, id, frame = "#f2e6d4" }) => (
  <g>
    <defs><clipPath id={id}><rect x={x} y={y} width={w} height={h} /></clipPath></defs>
    <g clipPath={`url(#${id})`}>{children}</g>
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={frame} strokeWidth={22} />
    <rect x={x - 11} y={y - 11} width={w + 22} height={h + 22} fill="none" {...K} />
    <line x1={x + w / 2} x2={x + w / 2} y1={y} y2={y + h} stroke={frame} strokeWidth={14} />
    <line x1={x} x2={x + w} y1={y + h / 2} y2={y + h / 2} stroke={frame} strokeWidth={14} />
  </g>
);
const Skyline: React.FC<{ y: number; c: string; lit?: string; seed?: number; s?: number }> = ({ y, c, lit = "#ffd27a", seed = 1, s = 1 }) => (
  <g transform={`translate(0,${y}) scale(${s},${s})`}>
    {Array.from({ length: 16 }, (_, i) => {
      const w = 70 + ((i * 53 + seed * 17) % 60), h = 300 + ((i * 131 + seed * 41) % 520), x = -300 + i * 110;
      return <g key={i}><rect x={x} y={-h} width={w} height={h} fill={c} {...Kt(3)} />
        {Array.from({ length: Math.floor(h / 46) }, (_, j) => [0, 1, 2].map((k) => ((i + j * 3 + k * 7 + seed) % 4 === 0) ? <rect key={j + "-" + k} x={x + 10 + k * (w - 20) / 3} y={-h + 18 + j * 46} width={(w - 40) / 3} height={20} fill={lit} /> : null))}
      </g>;
    })}
  </g>
);

// ------------------------------------------------------------------ 0 the town
const Town: React.FC<SetProps> = ({ lf, t, W }) => {
  const bellF = W(0, 7);
  const walkers = ["walker1", "walker2", "walker3", "walker4", "guy", "lady"];
  return (
    <g>
      <Sky top="#1a2150" bot="#6d5f9a" id="sk0" /><Stars t={t} /><Moon x={860} y={260} />
      <Skyline y={1060} c="#2c2f63" seed={3} s={0.6} />
      <House x={-60} y={1180} w={300} h={330} c="#e8a25a" roof="#b54b4b" lit={[0]} />
      <House x={260} y={1180} w={260} h={390} c="#86b6d9" roof="#5b5fa8" lit={[1]} />
      <House x={540} y={1180} w={280} h={300} c="#f2d06b" roof="#c95c3c" lit={[0, 1]} />
      <House x={840} y={1180} w={300} h={360} c="#9fcf8a" roof="#4c7a5a" />
      <Lamp x={250} y={1250} /><Lamp x={830} y={1250} />
      <rect x={-1500} y={1180} width={4080} height={1600} fill="#8c86a8" /><line x1={-1500} x2={2580} y1={1180} y2={1180} {...K} />
      <rect x={-1500} y={1250} width={4080} height={1600} fill="#5e5a7c" /><line x1={-1500} x2={2580} y1={1250} y2={1250} {...K} />
      {walkers.map((k, i) => {
        const x = 110 + i * 175 + (i % 2 ? -1 : 1) * lf * 0.6;
        return <Person key={k} look={k} x={x} y={1560 + (i % 2) * 30} h={k === "walker4" ? 380 : 470} expr={lf > bellF - 2 + i * 7 ? (i % 2 ? "happy" : "shock") : "neutral"} flip={i % 2 === 1} bob={Math.abs(Math.sin((lf + i * 9) * 0.25)) * -10} blink={blinkAt(t, i)} look2={i % 2 ? -0.6 : 0.6} />;
      })}
      <Tint color="#9aa2dc" glows={[{ x: 250, y: 740, r: 380 }, { x: 830, y: 740, r: 380 }, { x: 860, y: 260, r: 300, c: "moon" }]} />
      {walkers.map((k, i) => { const age = lf - bellF + 2 - i * 7; const x = 110 + i * 175 + (i % 2 ? -1 : 1) * lf * 0.6; return age >= 0 ? <Bell key={k} x={x} y={1560 + (i % 2) * 30 - (k === "walker4" ? 470 : 580)} s={0.55} age={age} pop={popIn(age)} /> : null; })}
    </g>
  );
};

// ------------------------------------------------------------------ 1 the pop star
const Star: React.FC<SetProps> = ({ lf, t }) => (
  <g>
    <Wall c="#c98bd6" />
    {[[120, 300, -6], [700, 260, 5], [420, 180, 2]].map(([x, y, r], i) => <g key={i} transform={`translate(${x},${y}) rotate(${r})`}><rect width={240} height={320} fill={["#ffd166", "#06d6a0", "#ef476f"][i]} {...K} /><path d="M120,80 l22,50 54,4 -42,34 14,52 -48,-30 -48,30 14,-52 -42,-34 54,-4z" fill="#fff" {...Kt(4)} /></g>)}
    <Floor y={1300} c="#6b4a8a" />
    <rect x={60} y={980} width={960} height={420} rx={30} fill="#f4f1fb" {...K} />
    <rect x={40} y={760} width={70} height={640} rx={20} fill="#ff4f8b" {...K} />
    <Person look="star" x={540} y={1360} h={720} pose="ears" expr="tired" blink={false} bob={Math.sin(lf * 0.9) * 3} />
    <path d="M40,1130 Q540,1060 1040,1130 L1040,1420 L40,1420 Z" fill="#ff8fb3" {...K} />
    <path d="M700,1100 Q900,1110 1040,1130 L1040,1420 L760,1420 Z" fill={sh("#ff8fb3")} />
    <Tint color="#a7a3e0" glows={[{ x: 540, y: 600, r: 600, c: "gold", o: 0.5 }]} />
    {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2 + t * 0.01; const R = 330 + (i % 3) * 70; return <Bell key={i} x={540 + Math.cos(a) * R} y={620 + Math.sin(a) * R * 0.85} s={0.38 + (i % 3) * 0.06} age={(lf + i * 7) % 26} />; })}
  </g>
);

// ------------------------------------------------------------------ 2 the bus
const Bus: React.FC<SetProps> = ({ lf, t, W }) => {
  const bellF = W(2, 4) - W(2, 0) + 4, turn = W(2, 8) - W(2, 0) + 4, wed = W(2, 11) - W(2, 0) + 4;
  const turned = lf >= turn, married = lf >= wed;
  return (
    <g>
      <Wall c="#e6dccb" />
      <rect x={-200} y={380} width={1480} height={420} fill="#202650" />
      {Array.from({ length: 9 }, (_, i) => { const x = ((i * 260 - t * 9) % 2340 + 2340) % 2340 - 400; return <g key={i}><circle cx={x} cy={560 + (i % 3) * 40} r={30 + (i % 2) * 14} fill={["#ffd27a", "#ff9f6e", "#bfe7ff"][i % 3]} opacity={0.8} /></g>; })}
      <Skyline y={800} c="#2c2f63" seed={5} s={0.5} />
      {[0, 360, 720].map((x) => <rect key={x} x={x + 20} y={380} width={20} height={420} fill="#c9bfae" {...Kt(3)} />)}
      <rect x={-200} y={370} width={1480} height={440} fill="none" {...K} />
      <rect x={-200} y={240} width={1480} height={30} fill="#f2c14e" {...K} />
      <line x1={-200} x2={1280} y1={300} y2={300} stroke="#9a948a" strokeWidth={14} />
      <Floor y={1500} c="#7d7a8c" />
      {/* the guy behind */}
      <Person look="guy" x={740} y={1460} h={640} expr={married ? "happy" : turned ? "shock" : "neutral"} blink={blinkAt(t, 2)} look2={-0.5} extrasAdd={married ? [] : []} />
      <rect x={520} y={1080} width={460} height={130} rx={30} fill="#3f7fb8" {...K} />
      <rect x={520} y={1200} width={460} height={300} fill="#356ea3" {...K} />
      {/* the lady in front */}
      <Person look="lady" x={340} y={1600} h={640} flip={turned} expr={married ? "happy" : turned ? "smile" : "neutral"} look2={turned ? 0.7 : -0.3} blink={blinkAt(t, 5)} extrasAdd={married ? ["veil"] : []} />
      <rect x={100} y={1240} width={480} height={130} rx={30} fill="#3f7fb8" {...K} />
      <rect x={100} y={1360} width={480} height={400} fill="#356ea3" {...K} />
      <Tint color={married ? "#f0d8e8" : "#c6c4ec"} glows={[{ x: 540, y: 300, r: 500, o: 0.5 }]} />
      {lf >= bellF && <Bell x={340 - 0} y={830} s={0.6} age={lf - bellF} pop={popIn(lf - bellF)} />}
      {married && Array.from({ length: 26 }, (_, i) => { const a = lf - wed; return <rect key={i} x={(i * 97) % 1080} y={((i * 173) % 600) + a * (6 + (i % 4)) - 200} width={18} height={30} fill={["#ff7aa8", "#f2c14e", "#7fd1c7", "#fff"][i % 4]} transform={`rotate(${i * 40 + a * 8} ${(i * 97) % 1080} ${((i * 173) % 600) + a * 7 - 200})`} />; })}
      {married && <path transform={`translate(540,${760 - (lf - wed) * 2}) scale(${popIn(lf - wed) * 1.6})`} d="M0,22 C-30,0 -62,-8 -62,-34 C-62,-56 -34,-62 -16,-46 L0,-32 L16,-46 C34,-62 62,-56 62,-34 C62,-8 30,0 0,22 Z" fill="#ff5c8a" {...K} />}
    </g>
  );
};

// ------------------------------------------------------------------ 3 the mayor
const Mayor: React.FC<SetProps> = ({ lf, t, W }) => {
  const j0 = W(3, 5) - W(3, 0) + 4;
  const wins: [number, number][] = [];
  [[-60, 300, 330], [260, 260, 390], [540, 280, 300], [840, 300, 360]].forEach(([x, w, h]) => { wins.push([x + w * 0.28, 1180 - h * 0.69 - 70]); wins.push([x + w * 0.72, 1180 - h * 0.69 - 70]); });
  const crowd: [number, number, string][] = [[90, 1600, "walker1"], [250, 1640, "walker3"], [830, 1640, "walker2"], [990, 1600, "walker4"]];
  return (
    <g>
      <Sky top="#2a3470" bot="#e09aa0" id="sk3" /><Stars t={t} n={18} y1={500} />
      <House x={-60} y={1180} w={300} h={330} c="#f2d06b" roof="#c95c3c" lit={[0, 1]} />
      <House x={260} y={1180} w={260} h={390} c="#e8a25a" roof="#5b5fa8" lit={[0, 1]} />
      <House x={540} y={1180} w={280} h={300} c="#86b6d9" roof="#b54b4b" lit={[0, 1]} />
      <House x={840} y={1180} w={300} h={360} c="#e89aa8" roof="#4c7a5a" lit={[0, 1]} />
      <rect x={-1500} y={1180} width={4080} height={1600} fill="#9a8fa8" /><line x1={-1500} x2={2580} y1={1180} y2={1180} {...K} />
      {/* bunting */}
      <path d="M-100,700 Q540,820 1180,700" fill="none" {...Kt(4)} />
      {Array.from({ length: 14 }, (_, i) => { const x = -60 + i * 90, y = 712 + Math.sin((i / 13) * Math.PI) * 100; return <path key={i} d={`M${x - 28},${y} l56,0 l-28,48 z`} fill={["#ff5c8a", "#f2c14e", "#7fd1c7"][i % 3]} {...Kt(3)} />; })}
      {crowd.map(([x, y, k], i) => <Person key={k} look={k} x={x} y={y} h={430} pose={lf > j0 ? "cheer" : "down"} expr="happy" flip={x > 540} blink={blinkAt(t, i)} look2={x > 540 ? 0.6 : -0.6} />)}
      <Person look="mayor" x={540 + lf * 0.5} y={1700} h={780} pose="wave" expr="proud" bob={Math.abs(Math.sin(lf * 0.2)) * -12} lean={Math.sin(lf * 0.2) * 2} blink={blinkAt(t, 3)} />
      <Tint color="#c3bfe8" glows={[{ x: 540, y: 900, r: 700, o: 0.5 }]} />
      {wins.map(([x, y], i) => { const age = lf - j0 - (i % 4) * 3; return age >= 0 ? <Bell key={i} x={x} y={y} s={0.36} age={age % 24} pop={popIn(age)} /> : null; })}
      {crowd.map(([x, y], i) => { const age = lf - j0 - 2 - i * 3; return age >= 0 ? <Bell key={"c" + i} x={x} y={y - 520} s={0.4} age={age % 22} pop={popIn(age)} /> : null; })}
    </g>
  );
};

// ------------------------------------------------------------------ Raka's bedroom (lines 4-8, 14, 23, 37-39)
const RoomBg: React.FC<{ t: number; memory?: boolean }> = ({ t }) => (
  <g>
    <Wall c="#9fb7e0" />
    <rect x={-1500} y={1060} width={4080} height={20} fill="#7f97c4" />
    <Window x={330} y={300} w={460} h={520} id="rw">
      <Sky top="#141a44" bot="#45507f" id="skr" y0={300} y1={820} />
      <Stars t={t} n={20} y1={1100} />
      <Moon x={680} y={420} r={46} />
      <Skyline y={840} c="#232750" seed={7} s={0.45} />
    </Window>
    <g transform="translate(860,420) rotate(4)"><rect width={170} height={230} fill="#f2c14e" {...K} /><circle cx={85} cy={95} r={48} fill="#ff7a5a" {...Kt(4)} /><path d="M30,190 h110" {...Kt(6)} /></g>
    <Floor y={1480} c="#6c6aa0" />
    {/* bedside table + clock */}
    <rect x={40} y={1110} width={260} height={370} fill="#c98f5a" />
    <rect x={220} y={1110} width={80} height={370} fill={sh("#c98f5a")} />
    <rect x={40} y={1110} width={260} height={370} fill="none" {...K} />
    <rect x={70} y={1240} width={200} height={90} fill="none" {...Kt(4)} /><circle cx={170} cy={1285} r={9} fill={INK} />
  </g>
);
const Bed: React.FC<{ front?: boolean }> = ({ front }) => front ? (
  <g>
    <path d="M330,1210 Q700,1150 1100,1200 L1100,1480 L330,1480 Z" fill="#5d79b8" />
    <path d="M330,1210 Q700,1150 1100,1200 L1100,1260 Q700,1220 330,1270 Z" fill="#7fa6dd" />
    <path d="M820,1190 Q960,1190 1100,1200 L1100,1480 L880,1480 Z" fill={sh("#5d79b8")} />
    <path d="M330,1210 Q700,1150 1100,1200 L1100,1480 L330,1480 Z" fill="none" {...K} />
  </g>
) : (
  <g>
    <rect x={320} y={900} width={50} height={600} rx={14} fill="#8a5a3a" {...K} />
    <rect x={340} y={1160} width={780} height={160} fill="#e9e3f2" {...K} />
    <ellipse cx={500} cy={1150} rx={140} ry={60} fill="#fffaf0" {...K} />
  </g>
);
const Room: React.FC<SetProps> = ({ lf, t, mode = "sleep", W }) => {
  const lamp = mode === "intro" || mode === "alarm";
  const clockText = (() => {
    if (mode === "intro") return "8:15";
    if (mode === "sleep") return "3:59";
    if (mode === "clock") return lf < W(6, 1) - W(6, 0) + 3 ? "3:59" : "4:00";
    if (mode === "exact") return "4:00";
    if (mode === "alarm") return lf < (W(38, 0) - W(37, 0)) ? "9:30" : "4:00";
    if (mode === "alarmflip") return lf < 4 ? "3:59" : "4:00";
    return "4:00";
  })();
  const ringClock = mode === "clock" ? lf - (W(6, 1) - W(6, 0) + 3) : mode === "alarmflip" ? lf - 4 : -1;
  const shake = ringClock >= 0 && ringClock < 20 ? Math.sin(ringClock * 2.6) * 6 * (1 - ringClock / 20) : 0;
  const rakaHead = { x: 500, y: 1080 };
  return (
    <g>
      <RoomBg t={t} />
      <Bed />
      {mode === "intro" ? null
        : (mode === "sleep" || mode === "clock") ? <Head x={rakaHead.x} y={rakaHead.y} w={190} rot={-78} skin={LOOKS.raka.skin} hair={LOOKS.raka.hair} hairStyle="raka" expr={mode === "clock" && ringClock > 6 ? "shock" : "sleep"} />
        : (mode === "situp" || mode === "ghost" || mode === "nobell" || mode === "final" || mode === "alarm" || mode === "alarmflip") ?
          <Person look="rakaPj" x={560} y={1500} h={640} pose={mode === "alarm" ? "point" : mode === "final" ? "chest" : "down"} expr={mode === "final" ? "think" : mode === "nobell" ? "stare" : mode === "alarm" ? "neutral" : mode === "alarmflip" ? "neutral" : "shock"} look2={mode === "situp" ? 0.7 : mode === "alarm" ? 0.7 : -0.5} blink={mode === "alarm" && blinkAt(t)} flip={mode === "alarm"} noLegs />
        : null}
      <Bed front />
      {mode === "intro" && <Person look="raka" x={720} y={1640} h={720} pose="wave" expr="happy" blink={blinkAt(t)} bob={Math.sin(lf * 0.3) * 4} />}
      <g transform={`translate(${shake},0)`}><BedClock x={170} y={1020} s={0.6} text={clockText} /></g>
      {mode === "ghost" && <Ghost x={870} y={820 + Math.sin(lf * 0.12) * 20} s={0.9} wob={Math.sin(lf * 0.3)} />}
      <Tint color={lamp ? "#e2d2c8" : "#8890cc"} glows={[{ x: 170, y: 990, r: 260, c: "red", o: 0.7 }, { x: 560, y: 560, r: 420, c: "moon", o: 0.6 }, ...(lamp ? [{ x: 900, y: 300, r: 700 }] : [])]} />
      {mode === "sleep" && <Bell x={500} y={820} s={0.5} dim age={999} />}
      {mode === "clock" && ringClock >= 0 && <Bell x={500} y={820} s={0.6} age={ringClock} pop={popIn(ringClock)} />}
      {mode === "exact" && <Bell x={335} y={870} s={0.36} age={(lf + 10) % 40} />}
      {mode === "situp" && <Bell x={560} y={760} s={0.5} age={999} />}
      {mode === "ghost" && <Bell x={870} y={560 + Math.sin(lf * 0.12) * 20} s={0.45} age={lf % 30} />}
      {mode === "nobell" && <Bell x={560} y={740} s={0.85} ghost />}
      {mode === "nobell" && <path d="M470,740 L650,740" stroke="#ff8a8a" strokeWidth={0} />}
      {mode === "final" && <Thought x={830} y={620} s={0.9} tail={[-1, 1]} o={ramp(lf, W(39, 8) - W(39, 0) - 6, 8)}><Head w={150} skin={LOOKS.mama.skin} hair={LOOKS.mama.hair} hairStyle="pony" expr="smile" /></Thought>}
      {mode === "exact" && lf > W(7, 2) - W(7, 0) && <g transform="translate(165,800)" opacity={ramp(lf, W(7, 2) - W(7, 0), 4)}>
        <rect x={-120} y={-60} width={240} height={120} rx={14} fill="#120d18" {...K} />
        <Digits x={0} y={-2} s={0.55} text="4:01" color="#7a6a8a" off="rgba(0,0,0,0)" />
        <path d="M-110,-50 L110,50 M110,-50 L-110,50" stroke="#ff4f4f" strokeWidth={14} strokeLinecap="round" opacity={ramp(lf, W(7, 4) - W(7, 0), 3)} />
      </g>}
    </g>
  );
};

// ------------------------------------------------------------------ the suspect list
const List: React.FC<SetProps> = ({ lf, mode = "write", W, t }) => {
  const at = (l: number, i: number) => W(l, i) - W(mode === "write" ? 9 : 13, 0);
  const show1 = mode !== "write" || lf > at(9, 4), show2 = mode !== "write" || lf > at(9, 5) + 6, show3 = mode !== "write" || lf > at(9, 5) + 14;
  const strike = (k: number) => mode === "cats" ? (k === 0 ? 1 : ramp(lf, at(13, 1), 8)) : 0;
  return (
    <g>
      <Wall c="#2a2d5a" />
      <g transform="rotate(-4 540 900)">
        <Notebook x={540} y={960} s={1}>
          <text x={-260} y={-320} fontSize={96} fontFamily="'Comic Sans MS','Chalkboard SE','DejaVu Sans',sans-serif" fontWeight={900} fill="#d9433a">SUSPECTS</text>
          {show1 && <><Hand x={-260} y={-160} t="1. the baker" /><Bread x={260} y={-185} s={0.55} /></>}
          {show2 && <><Hand x={-260} y={-20} t="2. mosque cat" /><Cat x={290} y={20} s={0.32} /></>}
          {show3 && <><Hand x={-260} y={120} t="3. a ghost??" /><Ghost x={260} y={140} s={0.28} /></>}
          {[0, 1].map((k) => strike(k) > 0 && <path key={k} d={`M-280,${-180 + k * 140} l${640 * strike(k)},${-10 * strike(k)}`} stroke="#d9433a" strokeWidth={14} strokeLinecap="round" />)}
        </Notebook>
        <g transform={`translate(${700 + Math.sin(t * 0.3) * 6},${(mode === "write" ? -100 : 0) + 900}) rotate(30)`}><rect x={-16} y={-260} width={32} height={260} fill="#f2c14e" {...K} /><path d="M-16,0 L0,40 L16,0 Z" fill="#e8c9a0" {...K} /></g>
      </g>
      <Tint color="#6870b0" glows={[{ x: 520, y: 880, r: 640, o: 1 }, { x: 520, y: 880, r: 400, o: 0.6 }]} />
    </g>
  );
};

// ------------------------------------------------------------------ the bakery at 3 a.m.
const Bakery: React.FC<SetProps> = ({ lf, t, mode = "knead", W }) => {
  const b0 = W(11, 2) - W(11, 0) + 3;
  const proud = mode === "proud";
  return (
    <g>
      <Wall c="#e9c49a" />
      <path d="M-200,640 L1280,640" stroke="#c99a6a" strokeWidth={10} />
      <WallClock x={540} y={420} r={100} h={3} m={0} rim="#4c7a5a" />
      {/* oven */}
      <g transform="translate(700,700)">
        <rect x={0} y={0} width={420} height={700} fill="#b5603c" {...K} />
        <rect x={300} y={0} width={120} height={700} fill={sh("#b5603c")} />
        <path d="M60,260 Q210,120 360,260 L360,420 L60,420 Z" fill="#ff9a3a" {...K} />
        <path d="M110,420 q30,-90 60,0 q30,-120 70,0 q30,-80 60,0 z" fill="#ffd166" />
        <rect x={0} y={0} width={420} height={700} fill="none" {...K} />
      </g>
      {/* shelves */}
      {[560, 760].map((y, r) => <g key={y}><rect x={-60} y={y} width={620} height={24} fill="#8a5a3a" {...K} />{[40, 180, 320, 460].map((x, i) => <Bread key={x} x={x} y={y - 40} s={0.8} kind={(i + r) % 2} />)}</g>)}
      <Floor y={1460} c="#a8724a" />
      <Person look="baker" x={proud ? 360 : 400} y={1720} h={820} pose={proud ? "hips" : "knead"} expr={proud ? "proud" : "tired"} bob={proud ? 0 : Math.abs(Math.sin(lf * 0.35)) * 12} blink={blinkAt(t, 4)} look2={proud ? 0.3 : 0} />
      <rect x={-100} y={1300} width={900} height={60} fill="#d9a46a" {...K} />
      <rect x={-60} y={1360} width={820} height={300} fill="#b07a46" {...K} />
      {!proud && <ellipse cx={400 + Math.sin(lf * 0.35) * 10} cy={1280} rx={130} ry={44} fill="#fbf1dd" {...K} />}
      <Tint color="#d8c8d8" glows={[{ x: 910, y: 1050, r: 520, o: 0.9 }, { x: 540, y: 420, r: 300, o: 0.4 }]} />
      {proud && [[40, 520], [180, 520], [320, 520], [460, 520], [40, 720], [180, 720], [320, 720], [460, 720]].map(([x, y], i) => { const a = lf - b0 - i * 2; return a >= 0 ? <Bell key={i} x={x} y={y - 80} s={0.3} age={a % 24} pop={popIn(a)} /> : null; })}
    </g>
  );
};

// ------------------------------------------------------------------ the mosque wall
const Mosque: React.FC<SetProps> = ({ lf, t }) => (
  <g>
    <Sky top="#1e2a66" bot="#f0a890" id="skm" y0={-200} y1={1200} /><Stars t={t} n={16} y1={500} />
    <g fill="#e8e0f0">
      <rect x={480} y={240} width={70} height={700} {...K} /><path d="M465,240 L515,120 L565,240 Z" fill="#7fc0b0" {...K} />
      <path d="M560,900 Q560,560 800,520 Q1040,560 1040,900 Z" fill="#7fc0b0" {...K} />
      <path d="M800,520 l0,-80" {...Kt(6)} /><circle cx={800} cy={430} r={14} fill="#f2c14e" {...Kt(3)} />
    </g>
    <rect x={-200} y={900} width={1480} height={340} fill="#e8d6c0" />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-200 + i * 130} y={900 + (i % 2) * 85} width={130} height={85} fill="none" stroke="#c4ab8f" strokeWidth={4} />)}
    <rect x={-200} y={880} width={1480} height={40} fill="#f4ead8" {...K} />
    <line x1={-200} x2={1280} y1={1240} y2={1240} {...K} />
    <Cat x={640} y={880} s={1.2} stare={1 + Math.min(1, lf / 40) * 0.0} />
    <Floor y={1240} c="#8a8aa8" />
    <Person look="raka" x={240} y={1760} h={560} expr="stare" look2={0.8} blink={false} />
    <Tint color="#c8c4ec" glows={[{ x: 540, y: 1100, r: 700, c: "dawn", o: 0.6 }]} />
  </g>
);

// ------------------------------------------------------------------ Grandma's kitchen
const Kitchen: React.FC<SetProps> = ({ lf, t, mode = "stir", W }) => {
  const glowFast = mode === "reveal" ? 0.6 + 0.4 * Math.sin(lf * 0.2) : 0;
  const eating = mode === "stamps" && lf > W(21, 7) - W(21, 0);
  const frozen = mode === "remember";
  return (
    <g>
      <Wall c="#f0d9a8" />
      <rect x={-1500} y={1000} width={4080} height={480} fill="#9fd0c0" />
      {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-400 + i * 70} y={1000} width={70} height={70} fill="none" stroke="#86b8a8" strokeWidth={3} />)}
      <WallClock x={370} y={470} r={130} h={4} m={0} rim="#4c7aa8" />
      <WallClock x={720} y={470} r={130} h={5} m={0} rim="#e36f4c" sticker glow={glowFast} />
      <Window x={-260} y={300} w={300} h={420} id="kw"><Sky top="#1c2560" bot="#6a6aa8" id="skk" y0={300} y1={720} /><Moon x={-100} y={420} r={36} /></Window>
      {/* stove + pot */}
      <rect x={820} y={1060} width={500} height={420} fill="#5a6a8a" {...K} />
      <path d="M860,1050 h360 l-20,-200 h-320 z" fill="#c4c9d6" {...K} />
      <path d="M1100,1050 h120 l-20,-200 h-90 z" fill={sh("#c4c9d6")} />
      {[0, 1, 2].map((i) => <path key={i} d={`M${950 + i * 70},820 q-30,-60 0,-120 q30,-60 0,-120`} fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" opacity={0.5 + 0.3 * Math.sin(t * 0.15 + i)} transform={`translate(${Math.sin(t * 0.1 + i) * 10},${-((t * 2 + i * 40) % 80)})`} />)}
      <Floor y={1480} c="#c48a5a" />
      {(mode === "stir" || mode === "says" || mode === "clocks") && <Person look="grandma" x={mode === "says" ? 500 : 860} y={1740} h={760} pose={mode === "says" ? "pointUp" : "stir"} expr={mode === "stir" ? "laugh" : "smile"} bob={mode === "stir" ? Math.sin(lf * 0.4) * 6 : 0} blink={blinkAt(t, 6)} look2={mode === "says" ? 0.5 : -0.3} flip={false} />}
      {(mode === "box" || mode === "stamps" || mode === "remember") && <Person look="raka" x={190} y={1760} h={780} pose={eating || frozen ? "chest" : "hold"} expr={frozen ? "shock" : eating ? "happy" : "happy"} look2={frozen ? 0 : 0.4} blink={blinkAt(t, 1) && !frozen} />}
      {/* table */}
      <rect x={-200} y={1300} width={760} height={50} fill="#d98f4a" {...K} />
      <rect x={-200} y={1350} width={760} height={330} fill="#b5703a" {...K} />
      {(mode === "box" || mode === "stamps" || mode === "remember" || mode === "stir") && <ChocoBox x={520} y={1190} s={0.75} open={mode === "box" ? 0 : 1} />}
      {eating && <ellipse cx={205} cy={1182} rx={28} ry={16} fill="#5a2f22" {...K} transform={`translate(0,${Math.sin(lf * 0.6) * 4})`} />}
      <Tint color={frozen ? "#d8c8e0" : "#e8dccf"} glows={[{ x: 540, y: 200, r: 650, o: 0.9 }, { x: 1000, y: 900, r: 400, o: 0.5 }]} />
    </g>
  );
};

// ------------------------------------------------------------------ last Lebaran (memory)
const Lebaran: React.FC<SetProps> = ({ lf, t, mode = "wide" }) => {
  if (mode === "mat") return (
    <g>
      <rect x={-1500} y={-1500} width={4080} height={4920} fill="#c88a5a" />
      {Array.from({ length: 30 }, (_, i) => <line key={i} x1={-500} x2={1600} y1={-200 + i * 90} y2={-200 + i * 90} stroke="#b07a46" strokeWidth={6} />)}
      {/* the mat */}
      <rect x={60} y={280} width={960} height={1340} rx={20} fill="#e8c46a" {...K} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={60} x2={1020} y1={330 + i * 110} y2={330 + i * 110} stroke="#c9a04a" strokeWidth={8} />)}
      {Array.from({ length: 8 }, (_, i) => <line key={i} x1={120 + i * 120} x2={120 + i * 120} y1={280} y2={1620} stroke="#d9b45a" strokeWidth={4} />)}
      {/* pillows + two sleepers, seen from above */}
      <ellipse cx={360} cy={520} rx={150} ry={80} fill="#fffaf0" {...K} /><ellipse cx={720} cy={520} rx={150} ry={80} fill="#fffaf0" {...K} />
      <Head x={360} y={520} w={170} skin={LOOKS.raka.skin} hair={LOOKS.raka.hair} hairStyle="raka" expr={lf > 40 ? "smile" : "neutral"} look={0.8} blink={blinkAt(t, 2)} rot={8} />
      <Head x={720} y={520} w={180} skin={LOOKS.mama.skin} hair={LOOKS.mama.hair} hairStyle="pony" expr="sleep" rot={-10} />
      <path d="M180,640 Q540,600 900,640 L920,1300 Q540,1340 160,1300 Z" fill="#d6577a" {...K} />
      <path d="M180,640 Q540,600 900,640 L905,760 Q540,720 175,760 Z" fill="#f08ba5" {...K} />
      {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={250 + (i % 5) * 150} cy={880 + Math.floor(i / 5) * 220} r={26} fill="#f2c14e" opacity={0.8} />)}
      <path d="M560,700 Q620,1000 920,1300 L540,1330 Z" fill={sh("#d6577a", 0.9)} opacity={0.6} />
      {/* the small clock on the floor, 4:00 */}
      <BedClock x={880} y={250} s={0.5} text="4:00" />
      <Ketupat x={170} y={300} s={0.8} sway={Math.sin(t * 0.05) * 5} />
      <Tint color="#f0d8c0" glows={[{ x: 540, y: 400, r: 800, o: 0.6 }]} />
      <Bell x={360} y={330} s={0.45} ghost />
    </g>
  );
  const home = mode === "home";
  return (
    <g>
      <Wall c="#f2c98a" />
      {/* garland of ketupat + paper stars */}
      <path d="M-100,260 Q540,420 1180,260" fill="none" {...Kt(4)} />
      {[80, 300, 540, 780, 1000].map((x, i) => <Ketupat key={x} x={x} y={400 + Math.sin((x / 1080) * Math.PI) * 90} s={0.75} sway={Math.sin(t * 0.06 + i) * 6} />)}
      {/* door + suitcase */}
      <rect x={820} y={640} width={260} height={840} fill="#a8653a" {...K} />
      <circle cx={850} cy={1080} r={12} fill="#f2c14e" {...Kt(3)} />
      <Floor y={1480} c="#b98a5a" />
      <rect x={-200} y={1420} width={1480} height={200} fill="#e8c46a" {...K} />
      {home ? <>
        <g transform="translate(860,1480)"><rect x={-110} y={-260} width={220} height={260} rx={20} fill="#6aa3e0" {...K} /><rect x={30} y={-260} width={80} height={260} rx={10} fill={sh("#6aa3e0")} /><path d="M-40,-260 v-50 h80 v50" fill="none" {...Kt(8)} /></g>
        <Person look="mamaHome" x={560} y={1640} h={800} pose="hold" expr="laugh" blink={blinkAt(t, 3)} />
        <Person look="raka" x={400} y={1700} h={560} pose="up" expr="laugh" />
      </> : <>
        <Person look="grandma" x={220} y={1660} h={720} pose="down" expr="happy" blink={blinkAt(t, 1)} look2={0.4} />
        <Person look="mamaHome" x={560} y={1640} h={800} pose="wave" expr="happy" blink={blinkAt(t, 5)} />
        <Person look="raka" x={820} y={1720} h={580} pose="cheer" expr="laugh" />
        {/* plates of food on the mat */}
        {[300, 540, 760].map((x) => <g key={x}><ellipse cx={x} cy={1560} rx={90} ry={30} fill="#fffaf0" {...K} /><Ketupat x={x} y={1530} s={0.35} /></g>)}
      </>}
      <Tint color="#f6e0c8" glows={[{ x: 540, y: 300, r: 800, o: 0.6 }]} />
    </g>
  );
};

// ------------------------------------------------------------------ Hong Kong, before dawn
const HK: React.FC<SetProps> = ({ t }) => (
  <g>
    <Sky top="#18204e" bot="#e8a0a0" id="skh" y0={-300} y1={1150} /><Stars t={t} n={20} y1={400} />
    <path d="M-300,900 Q100,560 420,760 Q700,520 1100,720 L1400,900 Z" fill="#3a3f78" {...K} />
    <Skyline y={1120} c="#2c3168" seed={11} s={1} />
    <Skyline y={1160} c="#41477e" seed={4} s={0.8} lit="#ffe39a" />
    <rect x={-1500} y={1160} width={4080} height={1000} fill="#2a3a78" /><line x1={-1500} x2={2580} y1={1160} y2={1160} {...K} />
    {Array.from({ length: 14 }, (_, i) => <rect key={i} x={((i * 151) % 1300) - 100 + Math.sin(t * 0.05 + i) * 10} y={1200 + (i % 5) * 40} width={60 + (i % 3) * 30} height={6} fill="#ffd27a" opacity={0.6} />)}
    <g transform={`translate(${300 + t * 0.4},1290)`}>
      <path d="M-160,0 L160,0 L120,60 L-120,60 Z" fill="#7a4a2a" {...K} />
      <path d="M-40,-10 L-40,-260 Q40,-220 60,-150 Q40,-80 70,-10 Z" fill="#d9584a" {...K} />
      <path d="M60,-10 L60,-180 Q120,-150 130,-100 Q115,-50 140,-10 Z" fill="#c94a3a" {...K} />
      {[-200, -150, -100, -50].map((y) => <line key={y} x1={-40} x2={60} y1={y} y2={y + 10} stroke="#8a2f22" strokeWidth={4} />)}
    </g>
    <Tint color="#c8c4ec" glows={[{ x: 540, y: 1100, r: 700, c: "dawn", o: 0.5 }]} />
  </g>
);

// ------------------------------------------------------------------ Mama's tiny room in Hong Kong
const HKRoom: React.FC<SetProps> = ({ lf, t, mode = "alarm", W }) => {
  const ringAt = mode === "final" ? W(40, 5) - W(40, 0) + 2 : -1;
  const thinkMe = mode === "think" ? W(35, 7) - W(35, 0) : -1;
  const phone = mode === "alarm" || mode === "final";
  return (
    <g>
      <Wall c="#bfc6e0" />
      <Window x={620} y={300} w={360} h={440} id="hkw"><Sky top="#18204e" bot="#c88aa0" id="skhw" y0={300} y1={740} /><Skyline y={760} c="#2c3168" seed={9} s={0.55} /></Window>
      <g transform="translate(140,360) rotate(-3)"><rect width={200} height={150} fill="#fff" {...K} /><rect x={14} y={14} width={172} height={122} fill="#9fd0e8" /><Head x={100} y={80} w={70} skin={LOOKS.raka.skin} hair={LOOKS.raka.hair} hairStyle="raka" expr="happy" /></g>
      <Floor y={1460} c="#8a86a8" />
      {/* bunk */}
      <rect x={-40} y={640} width={40} height={860} fill="#7a7f9a" {...K} />
      <rect x={-60} y={1160} width={820} height={140} fill="#e9e3f2" {...K} />
      <rect x={-60} y={1290} width={820} height={40} fill="#7a7f9a" {...K} />
      {mode !== "think" ? <Person look="mama" x={420} y={1420} h={760} pose={mode === "final" && lf > ringAt ? "chest" : "down"} expr={mode === "final" ? (lf > ringAt ? "happy" : "smile") : lf > 20 ? "smile" : "tired"} look2={phone ? 0.3 : 0} blink={blinkAt(t, 2)} noLegs />
        : <Person look="mama" x={420} y={1420} h={760} pose="chest" expr="think" noLegs />}
      <path d="M-60,1240 Q350,1200 760,1240 L760,1330 L-60,1330 Z" fill="#8ec5d6" {...K} />
      <Tint color="#9ea6dc" glows={[{ x: 780, y: 1080, r: 260, c: "phone", o: phone ? 0.55 : 0.15 }, { x: 800, y: 520, r: 380, c: "dawn", o: 0.6 }]} />
      {phone && <g transform={`translate(${790 + (lf % 6 < 3 && (mode === "alarm" || lf < 30) ? 5 : 0)},1110) rotate(-4)`}><rect x={-80} y={-130} width={160} height={260} rx={22} fill="#2a2440" {...K} /><rect x={-66} y={-110} width={132} height={210} rx={6} fill="#bfe7ff" /><Digits x={0} y={-30} s={0.42} text="5:00" color="#1f3a6a" off="rgba(0,0,0,0)" />{(mode === "alarm" || lf < 30) && <g fill="none" stroke="#fff3b0" strokeWidth={8} strokeLinecap="round"><path d="M-105,-60 q-20,40 0,80" /><path d="M105,-60 q20,40 0,80" /></g>}</g>}
      {mode === "think" && <Thought x={760} y={560} s={0.9} o={ramp(lf, 8, 8)}><Head w={150} skin={LOOKS.raka.skin} hair={LOOKS.raka.hair} hairStyle="raka" expr="sleep" /></Thought>}
      {mode === "think" && thinkMe > 0 && lf >= thinkMe && <Bell x={760} y={410} s={0.3} age={lf - thinkMe} pop={popIn(lf - thinkMe)} />}
      {mode === "final" && lf >= ringAt && <Bell x={420} y={480} s={0.7} age={lf - ringAt} pop={popIn(lf - ringAt)} />}
    </g>
  );
};

// ------------------------------------------------------------------ split: her 5:00, my 4:00
const Split: React.FC<SetProps> = ({ lf, t }) => (
  <g>
    <defs><clipPath id="sp1"><rect x={-500} y={-500} width={2080} height={1455} /></clipPath><clipPath id="sp2"><rect x={-500} y={965} width={2080} height={2000} /></clipPath></defs>
    <g clipPath="url(#sp1)">
      <rect x={-500} y={-500} width={2080} height={1500} fill="#2a2f5e" />
      <Skyline y={960} c="#363c74" seed={2} s={0.7} />
      <g transform="translate(540,560) rotate(-8)">
        <rect x={-150} y={-280} width={300} height={560} rx={36} fill="#2a2440" {...K} />
        <rect x={-126} y={-240} width={252} height={460} rx={10} fill="#bfe7ff" />
        <Digits x={0} y={-40} s={0.75} text="5:00" color="#1f3a6a" off="rgba(0,0,0,0)" />
        <path d={`M-60,120 q60,-${30 + (lf % 8) * 2} 120,0`} fill="none" stroke="#1f3a6a" strokeWidth={10} strokeLinecap="round" />
      </g>
      <text x={540} y={150} textAnchor="middle" fontSize={64} fontWeight={900} fontFamily="'Arial Black',sans-serif" fill="#ffd27a" stroke={INK} strokeWidth={4} paintOrder="stroke">HONG KONG</text>
    </g>
    <g clipPath="url(#sp2)">
      <rect x={-500} y={960} width={2080} height={2000} fill="#4a4f8a" />
      <BedClock x={540} y={1350} s={1.2} text="4:00" />
      <Bell x={540} y={1100} s={0.45} age={lf % 30} />
    </g>
    <rect x={-500} y={950} width={2080} height={20} fill="#fff6d8" {...K} />
    <Tint color="#e0dcf4" />
    {t < 0 && null}
  </g>
);

// ------------------------------------------------------------------ her work: a kitchen and a living room that are not hers
const Work: React.FC<SetProps> = ({ lf, t, mode = "breakfast" }) => (
  <g>
    <Wall c={mode === "breakfast" ? "#dfe6ee" : "#e6dff0"} />
    {mode === "breakfast" ? <>
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-60 + i * 300} y={300} width={260} height={300} fill="#f6f8fb" {...K} />)}
      <rect x={-200} y={980} width={1480} height={60} fill="#a9b4c4" {...K} />
      <rect x={-200} y={1040} width={1480} height={500} fill="#e9eef4" {...K} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-40 + i * 300} y={1080} width={240} height={400} fill="none" {...Kt(4)} />)}
      <g transform="translate(820,950)"><ellipse rx={120} ry={30} fill="#3a3352" {...K} /><rect x={110} y={-14} width={160} height={24} rx={10} fill="#3a3352" {...K} /><ellipse cx={-20} cy={-12} rx={40} ry={14} fill="#fff" /><circle cx={-20} cy={-14} r={12} fill="#f2c14e" /></g>
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${120 + i * 150},960)`}><ellipse rx={60} ry={18} fill="#fff" {...K} /></g>)}
    </> : <>
      <rect x={-100} y={760} width={1280} height={40} fill="#c9a0d8" {...K} />
      <path d="M40,1300 h700 v-260 q0,-60 -60,-60 h-580 q-60,0 -60,60 z" fill="#7a6aa8" {...K} />
      <rect x={760} y={360} width={220} height={300} fill="#ffd27a" {...K} />
      <g transform="translate(860,1480)"><path d="M-80,0 h160 l-20,-160 h-120 z" fill="#5fa8d0" {...K} /></g>
    </>}
    <Floor y={1480} c={mode === "breakfast" ? "#c4c9d6" : "#b0a0c0"} />
    <Person look="mama" x={mode === "breakfast" ? 420 : 520} y={1760} h={820} pose={mode === "breakfast" ? "phone" : "mop"} expr="smile" look2={mode === "breakfast" ? 0.2 : -0.3} blink={blinkAt(t, 7)} />
    {mode === "clean" && <path d={`M${560},${1000} L${600 + Math.sin(lf * 0.2) * 4},${1740}`} stroke="#9a6a3a" strokeWidth={16} strokeLinecap="round" />}
    {mode === "clean" && <path d="M540,1740 h140 l10,40 h-160 z" fill="#e9e3dc" {...K} />}
    <Tint color="#8a92cc" glows={[{ x: 450, y: 900, r: 200, c: "phone", o: mode === "breakfast" ? 0.3 : 0.1 }]} />
  </g>
);

// ------------------------------------------------------------------ three years of mornings
const Years: React.FC<SetProps> = ({ lf, t }) => (
  <g>
    <Wall c="#f0d9a8" />
    {[0, 1, 2].map((i) => { const a = lf - 6 - i * 12; const s = popIn(a); return a >= 0 ? <g key={i} transform={`translate(${220 + i * 320},${700 + (i % 2) * 60}) scale(${s})`}><Calendar x={0} y={0} s={0.85} crossed={30} tilt={(i - 1) * 5} color={["#e36f4c", "#4c7aa8", "#4c7a5a"][i]} /></g> : null; })}
    {[0, 1, 2, 3, 4, 5].map((i) => <g key={i} opacity={ramp(lf, 4 + i * 4, 4)}><ChocoBox x={540 + (i % 2 ? 20 : -20)} y={1420 - i * 70} s={0.6} open={0} /></g>)}
    <Floor y={1480} c="#c48a5a" />
    <Tint color="#e8dccf" glows={[{ x: 540, y: 300, r: 700, o: 0.8 }]} />
    {t < 0 && null}
  </g>
);

export const SETS: Record<string, React.FC<SetProps>> = { town: Town, star: Star, bus: Bus, mayor: Mayor, room: Room, list: List, bakery: Bakery, mosque: Mosque, kitchen: Kitchen, lebaran: Lebaran, hk: HK, hkroom: HKRoom, split: Split, work: Work, years: Years };

export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="bellglow"><stop offset={0} stopColor="#fff2a8" stopOpacity={0.95} /><stop offset={0.5} stopColor="#ffd25a" stopOpacity={0.35} /><stop offset={1} stopColor="#ffd25a" stopOpacity={0} /></radialGradient>
    <radialGradient id="glow-warm"><stop offset={0} stopColor="#ffb35a" stopOpacity={0.75} /><stop offset={1} stopColor="#ffb35a" stopOpacity={0} /></radialGradient>
    <radialGradient id="glow-gold"><stop offset={0} stopColor="#ffd25a" stopOpacity={0.7} /><stop offset={1} stopColor="#ffd25a" stopOpacity={0} /></radialGradient>
    <radialGradient id="glow-moon"><stop offset={0} stopColor="#bcd0ff" stopOpacity={0.55} /><stop offset={1} stopColor="#bcd0ff" stopOpacity={0} /></radialGradient>
    <radialGradient id="glow-red"><stop offset={0} stopColor="#ff6a5a" stopOpacity={0.6} /><stop offset={1} stopColor="#ff6a5a" stopOpacity={0} /></radialGradient>
    <radialGradient id="glow-phone"><stop offset={0} stopColor="#a8dcff" stopOpacity={0.85} /><stop offset={1} stopColor="#a8dcff" stopOpacity={0} /></radialGradient>
    <radialGradient id="glow-dawn"><stop offset={0} stopColor="#ffb0a0" stopOpacity={0.6} /><stop offset={1} stopColor="#ffb0a0" stopOpacity={0} /></radialGradient>
  </defs>
);
