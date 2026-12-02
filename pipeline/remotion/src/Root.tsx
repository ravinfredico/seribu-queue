import { Composition } from "remotion";
import { SeribuShort3D, SERIBU_FRAMES } from "./videos/seribu/Seribu";
import { KrismonShort, KRISMON_FRAMES } from "./videos/krismon/Krismon";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="SeribuShort" component={SeribuShort3D} durationInFrames={SERIBU_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="KrismonShort" component={KrismonShort} durationInFrames={KRISMON_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
