// Motion timeline of the toy motion test: a pure function of the frame, no three.js, so QA can run it in node.
import type { Pose } from "../cats/figures";
import { poseAt, keyBlend, walkAt, turnTo, hopAt, idle, smoother, PoseKey } from "../../lib/smoothMotion";

export const TOYMOTION_FRAMES = 150;
export const FPS = 30;

// ---------------- the timeline (all motion keyed here) ----------------
const WALK = { f0: 0, f1: 60, from: [-1.5, 0, 0.3] as [number, number, number], to: [0, 0, 0] as [number, number, number], stride: 0.5, ramp: 10 };
const TURN0 = 38, TURN1 = 68;   // turn to the camera over 30 frames, overlapping the last steps
export const HOP = 112;                // hop take-off
type K = Pose & { arms: NonNullable<Pose["arms"]> };
const KEYS: PoseKey<K>[] = [
  { f: 0, pose: { expr: "happy", arms: "down", look: 0, lean: 0.04 } },
  { f: 46, pose: { expr: "happy", arms: "down", look: 0.35, lean: 0 }, blend: 12 },        // glances at the lens as he arrives
  { f: 60, pose: { expr: "grin", arms: "wave", look: 0, tilt: 6, lean: -0.04 }, blend: 16 }, // raises a hand and waves
  { f: 82, pose: { expr: "grin", arms: "down", look: 0, tilt: 0, lean: 0 }, blend: 14 },
  { f: 98, pose: { expr: "shock", arms: "up", look: 0, nod: -0.2 }, blend: 12 },           // arms up for the hop
  { f: 126, pose: { expr: "proud", arms: "out", look: -0.15, nod: 0.1, tilt: -4 }, blend: 12 },
  { f: 139, pose: { expr: "happy", arms: "down", look: 0.1, nod: 0, tilt: 0 }, blend: 11 },
];
const BLINKS = [34, 90, 144];
const lid = (f: number) => { for (const b of BLINKS) { const k = f - b; if (k >= 0 && k < 4) return [0.5, 1, 1, 0.5][k]; } return 0; };

/** Raka's full transform and pose at frame f: a pure function of the frame */
export const rakaAt = (f: number) => {
  const w = walkAt(WALK, f), h = hopAt(f, HOP, 12, 0.32), id = idle(f, 3, FPS);
  const p = poseAt(KEYS, f), kb = keyBlend(KEYS, f);
  const yaw = turnTo(w.yaw, 0, smoother((f - TURN0) / (TURN1 - TURN0)));
  const still = 1 - w.amp;
  const pose: Pose = {
    ...p, arms: kb.a.arms, arms2: kb.b.arms, armsK: kb.u,
    step: w.step, gait: w.amp, wave: f / 15,
    hop: h.y, squash: (p.squash ?? 0) + h.squash, breathe: id.breathe * still,
    tilt: (p.tilt ?? 0) + id.tilt * still, look: (p.look ?? 0) + id.look * still, blink: lid(f),
  };
  return { x: w.x, y: w.y, z: w.z, yaw, pose };
};

