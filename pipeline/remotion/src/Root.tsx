import { Composition } from "remotion";
import { SeribuShort3D, SERIBU_FRAMES } from "./videos/seribu/Seribu";
import { KrismonShort, KRISMON_FRAMES } from "./videos/krismon/Krismon";
import { ShorterDayShort, SHORTERDAY_FRAMES } from "./videos/shorterday/ShorterDay";
import { FourAmBellShort, FOURAM_FRAMES } from "./videos/fouram/FourAmBell";
import { HeaviestCoatShort, HEAVIESTCOAT_FRAMES } from "./videos/heaviestcoat/HeaviestCoat";
import { LooseThreadShort, LOOSETHREAD_FRAMES } from "./videos/loosethread/LooseThread";
import { FTierBShort, FTIERB_FRAMES } from "./videos/ftierb/FTierB";
import { ExceptMeCast, SHEET_W, SHEET_H } from "./videos/exceptme/CastSheet";
import { CatsChooseShort, CATS_FRAMES } from "./videos/cats/Cats";
import { ExceptMeShort, EXCEPTME_FRAMES } from "./videos/exceptme/ExceptMe";
import { MidnightDoodlesShort, DOODLES_FRAMES } from "./videos/doodles/Doodles";
import { ToyMotionTest, TOYMOTION_FRAMES } from "./videos/toymotion/ToyMotion";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="SeribuShort" component={SeribuShort3D} durationInFrames={SERIBU_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="KrismonShort" component={KrismonShort} durationInFrames={KRISMON_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ShorterDayShort" component={ShorterDayShort} durationInFrames={SHORTERDAY_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="HeaviestCoatShort" component={HeaviestCoatShort} durationInFrames={HEAVIESTCOAT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="LooseThreadShort" component={LooseThreadShort} durationInFrames={LOOSETHREAD_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FourAmBellShort" component={FourAmBellShort} durationInFrames={FOURAM_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FTierBShort" component={FTierBShort} durationInFrames={FTIERB_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ExceptMeShort" component={ExceptMeShort} durationInFrames={EXCEPTME_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ExceptMeCast"component={ExceptMeCast} durationInFrames={1} fps={30} width={SHEET_W} height={SHEET_H} />
    <Composition id="MidnightDoodlesShort" component={MidnightDoodlesShort} durationInFrames={DOODLES_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ToyMotionTest" component={ToyMotionTest} durationInFrames={TOYMOTION_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CatsChooseShort" component={CatsChooseShort} durationInFrames={CATS_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
