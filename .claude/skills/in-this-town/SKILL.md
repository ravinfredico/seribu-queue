---
name: in-this-town
description: Write and produce an "In this town" episode for Seribu Stories. A fiction short set in a town with one magical rule, told in first person, with planted clues and a twist or loophole ending, a look set per idea and word-by-word captions. Style is set per idea (default blocky 3D). Use for any In This Town idea, script or production run (idea agent, production agent, or Ravin asking for an episode).
---

# In This Town

Each episode is a self-contained fiction story. Every episode has a NEW town rule, new side characters and new places.
Raka is the recurring main character (narrator or hero) unless Ravin says otherwise. Facts are not required: nothing in
the episode is presented as real fact. If an episode does use a real fact, it still needs a real source (CLAUDE.md rules).

Studied from two references Ravin liked (a "guardian angel" twist story and a "your name pays you money" loophole
story). NEVER reuse their rules, objects, twists or lines. Learn the structure only.

## 1. The rule (the premise)
- Line 1 is always: "In this town, <one rule>." The rule fits in about 12 words and a kid could explain it.
- The rule touches everyday life: money, names, food, school, family, time, luck, looks, phones, promises, birthdays.
- The rule must carry a hidden consequence the audience will not see coming. Test: can you write the twist from the
  rule alone? If not, the rule is too thin. If the twist is obvious from line 1, it is too thin too.
- Good rule shapes: "every time X happens, you get/lose Y", "everyone has a Z, except...", "you can see A, but not B",
  "the thing you say most becomes...", "at midnight, ... swaps".

## 2. Two story engines (pick one per episode)
**A. Twist (emotional).** The ending recontextualizes what we saw. Runtime 80 to 140 s.
**B. Loophole (comedy / satisfying).** The hero finds a clever use of the rule. Fast escalation, big payoff. Runtime 60 to 95 s.

## 3. Beat sheet
1. **Rule** (0 to 3 s): "In this town, ..."
2. **Proof x2-3** (3 to 15 s): quick, spectacular, specific examples of the rule working on other people. Each one is a
   new visual. For loophole stories these are the lucky winners (the funny names, the rich kid).
3. **Me** (15 to 22 s): first person. Who I am in 1 to 2 short lines, with one concrete number ("I'm twelve",
   "three dollars in twelve years"). Make the narrator the exception or the underdog of the rule.
4. **The anomaly / the want**: someone or something that does not fit (eleven of something when most get one), or the
   hero's goal and plan.
5. **Montage of small odd details** (3 to 5 of them). In a twist story these are the CLUES: each looks like a cute
   quirk now and must be shown on screen, not only said. In a loophole story these are failed attempts (plan one,
   plan two) that escalate.
6. **The crisis / the turn**: the rule fires at the worst moment, or the hero notices the loophole (often from one
   small sound or line).
7. **The reveal / the payoff**: twist: replay at least 3 clues, one short line each, each reinterpreted ("She never let
   me get a word in, because..."). Loophole: rapid escalation to an absurd result ("by Monday, one million").
8. **Final line + final image**: one object callback, 3 to 6 words, lands the emotion or the joke. Cut right after it.

## 4. Writing rules
- Short spoken sentences, 4 to 12 words. Plain words a 12-year-old uses.
- Show, do not explain feelings. No "I felt sad".
- One recurring object motif (the thing that comes back in the final image).
- Every clue is fair: visible earlier, never invented at the reveal.
- Escalate numbers or stakes in every beat. No beat repeats a beat.
- Indonesian flavour is welcome (warung, angkot, gorengan, rupiah, sekolah, kampung) but the story must work for
  any viewer. English voice by default.
- The first 3 seconds decide everything: the rule must be weird enough to stop the scroll.

## 5. Idea scoring (idea agent)
Score each 0 to 10, total = weighted average:
- Rule hook, "wait, what?" in 3 s (x3)
- Hidden consequence / twist strength (x3)
- Relatable stakes: money, family, friends, school (x2)
- Visual variety: at least 6 different places or set pieces (x1)
- Shareability: who would you send this to? (x1)
Each idea JSON adds: "rule", "engine" ("twist" or "loophole"), "twist" (one sentence, hidden from the hook),
"clues" (list), "finalLine", "shareReason". Reject ideas whose twist is guessable from the rule.
Every idea also names its look, so Ravin sees the style before approving:
- "style": short label, e.g. "blocky 3D", "2D flat cartoon", "3D toon", "3D clay", "paper cutout", "knitted",
  "watercolor 2D", "pixel art". Pick the style that serves this story best and vary it between episodes.
- "styleNotes": one sentence on palette, materials and why the style fits the rule.
- "cast": [{"name","role","look"}] for Raka and every new character, "look" in a few words in that style.
If Ravin wrote an idea with "style" (and "styleBy": "you"), keep his style. Only fill it when it is empty.

## 6. Look and production
- **Style: the idea's "style", "styleNotes" and "cast"** decide the look. Build every character in that style.
  If the idea has no style, use the default blocky 3D town (design/style-samples/round2/blocky.html): rounded box
  characters with a drawn face decal, bright saturated houses, brick paths, trees, sky gradient, strong sun with soft
  shadows, warm grade. Raka is redrawn in the episode's style. Write "style" into job.json and into every new
  config/cast.json entry so the app shows it.
  Every episode builds NEW places for its story (shops, school, station, park, rooftop, house interiors).
- **Captions are mandatory**: `pipeline/remotion/src/lib/WordCaptions.tsx`, fed with `voice/words.json` words.
  One word at a time, big white with dark outline, highlight the motif word in yellow.
- **Cuts**: a new shot roughly every 2 to 4 s, one shot per beat line. Camera pushes and quick reaction close-ups.
- **Magic moments** (the rule firing): a bright flash (white or gold) plus a sound hit.
- **Voice**: Kokoro am_michael speed 1.1 (CLAUDE.md), or a younger voice if the narrator is a kid (try am_puck or
  af_heart) and keep it for the whole episode.
- **Music**: soft emotional piano or bell bed for twist stories, bouncy pizzicato for loophole stories, 10 LU under the
  voice, a silence beat right before the reveal.
- **Length**: follow the engine's runtime. Never pad.
- Everything else (render, mux, output folder, job.json) follows CLAUDE.md and jobs/README.md.
