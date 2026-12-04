# Pace pass for the Chatterbox voice (in-this-town 1b: brisk ~3.0-3.7 words/s, gaps over 0.25 s add up to under 1 s
# except the silence beat). Chatterbox read the 497 words at 2.81 w/s (176.7 s, over the twist maximum of 140 s), with
# 21 s of pauses inside lines. This keeps every take and its acting and only:
#   1. shortens every pause inside a line to 0.14 s (10 ms crossfades),
#   2. speeds every line up by SPEED with WSOLA time-scale modification (audiotsm, pitch unchanged),
#   3. re-assembles voice.wav with the authored gaps from lines.json (punchline pauses, the 1.1 s silence beat),
#   4. writes words.json from Whisper word timestamps (faster-whisper base.en) aligned to the script words, the
#      hand-fix step of the skill: script words keep their exact spelling, times come from the recognised audio,
#      unmatched words are interpolated inside their line. It also reports any script word Whisper did not hear.
# Usage (venv with chatterbox, audiotsm, faster-whisper): python pace.py
import json, os, re, difflib, numpy as np, soundfile as sf
from audiotsm import wsola
from audiotsm.io.array import ArrayReader, ArrayWriter
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 24000; SPEED = 1.2; GAP = 0.14
spec = json.load(open(f"{HERE}/lines.json"))
def env(a, win=0.012): n = int(win * SR); return np.sqrt(np.convolve(a ** 2, np.ones(n) / n, "same"))
def squeeze(a):
    e = env(a); q = e < 0.006; out = []; i = 0; n = len(a); keep = int(GAP * SR); xf = int(0.01 * SR)
    runs = []; s = None
    for k in range(n):
        if q[k] and s is None: s = k
        if (not q[k] or k == n - 1) and s is not None:
            if k - s > 0.15 * SR and s > 0 and k < n - 1: runs.append((s, k))
            s = None
    for s, k in runs:
        mid = (s + k) // 2; a0 = mid - keep // 2; a1 = mid + keep // 2
        seg = a[i:a0 + xf].copy(); out.append(seg); i = a1
    out.append(a[i:])
    y = out[0]
    for seg in out[1:]:
        if len(y) > xf and len(seg) > xf:
            r = np.linspace(0, 1, xf); y = np.concatenate([y[:-xf], y[-xf:] * (1 - r) + seg[:xf] * r, seg[xf:]])
        else: y = np.concatenate([y, seg])
    return y
def stretch(a):
    rd = ArrayReader(a.reshape(1, -1).astype(np.float32)); wr = ArrayWriter(channels=1)
    wsola(channels=1, speed=SPEED).run(rd, wr); return wr.data.flatten()
os.makedirs(f"{HERE}/paced", exist_ok=True)
out, spans, t = [np.zeros(int(0.08 * SR))], [], 0.08
for i, L in enumerate(spec["lines"]):
    a, _ = sf.read(f"{HERE}/lines/{i:02d}.wav")
    y = stretch(squeeze(a)); idx = np.where(np.abs(y) > 0.01)[0]; y = y[max(0, idx[0] - 120): idx[-1] + 240]
    sf.write(f"{HERE}/paced/{i:02d}.wav", y, SR)
    spans.append((t, t + len(y) / SR)); g = L.get("pause", 0.12); g = g if g >= 1.0 else max(0.08, g - 0.08); out += [y, np.zeros(int(g * SR))]; t += len(y) / SR + g
out.append(np.zeros(int(0.6 * SR))); v = np.concatenate(out); v *= 0.89 / max(1e-6, np.abs(v).max())
sf.write(f"{HERE}/voice.wav", v, SR)
# ---- word timings: Whisper word timestamps aligned to the script ----
from faster_whisper import WhisperModel
m = WhisperModel("base.en", device="cpu", compute_type="int8")
from scipy.signal import resample_poly
segs, _ = m.transcribe(resample_poly(v, 2, 3).astype(np.float32), word_timestamps=True, beam_size=5, language="en", condition_on_previous_text=False)
hw = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
norm = lambda x: re.sub(r"[^a-z0-9]", "", x.lower())
NUM = {"412": "fourhundredandtwelve"}
script = [(w, li) for li, L in enumerate(spec["lines"]) for w in L["text"].split()]
A = [norm(w) for w, _ in script]; B = [norm(x[0]) for x in hw]
sm = difflib.SequenceMatcher(a=A, b=B, autojunk=False); times = [None] * len(A)
for blk in sm.get_matching_blocks():
    for k in range(blk.size): times[blk.a + k] = (hw[blk.b + k][1], hw[blk.b + k][2])
missed = [script[k][0] for k in range(len(A)) if times[k] is None]
words = []
for li, (s0, s1) in enumerate(spans):
    ks = [k for k in range(len(A)) if script[k][1] == li]
    # keep matched times inside the line's span, interpolate the rest by syllable weight
    def syl(w): v = re.findall(r"[aeiouy]+", w.lower()); return max(1, len(v)) + 0.5
    wts = [syl(script[k][0]) for k in ks]; tot = sum(wts); acc = 0; est = []
    for j, k in enumerate(ks): est.append((s0 + (s1 - s0) * acc / tot, s0 + (s1 - s0) * (acc + wts[j]) / tot)); acc += wts[j]
    for j, k in enumerate(ks):
        tm = times[k]
        if tm and s0 - 0.25 <= tm[0] <= s1 + 0.1: st_, en_ = max(s0, tm[0]), min(s1 + 0.05, max(tm[1], tm[0] + 0.06))
        else: st_, en_ = est[j]
        words.append({"w": script[k][0], "s": round(st_, 3), "e": round(en_, 3), "line": li})
for i in range(1, len(words)):  # monotonic, no overlaps
    if words[i]["s"] < words[i - 1]["s"]: words[i]["s"] = words[i - 1]["s"] + 0.02
    if words[i - 1]["e"] > words[i]["s"]: words[i - 1]["e"] = words[i]["s"]
    if words[i]["e"] <= words[i]["s"]: words[i]["e"] = words[i]["s"] + 0.05
dur = len(v) / SR
json.dump({"dur": round(dur, 3), "lines": [L["text"] for L in spec["lines"]], "voices": [L["who"] for L in spec["lines"]], "words": words,
           "engine": "chatterbox", "pace": {"speed": SPEED, "gap": GAP}, "align": "faster-whisper base.en", "unheard": missed},
          open(f"{HERE}/words.json", "w"), indent=0)
speech = sum(b - a for a, b in spans)
gaps = [words[i + 1]["s"] - words[i]["e"] for i in range(len(words) - 1)]
print(f"dur {dur:.2f} s, words {len(words)}, wps {len(words) / dur:.2f}, speech-only wps {len(words) / speech:.2f}")
print("matched", sum(1 for x in times if x), "/", len(A), "unheard:", missed)
print("gaps > 0.25 s total", round(sum(g for g in gaps if g > 0.25), 2), "count", sum(1 for g in gaps if g > 0.25))
print("heard:", " ".join(x[0] for x in hw))
