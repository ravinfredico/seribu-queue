# Seribu Stories / Shorts Studio

Ravin's automated animated-shorts pipeline: ideas, character sets, scripts, production, scheduling, auto-posting, analytics and improvement agents. Videos are made with Remotion. The mromidev claude-animated-shorts skill (github.com/mromidev/claude-animated-shorts, vendored at .claude/skills/cartoon-3d-short/, MIT) is the production method (beat formula, voice, sound, render), not a limit on look: characters, sets and visual style are free and can be new for every episode (2D, 3D, blocky, knitted, anything). Style samples are in design/style-samples/.

This repo (ravinfredico/seribu-queue) is the home for the code, the render job queue and the Shorts Studio desktop app. Note: GitHub reports the repo as public, not private.

## What's in this repo now
- `pipeline/remotion/`: the Remotion project (src/videos/seribu and src/videos/krismon, Root.tsx registers SeribuShort and KrismonShort, scripts/stills-linux.mjs, package.json pinned to Remotion 4.0.548, three 0.170).
- `pipeline/seribu-short/` and `pipeline/krismon-short/`: SCRIPT.md (facts, sources, script, caption), voice/ (make_voice.py, voice.wav, words.json), audio/ (*_audio.py, dsp.py, instruments.py from the skill's audio kit, mix.wav = final mix), events.json.
- `jobs/<slug>/`: the render queue (see jobs/README.md). #1 thousand-rupiah-doubles (SeribuShort), #2 same-money-smaller (KrismonShort).
- `config/`: autopilot.json (rules the agents read), cast.json (cast library shown in the app, a record of characters made so far with each one's "style", not a limit). `ideas/`, `improvements/`: one JSON per item. Every idea names its look ("style", "styleNotes", "cast"), shown on the idea card, and production follows it.
- `app/`: Shorts Studio, the Electron desktop app (dashboard + background render worker). See app/README.md.
- `.github/workflows/build-app.yml`: builds the Windows installer on windows-latest for every push that touches app/ and publishes it as a GitHub release (v0.1.<run number>). Installed apps auto-update from releases.

## Render facts (Ravin's laptop)
- Shorts Studio does all of this now (no .bat, no terminal). The notes below are what its worker implements.
- Windows, NVIDIA RTX, Node.js installed.
- An older copy of the project is in Downloads\seribu-short (its package.json may be one level deeper). This repo is the newer source of truth.
- `npx remotion` failed with "could not determine executable to run". Call `node_modules\.bin\remotion.cmd` (or the Remotion Node APIs) directly.
- 2K render: `render src/index.ts <Comp> out/<slug>.mp4 --codec=h264 --crf=16 --scale=1.3333333333333333 --gl=angle --concurrency=2 --timeout=120000`. Retry with `--concurrency=1` on failure. At default concurrency it ran out of RAM: each tab holds a three.js scene plus a HalfFloat MSAA composer at 1440x2560, and crossfades stack two canvases. If RAM is still a problem: MSAA 4 to 2, or render at 1080p.
- The video render has no audio. Mux the mix after: `remotion ffmpeg -y -i out/<slug>.mp4 -i <mix.wav> -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart final.mp4`. Ravin asked once whether the video had audio, so make the muxed file the only one he sees.
- Output layout: `Videos\Seribu\<date>_<slug>\` containing final.mp4, caption.txt, script.md, sources.md.
- Effects: the skill's InkPass, LensBlur and GradeEffect run in a plain postprocessing EffectComposer inside useFrame(..., 1). @react-three/postprocessing's EffectComposer renders blank, so don't use it.

## Formats
- **Raka stories** (main series, called "In This Town" until 10 Dec 2026, when Ravin dropped the name, the "In this town" opening and "Luckily / Unluckily": regular hooks now, and a story can run several parts with a cliffhanger per part, see the in-this-town skill section 0 item 19): fiction, one magical rule, first person, an everyday town or a whole new world, five engines (twist, loophole, mystery, escalation, horror-lite), word-by-word captions. Since 10 Dec 2026 (Ravin): every storyline is modelled on a well-known anime arc with new names, characters and lines (idea field "inspiredBy", in-this-town section 0 item 16), and every video uses the Cats Choose look (matte 3D clay world, 3D designer-toy characters in Ravin's style, copy src/videos/cats) with smooth motion via src/lib/smoothMotion.ts (items 17 and 18). Audience is global English (Ravin, 3 Dec 2026), settings global by default. CC0 assets allowed, see pipeline/remotion/ASSETS.md. Test week 5 to 11 Dec in config/experiment.json. Follow the skill `.claude/skills/in-this-town/SKILL.md` for ideas, scripts and production. Since 4 Dec 2026: a joke about every 8 to 10 s (section 4b), every build passes the section 7 checklist (every step of both skills, jobs/<slug>/checklist.json), the full lights/paint/ink/lens/bloom/grade look in every style, references in design/style-refs/. Characters were flat 2D cards from 4 to 9 Dec 2026, replaced on 10 Dec by the 3D toy figures above. inkbeat-shorts (.claude/skills/inkbeat-shorts, AI with CB, MIT) is used only where it does not clash with cartoon-3d-short (Ravin picked cartoon-3d-short for characters, camera, mix and captions), see in-this-town section 0 items 14 and 15. Raka is the recurring hero, his role varies. New rule, cast and places every episode.
- **Seribu explainers** (videos #1 and #2): real facts with sources, the pipeline below.
- Captions: every new video uses `pipeline/remotion/src/lib/WordCaptions.tsx` with its words.json.

## Production pipeline (how videos #1 and #2 were made, matching the dashboard)
1. Ideas: pitch 5, score them, autopilot picks anything at 8.5 or higher.
2. Script: research every fact with sources, use the skill's beat formula, 55-90 s (up to 90 s when the story needs it), write SCRIPT.md. Never invent numbers.
3. Voice: since 4 Dec 2026 In This Town episodes use Chatterbox (free, MIT, github.com/resemble-ai/chatterbox) with an emotion level per line, via pipeline/tools/expressive_voice.py and the reference clips in pipeline/tools/voices/. Since 7 Dec 2026 (Ravin: "I don't want any robotic voice") the voice is **voice D, pipeline/tools/voices/raka.wav**, for the narrator and Raka in every episode, plus adult_natural.wav for an adult side character. Both come from Chatterbox's built-in natural voice. Kokoro is banned, also for making reference clips (the old Kokoro clips were deleted). Reference episode: "In This Town: Except Me". Details in the in-this-town skill, section 6 "Voice".
4. Shot plan: copy src/videos/seribu to src/videos/<slug>, write story.js against words.json, register it in Root.tsx. Reuse sets from world.js only where the script fits them (otherwise build new ones): street, warung + gorengan cart, money changer booth with live rate board (setRate), dealer, mansion, money mountain, celengan, staircase. Existing characters (cast2d.ts/toon.ts: raka, rich, kakek, ibu, sales) can be reused if the story wants them, but new characters in any style are the default.
5. Check stills at the busiest moments before rendering.
6. Sound: <slug>_audio.py from the template kit. mromidev standard mix: music +3 dB, SFX -6 dB, voice unchanged, -15 LUFS integrated, true peak about -1 dBTP.
7. Render on the RTX, mux, save to the output folder.

## Videos so far
- #1 "A Thousand Rupiah That Doubles" (SeribuShort, 67.8 s): Rp1,000 doubling every day.
- #2 "Same Money, Smaller" (KrismonShort, 68.3 s, 2049 frames): the 1998 krismon vs the rupiah today. Rates: Rp2,400 (Jul 1997), Rp10,000 (Jan 1998), Rp16,800 (17 Jun 1998), Rp18,275 (19 Nov 2026, Databoks). Planned folder 2026-12-09_same-money-smaller. Its laptop render had not succeeded yet at handoff.
- #3 "In This Town: The Shorter Day" (ShorterDayShort, 82.3 s, 2468 frames, series "In this town" ep 1): Raka wakes up in a Late Cretaceous reef town where a day lasts 23.5 hours (Torreites clam, 372 days a year, de Winter et al. 2020). New cast: tor, hadi, moon, sci, longneck. Code in src/videos/shorterday, project in pipeline/shorter-day. Stills with scripts/stills-swangle.mjs, events with scripts/sd_events.mjs.
- #4 "In This Town: The Heaviest Coat" (HeaviestCoatShort, 83.0 s, 2490 frames, ep 2, twist): every lie drops a pebble in your pocket, Dad's only lie is "I already ate". First fully blocky 3D episode (rounded-box people with face decals, all in src/videos/heaviestcoat/world.js). New cast: dad, nisa, wati, dodi, guru, beni, mayor. Project in pipeline/heaviest-coat, events with scripts/hc_events.mjs, cast portraits via inputProps {portrait: id}.

## Dashboard design
Demo canvas: https://claude.ai/artifact/9PGGFwxrW39d7Kob2ceA15. Five screens:
- Pipeline: steps tagged Agent, Auto or You, and a board (Ideas, Script, Producing, Your review, Scheduled, Posted)
- Video studio: script beats, storyboard shots, production checklist, caption and hashtags, approve and schedule
- Characters and sets: cast library, editor, sets, story templates
- Schedule and publish: week calendar with a 19:00 slot, platform toggles, output folder
- Analytics and autopilot: performance table, improvement-agent proposals to apply or dismiss, autopilot rules (1 video a day, auto-approve ideas at 8.5+, always ask before posting, weekly improvement run)

Look: Space Grotesk headings, Inter body, plum sidebar #241726 with a yellow #f2c14e active item, white cards with border #e3e0e6 and radius 14, background #f4f5f7.

## Scheduled agents (Claude scheduled tasks, fresh session each run, push to main)
- "Seribu daily ideas": every day 07:41 Jakarta. Scores Ravin's unscored ideas, pitches 5 new ones with real sources into ideas/, auto-approves only when rules.autoApproveIdeas.on (now OFF: Ravin reads and approves every idea, then every script in the app). Respects config/autopilot.json (paused, oneADay, autoApproveIdeas).
- "Seribu weekly hook research": Sundays 20:32 Jakarta. Researches hooks that work now, writes research/hooks/<date>.md and 2-4 proposals into improvements/ (shown in the app with Apply / Dismiss). Respects paused and weeklyImprovement.

- "Seribu production agent": every hour (minute 49). Takes the oldest approved idea without a job, makes the whole episode (script with sources, new characters/world in any style, voice, shots, stills check, sound), queues jobs/<slug>/ on main. The app then renders it. Up to rules.oneADay.perDay a day (now 2, experiment week 4 to 10 Dec, slots 12:00 and 19:00 WIB), respects paused and oneADay.

## Posting (later)
- YouTube Data API, Meta Graph API (IG Reels needs a Business or Creator account linked to a Facebook page).
- TikTok: API posts stay private until the app passes TikTok's audit, so post through a service such as Blotato, or upload as drafts.
- Analytics: no invented numbers. Built: paste a posted video's links in Video studio. YouTube views, likes and comments come from the YouTube Data API (API key in Settings, refreshed every 6 h). TikTok and Instagram numbers are typed in and marked source "manual". Stored in jobs/<slug>/post.json (links) and stats.json (latest per platform + history). Avg watched time needs account access, added with posting.

## Ravin's preferences
- Scripts come first and are never limited by existing assets. Write the most unique, wild story the facts allow, then build whatever characters, sets and props it needs afterward. Raka is the one fixed recurring main character. Everyone and everything else should vary per episode so videos never feel the same.
- Concise replies. Work autonomously without step-by-step confirmation.
- Follow the mromidev skill's production steps. Characters and visual style are NOT limited to the skill or the existing library: design new ones whenever the story benefits.
- Reports: no em dashes, no semicolons, never make things up, ask if unsure.
- Show drafts before sending any message or post on his behalf.
- Ideas (3 Dec 2026, confirmed): strong simple core with emotion (his "F Tier" model), choice stories sometimes ("The Green Door"), mix worlds (everyday only for test controls, new worlds can be fantasy, historical ages or real countries), world always 3D, use the painted-3D look regularly, avoid the secret-sacrifice twist, never reuse skipped premises. Full list in the in-this-town skill section 0.
- When Ravin asks how something is or should be done, look it up in the mromidev skill first (.claude/skills/cartoon-3d-short: SKILL.md, references/, templates/). Answer with what that skill says next to anything we made ourselves (in-this-town skill, agent prompts), point out where they differ, and let him choose.
