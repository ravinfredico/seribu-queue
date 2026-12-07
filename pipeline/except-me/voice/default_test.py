# Test Chatterbox's built-in voice (no reference clip, taken from a real recording) as a less robotic narrator.
import os, numpy as np, soundfile as sf, torch, warnings; warnings.filterwarnings("ignore")
from chatterbox.tts import ChatterboxTTS
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(f"{HERE}/design", exist_ok=True)
m = ChatterboxTTS.from_pretrained(device="cuda")
parts = []
for j, (txt, ex) in enumerate([("In this town, everyone is a serial killer. Except me.", 0.8), ("I practiced my scary stare in the mirror. The mirror looked bored.", 0.45)]):
    torch.manual_seed(7 + j); w = m.generate(txt, exaggeration=ex, cfg_weight=0.4, temperature=0.8).squeeze().cpu().numpy(); parts += [w, np.zeros(int(0.5 * m.sr))]
a = np.concatenate(parts); sf.write(f"{HERE}/design/default_test.wav", a, m.sr)
# rough pitch: median zero-crossing f0 of voiced frames
x = a[: m.sr * 3]; fr = 1024; f0 = []
for i in range(0, len(x) - fr, fr):
    s = x[i:i + fr]
    if np.sqrt((s ** 2).mean()) > 0.03:
        c = np.correlate(s, s, "full")[fr - 1:]; lo, hi = int(m.sr / 400), int(m.sr / 70); f0.append(m.sr / (lo + np.argmax(c[lo:hi])))
print("median f0", round(float(np.median(f0)), 1) if f0 else None)
