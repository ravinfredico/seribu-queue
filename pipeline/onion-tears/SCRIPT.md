# In This Town: The Day I Found Onions

Series: "In this town". Engine: escalation (comedy, no twist, each beat bigger, ends on the biggest image). World: new world (a desert planet under two suns). Setting: fantastical (invented planet, invented names).
Rule: On this desert planet, tears are money, and nobody has cried in years. Opening: rule.
Raka's role: the lucky one. Narration: first person (Raka telling it).
Environment: a low-poly desert planet under two suns. Canyon town of sandstone domes with copper water tanks, the tear bank (tiny glass vials behind bars), the market of cactus stalls and camel-sized beetles, Raka's family dome with a dusty greenhouse at the bottom of the canyon, the crash-landed supply pod, and finally the planet's first sea with dome roofs poking out like islands.
Style: low-poly 3D world (faceted dunes, mesas and domes in burnt orange, rust and turquoise, two hot suns with long double shadows), flat 2D cartoon cards for the characters (in-this-town section 0 item 14). The ending turns the whole frame from orange to blue.
Voices (Chatterbox, pipeline/tools/expressive_voice.py): NARRATOR and RAKA both raka.wav (voice D, first person so the same voice), TAVI adult_natural.wav. Zel, Oona and the beetle do not speak. Two voices, no new voice clip needed.
Idea: ideas/2026-12-08-onion-tears.json.
Method: mromidev cartoon-3d-short (paradox hook, proof, mystery beat, "Luckily / Unluckily", "You see," with a real fact, callback ending) plus the in-this-town skill.
Motif: the tear vial (one tear, then forty, then a bucket, a vault, a river, an ocean). Highlighted caption words: tears, onion.
Runtime target: 275 words at about 3.7 words a second plus one silence beat, about 75 s (escalation runtime 45 to 75 s).

## Facts (real, with sources)
1. Cutting an onion breaks its cells and releases the enzyme alliinase. A chain of reactions (the last step by lachrymatory-factor synthase) makes propanethial S-oxide, a volatile gas whose vapour reaches the eye and triggers tears.
   University of Bristol, School of Chemistry, Molecule of the Month, "Propanethial S-oxide": https://www.chm.bris.ac.uk/motm/pso/psoh.htm (opened 8 Dec 2026).
   Used in lines 21 and 22.
2. In Hungary's 1945 to 1946 hyperinflation, "the value of money was halved roughly every 15 hours or, in other words, it took that long for the prices to double."
   Magyar Nemzeti Bank (central bank of Hungary), "70 years of the forint: road from hyperinflation to price stability": https://www.mnb.hu/letoltes/mnb-70-years-of-the-forint-road-from-hyperinflation-to-price-stability.pdf (opened 8 Dec 2026). The same paper notes that on 10 July 1946 prices almost doubled within 11 hours, so the line says "about every fifteen hours".
   Used in line 17.
Everything else (the planet, the rule, the characters, one tear for a week of bread, forty tears, twelve years, Friday) is fiction. No other numbers are presented as fact.

## Script v1
0. NARRATOR (excited, 0.8): On this desert planet, tears are money. I just found a crate of onions.
1. NARRATOR (lively, 0.7): One tear buys a week of bread. Two buy a goat.
2. NARRATOR (deadpan, 0.4): The bank counts tears with tweezers. Each vial has a tiny lock.
3. NARRATOR (deadpan, 0.4): Sad movies are banned. The police call it printing money.
4. NARRATOR (warm, 0.5): Grandpa says the last real cry was a wedding, twelve years ago.
5. TAVI (wistful, misty-eyed, 0.6): "The cake fell over. It was beautiful."
6. NARRATOR (matter-of-fact, 0.5): I'm Raka, twelve. Lifetime savings: zero tears.
7. NARRATOR (lively, 0.7): Then a supply pod crashed behind our dome.
8. NARRATOR (curious, 0.6): One crate inside. "Engine room snacks."
9. NARRATOR (curious, short pause after, 0.5): I cut one open.
10. RAKA (sobbing and confused, 0.9): "Why am I crying? I'm not even sad!"
11. NARRATOR (excited, 0.9): One onion. Forty tears. Richest kid on the planet.
12. NARRATOR (proud, building, 0.7): I bought bread for a year. Then a goat. Then my goat a goat.
13. NARRATOR (uh-oh to lively, 0.7): By lunch, everyone knew. By dinner, onion chopping was a national sport.
14. TAVI (sobbing, triumphant, 0.9): "I'm back!"
15. NARRATOR (faster, uneasy, 0.7): Then Oona's bread went from one tear to two, four, eight. Every hour.
16. (beat, 0.25 s)
17. NARRATOR (deadpan, 0.4): Real Hungary, 1946: prices doubled about every fifteen hours. We did it in one.
18. NARRATOR (hushed, 0.5): Wait. If everyone's rich... who's rich?
19. NARRATOR (deadpan, 0.4): Luckily, nobody was poor anymore.
20. NARRATOR (deadpan, flatter, 0.3): Unluckily, a loaf of bread now cost a bucket.
21. NARRATOR (explaining, 0.6): You see, cutting an onion breaks its cells and makes a gas that floats into your eyes.
22. NARRATOR (explaining, wry, 0.5): Your eyes cry. They don't care how rich you are.
23. NARRATOR (escalating, 0.8): Nobody could stop. The bank vault filled. Zel ran out of tiny locks.
24. NARRATOR (big, 0.9): Tears filled the streets, then became a river.
25. NARRATOR (realizing, 0.7): Downhill. To the lowest dome in the canyon. Ours.
26. NARRATOR (big, awed, 0.9): By Friday, the desert was the planet's first ocean.
27. NARRATOR (deadpan, 0.4): The beetle got a life jacket. He refused to discuss it.
28. NARRATOR (slow, deadpan, 0.4): Water was free. Tears were worthless.
29. (silence beat, about 0.8 s, before the final beat)
30. NARRATOR (hushed, 0.5): And the rarest thing on the planet was now underwater.
31. RAKA (hopeful, holding up a tear vial, 0.7): "Anyone selling sand?"

Line 16 and 29 are timing beats, not spoken.

## Jokes
About 75 s and 19 jokes, one every 4 s on average, never a gap over 9 s.
| Line | Joke | Kind |
|---|---|---|
| 1 | Two tears buy a goat | exaggeration |
| 2 | The bank counts tears with tweezers, each vial with a tiny lock | rule taken too literally, visual |
| 3 | Sad movies are banned as "printing money" | rule taken too literally |
| 4-5 | The last real cry was at a wedding when the cake fell over, "It was beautiful." | character reaction, deadpan |
| 6 | Lifetime savings: zero tears | deadpan understatement |
| 8 | The crate is labelled "Engine room snacks." | sight gag, label |
| 10 | "Why am I crying? I'm not even sad!" | character |
| 11 | One onion, forty tears, richest kid on the planet | escalation |
| 12 | Then a goat. Then my goat a goat | rule of three, callback to line 1 |
| 13 | Onion chopping becomes a national sport overnight (onion goggles, a scoreboard of tears) | exaggeration, visual |
| 14 | Grandpa, sobbing with joy: "I'm back!" | character callback to line 4 |
| 15 | Oona flips the price board every hour, her abacus taller than her | escalation, background sight gag |
| 17 | Real Hungary needed about fifteen hours to double prices, the planet did it in one | fact joke (sourced) |
| 18 | "If everyone's rich... who's rich?" | mystery beat, wordplay |
| 19-20 | Luckily nobody was poor / bread now costs a bucket | Luckily / Unluckily |
| 22 | Your eyes don't care how rich you are | fact joke (sourced), wry tag |
| 23 | Zel ran out of tiny locks | callback to line 2 |
| 27 | The beetle in a life jacket refuses to discuss it | deadpan, visual |
| 31 | "Anyone selling sand?" from the richest kid on a sea planet | reversal, callback |

## Beats (in-this-town beat sheet, escalation engine)
1. Rule: line 0. Hook shot: the rule firing at its most absurd, a flash-forward of Raka on the family dome roof in the middle of a turquoise sea at sunset, a crate of onions under his arm, the beetle floating by in a life jacket. White flash plus music button after line 0.
2. Proof x3: lines 1 to 3. Market stall where a single glinting tear vial buys a huge stack of bread and a goat (1). Tear bank: Banker Zel with tweezers, rows of vials behind bars, each with a tiny padlock (2, CLUE: vials with tiny locks). Canyon street: a cinema dome boarded up, a police officer confiscating a tissue box (3).
3. Grandpa Tavi on the dome porch, fan hat spinning, a framed photo of the fallen wedding cake (4 to 5, CLUE: the last real cry twelve years ago).
4. Me: line 6. Raka in his poncho and goggles, turning out an empty vial pouch. The family dome sits at the very bottom of the canyon, all the street ramps sloping down to it (CLUE: lowest dome, set up in the wide here and again in line 7).
5. The want / anomaly: lines 7 to 9. The supply pod streaks across both suns and smokes behind the dome. The crate stencil reads "ENGINE ROOM SNACKS" (CLUE). Knife, one onion on the greenhouse bench.
6. The rule fires: lines 10 to 11. Gold flash plus sound hit, tears stream into vials, Zel's tweezers drop.
7. Escalation 1: line 12. Bread mountain, a goat, then a second smaller goat on the goat.
8. Escalation 2: lines 13 to 14. Whole town chopping on the street, onion goggles, a tear scoreboard, Tavi sobbing and lifting a vial like a trophy.
9. Escalation 3: line 15. Oona's market board flipping 1, 2, 4, 8 with a clock beside it (CLUE: prices double every hour), her huge abacus. Line 17: a quick inset of a 1946 style price tag flipping slowly beside our board flipping fast (no real people, no real banknote designs).
10. Mystery beat: line 18. Raka on his bread mountain, frozen.
11. Luckily / Unluckily: lines 19 to 20. Everyone with full vial belts, then a customer pouring a whole bucket of tears for one loaf.
12. "You see,": lines 21 to 22. Cutaway: a giant cartoon onion slice, cells popping, a little green gas cloud drifting up into a giant cartoon eye, the eye squirting.
13. Escalation 4: lines 23 to 25. Bank vault overflowing, Zel with an empty tiny-lock box. Tears pour along the streets and down the ramps into a river, the camera follows the flow down to Raka's dome at the bottom.
14. Escalation 5, the biggest image: lines 26 to 28. Wide from above, the canyon is a turquoise ocean, dome roofs as islands, the two suns reflected. Grade swings from orange to blue. The beetle bobs past in a life jacket.
15. Silence beat (29), then lines 30 to 31: the last dry patch of sand sinks, Raka on the roof holds up a full tear vial to a passing boat. Cut on "sand".

## Caption
On this desert planet, tears are money. I just found a crate of onions. 🧅💧 How rich is too rich? Send this to the friend who cries at every movie.

#InThisTown #SeribuStories #animation #shortstory #comedy #onions #shorts
