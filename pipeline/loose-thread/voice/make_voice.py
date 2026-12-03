# Kokoro-onnx at speed 1.1, one steady tone per voice. Narrator af_heart (third person), Raka am_puck (lines tagged
# RAKA), Granny Purl bf_emma (lines tagged GRANNY PURL).
# Model: github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/ (kokoro-v1.0.onnx -> /tmp/tts/kokoro.onnx,
# voices-v1.0.bin -> /tmp/tts/voices.bin). Word timings: syllable-weighted estimates snapped to quiet points.
# Silence beat (0.9 s) before the final line 25 ("Then the cat woke up.").
import json, re, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
ROOT = "/home/user/seribu-queue/pipeline/loose-thread"
k = Kokoro("/tmp/tts/kokoro.onnx", "/tmp/tts/voices.bin")
NARR, RAKA, GRANNY, SPEED = "af_heart", "am_puck", "bf_emma", 1.1
txt = open(f"{ROOT}/SCRIPT.md").read().split("## Script v2")[1].split("##")[0]
raw = [re.sub(r"^\d+\.\s*", "", l.strip()) for l in txt.strip().splitlines() if l.strip()]
lines, voices = [], []
for l in raw:
    m = re.match(r"(GRANNY PURL|RAKA)[^:]*:\s*(.*)", l)
    if m: lines.append(m.group(2).strip('"')); voices.append(GRANNY if m.group(1).startswith("GRANNY") else RAKA)
    else: lines.append(l); voices.append(NARR)
SAY = {"Mr. Gruff": "Mister Gruff", "Lina": "Leena"}
def synth(t, voice):
    for k_, v_ in SAY.items(): t = t.replace(k_, v_)
    a, sr = k.create(t, voice=voice, speed=SPEED, lang="en-us" if voice.startswith("a") else "en-gb")
    idx = np.where(np.abs(a) > 0.012)[0]
    return a[max(0, idx[0] - 240): idx[-1] + 240], sr
def env(a, sr, win=0.012):
    n = int(win * sr); return np.sqrt(np.convolve(a ** 2, np.ones(n) / n, "same"))
def syl(w):
    w = re.sub(r"[^a-z]", "", w.lower()); v = re.findall(r"[aeiouy]+", w)
    return max(1, len(v) - (1 if w.endswith("e") and len(v) > 1 else 0)) + 0.6
out, words, t = [np.zeros(int(0.25 * 24000))], [], 0.25
for li, line in enumerate(lines):
    a, sr = synth(line, voices[li]); e = env(a, sr)
    toks = line.split()
    wts = [syl(w) + (1.2 if re.search(r"[.,?!]$", w) else 0) for w in toks]; tot = sum(wts); dur = len(a) / sr; acc = 0; ends = []
    for j in range(len(toks) - 1):
        acc += wts[j]; c = int(acc / tot * dur * sr); r = int(0.12 * sr); lo, hi = max(0, c - r), min(len(a) - 1, c + r)
        ends.append((lo + int(np.argmin(e[lo:hi])) if hi > lo else c) / sr)
    ends.append(len(a) / sr); ends = np.maximum.accumulate(np.array(ends)); st = 0.0
    for w, en in zip(toks, ends):
        words.append({"w": w, "s": round(t + st, 3), "e": round(t + en, 3), "line": li}); st = en
    out.append(a)
    nxt = voices[li + 1] if li + 1 < len(voices) else NARR
    g = 0.9 if li == 24 else 0.35 if li == 0 else 0.22 if nxt != voices[li] else 0.12
    out.append(np.zeros(int(g * sr))); t += len(a) / sr + g
    print(li, voices[li], round(len(a) / sr, 2), flush=True)
out.append(np.zeros(int(0.9 * 24000)))
v = np.concatenate(out); sf.write(f"{ROOT}/voice/voice.wav", v, 24000)
json.dump({"dur": round(len(v) / 24000, 3), "lines": lines, "voices": voices, "words": words}, open(f"{ROOT}/voice/words.json", "w"), indent=0)
print("dur", len(v) / 24000, "words", len(words), "wps", len(words) / (len(v) / 24000))
