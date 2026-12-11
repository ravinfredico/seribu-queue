# The Shortest Kid Who Jumped Over a House (1 part)

Series: Raka stories (no series name on screen). Parts: 1. Engine: twist. World: new world (Cloudhill, a clay mountain village above the clouds). Setting: fantastical.
Premise (hidden until line 27): on Cloudhill you jump as high as the person passing to you believes you can. Opening: regular hook (confession with an impossible image), no "In this world" line, no "Luckily / Unluckily".
Raka's role: underdog. Narration: first person (Raka telling it).
Environment: round clay houses on stilts above a sea of clay clouds, a patched skyball court on a cliff with a rope net, a school gym with a leaking roof, the noodle stall that sells tall soup, the rival school's shiny court with banners, the rope bridge to the tournament dome, the bus that climbs the hill backwards.
Style: 3D clay world, designer-toy 3D characters (the Cats Choose look, Ravin 10 Dec 2026). Sky blue, cream and sunset orange, bunting and drifting clouds as the living layer. Warm morning sun for the good days, flat grey light for the sick day, golden sunset for the final.
Motion: every move through src/lib/smoothMotion.ts (hopAt() for every jump with anticipation and landing squash, walkAt(), turnTo(), idle()), no snaps.
Voices (Chatterbox, pipeline/tools/expressive_voice.py): RAKA raka.wav (voice D, ex + 0.1). AMA adult_natural.wav. KENJI (4 lines, 9 words): raka.wav like Kamose in The Cats Choose, unless Ravin approves the kid voice option pipeline/tools/voices/kamose_kid.wav for him. Ravin, please pick one when you approve. The noodle man and Big Tomas do not speak.
Inspired by (internal only, never in the video, caption or hashtags): Haikyu!! Borrowed: the shortest player with a huge jump, the cold genius setter as partner, an attack that works only on trust, the big tournament lost, ending hungry for next year. Everything else is new: skyball on cliff courts above the clouds, the belief rule, the noodle stall, the sick day, every name and every line. No quoted lines, catchphrases or attack names.
Motif: the jump and Kenji's pass. Highlighted caption words: jump, jumped, Jump.
Runtime: about 321 words, about 87 to 89 s at 3.6 to 3.7 words a second. Twist engine (80 to 140 s in the skill), inside the 50 to 90 s per part rule.

## Facts (real, with sources)
1. Volleyball was invented in 1895 by William G. Morgan in Holyoke, Massachusetts, and he first called it "mintonette".
   Wikipedia, "Volleyball": https://en.wikipedia.org/wiki/Volleyball
   Used in line 4 (only the name is said, the year stays off screen to keep the line short).
2. The highest recorded jump by an insect is 70 cm (28 in), by the froghopper (Philaenus spumarius), which grows to about 1/4 in long.
   Guinness World Records, "Highest jump by an insect": https://www.guinnessworldrecords.com/world-records/highest-jump-by-an-insect
   Used in line 12.
Everything else (Cloudhill, skyball, the belief rule, every character, Mrs Pell's house, eleven water bottles, the one point score) is fiction. No other numbers are presented as fact.

## Script v1 (for review): 1 part
Directions in brackets are for the expressive voice ("ex" level in voice/lines.json). Lines numbered from 1.

### Part 1 (about 321 words, about 88 s). Ends on the payoff.
1. RAKA [excited, 0.85]: I'm the shortest kid on my team. Yesterday I jumped over a house.
2. RAKA [deadpan, 0.45]: Not a small house. Mrs Pell's house. With the chimney.
3. RAKA [lively, 0.6]: Up here in Cloudhill, every kid plays skyball. Cliff courts, clouds instead of a floor.
4. RAKA [amused, 0.6]: Its little cousin down on the ground, volleyball, was first called mintonette.
5. RAKA [deadpan, 0.4]: Which sounds like a breath mint.
6. RAKA [lively, 0.6]: Some kids here jump impossibly high. I held the water bottles. All eleven.
7. RAKA [dry, 0.5]: Then Coach Ama paired me with Kenji. Best setter in school. Worst mood on the mountain.
8. KENJI [grumpy, 0.5]: You're short.
9. RAKA [deadpan, 0.4]: Thanks, Kenji. I had noticed.
10. RAKA [excited, 0.85]: But on his first pass, I went up, and up, and landed in the noodle stall.
11. RAKA [sheepish, 0.5]: The noodle man sells tall soup. He did not order a short kid in it.
12. RAKA [impressed, 0.65]: A real bug, the froghopper, is a quarter inch long and jumps seventy centimetres.
13. RAKA [proud, 0.6]: So, scientifically, I'm a bug. A very confident bug.
14. RAKA [deadpan, 0.45]: But on the captain's passes, I jumped like a normal short person.
15. RAKA [lively, 0.7]: On Kenji's passes, I cleared rooftops.
16. RAKA [curious, 0.55]: Every night Kenji stayed late to practise alone. Always on my court.
17. KENJI [shouting, 0.9]: Jump!
18. RAKA [excited, 0.8]: When he shouted, I went highest. A pigeon looked me in the eye.
19. RAKA [mystery, 0.55]: Wait. Why only his passes?
20. RAKA [dry, 0.5]: Coach Ama woke from her nap for one sentence.
21. AMA [sleepy, knowing, 0.45]: It's not your legs.
22. RAKA [deadpan, 0.4]: Very helpful, Coach.
23. RAKA [worried, 0.6]: The day before the final, Kenji got sick, and I jumped as high as a sandwich.
24. RAKA [hushed, inner voice, 0.4]: So it was never me.
25. RAKA [tense, 0.7]: Final day. Kenji came anyway. Red nose, scarf, frown. Across the net, Big Tomas, the tallest blocker on the mountain.
26. RAKA [hushed, 0.45]: Kenji looked at me. Just once.
27. RAKA [soft, 0.55]: Then I understood. Up here, you jump as high as your passer believes you can.
28. RAKA [warm, 0.55]: His passes. His late nights. His shouting. He believed in me more than anyone.
29. KENJI [hoarse, fierce, 0.8]: Jump.
30. RAKA [huge, 0.95]: I flew over Big Tomas. Over the net. Over the dome's first window.
31. RAKA [flat, 0.45]: We still lost. By one point.
32. RAKA [soft, smiling, 0.55]: But on the bus home, Kenji didn't even look up.
33. KENJI [grumpy, warm, 0.55]: Next year, the dome.

## Jokes
11 jokes, about one every 8 s up to the reveal. The last 15 s (lines 27 to 33) stay clean for the emotion, per section 4b.
- Line 2 (about 4 s): "Not a small house. Mrs Pell's house. With the chimney." Kind: escalation, deadpan. Visual: hook replay, Raka's shoes skim the chimney pot, smoke puffs around him, Mrs Pell at her window with a teacup, speed lines.
- Lines 4 to 5 (about 11 to 15 s): volleyball was first called mintonette, "which sounds like a breath mint." Kind: fact joke. Visual: a tiny clay volleyball court far below the clouds through a gap, then a toy mint tin pops open with a ball inside.
- Line 6 (about 15 s): "I held the water bottles. All eleven." Kind: exaggeration. Visual: Raka wobbling under a stack of eleven bottles while kids fly past overhead, sweat drop card.
- Lines 8 to 9 (about 23 s): "You're short." "Thanks, Kenji. I had noticed." Kind: character, deadpan. Visual: dramatic face zoom on Kenji's frown, then Raka's flat stare.
- Lines 10 to 11 (about 25 to 33 s): Raka lands in the tall soup, "He did not order a short kid in it." Kind: physical plus pun. Visual: Raka in a giant bowl up to his chin, a noodle on his head, the noodle man's sweat drop.
- Line 13 (about 38 s): "So, scientifically, I'm a bug. A very confident bug." Kind: fact joke. Visual: a toy froghopper next to Raka striking the same pose, sparkle eyes.
- Line 14 (about 40 s): "I jumped like a normal short person." Kind: deflation. Visual: a tiny hop, the ball bonks his head.
- Line 18 (about 50 s): "A pigeon looked me in the eye." Kind: exaggeration, sight gag. Visual: mid-air beside a clay pigeon on a bunting line, both blink, speed lines.
- Lines 20 to 22 (about 53 to 58 s): Coach Ama wakes for one sentence, "Very helpful, Coach." Kind: character, deadpan. Visual: Ama snoring under her sunhat, one eye opens, line, back to snoring with a bubble.
- Line 23 (about 58 s): "I jumped as high as a sandwich." Kind: exaggeration. Visual: Raka's jump next to a sandwich on the bench, same height, grey light.
- Line 25 (about 64 s): the noodle man in the stands wearing a soup bowl as a hat, cheering. Kind: callback, background sight gag.

## Beats (twist engine)
- Hook (1 to 2): flash-forward, the most absurd image: tiny Raka sailing over a round stilt house in sunlight, speed lines. White 4 frame flash and music button after line 1.
- Setup (3 to 7): Cloudhill, cliff courts above clouds, kids flying high, Raka with the bottles, Coach pairs him with Kenji.
- First flight (8 to 13): Kenji's pass, the noodle stall landing, the froghopper fact.
- Clues montage (14 to 18), each shown on screen:
  - Clue 1 (lines 10, 14, 15): the captain's pass, tiny hop. Kenji's pass, rooftops. Show both side by side in one court shot.
  - Clue 2 (line 16): night court with lanterns, Kenji alone on Raka's court, a ball basket, he watches Raka's empty spot.
  - Clue 3 (lines 17 to 18): Kenji shouts, Raka goes highest (gold rim light on the shout).
- Mystery beat (19): "Wait. Why only his passes?"
- Clue 4 (20 to 22): Coach Ama, "It's not your legs." She glances toward Kenji before she sleeps again.
- Clue 5 (23): Kenji in bed with a scarf, Raka at practice with the captain passing, sandwich-height jump, grey light.
- Quiet beat (24): inner voice, empty court, wind in the bunting, music drops to one piano note.
- Final (25 to 26): rope bridge to the dome, Big Tomas towering in red with a tall gold cap, Kenji red-nosed. Dramatic face zoom on Kenji, then silence beat (about 0.8 s) before the reveal.
- Reveal (27 to 28): the rule told plainly, quick replay of clues 1, 2 and 3 in one short line each (memory shots in a soft vignette).
- Payoff (29 to 30): Kenji's hoarse "Jump.", the highest flight of the video over Big Tomas, gold flash, speed lines, past the dome's window.
- Ending (31 to 33): scoreboard as a toy abacus of clay beads one bead short (no text), the backwards bus going down the hill at sunset, Kenji with folded arms, final line. Cut right after "dome".
Places: Mrs Pell's stilt house, the cliff court, the noodle stall, the school gym with the leaking roof (buckets), the night court with lanterns, Kenji's bedroom, the rope bridge, the tournament dome, the rival court with banners, the backwards bus.

## Caption
The shortest kid on the team just jumped over a house. 🏐☁️
Hashtags: #animation #shorts #story #3danimation #underdog #sports #wholesome #storytime
