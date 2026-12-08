---
name: in-this-town
description: Write and produce an "In this town" episode for Seribu Stories. A fiction short set in a town with one magical rule, told in first person, with planted clues and an ending from one of five engines (twist, loophole, mystery, escalation, horror-lite), an everyday town or a whole new world, a look set per idea and word-by-word captions. Style is set per idea (default blocky 3D). Use for any In This Town idea, script or production run (idea agent, production agent, or Ravin asking for an episode).
---

# In This Town

Each episode is a self-contained fiction story. Every episode has a NEW rule, new side characters and new places.
Raka is the recurring main character unless Ravin says otherwise. His ROLE changes per episode (see section 3).
Audience: global, English-speaking. Settings are neutral or invented by default (section 4). The story is fiction, but
1 or 2 researched real facts are woven in as jokes or the "You see," explanation (cartoon-3d-short: "jokes are researched
real facts"). Every real fact needs a real source in SCRIPT.md (CLAUDE.md rules). Never invent a fact or a number.
Where this skill and .claude/skills/cartoon-3d-short (the mromidev method) overlap, Ravin chose on 3 Dec 2026: his method
for story beats, camera, mix and QA, ours for length (long episodes), captions, look and Raka speaking.

Studied from two references Ravin liked (a "guardian angel" twist story and a "your name pays you money" loophole
story). NEVER reuse their rules, objects, twists or lines. Learn the structure only. They are a starting point, not
the only shapes allowed: section 2 lists five engines.

## 0. What Ravin taught us (3 Dec 2026, confirmed by him). Read before pitching.
1. Strong simple core beats a clever rule. An idea must be explainable in one line with real emotion. Model: his
   "F Tier" (everyone has superpowers, Raka got the F-tier one and is bullied, but it hides something special).
   Clear underdog, a power everyone laughs at, a hidden strength that pays off.
2. Choice stories are one shape he likes (see section 2): the rule pushes Raka into a hard choice the viewer feels
   they must make too, the ending changes what the choice meant. Model: "The Green Door". They stay In This Town
   stories, never a separate safety-tip format. Some ideas, not all.
3. Not everything is an everyday town. Only test-week controls must be everyday, everything else mixes worlds.
4. New worlds include real historical ages and real countries today, not only fantasy (section 1).
5. The world is always 3D. 2D characters only inside a 3D world, never 2D in 2D.
6. His pick "2D cartoon characters in a painted 3D world" (the mromidev look) should appear regularly.
7. Avoid the "family member secretly sacrificed for me" twist, it got skipped repeatedly.
8. Never reuse a premise he skipped (status "skipped" in ideas/). Pitch fresh.
9. He approves every idea and every script himself. New ideas stay "new".
10. **Jokes (4 Dec 2026).** Episodes 3 and 4 had almost no jokes. Every script now needs a joke or visual gag about
    every 8 to 10 seconds, plus a punch-up pass before it goes to review (section 4b).
11. **Every build follows every step of both skills (4 Dec 2026).** No skipped steps, no "my own adjustment" in place of
    a skill step. Section 7 is the checklist, and a job is not queued until every line passes.
12. **The 3D must really look 3D (4 Dec 2026).** His references in design/style-refs/ravin-2026-12-04/ (and the skill's
    references/frames/) show strong sun with long shadows, light shafts and glow, painted textures on every surface,
    blurred backgrounds, dense detailed props and flat characters lit by the scene. Our knitted and blocky episodes
    looked flat next to them. Section 7 makes the skill's lights, paint, ink, lens blur, bloom and grade mandatory in
    every style.
13. **The narrator must have feeling (4 Dec 2026). No robotic voices, ever (7 Dec 2026).** Kokoro's flat delivery was
    rejected, and so were Chatterbox clones of Kokoro clips ("super bot"). Ravin picked voice D (pipeline/tools/voices/
    raka.wav) as THE voice. Use section 6 "Voice". Never use Kokoro, not even to make reference clips.
14. **Characters are ALWAYS 2D in a 3D world (4 Dec 2026).** Every episode: flat 2D cartoon characters (the
    cartoon-3d-short toon.ts bean heads and stick limbs, plum ink, cast.ts billboards lit by cardshade.ts) standing in a
    rich 3D world, like his references. The idea's "style" now sets the WORLD's look only (knitted, clay, blocky, felt,
    comic-book, painted, ...) and the characters' outfits and palette. Never 3D-mesh characters.
15. **inkbeat-shorts (4 Dec 2026).** The AI with CB skill at .claude/skills/inkbeat-shorts/ is used only where it does
    not clash with cartoon-3d-short. Ravin chose cartoon-3d-short for every clash: 2D characters (not inkbeat's 3D
    family), the camera that holds about 80% of frames with ease-out bursts (not 56 beats a minute), the mix (music 5
    to 10 dB under the voice, -15 LUFS) and our captions (yellow motif word, no labels painted in the world). What we
    take from inkbeat: the word-anchored plan, its look rules (crisp not milky, mean L* 50 to 54 on day frames, a clear
    key light with definite shadows, warm against cool in every frame, coloured shadows, no grain, at least 12 props in
    every framing, real scale), the physical plausibility checks, the determinism rules and its QA scripts
    (flicker.py, analyze_pacing.py, a 2 fps contact sheet and a muted read). Section 7 lists where.

## 1. The rule (the premise)
- Line 1 is "In this town, <one rule>." unless the idea sets "opening": "image". The rule fits in about 12 words and a kid could explain it.
- Two kinds of world, set in the idea's "world" field:
  - "everyday": a normal town with one magic rule touching daily life (money, names, food, school, family, time, luck,
    looks, phones, promises, birthdays).
  - "new world": Raka wakes up somewhere completely different, with its own rule: a dinosaur age, a space station, a
    desert planet, a city of superheroes, an underwater kingdom, a town inside a clock, anything. Ravin's original
    series note asked for this. A new world can also be a real historical age (ancient Egypt, a medieval village,
    Victorian London, the 1920s) or a real country today (Japan, Morocco, Brazil, ...) with the magic rule added
    (Ravin, 3 Dec 2026). Real times and places are drawn with researched, respectful details, never stereotypes. Worlds are ORIGINAL: genres are fine, franchise names, characters, designs, logos,
    places and plots (Star Wars, Dune, Avengers, ...) are never used.
- The rule must carry a hidden consequence the audience will not see coming. Test: can you write the twist from the
  rule alone? If not, the rule is too thin. If the twist is obvious from line 1, it is too thin too.
- Good rule shapes: "every time X happens, you get/lose Y", "everyone has a Z, except...", "you can see A, but not B",
  "the thing you say most becomes...", "at midnight, ... swaps".

## 1b. The hook (learned from the cartoon-3d-short skill and its 20-video style bible)
The first sentence decides the video. Rules, from .claude/skills/cartoon-3d-short (SKILL.md "Hook" and
references/STYLE_BIBLE.md "Script formula", which 20 of 20 studied videos follow):
- **Paradox stated as fact, sentence 1, no setup.** It sounds dumb or impossible and has stakes. 10 to 16 words.
  Proven shapes: "<someone> did <impossible thing> just by <tiny action>", "If you X, you'd Y", "X is illegal, yet ...".
  Ours: "In this town, every lie drops a pebble in your pocket." / "I'm holding my whole town in one hand."
- **The rule line must pass the same test.** "In this town, <rule>" alone is not enough when the rule sounds calm.
  Add the stakes or the absurd consequence in the same breath ("..., and my dad's coat weighs more than me").
- **Voice starts on frame 1 to 4.** No intro, no logo, no title card, no CTA.
- **Hook shot is a flash-forward or the rule firing**, the most absurd image of the episode, never an establishing view.
- **White 4-frame flash plus a music button right after the hook**, then the music drops to the story bed.
- **Fast, steady narration**, about 3.7 words per second, almost no pauses (gaps over 0.25 s add up to under 1 s),
  except the one silence beat before the reveal.
- Keep from the same formula: one mystery beat ("Wait, ...?") per video, short in-character lines when others react,
  1 or 2 exaggeration jokes, end on the last word of the payoff. Never describe on screen what the viewer already sees.
- Hook test before writing the rest: would a stranger stop scrolling for this line with the sound off, reading only the
  caption? If not, rewrite it. The idea's "hook" field is this line, and it is scored as "Rule hook" in section 5.

## 2. Story engines (pick one per episode, set in "engine")
**A. twist (emotional).** The ending recontextualizes what we saw. Runtime 80 to 140 s.
**B. loophole (comedy / satisfying).** The hero finds a clever use of the rule. Fast escalation, big payoff. Runtime 60 to 95 s.
**C. mystery.** Something happened that the rule should make impossible. Raka investigates, 3 suspects or 3 clues, the
   rule itself solves it. The audience can solve it one beat before Raka. Runtime 60 to 95 s.
**D. escalation (comedy, no twist).** The rule causes one small problem that snowballs, each beat bigger and more absurd
   than the last, ending on the biggest image. Runtime 45 to 75 s.
**E. horror-lite.** Spooky but kid-safe. The rule has a creepy side that builds, the scare turns out harmless or funny,
   with one last small chill. No gore, no real danger to children. Runtime 50 to 85 s.
**Choice stories (Ravin, 3 Dec 2026), a shape any engine can take:** the rule pushes Raka into a hard choice the viewer
feels they must make too (lift or stairs in a fire, which one lost thing to get back). Set up both options so viewers pick
in their heads, then the ending shows what the choice really meant. Write it in the idea's "choiceMoment". Use it for
some ideas, not all.
Do not lean on one twist shape. "A family member secretly sacrificed for me" is one shape among many.

## 3. Beat sheet
1. **Rule** (0 to 3 s): "In this town, ..." by default. Variant "image first" (set "opening": "image"): open on
   the most striking image or line of the story, then the rule as line 2 within 4 s.
2. **Proof x2-3** (3 to 15 s): quick, spectacular, specific examples of the rule working on other people. Each one is a
   new visual. For loophole stories these are the lucky winners (the funny names, the rich kid).
3. **Me** (15 to 22 s): who Raka is in 1 to 2 short lines, with one concrete number. Narration is either first person
   (Raka tells it) or the cartoon-3d-short style: a narrator in third person ("he", present tense) or "Imagine you're...".
   Either way Raka SPEAKS his own in-scene lines in his own voice (short dialogue, reactions, the final line if it fits). Raka's role is set
   per idea in "rakaRole": underdog (default), detective, rule-breaker, accidental villain, the lucky one, older
   Raka looking back, a newcomer. Do not use the same role two episodes in a row.
4. **The anomaly / the want**: someone or something that does not fit (eleven of something when most get one), or the
   hero's goal and plan.
5. **Montage of small odd details** (3 to 5 of them). In a twist story these are the CLUES: each looks like a cute
   quirk now and must be shown on screen, not only said. In a loophole story these are failed attempts (plan one,
   plan two) that escalate.
6. **The crisis / the turn / the snap**: the rule fires at the worst moment, or the hero notices the loophole (often
   from one small sound or line). Right after it, the deadpan double line from cartoon-3d-short:
   "Luckily, ... / Unluckily, ...".
6b. **"You see,"**: one pivot line that explains how the rule really works through an everyday analogy ("Ever ...?",
   "think about the last time ..."). This is the best place for a researched real fact.
7. **The reveal / the payoff**: twist: replay at least 3 clues, one short line each, each reinterpreted ("She never let
   me get a word in, because..."). Loophole: rapid escalation to an absurd result ("by Monday, one million").
8. **Final line + final image**: one object callback, 3 to 6 words, lands the emotion or the joke. Cut right after it.

## 4. Writing rules
- Short spoken sentences, 4 to 12 words. Plain words a 12-year-old uses.
- Show, do not explain feelings. No "I felt sad".
- One recurring object motif (the thing that comes back in the final image).
- Every clue is fair: visible earlier, never invented at the reveal.
- Escalate numbers or stakes in every beat. No beat repeats a beat.
- The audience is global and English-speaking. Set "setting" per idea: "global" (default: names, food, money and
  places any viewer knows, or neutral ones), "fantastical" (invented world, invented names) or a named real place or
  time such as "historical: Victorian London" or "country: Japan" (for new worlds of that kind), or "indonesian"
  (only when the story needs it). Explain anything local in the picture. Side character names vary in origin.
- The first 3 seconds decide everything: the rule must be weird enough to stop the scroll.

## 4b. Jokes (Ravin, 4 Dec 2026). Goes further than both skills.
cartoon-3d-short asks for 1 or 2 exaggeration jokes, every line illustrated literally and props carrying the joke.
Ravin wants more: the episode should be funny all the way through, even the twist stories.
- **Density**: a joke or visual gag about every 8 to 10 seconds (an 80 s episode has 8 or more). Count them.
- **Kinds that work**: exaggeration ("so slow that ..., and ... was"), deadpan understatement after chaos, a rule
  taken too literally, a side character's one-line reaction, a researched real fact used as a punchline, a background
  sight gag (a prop doing something silly in the corner), a callback to an earlier gag, the "Luckily / Unluckily" pair.
- **Character comedy**: give 1 or 2 side characters a clear comic trait (the overconfident mayor, the uncle who
  narrates his own life). An Indian-accented character is a welcome option when the story has a natural role for one,
  for example a shopkeeper, a teacher, an uncle or a cricket coach, but there is no natural accented voice clip yet
  (the old Kokoro one was removed, 7 Dec 2026): ask Ravin before adding one, and it must not sound robotic. The joke comes
  from the character and the situation (his confidence, his schemes, his deadpan lines), never from mocking the accent,
  religion, food or culture. Same rule for every accent and nationality.
- **Punch-up pass**: after the draft, go line by line and ask "where is the laugh here?". Sharpen the weakest third.
  Kid-safe, no mean-spirited jokes, never punch down.
- **Mark them in SCRIPT.md**: a "## Jokes" list with the line number, the joke and its kind, so Ravin can check them
  when he reviews. Twist episodes keep the emotional reveal clean: the last 10 to 15 seconds can drop the jokes.

## 5. Idea scoring (idea agent)
Score each 0 to 10, total = weighted average:
- Rule hook, "wait, what?" in 3 s, judged with section 1b (x3)
- Hidden consequence / twist strength (x3)
- Relatable stakes: money, family, friends, school (x2)
- Visual variety: at least 6 different places or set pieces (x1)
- Shareability: who would you send this to? (x1)
Each idea JSON adds: "rule", "engine" ("twist", "loophole", "mystery", "escalation" or "horror-lite"), "world"
("everyday" or "new world"), "setting", "rakaRole", "opening" ("rule" or "image"), "twist" (the ending in one sentence, hidden from the hook),
"clues" (list), "finalLine", "shareReason". Reject ideas whose twist is guessable from the rule.
Every idea also names its look, so Ravin sees the style before approving:
- "style": short label for the WORLD (characters are always 2D cards, section 0 item 14), e.g. "blocky 3D", "painted 3D", "3D toon", "3D clay",
  "knitted 3D", "felt 3D", "low-poly 3D", "voxel 3D". Pick the style that serves this story best and vary it between episodes.
- **No "2D in 2D" (Ravin, 3 Dec 2026): the world is always 3D.** 2D characters (flat cartoon, chalk, paper cutout,
  doodle) are allowed only standing in a 3D world (the cartoon-3d-short look). Never a fully flat 2D world or backdrop.
- "styleNotes": one sentence on palette, materials and why the style fits the rule.
- "cast": [{"name","role","look"}] for Raka and every new character, "look" in a few words in that style.
If Ravin wrote an idea with "style" (and "styleBy": "you"), keep his style. Only fill it when it is empty.

## 6. Look and production
- **Style: the idea's "style", "styleNotes" and "cast"** decide the world's look and the characters' outfits and palette. Characters are always flat 2D cards lit by the scene (section 0 item 14), the world is in the idea's style. The world is always 3D (no "2D in 2D").
  If the idea has no style, use the default blocky 3D town (design/style-samples/round2/blocky.html): rounded box
  characters with a drawn face decal, bright saturated houses, brick paths, trees, sky gradient, strong sun with soft
  shadows, warm grade. Raka is redrawn in the episode's style. Write "style" into job.json and into every new
  config/cast.json entry so the app shows it.
  Every episode builds NEW places for its story (shops, school, station, park, rooftop, house interiors).
- **Set dressing (little details)**: follow the cartoon-3d-short skill's world method (SKILL.md steps 5 and 9,
  templates/bridge/build.ts, paint.ts, story.ts, references/reports/textures.md, depth.md), translated into the
  episode's style:
  - **Built detail** (build.ts): buildings get real parts, not bare boxes: plinth, cornice, sills, window hoods, door
    step, chimney and pot, varied heights. Translate the parts to the world (knitted cuffs and seams in Woolbridge,
    fins and antennas on a space station).
  - **Kit props, recoloured** (build.ts): trees, bushes, lanterns, stalls, hedges from a CC0 kit, converted to one
    lighting model and recoloured to the episode palette, with sight-line culling of anything blocking a camera.
    The skill used Kenney, which refuses cloud downloads, so use Poly Haven or code-built props (ASSETS.md).
  - **Painted textures** (paint.ts, textures.md section 5): HD Canvas2D textures as a few flat colour fields with
    thin painted lines (gaps, mortar, joints about 3 to 5 px at 1080p) and seams as dark tints. Never a flat colour
    ground or plain tiles. Keep surfaces bright and saturated per textures.md (no L* under about 19).
  - **Foreground props** (story.ts FOREGROUND) framing about 1 in 3 shots.
  - **Props carry the joke**: every sentence is illustrated literally, and the props tell it.
  - **Effect sprites** where they fit: dust puffs, sparkles on impacts, splashes, speed lines, light shafts.
  - **Depth** per depth.md: fog in the horizon colour, lens blur on close-ups and mediums, wides sharp.
  - Minimum per set on top of that: 8 to 15 world props, one living layer (smoke, leaves, flags, extras doing
    something), a far background layer, lighting that changes with the beat.
  - **Look check** (step 9): stills at the busiest moments, scored for textures, depth and composition against
    this list, fixed before the render.
- **Captions are mandatory**: `pipeline/remotion/src/lib/WordCaptions.tsx`, fed with `voice/words.json` words.
  One word at a time, big white with dark outline, highlight the motif word in yellow.
- **Camera** (cartoon-3d-short grammar, replaces "a cut every 2 to 4 s"): hard cuts only on big jumps in place or
  time. Everything else is a smootherstep glide of 18 to 40 frames. Every hold creeps in (0.15 to 0.35 % a frame,
  0.6 % on punch words, no static hold of 4 frames or more). Impact kicks flip sign each frame and decay over 7
  frames. Rolls of 4 to 5 degrees for drama. Foreground props in about 1 in 3 shots. Visual reactions land 0 to 3
  frames before their word. A new picture idea about every line, carried by the camera move rather than a cut.
- **Magic moments** (the rule firing): a bright flash (white or gold) plus a sound hit.
- **Voice** (Ravin, 4 Dec 2026, replaces Kokoro and the skill's "one steady tone"): Chatterbox, a free MIT model
  from GitHub (resemble-ai/chatterbox) that acts the line, via `pipeline/tools/expressive_voice.py` (setup and usage in
  its header). Write `pipeline/<slug>/voice/lines.json` from the approved script, one entry per line with the speaker and
  an emotion level "ex" (0.3 deadpan, 0.5 normal, 0.7 lively, 0.9 big) that matches what happens in the line: excited
  for the hook, deadpan for "Unluckily", hushed before the reveal, panic when things break. Punchlines get a short
  pause before them (0.2 to 0.3 s on the previous line). Voices clone the clips in pipeline/tools/voices/ (Ravin,
  7 Dec 2026, "I don't want any robotic voice"):
  - **raka.wav = voice D, the default for EVERYTHING**: the narrator (first or third person) and Raka. It is
    Chatterbox's built-in voice (a real human recording) pitched up 3 semitones; read it with each line's "ex" + 0.1.
    Ravin chose it from four samples on 7 Dec 2026 ("In This Town: Except Me" is the reference episode).
  - adult_natural.wav: Chatterbox's built-in voice, for an adult side character who speaks (the mayor in Except Me).
  - A new character voice: never Kokoro. Make it from the built-in Chatterbox voice the way
    pipeline/except-me/voice/voice_options.py does (generate a natural 6 to 9 s take, pitch-shift it with librosa,
    save pipeline/tools/voices/<name>.wav), send Ravin a sample, and use it only after he says yes. At most four voices.
  Listen check: tighten_voice.py for the pace, then pipeline/except-me/voice/check_lines.py (Whisper) on every line, and
  re-take any line whose words come out wrong (pipeline/except-me/voice/retake.py). Pace stays brisk (about 3 to 3.7
  words a second overall). If Chatterbox cannot be installed or downloaded in the session, stop and report it (never
  fall back to Kokoro or any other robotic voice).
- **Assets**: code-built shapes are the default. For richer worlds, use CC0 assets (see
  pipeline/remotion/ASSETS.md): Poly Haven models, textures and HDRIs, or other packs that state CC0. Keep a
  LICENSE.txt with source URLs next to every asset folder. Never use assets without a clear CC0 licence.
- **Music and mix** (cartoon-3d-short standard mix): start from the template kit levels (templates/audio/mix.py),
  then music +3 dB, SFX -6 dB, voice unchanged, -15 LUFS integrated, -1 dBTP, a -3 dB speech duck keyed from
  words.json. The studied channel keeps the bed only 5 to 10 dB under the speech. Music style by engine: soft piano or
  bells for twist, bouncy pizzicato for loophole, a ticking pulse for mystery, a building march for escalation, a
  music-box creep for horror-lite. A silence beat right before the reveal.
- **QA** (cartoon-3d-short steps 9 and 10): stills at the busiest moments, side-by-side sheets
  (templates/scripts/sbs_sheet.py) reviewed by a verifier for textures, depth, characters and composition, then after
  the render templates/scripts/short_qa.py on final.mp4 (black, white, frozen and pop frames, loudness). Fix what
  it finds before queueing.
- **Length**: long episodes by Ravin's choice (cartoon-3d-short says 55 to 70 s, we keep the engine runtimes above:
  twist 80 to 140 s, others 45 to 95 s, at about 3.7 words a second). Long means more story, never padding.
- Everything else (render, mux, output folder, job.json) follows CLAUDE.md and jobs/README.md.

## 7. Build checklist (Ravin, 4 Dec 2026): every step of both skills, every build
Every task A build walks these steps in order and records each in `jobs/<slug>/checklist.json`:
`{"steps": [{"n": "4", "name": "Shot plan", "status": "pass" | "fail", "evidence": "<file paths, numbers, what was checked>"}]}`.
A step only passes with evidence (a file, a number, a still). "Skipped", "my own adjustment" or "not possible here"
is a fail. The job is queued (status.json "queued") only when every step passes. If a step cannot pass in the session,
stop, push the work branch, write the reason in the idea's "wipNote" and tell Ravin. Never queue a partial build.
The numbers are cartoon-3d-short SKILL.md "Pipeline" steps, with this skill's additions.

1. **Facts**: every real fact opened and listed with its source in SCRIPT.md.
2. **Script**: the approved SCRIPT.md word for word. Its beats follow both beat formulas (section 3 here, step 2
   there) and it has its "## Jokes" list (section 4b).
3. **Voice**: the expressive voice in section 6, one direction per line, word timings in voice/words.json, hand-fixed.
   Listen check: report the pace in words per second and confirm each line's direction is audible.
4. **Shot plan**: plan first, anchored to words (inkbeat SKILL.md section 2: every shot and beat keyed to (line, "phrase", occurrence), never a typed time, light follows the acts, a readable PLAN.md), then cartoon-3d-short templates/bridge/story.ts conventions. SHOTS, XFADE, FLASH_AT after the
   hook, CAMS glides (camera grammar in section 6), KICKS, DOF, FOREGROUND props in about 1 in 3 shots, reactions 0 to
   3 frames before their word.
5. **World**, in the idea's style but with the skill's full machinery, ported from templates/bridge/:
   - lights.ts: LIGHTS plus the LOOK palette per light (day, golden, night or per beat). A strong key sun with long
     soft shadows, a cool fill, warm and blue-purple shadow split.
   - shade.ts two-tone shading, paint.ts painted HD textures on EVERY surface (no flat colour, no bare tiles),
     build.ts real building parts and kit props with sight-line culling.
   - world.ts sky shader, fog in the horizon colour, a far background layer, one living layer.
   - Set dressing minimums from section 6 (8 to 15 props per set, light pools, light shafts or glow where they fit).
6. **Characters**: flat 2D cards (toon.ts, cast.ts, cardshade.ts) dressed in the idea's style, lit by the scene light (cardshade.ts or the style's equivalent), never
   emissive or unlit. Blinks, walk cycles, faces that act every line. Portraits saved for config/cast.json.
7. **Post**: the skill's composer chain in a plain postprocessing EffectComposer inside useFrame(..., 1): ink (outlines
   on 3D geometry, adapted to the style), lens blur, bloom, neutral tone map, grade, MSAA. Pixel values scale with
   output height / 1920. All of them in every style.
8. **Sound**: the template kit (timeline, sfx_gen, sfx, music, instruments, dsp, mix), event table from the locked
   picture, music by engine, silence beat, standard mix. Report LUFS and true peak.
9. **Look checks**: stills at the busiest moments, every clue, every joke's visual and the reveal. Check the inkbeat look rules (section 0 item 15, numbers in inkbeat references/look-and-ink.md and sets-and-materials.md: mean L* 50 to 54 on day frames, 12 or more props per framing) and its physical plausibility list (inkbeat SKILL.md section 4: no camera inside geometry, props held in hands, nothing through walls, named actions shown). Side-by-side sheets
   (templates/scripts/sbs_sheet.py) against the skill's references/frames/ AND design/style-refs/ (Ravin's picks). A
   separate verifier (a sub-agent that did not build it) scores lighting, depth, textures, prop density, characters and
   composition from 0 to 10 and must give 7 or more on each. Fix and re-check until it does. Save one still per shot
   to jobs/<slug>/stills/.
10. **Preview QA**: also run inkbeat scripts/flicker.py and scripts/analyze_pacing.py on the preview (report the pacing numbers, the camera target stays cartoon-3d-short's), a 2 fps contact sheet eye-checked for interpenetration and empty frames, and a muted read of it. Render a 540p preview of the whole video in the session (gl swangle, concurrency 1 is fine), mux the
   mix, and run templates/scripts/short_qa.py on it (black, white, frozen, pop frames, loudness). Fix what it finds.
   The 2K render stays on Ravin's RTX.
11. **Deliver**: subtitles, job.json, caption.txt, script.md, sources.md, checklist.json, status.json "queued", push.
