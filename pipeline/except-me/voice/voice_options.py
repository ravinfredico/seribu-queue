# Voice options for Ravin to pick (7 Dec 2026). All Chatterbox (emotion per line), different references:
#   A natural  : Chatterbox's built-in voice (a real recording), no reference
#   B kid      : the built-in voice pitched up 8 semitones as the reference (a clearly younger kid)
#   C deep     : the built-in voice pitched down 3 semitones (a deadpan storyteller)
#   D bright   : the built-in voice pitched up 3 semitones, read with more energy (a teen)
# Each reads the hook and the mirror joke. Writes design/opt_<name>.wav and the references to pipeline/tools/voices/.
import os, numpy as np, soundfile as sf, torch, librosa, warnings; warnings.filterwarnings("ignore")
from chatterbox.tts import ChatterboxTTS
HERE = os.path.dirname(os.path.abspath(__file__)); TOOLS = os.path.join(HERE, "..", "..", "tools", "voices")
m = ChatterboxTTS.from_pretrained(device="cuda"); sr = m.sr
torch.manual_seed(3)
base = m.generate("Okay, so listen. I just moved here, and honestly? Everybody in this town is a little bit weird. But that's fine! I'm totally fine.",
                  exaggeration=0.7, cfg_weight=0.4, temperature=0.8).squeeze().cpu().numpy().astype(np.float32)
refs = {"natural": None}
for name, steps in [("kid", 8.0), ("deep", -3.0), ("bright", 3.0)]:
    k = librosa.effects.pitch_shift(base, sr=sr, n_steps=steps); k = k / max(1e-6, np.abs(k).max()) * 0.9
    p = os.path.join(TOOLS, f"opt_{name}.wav"); sf.write(p, k, sr); refs[name] = p
LINES = [("In this town, everyone is a serial killer. Except me.", 0.8), ("I practiced my scary stare in the mirror. The mirror looked bored.", 0.45)]
for name, ref in refs.items():
    parts = []
    for j, (t, ex) in enumerate(LINES):
        torch.manual_seed(7 + j)
        kw = dict(exaggeration=ex + (0.1 if name == "bright" else 0), cfg_weight=0.4, temperature=0.8)
        y = (m.generate(t, audio_prompt_path=ref, **kw) if ref else m.generate(t, **kw)).squeeze().cpu().numpy()
        parts += [y, np.zeros(int(0.5 * sr))]
    a = np.concatenate(parts); sf.write(os.path.join(HERE, "design", f"opt_{name}.wav"), a, sr)
    f0, _, _ = librosa.pyin(a[: sr * 4], fmin=70, fmax=600, sr=sr); print(name, "median f0", round(float(np.nanmedian(f0)), 1), flush=True)
