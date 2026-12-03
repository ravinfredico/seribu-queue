# four-am-bell: work in progress (not queued)

Ravin (3 Dec 2026): rebuild the picture in the mromidev cartoon-3d-short look (2D cartoon cards in a toon 3D world with
the ink pass). Same idea, same locked script. The first 2D flat SVG draft was dropped.

Done
- voice/voice.wav + words.json (am_michael, speed 1.1, 87.0 s, 1.2 s silence beat after line 28)
- audio/fouram_audio.py + mix.wav (-15.1 LUFS, -0.86 dBTP, music +3 dB / SFX -6 dB standard). Re-run it if shot
  timings or F keys in story.js change (it reads events.json).
- jobs/four-am-bell/subtitles.en.srt (52 cues). jobs/four-am-bell/stills/ are from the OLD 2D draft: re-render.
- pipeline/remotion/src/videos/fouram/: FourAmBell.tsx (post chain from ShorterDay + captions + split screen for
  line 32 + memory grade), cast.ts (toon.ts bean cards + overlays), world.js (10 sets), story.js (41 shots, one per
  line). Registered in Root.tsx as FourAmBellShort (2600 frames). Events: node scripts/fa_events.mjs ../four-am-bell/events.json

To do
1. Stills check of all shots (node scripts/stills-swangle.mjs FourAmBellShort /tmp/x_ <mids> 0.5). Cameras were just
   re-framed with the rule: visible width = 0.42 x distance at fov 40. Check lines 9-40 in particular.
2. Save one still per shot to jobs/four-am-bell/stills/fNNNNN.jpg (replace the old ones).
3. Cast portraits for config/cast.json (mama, grandma, ujang, popstar, jingle-mayor, mosque-cat) with inputProps
   {portrait: who}, style "2D cards in 3D world". The PNGs in app/renderer/assets/cast/ are from the old draft.
4. Idea: set "style" to "2D cards in 3D world" (Ravin's choice), "jobSlug": "four-am-bell".
5. jobs/four-am-bell/job.json (number 6, postDate 2026-12-04, postTime 12:00 if still open), caption.txt, script.md,
   sources.md, status.json queued. Merge to main and push.
