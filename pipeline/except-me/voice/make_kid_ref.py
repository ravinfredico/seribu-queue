# Raka's kid voice reference (Ravin, 7 Dec 2026: the Kokoro-made raka_puck clip sounded like a bot; Parler-TTS could not
# finish downloading). A natural Chatterbox take (its built-in voice, from a real recording) read with energy, pitched up
# 5 semitones (formants move with it, which reads as a younger kid), saved as pipeline/tools/voices/raka_kid.wav for
# Chatterbox to clone. Then a two-line test read with the new reference.
import os, numpy as np, soundfile as sf, torch, librosa, warnings; warnings.filterwarnings("ignore")
from chatterbox.tts import ChatterboxTTS
HERE = os.path.dirname(os.path.abspath(__file__)); TOOLS = os.path.join(HERE, "..", "..", "tools", "voices")
m = ChatterboxTTS.from_pretrained(device="cuda"); torch.manual_seed(3)
txt = "Okay, so listen. I just moved here, and honestly? Everybody in this town is a little bit weird. But that's fine! I'm totally fine."
w = m.generate(txt, exaggeration=0.7, cfg_weight=0.4, temperature=0.8).squeeze().cpu().numpy()
k = librosa.effects.pitch_shift(w.astype(np.float32), sr=m.sr, n_steps=5.0)
k = k / max(1e-6, np.abs(k).max()) * 0.9
sf.write(os.path.join(TOOLS, "raka_kid.wav"), k, m.sr)
parts = []
for j, (t, ex) in enumerate([("In this town, everyone is a serial killer. Except me.", 0.8), ("I practiced my scary stare in the mirror. The mirror looked bored.", 0.45)]):
    torch.manual_seed(7 + j); y = m.generate(t, audio_prompt_path=os.path.join(TOOLS, "raka_kid.wav"), exaggeration=ex, cfg_weight=0.4, temperature=0.8).squeeze().cpu().numpy(); parts += [y, np.zeros(int(0.5 * m.sr))]
a = np.concatenate(parts); sf.write(os.path.join(HERE, "design", "kid_test.wav"), a, m.sr)
f0, vf, _ = librosa.pyin(a[: m.sr * 4], fmin=70, fmax=500, sr=m.sr)
print("ref dur", round(len(k) / m.sr, 2), "test median f0", round(float(np.nanmedian(f0)), 1))
