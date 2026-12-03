# Kokoro-onnx am_michael at speed 1.1. Model: github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/ (kokoro-v1.0.onnx -> /tmp/tts/kokoro.onnx, voices-v1.0.bin -> /tmp/tts/voices.bin). Line 28 ("I was right there.") is followed by a 1.2 s silence beat before the reveal.
import json, re, numpy as np, soundfile as sf, sys
from kokoro_onnx import Kokoro
k = Kokoro("/tmp/tts/kokoro.onnx", "/tmp/tts/voices.bin")
VOICE, SPEED = "am_michael", 1.1
txt = open("/home/user/seribu-queue/pipeline/four-am-bell/SCRIPT.md").read().split("## Script v1")[1].split("##")[0]
lines = [l.strip() for l in txt.strip().splitlines() if l.strip()]
SAY = {"Pak Ujang": "Pahk Oo-jahng", "Lebaran": "Leh-bah-rahn", "four oh one": "four oh-one"}
def synth(t):
    for k_, v_ in SAY.items(): t = t.replace(k_, v_)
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
    def syl(w):
        w = re.sub(r"[^a-z]", "", w.lower()); v = re.findall(r"[aeiouy]+", w); n = max(1, len(v) - (1 if w.endswith("e") and len(v) > 1 else 0)); return n + 0.6
    wts = [syl(w) + (1.2 if re.search(r"[.,?]$", w) else 0) for w in toks]; tot = sum(wts); dur = len(a) / sr; acc = 0
    for j in range(len(toks) - 1):
        acc += wts[j]; est = acc / tot * dur
        c = int(est * sr); r = int(0.12 * sr); lo, hi = max(0, c - r), min(len(a) - 1, c + r)
        m = lo + int(np.argmin(e[lo:hi])) if hi > lo else c
        ends.append(m / sr)
    ends.append(len(a) / sr)
    ends = np.maximum.accumulate(np.array(ends))
    st = 0.0
    for w, en in zip(toks, ends):
        words.append({"w": w, "s": round(t + st, 3), "e": round(t + en, 3), "line": li}); st = en
    out.append(a); g = 1.2 if li == 28 else 0.6 if li == 39 else 0.5 if line.endswith("...") else (0.16 if line.endswith((".", "?")) else 0.1)
    out.append(np.zeros(int(g * sr))); t += len(a) / sr + g
    print(li, round(len(a) / sr, 2), flush=True)
out.append(np.zeros(int(1.0 * 24000)))
v = np.concatenate(out); sf.write("/home/user/seribu-queue/pipeline/four-am-bell/voice/voice.wav", v, 24000)
json.dump({"dur": round(len(v) / 24000, 3), "lines": lines, "words": words}, open("/home/user/seribu-queue/pipeline/four-am-bell/voice/words.json", "w"), indent=0)
print("dur", len(v) / 24000, "words", len(words), "wps", len(words) / (len(v) / 24000))
