# Tighten an expressive_voice.py take to the in-this-town pace (section 1b: about 3.7 words a second, gaps over 0.25 s
# adding up to under 1 s, except the silence beat) and re-time the words with faster-whisper word timestamps.
# Chatterbox reads slowly and leaves air inside lines, so per line: shorten inner silences over 0.16 s to 0.10 s, then a
# pitch-preserving tempo change (ffmpeg atempo) so the whole take lands on the target pace. Gaps between lines become
# 0.06 s (0.12 s on a speaker change), and any line pause of 0.5 s or more in lines.json (the silence beat) is kept.
# Usage: python pipeline/tools/tighten_voice.py pipeline/<slug>/voice [target_wps=3.6]
# Reads voice/lines/NN.wav, voice/lines.json, writes voice/voice.wav, voice/words.json, voice/lines_fast/NN.wav and
# prints the pace report (words per second, sum of gaps over 0.25 s).
import json, os, re, subprocess, sys, difflib
import numpy as np, soundfile as sf
V = sys.argv[1]; TARGET = float(sys.argv[2]) if len(sys.argv) > 2 else 3.6; SR = 24000
spec = json.load(open(f"{V}/lines.json")); L = spec["lines"]
os.makedirs(f"{V}/lines_fast", exist_ok=True)

def env(a, win=0.02): n = int(win * SR); return np.sqrt(np.convolve(a ** 2, np.ones(n) / n, "same"))
def squeeze(a, long=0.16, keep=0.10):
    e = env(a); thr = max(0.012, 0.06 * np.percentile(e, 95)); quiet = e < thr
    out, i, n = [], 0, len(a)
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]: j += 1
            seg = a[i:j]
            if (j - i) / SR > long and i > 0 and j < n:
                k = int(keep * SR) // 2; fade = np.linspace(1, 0, k); seg = np.concatenate([seg[:k] * fade, seg[-k:] * fade[::-1]])
            out.append(seg); i = j
        else:
            j = i
            while j < n and not quiet[j]: j += 1
            out.append(a[i:j]); i = j
    a = np.concatenate(out)
    # trim quiet edges to 40 ms so line ends do not add up to long gaps
    e = env(a); idx = np.where(e >= thr)[0]
    if len(idx): a = a[max(0, idx[0] - int(0.04 * SR)): idx[-1] + int(0.04 * SR)]
    return a

raw = [squeeze(sf.read(f"{V}/lines/{i:02d}.wav")[0].astype(np.float32)) for i in range(len(L))]
nwords = sum(len(l["text"].split()) for l in L)
def gap(i): # pause after line i
    p = L[i].get("pause", 0.12)
    if p >= 0.5: return p
    return 0.12 if i + 1 < len(L) and L[i + 1]["who"] != L[i]["who"] else 0.06
fixed = 0.08 + sum(gap(i) for i in range(len(L))) + 0.5
speech = sum(len(a) for a in raw) / SR
tempo = max(1.0, speech / (nwords / TARGET - fixed))
print(f"speech {speech:.1f}s after squeeze, tempo x{tempo:.3f}", flush=True)

def atempo(a, t, path):
    tmp = path + ".in.wav"; sf.write(tmp, a, SR)
    chain = []; x = t
    while x > 2.0: chain.append("atempo=2.0"); x /= 2.0
    chain.append(f"atempo={x:.5f}")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", tmp, "-af", ",".join(chain), "-ar", str(SR), "-ac", "1", path], check=True)
    os.remove(tmp); return sf.read(path)[0].astype(np.float32)

fast = [atempo(a, tempo, f"{V}/lines_fast/{i:02d}.wav") for i, a in enumerate(raw)]

from faster_whisper import WhisperModel
wm = WhisperModel("base.en", device="cpu", compute_type="int8")
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())

def align(i, a):
    toks = L[i]["text"].split(); dur = len(a) / SR
    import librosa; a16 = librosa.resample(a, orig_sr=SR, target_sr=16000)
    segs, _ = wm.transcribe(a16, word_timestamps=True, language="en", initial_prompt=L[i]["text"])
    hw = [(w.word.strip(), w.start, w.end) for s in segs for w in (s.words or [])]
    st, en = [None] * len(toks), [None] * len(toks)
    sm = difflib.SequenceMatcher(a=[norm(t) for t in toks], b=[norm(h[0]) for h in hw], autojunk=False)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size): st[blk.a + k], en[blk.a + k] = hw[blk.b + k][1], hw[blk.b + k][2]
    # fill unmatched tokens by interpolating between known anchors (syllable-ish weights)
    wt = [max(1, len(re.findall(r"[aeiouy]+", t.lower()))) for t in toks]
    known = [(-1, 0.0)] + [(k, st[k]) for k in range(len(toks)) if st[k] is not None] + [(len(toks), dur)]
    for (ka, ta), (kb, tb) in zip(known, known[1:]):
        if kb - ka <= 1: continue
        tA = en[ka] if ka >= 0 and en[ka] is not None else ta; span = [k for k in range(ka + 1, kb)]; tot = sum(wt[k] for k in span); acc = 0
        for k in span: st[k] = tA + (tb - tA) * acc / tot; acc += wt[k]; en[k] = tA + (tb - tA) * acc / tot
    for k in range(len(toks)):
        st[k] = min(max(0.0, st[k]), dur); en[k] = min(max(st[k] + 0.04, en[k]), dur)
        if k and st[k] < en[k - 1]: st[k] = en[k - 1]; en[k] = max(en[k], st[k] + 0.04)
    for k in range(len(toks) - 1): en[k] = st[k + 1] # contiguous like the Kokoro files
    en[-1] = dur
    matched = sum(blk.size for blk in sm.get_matching_blocks())
    return toks, st, en, matched

out, words, t, miss = [np.zeros(int(0.08 * SR), np.float32)], [], 0.08, 0
for i, a in enumerate(fast):
    toks, st, en, matched = align(i, a); miss += len(toks) - matched
    for w, s_, e_ in zip(toks, st, en): words.append({"w": w, "s": round(t + s_, 3), "e": round(t + e_, 3), "line": i})
    g = gap(i); out += [a, np.zeros(int(g * SR), np.float32)]; t += len(a) / SR + g
out.append(np.zeros(int(0.5 * SR), np.float32)); v = np.concatenate(out); v *= 0.89 / max(1e-6, np.abs(v).max())
sf.write(f"{V}/voice.wav", v, SR)
lines = [l["text"] for l in L]; voices = [l["who"] for l in L]
json.dump({"dur": round(len(v) / SR, 3), "lines": lines, "voices": voices, "words": words, "engine": "chatterbox", "tempo": round(tempo, 4)},
          open(f"{V}/words.json", "w"), indent=0)
# pace report: inner + outer silences over 0.25 s (except the kept silence beat)
e = env(v); q = e < max(0.012, 0.06 * np.percentile(e, 95)); runs, i = [], 0
while i < len(q):
    if q[i]:
        j = i
        while j < len(q) and q[j]: j += 1
        runs.append((j - i) / SR); i = j
    else: i += 1
inner = [r for r in runs[1:-1] if r > 0.25]; beat = sorted(inner)[-1] if inner else 0
print(f"dur {len(v)/SR:.2f}s words {len(words)} wps {len(words)/(len(v)/SR):.2f} unmatched {miss} gaps>0.25 total (minus silence beat {beat:.2f}) {sum(inner)-beat:.2f}s")
