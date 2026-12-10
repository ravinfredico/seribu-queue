# In This Town: Whistle Post

Series: "In this town". Engine: twist. World: new world (Portolin, a clay harbour town on a sea cliff). Setting: fantastical.
Rule: In this world, at thirteen, you leave home for a year with one magic gift. Opening: rule.
Raka's role: newcomer. Narration: first person (Raka telling it).
Voices (Chatterbox, pipeline/tools/expressive_voice.py): RAKA raka (voice D), GRAN adult_natural. Shelby only clicks (SFX), Raka translates. Pip and the town kids are told through Raka, so no new voice is needed.
Idea: ideas/2026-12-10-whistle-post.json. Script for Ravin's review.
Inspired by (internal only, never in the video, caption or hashtags): Kiki's Delivery Service. Borrowed: the year away at thirteen, a flying delivery job in a seaside town, losing the magic through burnout, getting it back by saving a flying-obsessed friend. Everything else is new: whistled wind instead of a broom, a hermit crab instead of a cat, kites, the lighthouse, the goat, every line.
Style: 3D clay world, designer-toy 3D characters (the Cats Choose look, Ravin 10 Dec 2026). Bright sea sun for the boom, grey flat light for the dry spell, golden light for the rescue.
Motion: every move through src/lib/smoothMotion.ts (walks, turns, hops, kite flights, the glider fall), no snaps.
Motif objects: the kite and the whistle. Highlighted caption words: wind, whistle, whistled, whistling.
Runtime target: about 400 words at about 3.6 words a second, about 110 s (twist runtime 80 to 140 s).

## Facts (real, with sources)
1. In 1848 a teenage boy, Homan Walsh, won a contest by flying his kite across the Niagara gorge. The kite string was used to pull across heavier lines and then the cables for the first suspension bridge there.
   Niagara Falls Info, "The First Suspension Bridge": https://www.niagarafallsinfo.com/niagara-falls-history/niagara-falls-municipal-history/historic-bridges-in-niagara/the-first-suspension-bridge
   Historic Lewiston, "Homan Walsh": https://historiclewiston.org/wp-content/uploads/2016/08/Homan-Walsh-Falls-Kite-3.pdf
   Used in line 12. Sources disagree on his exact age (15 or 16), so the script says "a teenage boy" only.
2. Hermit crabs line up by size and swap shells in a chain, each moving into the shell the next crab just left (a vacancy chain).
   Scientific American, "Life's a Shell Game": https://www.scientificamerican.com/article/life-shell-game-hermit-crabs-exchange-shells
   Discover, "Hermit Crabs Line Up By Size to Exchange Shells": https://discovermagazine.com/planet-earth/hermit-crabs-line-up-by-size-to-exchange-shells
   Used in line 22. Sources disagree on whether the line runs biggest first or smallest first, so the script says "by size" only.
Everything else (the world, the rule, Portolin, nine hundred stairs, the characters) is fiction. No other numbers are presented as fact.

## Script v1 (for review)
Directions in brackets are for the expressive voice ("ex" level in voice/lines.json).
1. RAKA [excited, 0.8]: In this world, at thirteen, you leave home for one year with one magic gift.
2. RAKA [deadpan, 0.4]: Mine is whistling.
3. RAKA [lively, 0.7]: I whistle, and the wind comes running. Like a giant invisible dog.
4. RAKA [proud, 0.6]: So I packed a kite, a map, and Shelby.
5. RAKA [dry, 0.5]: Shelby is a hermit crab. He only came for the free travel.
6. RAKA [bright, 0.7]: We landed in Portolin. A cliff town with nine hundred stairs and zero delivery boys.
7. RAKA [excited, 0.8]: So I opened Whistle Post. Tie your parcel to my kite, I whistle, and the wind carries it up the hill.
8. RAKA [lively, 0.6]: Gran Odda at the lighthouse gave me a room. If I swept the stairs.
9. GRAN [gruff, warm, 0.6]: All of them.
10. RAKA [deadpan, 0.4]: All nine hundred.
11. RAKA [lively, 0.6]: You see, a kite carrying things is not a silly idea.
12. RAKA [impressed, 0.7]: In 1848, a teenage boy flew his kite across the Niagara gorge, and his kite string became the first line of a real bridge.
13. RAKA [proud, 0.6]: So, basically, I work in engineering.
14. RAKA [quick, happy, 0.8]: Luckily, business boomed. Cakes. Letters. A goat. Don't ask about the goat.
15. RAKA [tired, 0.5]: Unluckily, I whistled from sunrise to midnight. I stopped humming. I stopped looking at the sea.
16. RAKA [flat, 0.4]: The town kids called me Errand Boy. I didn't even argue.
17. RAKA [hushed, 0.4]: Then one morning, I whistled... and nothing came.
18. RAKA [panicked, 0.85]: No breeze. No gust. Not even a sneeze of air.
19. RAKA [deadpan, 0.4]: Shelby clicked twice. That means, "You broke the dog."
20. RAKA [sad, slow, 0.4]: The parcels piled up. Gran's stairs got dusty. I stopped going outside.
21. RAKA [soft, 0.5]: Then Shelby moved house.
22. RAKA [amused, 0.6]: Real hermit crabs do this. They line up by size and swap shells in one big chain, so everyone ends up in a home that fits.
23. RAKA [dry, 0.5]: Shelby tried to force his way into a shell two sizes too small. Shelby got stuck. Shelby clicked once. I think it meant, "Take a break, genius."
24. RAKA [calm, 0.5]: So I did. No kites. No orders. Just noodles with Gran, watching the boats.
25. RAKA [worried, rising, 0.7]: That's when Pip, the boy who builds flying machines, pedalled his glider off the cliff.
26. RAKA [panicked, 0.9]: The air went still. Pip went down. Straight toward the sea.
27. RAKA [hushed, inner voice, 0.6]: I didn't think about orders. I didn't think about Errand Boy. I just wanted Pip to fly.
28. RAKA [big, 0.9]: So I whistled.
29. RAKA [huge, 0.95]: And the wind came running. The biggest gust Portolin has ever seen.
30. RAKA [lively, 0.75]: It scooped up the glider, spun it twice, and dropped Pip right onto Gran's freshly swept stairs.
31. GRAN [deadpan, 0.5]: Wipe your feet.
32. RAKA [warm, 0.6]: The wind never left. I had just stopped whistling because I wanted to.
33. RAKA [soft, smiling, 0.55]: Now I whistle for work. And sometimes, just for the goat.

About 400 words, about 110 s at 3.6 words a second (inside the twist runtime of 80 to 140 s).

## Jokes
About one every 6 to 9 s (in-this-town 4b).
- Line 2: the big magic gift is just whistling. Kind: deflation. Visual: other kids' gifts (a glowing sword, a dragon egg) next to Raka puckering his lips, sweat drop card.
- Line 3: the wind as a giant invisible dog. Kind: simile. Visual: leaves and dust bound around Raka like a dog jumping up, laundry wags.
- Line 5: Shelby only came for the free travel. Kind: character. Visual: Shelby on Raka's shoulder wearing tiny toy sunglasses on his eye stalks.
- Line 6: nine hundred stairs, zero delivery boys. Kind: rule of numbers. Visual: an old woman halfway up the stairs, a cake melting in her arms.
- Lines 9 to 10: "All of them." "All nine hundred." Kind: callback, deadpan. Visual: dramatic zoom on Raka's face, sweat drop, the camera tilts up an endless staircase.
- Line 13: "I work in engineering." Kind: fact joke. Visual: Raka in a tiny hard hat, a parcel swinging on his kite string.
- Line 14: "A goat. Don't ask about the goat." Kind: escalation, running gag. Visual: a toy goat in a harness floating up the hill, chewing a letter.
- Line 18: "Not even a sneeze of air." Kind: escalation. Visual: Raka sneezes at the kite on purpose, it does not move.
- Line 19: "You broke the dog." Kind: callback to line 3. Visual: Shelby clicks twice, a little dog-ghost card with a bandage.
- Line 23: Shelby stuck in a too-small shell. Kind: physical. Visual: Shelby wedged halfway into a thimble-sized shell, legs kicking.
- Line 31: "Wipe your feet." Kind: deadpan callback to the stairs. Visual: Pip in a heap on the stairs, Gran holding out a broom without looking up from her noodles.
- Line 33: the goat comes back. Kind: callback ending. Visual: the goat floats past on a kite, chewing.

## Beats (in-this-town beat sheet, twist engine)
- Hook (lines 1 to 3): the rule and the "useless" gift, white flash and music button after line 2, the wind-dog gag.
- Setup (4 to 10): the trip, Portolin, Whistle Post opens, Gran's room deal. Clue 1: Raka whistles for fun on the stairs and the wind dances with Gran's laundry.
- Proof, "You see," (11 to 13): the Niagara kite fact.
- Luckily / Unluckily (14 to 16): the boom, then the grind. Clue 3: he stops humming (we hear his little tune drop out of the music).
- Turn (17 to 20): the wind is gone. Clue 2: Raka laughs once at Shelby's clicks and a tiny breeze lifts the laundry behind him, he does not see it.
- Mid beat (21 to 24): Shelby's shell swap. Clue 4: forcing does not fit. Clue 5: Gran only tells him to eat and rest, never to fix the wind.
- Climax (25 to 30): Pip's glider falls, quiet inner-voice beat (silence in the music), the whistle, golden light, speed lines, gold flash.
- Twist (32): the wind never left, he stopped whistling for joy.
- Button (31, 33): "Wipe your feet", the goat callback.
Places: the home village dock (line 1 to 4), the boat, Portolin's stairs, the lighthouse and noodle window, the Whistle Post shed with parcel shelves, the harbour crab pool, Raka's small room, the cliff-top crate ramp, the sea below.

## Caption
He could whistle up the wind. Then one day the wind stopped coming. 🪁

#animation #shorts #story #3danimation #kite #wholesome #burnout #storytime
