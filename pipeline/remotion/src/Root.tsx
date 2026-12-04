import { Composition } from "remotion";
import { SeribuShort3D, SERIBU_FRAMES } from "./videos/seribu/Seribu";
import { KrismonShort, KRISMON_FRAMES } from "./videos/krismon/Krismon";
import { ShorterDayShort, SHORTERDAY_FRAMES } from "./videos/shorterday/ShorterDay";
import { FourAmBellShort, FOURAM_FRAMES } from "./videos/fouram/FourAmBell";
import { HeaviestCoatShort, HEAVIESTCOAT_FRAMES } from "./videos/heaviestcoat/HeaviestCoat";
import { LooseThreadShort, LOOSETHREAD_FRAMES } from "./videos/loosethread/LooseThread";
import { FTierShort, FTIER_FRAMES } from "./videos/ftier/FTier";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="SeribuShort" component={SeribuShort3D} durationInFrames={SERIBU_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="KrismonShort" component={KrismonShort} durationInFrames={KRISMON_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ShorterDayShort" component={ShorterDayShort} durationInFrames={SHORTERDAY_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="HeaviestCoatShort" component={HeaviestCoatShort} durationInFrames={HEAVIESTCOAT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="LooseThreadShort" component={LooseThreadShort} durationInFrames={LOOSETHREAD_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FTierShort" component={FTierShort} durationInFrames={FTIER_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FourAmBellShort" component={FourAmBellShort} durationInFrames={FOURAM_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
