import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
export const BoxTest: React.FC = () => { const f = useCurrentFrame(); return (
  <AbsoluteFill style={{ background: "#fff" }}><ThreeCanvas width={1080} height={1920} camera={{ fov: 40, position: [0, 0, 6] }}>
    <ambientLight intensity={1} /><directionalLight position={[2, 3, 4]} />
    <mesh rotation={[f / 20, f / 30, 0]}><boxGeometry args={[2, 2, 2]} /><meshStandardMaterial color="hotpink" /></mesh>
  </ThreeCanvas></AbsoluteFill>); };
