// Motion QA for the toy motion test (in-this-town section 0 item 18): motionPops over every frame, sampling the values
// the viewer actually sees (body position with bob and hop, yaw, sway, lean, tilt, head turn and nod, both arm angles,
// squash), not the raw control parameters. Arm angles mirror figures.ts Figure.pose.
import { rakaAt, TOYMOTION_FRAMES } from "./motion";
import { motionPops } from "../../lib/smoothMotion";
import type { Pose } from "../cats/figures";
const A: Record<string, [number, number]> = { down: [0.12, 0.12], wave: [0.15, 2.4], up: [2.05, 2.05], out: [0.75, 0.75], hold: [0.45, 0.2], palms: [0.55, 0.55] };
const arm = (p: Pose, ph: number, amp: number) => {
  const rot = (a: string) => { const [l, r] = A[a]; const fw = a === "palms" || a === "out" ? -0.7 : a === "hold" ? -0.5 : 0; const sw = ph * 0.35 * amp; return [sw || fw, -l, -sw || (a === "hold" ? 0 : fw), r + (a === "wave" ? 0.35 * Math.sin((p.wave ?? 0) * Math.PI * 2) : 0)]; };
  const r0 = rot(p.arms ?? "down"), r1 = p.arms2 ? rot(p.arms2) : r0, k = p.armsK ?? 0; return r0.map((v, i) => v + (r1[i] - v) * k);
};
const pops = motionPops((f) => {
  const r = rakaAt(f), p = r.pose, amp = p.gait ?? 0, ph = Math.sin(((p.step ?? 0) / 4) * Math.PI * 2), a = arm(p, ph, amp);
  return { x: r.x, z: r.z, y: ph * ph * 0.05 * amp + (p.hop ?? 0), yaw: r.yaw, sway: ph * 0.07 * amp, lean: p.lean ?? 0, tilt: ((p.tilt ?? 0) * Math.PI) / 180, look: (p.look ?? 0) * 0.45, nod: (p.nod ?? 0) * 0.3, armLx: a[0], armLz: a[1], armRx: a[2], armRz: a[3], squash: p.squash ?? 0 };
}, 0, TOYMOTION_FRAMES - 1, [], { squash: 0.3, armLx: 0.3, armLz: 0.3, armRx: 0.3, armRz: 0.3 });
console.log(JSON.stringify({ frames: TOYMOTION_FRAMES, pops }));
