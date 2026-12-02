# Seribu short: production notes (claude-animated-shorts skill, run 2026-12-02)

## Where things are
- Script + facts: `~/seribu-short/SCRIPT.md`
- Voice: `~/seribu-short/voice/` (Kokoro am_michael x1.06, `make_voice.py`; words.json from prefix synthesis + quiet-point snapping, hand-fixed min 0.09 s per word)
- Sound: `~/seribu-short/audio/seribu_audio.py` (template dsp.py + instruments.py), `mix.wav` -15.2 LUFS, TP -1.0 dBTP, 67.767 s
- Picture: `~/seribu-remotion/src/videos/seribu/` (Seribu.tsx, story.js, world.js, ink/lensblur/grade from the template), 3D characters in `src/seribu/cast3d.js`
- Composition `SeribuShort`, 1080x1920 @30, final at `--scale 1.3333333333333333` (1440x2560)

## Deviations from the skill (and why)
- Characters are 3D meshes (user asked for 3D that keeps the reference look), not Canvas2D cards. They sit on layer 0, so the InkPass outlines them, plus a ~10 px inverted hull.
- No Kenney assets (not downloadable here); all props are procedural.
- `@react-three/postprocessing` EffectComposer renders blank under Remotion 4.0.548 + R3F 9, so Seribu.tsx drives the same pass order (ink, lens pre, lens main, bloom + NEUTRAL tone map + grade, MSAA 4) with a plain postprocessing EffectComposer inside `useFrame(..., 1)`. The stock BridgeShort template renders blank for the same reason.
- `--scale 1.3333` makes 2559.94 px in this Remotion version; use `1.3333333333333333`.
- words.json: no speech-to-text model reachable (HuggingFace blocked), so word times come from synthesizing growing prefixes of each line.

## Verifier rounds (Opus, max effort)
- R1: colour day 6, golden 4, lighting 5, ink 5, textures 3, characters 7, DOF 6, composition 5
- R2: 7 / 5 / 6 / 8 / 6 / 8 / 6 / 5
- R2 fixes applied before the final: golden sky inverted (horizon #FFD9A0, top #7A5BA8), toon coin, lower roof pitch + zinc roofs, smaller desaturated sachets, cart glass 0.12, brown gorengan, bigger car bow, side-swept hair, tahu shot reframed, open hijab.
