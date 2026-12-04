# Re-take chosen lines (same voice clip, same emotion level), checking each take with Whisper against the script
# until the words match (Chatterbox sometimes drops or repeats a word). Usage: python regen.py 2 9 10 ...
import json, os, re, sys, difflib, numpy as np, soundfile as sf, torch, warnings; warnings.filterwarnings("ignore")
from scipy.signal import resample_poly
from chatterbox.tts import ChatterboxTTS
from faster_whisper import WhisperModel
HERE = os.path.dirname(os.path.abspath(__file__)); TOOLS = os.path.join(HERE, "..", "..", "tools")
spec = json.load(open(f"{HERE}/lines.json")); SR = 24000
SAY = {**spec.get("say", {}), "A tier": "Ay tier", "Theo": "Thee-oh", "says F.": "says, Eff!", "Hey, Ant Boy!": "Hey! Ant Boy!"}
m = ChatterboxTTS.from_pretrained(device="cpu"); wm = WhisperModel("base.en", device="cpu", compute_type="int8")
norm = lambda x: re.sub(r"[^a-z0-9 ]", "", x.lower().replace("-", " "))
EQ = {"and": "ant", "eight": "a", "f": "f", "eff": "f", "ef": "f", "theil": "theo", "10": "ten", "20": "twenty", "412": "four hundred and twelve"}
def canon(s): return " ".join(EQ.get(w, w) for w in norm(s).split())
for li in map(int, sys.argv[1:]):
    L = spec["lines"][li]; txt = L["text"]; say = txt
    for a_, b_ in SAY.items(): say = say.replace(a_, b_)
    ref = os.path.join(TOOLS, "voices", spec["voices"][L["who"]] + ".wav")
    best = None
    for tr in range(4):
        torch.manual_seed(100 + li * 7 + tr)
        w = m.generate(say, audio_prompt_path=ref, exaggeration=L.get("ex", 0.5), cfg_weight=L.get("cfg", 0.45), temperature=0.7).squeeze().numpy()
        idx = np.where(np.abs(w) > 0.01)[0]; a = w[max(0, idx[0] - 200): idx[-1] + 300]
        segs, _ = wm.transcribe(resample_poly(a, 2, 3).astype(np.float32), beam_size=5, language="en")
        heard = " ".join(s.text for s in segs)
        r = difflib.SequenceMatcher(a=canon(txt).split(), b=canon(heard).split()).ratio()
        print(li, "try", tr, round(r, 3), "|", heard.strip(), flush=True)
        if best is None or r > best[0]: best = (r, a)
        if r >= 0.97: break
    sf.write(f"{HERE}/lines/{li:02d}.wav", best[1], SR); print(li, "kept", round(best[0], 3), flush=True)
