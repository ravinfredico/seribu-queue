# My Sister Is a Teapot (2 parts)

Series: Raka stories (no series name on screen). Parts: 2. Engine: twist. World: new world (Brasswick, a steep clay workshop town). Setting: fantastical.
Premise: in Brasswick anyone can make anything with trade magic, but every making costs something of the same weight. Opening: regular hook (a confession with stakes), no "In this town" line, no "Luckily / Unluckily".
Raka's role: rule-breaker. Narration: first person (Raka telling it).
Environment: Brasswick, copper roofs and crooked chimneys on a steep hill. Raka's attic workshop with chalk circles on the floor, the cobbled market where traders swap bread for buttons on brass scales, Orla's tea shop, the steam tram that clanks over a rooftop bridge, the Guild Hall with a giant set of scales in the doorway, the misty quarry where the Weight Stone sleeps.
Style: 3D clay world, designer-toy 3D characters (the Cats Choose look, Ravin 10 Dec 2026). Copper, cream and smoky teal under a warm late sun with long chimney shadows, steam puffs and pigeons as the living layer. Grey mist for the quarry, gold light for the trade.
Cast (designer-toy figures): Raka (navy work smock to the ground, gold scarf, red cap with goggles pushed up, chalk on his hands), Mina (round cream clay teapot, dot eyes, rosy cheeks, red bow on the lid, steam when angry), Guild Master Orla (stout toy grandma, wide copper robe, tall flat navy hat, tiny gold spectacles), Dash (chunky toy sausage dog in a knitted gold jumper), the Weight Stone (round mossy clay boulder with a painted sleepy face), market traders and tram passengers as extras.
Motion: every move through src/lib/smoothMotion.ts (walkAt, turnTo, hopAt for the tram jump and the teapot hops, idle on every figure), no snaps.
Voices (Chatterbox, pipeline/tools/expressive_voice.py): RAKA raka.wav (voice D, ex + 0.1). ORLA adult_natural.wav. STONE adult_natural.wav, slowed and pitched down in the mix as a sound effect (one line). MINA (7 lines, 47 words): raka.wav like Kamose in The Cats Choose, unless Ravin approves a new girl voice. Ravin, please pick one when you approve: keep raka.wav for Mina, or let the production agent make a girl voice sample from Chatterbox's built-in voice (the voice_options.py way) and send it to you first. Dash and the extras do not speak.
Inspired by (internal only, never in the video, caption or hashtags): Fullmetal Alchemist: Brotherhood. Borrowed: two siblings break the law of equal exchange to bring back what they lost, one sibling ends up bound to an object, a hunt for a legendary stone, its terrible price, and the hero gives up his own power to bring the sibling back whole. Everything else is new: a teapot instead of armour, a lost dog instead of a parent, Brasswick, the Weight Stone, every name and every line. No quoted lines, catchphrases or move names.
Motif objects: the teapot and the scale. Highlighted caption words: weight, weighs, weigh, teapot.
Runtime: Part 1 about 295 words, about 82 s. Part 2 about 256 words, about 71 s. At about 3.6 words a second.

## Facts (real, with sources)
1. The law of conservation of mass: in a closed system mass stays constant, it can be neither created nor destroyed. Antoine Lavoisier expressed his conclusion in 1773 and popularized the principle.
   Wikipedia, "Conservation of mass": https://en.wikipedia.org/wiki/Conservation_of_mass
   Used in Part 1 line 5. The script says only "in 1773" and "mass can't be made from nothing".
2. The name dachshund is German for "badger dog" (Dachs, badger, and Hund, dog), and the breed was bred to scent, chase and flush out badgers.
   Wikipedia, "Dachshund": https://en.wikipedia.org/wiki/Dachshund
   Used in Part 1 line 10.
Everything else (Brasswick, trade magic, the Weight Stone, every character, three days of walking) is fiction. No other numbers are presented as fact.

## Script v1 (for review): 2 parts
Directions in brackets are for the expressive voice ("ex" level in voice/lines.json). Lines numbered from 1 in each part.

### Part 1 (about 295 words, about 82 s). Ends on a cliffhanger.
1. RAKA [excited, confessing, 0.85]: My little sister is a teapot. And honestly, that's completely my fault.
2. MINA [annoyed, 0.6]: Say "completely" again. I like that part.
3. RAKA [lively, 0.6]: In Brasswick, anyone can make anything with trade magic. Draw a chalk circle, pay the price.
4. RAKA [deadpan, 0.45]: The price is always the same weight. Want a loaf of bread? Pay a loaf of buttons.
5. RAKA [amused, 0.6]: In 1773, a real chemist called Lavoisier said it too. Mass can't be made from nothing. Our rule, with more powdered wigs.
6. RAKA [lively, 0.6]: Nobody in the market even looks at the scales. Old Orla just taps her chest and says...
7. ORLA [warm, 0.5]: Feels about right.
8. RAKA [proud, 0.65]: I'm the best young maker in town. I once made a brass bird. Perfect. Weirdly light.
9. RAKA [softer, 0.5]: Then Dash ran away. Dash is our sausage dog.
10. RAKA [deadpan, 0.45]: Dachshund means badger dog. Dash has never met a badger. Dash is scared of soup.
11. RAKA [hushed, 0.5]: Mina cried all night. So I drew the biggest circle our attic has ever seen.
12. RAKA [hushed, guilty, 0.45]: The book said to put your own heart in the middle. I rubbed that part out.
13. RAKA [panicked, 0.85]: The circle flashed. It wanted a dog's weight. It took Mina.
14. RAKA [fast, 0.8]: I grabbed what was left of her and poured it into the nearest thing. Mum's teapot.
15. MINA [furious, 0.75]: The flowery one, Raka. The flowery one.
16. RAKA [deadpan, 0.4]: Ten minutes later, Dash walked home on his own.
17. MINA [flat, 0.5]: Great. Love that for us.
18. RAKA [determined, 0.7]: So I'm fixing this. Mina rides in my bag, and her lid gets warm every time I do magic.
19. RAKA [lively, 0.75]: We jumped the steam tram over the rooftops. Mina screamed the whole way. Like a kettle.
20. MINA [offended, 0.65]: Don't say kettle.
21. RAKA [hushed, 0.5]: At the Guild Hall, Orla was waiting. No magic at all, and the happiest tea shop in Brasswick.
22. RAKA [hushed, 0.5]: She said the Weight Stone was real. It sleeps in the old quarry, and it gives back anything.
23. ORLA [grave, slow, 0.45]: For a price. And the price is you.

### Part 2 (about 256 words, about 71 s). Ends on the payoff.
1. RAKA [urgent, 0.85]: I found the stone that can turn my sister back. It wants to eat me.
2. MINA [dry, 0.55]: It said weigh, Raka. Not eat.
3. RAKA [deadpan, 0.45]: It had a mouth. I'm saying eat.
4. RAKA [calmer, 0.55]: Okay. One day earlier.
5. RAKA [lively, 0.6]: My sister is a teapot, because my magic went wrong. The only fix sleeps in a quarry, three days' walk away.
6. MINA [smug, 0.6]: And he carried me the whole way. I don't have legs. I have a spout.
7. RAKA [deadpan, 0.45]: Dash came too. Dash brought a sausage. Nobody knows where from.
8. RAKA [hushed, 0.5]: The quarry was all mist. And in the middle, a mossy boulder with a sleepy face.
9. RAKA [big, 0.85]: Then it opened its eyes. Each one bigger than our attic.
10. STONE [slow, deep, 0.4]: Put on my scale what weighs as much as her.
11. RAKA [hushed, inner voice, 0.45]: The guild master said that meant me. All of me. I stepped up anyway.
12. RAKA [quiet, 0.4]: Then I saw Mina's lid. Warm. Like every time I did magic.
13. RAKA [realising, 0.6]: The stone never said me. It said what weighs as much as her. To me.
14. RAKA [slow, 0.5]: Orla tapped her chest to weigh things. Because the real scale is in there.
15. RAKA [soft, 0.5]: My brass bird felt light because I made it for nobody.
16. RAKA [soft, 0.5]: And in the attic, the book asked for my heart. I rubbed it out.
17. RAKA [soft, steady, 0.55]: Nothing weighs more to me than making things. Except her.
18. RAKA [big, 0.8]: So I put my magic on the scale.
19. RAKA [lively, 0.7]: Gold light. A pop. And a very grumpy girl sitting in a pile of teapot pieces.
20. MINA [grumpy, warm, 0.6]: Took you long enough.
21. ORLA [warm, amused, 0.55]: Welcome to the no-magic club. We have biscuits.
22. RAKA [warm, smiling, 0.55]: Now I make tea the boring way.
23. RAKA [soft, 0.5]: She pours. I don't miss it.

## Jokes
About one every 6 to 9 s in Part 1 (12) and in the first half of Part 2 (8), then the reveal stays clean (in-this-town 4b).
- Part 1 lines 1 to 2: Mina enjoys Raka admitting fault. Kind: side character reaction. Visual: the teapot glares from the shelf, steam puff from the spout on "completely".
- Part 1 line 4: a loaf of buttons. Kind: rule taken literally. Visual: a baker's brass scale with a loaf on one pan and a heap of buttons shaped like a loaf on the other.
- Part 1 line 5: Lavoisier, with more powdered wigs. Kind: fact joke. Visual: a market trader wearing a giant powdered wig while weighing a fish.
- Part 1 line 7: "Feels about right." Kind: deadpan. Visual: Orla taps her chest, ignores the scale, which is tipping wildly behind her.
- Part 1 line 8: perfect brass bird, weirdly light. Kind: understatement. Visual: the bird floats up off his palm like a balloon, Raka grabs it.
- Part 1 line 10: badger dog scared of soup. Kind: fact joke plus deflation. Visual: Dash hides behind a chair from a steaming soup bowl, sweat drop card.
- Part 1 line 15: "The flowery one." Kind: character. Visual: the teapot is covered in pink roses, Mina's dot eyes furious, steam.
- Part 1 lines 16 to 17: the dog came home anyway. Kind: deadpan understatement after chaos. Visual: Dash trots in the attic door, wagging, Raka and the teapot stare, sweat drops.
- Part 1 lines 19 to 20: screams like a kettle. Kind: visual and character. Visual: speed lines on the tram jump, a whistle-steam jet out of the spout.
- Part 1 line 21: the happiest tea shop with no magic. Kind: background sight gag. Visual: through the window, customers laughing, a cat asleep in a cake stand.
- Part 2 lines 2 to 3: "weigh, not eat". Kind: sibling banter. Visual: dramatic zoom on the stone's huge mouth.
- Part 2 line 6: "I have a spout." Kind: character. Visual: the teapot on top of Raka's backpack like a queen on a throne, Raka bent double.
- Part 2 line 7: Dash's mystery sausage. Kind: running gag, absurd. Visual: Dash trotting with a sausage longer than himself.
- Part 2 line 9: eyes bigger than the attic. Kind: exaggeration. Visual: dramatic face zoom on Raka, sweat drop, the teapot rattles.
- Part 2 line 19: grumpy girl in teapot pieces. Kind: release after tension. Visual: toy Mina in a red bow sitting in clay shards, arms crossed.
- Part 2 line 21: the no-magic club has biscuits. Kind: callback (Orla, the happiest shop). Visual: Orla holds out a biscuit tin, Dash steals one.
- Part 2 line 23: She pours. Callback ending. Visual: Mina pours tea from a plain new teapot, Raka smiles.

## Beats (twist engine, over 2 parts)
Part 1
- Hook (line 1): flash-forward confession, the most absurd image: Raka sitting on the attic floor beside a teapot with a red bow and angry dot eyes. White flash and music button after line 2.
- Rule and proof (3 to 7): the chalk circle, the loaf of buttons, the Lavoisier wig, Orla's chest tap. Clue 1 (Orla taps her chest, not the scale).
- Me (8): the best young maker. Clue 3 (the brass bird feels too light).
- The want (9 to 11): Dash runs away, Mina cries, the big circle.
- The crime (12 to 15): clue 5 (the chalk heart in the middle, Raka's sleeve rubs it out on screen), the flash, Mina taken, the teapot.
- Deflation (16 to 17): Dash walks home.
- The quest (18 to 22): clue 2 (the lid glows warm and rattles when Raka chalks a small circle to open the tram gate), the rooftop tram chase with speed lines, clue 4 (Orla, no magic, the happiest shop), the Weight Stone named.
- Cliffhanger (23): Orla's face close-up, the Guild Hall scales tip toward Raka, cut on "you".
Part 2
- Hook (lines 1 to 3): the stakes of the cliffhanger, the stone's open mouth over Raka, then banter.
- Recap (4 to 7): one day earlier, one line recap for new viewers, the walk, the spout joke, the sausage.
- The stone (8 to 10): mist, the eyes open (dramatic zoom), the stone's one line.
- Quiet beat (11): Raka steps onto the stone scale, music drops, inner voice.
- Twist (12 to 17): silence beat before line 12, then the clues replayed one line each: the warm lid (clue 2), Orla's chest tap (clue 1), the light bird (clue 3), the rubbed-out heart (clue 5). The price was never Raka himself, it was what weighs as much as Mina to him.
- Trade (18 to 19): Raka puts his glowing chalk hands on the scale, gold flash, sound hit, Mina back as a girl.
- Button (20 to 23): "Took you long enough", the no-magic club (clue 4 paid off), Mina pours tea in Orla's shop.
Places: the attic workshop, the cobbled market, Orla's tea shop, the rooftop steam tram bridge, the Guild Hall with the giant scales, the road out of town, the misty quarry and the Weight Stone.

## Captions
Part 1: My little sister is a teapot. It's my fault. (Part 1) 🫖
Part 2: The stone that can save my sister wants me. (Part 2) 🫖
Hashtags for both: #animation #shorts #story #3danimation #siblings #magic #storytime #part1 (or #part2)
