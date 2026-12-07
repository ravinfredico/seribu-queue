# Expressive voice for In This Town (Ravin, 4 Dec 2026): Chatterbox TTS (github.com/resemble-ai/chatterbox, MIT, free,
# uses the GPU when there is one, else CPU at about 3x real time) with an emotion "exaggeration" per line, cloning short
# reference clips in pipeline/tools/voices/. Since 7 Dec 2026 (Ravin: no robotic voices, Kokoro banned):
#   raka.wav = voice D, the default narrator and Raka (add +0.1 to each line's "ex"); adult_natural.wav = adult side part.
# Setup (cloud session): python3 -m venv /tmp/tts/venv && . /tmp/tts/venv/bin/activate &&
#   pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu && pip install chatterbox-tts soundfile
# Setup (Ravin's laptop, RTX): C:\Users\ravin\seribu-tts\venv (torch 2.6.0+cu124, chatterbox-tts, faster-whisper).
#   Use a folder outside AppData: the Microsoft Store Python redirects venvs made under AppData\Local.
# Usage: python pipeline/tools/expressive_voice.py pipeline/<slug>/voice/lines.json pipeline/<slug>/voice
# lines.json: {"voices": {"NARRATOR": "raka", "RAKA": "raka", "MAYOR": "adult_natural"},
#              "say": {"Lina": "Leena"},
#              "lines": [{"who": "NARRATOR", "text": "...", "ex": 0.7, "pause": 0.15, "dir": "excited"}, ...]}
# ex: 0.3 calm/deadpan, 0.5 normal, 0.7 lively, 0.9 big (shout, panic, joy). cfg (optional, default 0.45): lower is
# faster and more dramatic. pause: silence AFTER the line in seconds (default 0.12, use 0.6 to 1.2 for the silence
# beat before the reveal). dir is a note for the script reviewer only. Writes voice.wav (24 kHz mono), words.json
# (same format as the Kokoro make_voice.py files: dur, lines, voices, words[{w,s,e,line}]) and lines/<n>.wav.
# Word timings: syllable-weighted estimates snapped to quiet points inside each line (hand-fix per the skill).
import json, os, re, sys, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, torch, torchaudio.functional as AF
from chatterbox.tts import ChatterboxTTS
HERE = os.path.dirname(os.path.abspath(__file__)); spec = json.load(open(sys.argv[1])); OUT = sys.argv[2]
os.makedirs(f"{OUT}/lines", exist_ok=True); torch.manual_seed(int(spec.get("seed", 7)))
m = ChatterboxTTS.from_pretrained(device="cuda" if torch.cuda.is_available() else "cpu"); SR = 24000
def ref(v): return v if os.path.exists(v) else f"{HERE}/voices/{v}.wav"
def env(a, win=0.012): n = int(win * SR); return np.sqrt(np.convolve(a ** 2, np.ones(n) / n, "same"))
def syl(w):
    w = re.sub(r"[^a-z]", "", w.lower()); v = re.findall(r"[aeiouy]+", w)
    return max(1, len(v) - (1 if w.endswith("e") and len(v) > 1 else 0)) + 0.6
out, words, lines, voices, t = [np.zeros(int(0.08 * SR))], [], [], [], 0.08
for li, L in enumerate(spec["lines"]):
    txt = L["text"]; say = txt
    for a_, b_ in spec.get("say", {}).items(): say = say.replace(a_, b_)
    w = m.generate(say, audio_prompt_path=ref(spec["voices"][L["who"]]), exaggeration=L.get("ex", 0.5),
                   cfg_weight=L.get("cfg", 0.45), temperature=L.get("temp", 0.8)).squeeze().cpu().numpy()
    if m.sr != SR: w = AF.resample(torch.tensor(w), m.sr, SR).numpy()
    idx = np.where(np.abs(w) > 0.01)[0]; a = w[max(0, idx[0] - 200): idx[-1] + 300]
    sf.write(f"{OUT}/lines/{li:02d}.wav", a, SR); e = env(a); toks = txt.split()
    wts = [syl(x) + (1.2 if re.search(r"[.,?!]$", x) else 0) for x in toks]; tot = sum(wts); dur = len(a) / SR; acc = 0; ends = []
    for j in range(len(toks) - 1):
        acc += wts[j]; c = int(acc / tot * dur * SR); r = int(0.12 * SR); lo, hi = max(0, c - r), min(len(a) - 1, c + r)
        ends.append((lo + int(np.argmin(e[lo:hi])) if hi > lo else c) / SR)
    ends.append(dur); ends = np.maximum.accumulate(np.array(ends)); st = 0.0
    for x, en in zip(toks, ends): words.append({"w": x, "s": round(t + st, 3), "e": round(t + en, 3), "line": li}); st = en
    g = L.get("pause", 0.12); out += [a, np.zeros(int(g * SR))]; t += dur + g
    lines.append(txt); voices.append(L["who"]); print(li, L["who"], round(dur, 2), flush=True)
out.append(np.zeros(int(0.6 * SR))); v = np.concatenate(out)
v *= 0.89 / max(1e-6, np.abs(v).max()); sf.write(f"{OUT}/voice.wav", v, SR)
json.dump({"dur": round(len(v) / SR, 3), "lines": lines, "voices": voices, "words": words, "engine": "chatterbox"},
          open(f"{OUT}/words.json", "w"), indent=0)
print("dur", round(len(v) / SR, 2), "words", len(words), "wps", round(len(words) / (len(v) / SR), 2))
