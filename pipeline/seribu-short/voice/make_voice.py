import json, re, numpy as np, soundfile as sf, sys
from kokoro_onnx import Kokoro
k = Kokoro("/tmp/tts/kokoro.onnx", "/tmp/tts/voices.bin")
VOICE, SPEED = "am_michael", 1.06
txt = open("/home/claude/seribu-short/SCRIPT.md").read().split("## Script v1")[1].split("##")[0]
lines = [l.strip() for l in txt.strip().splitlines() if l.strip()]
def synth(t):
    a, sr = k.create(t, voice=VOICE, speed=SPEED, lang="en-us")
    idx = np.where(np.abs(a) > 0.012)[0]
    return a[max(0, idx[0] - 240): idx[-1] + 240], sr
def env(a, sr, win=0.012):
    n = int(win * sr); e = np.sqrt(np.convolve(a ** 2, np.ones(n) / n, "same")); return e
out, words, t = [np.zeros(int(0.2 * 24000))], [], 0.2
GAP = {"...": 0.45}
for li, line in enumerate(lines):
    a, sr = synth(line); e = env(a, sr)
    toks = line.split()
    ends = []
    for j in range(1, len(toks)):
        p, _ = synth(" ".join(toks[:j]))
        est = len(p) / sr - 0.04
        # snap to the quietest point within +-90 ms
        c = int(est * sr); r = int(0.09 * sr); lo, hi = max(0, c - r), min(len(a) - 1, c + r)
        m = lo + int(np.argmin(e[lo:hi])) if hi > lo else c
        ends.append(m / sr)
    ends.append(len(a) / sr)
    ends = np.maximum.accumulate(np.array(ends))
    st = 0.0
    for w, en in zip(toks, ends):
        words.append({"w": w, "s": round(t + st, 3), "e": round(t + en, 3), "line": li}); st = en
    out.append(a); g = 0.5 if line.endswith("...") or "wake up" in line else (0.32 if line.endswith((".", "?")) else 0.2)
    out.append(np.zeros(int(g * sr))); t += len(a) / sr + g
    print(li, round(len(a) / sr, 2), flush=True)
out.append(np.zeros(int(1.4 * 24000)))
v = np.concatenate(out); sf.write("/home/claude/seribu-short/voice/voice.wav", v, 24000)
json.dump({"dur": round(len(v) / 24000, 3), "lines": lines, "words": words}, open("/home/claude/seribu-short/voice/words.json", "w"), indent=0)
print("dur", len(v) / 24000, "words", len(words), "wps", len(words) / (len(v) / 24000))
