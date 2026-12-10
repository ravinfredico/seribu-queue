# Listen check: transcribe each tightened line with Whisper and compare to the script (finds dropped or garbled words).
# Usage: python check_lines.py  (run from pipeline/midnight-doodles/voice)
import json, glob, re, difflib
from faster_whisper import WhisperModel
m = WhisperModel("small.en", device="cpu", compute_type="int8")
L = json.load(open("lines.json"))["lines"]
norm = lambda s: re.sub(r"[^a-z0-9 ]", "", s.lower().replace("-", " ")).split()
for i, f in enumerate(sorted(glob.glob("lines_fast/*.wav"))):
    segs, _ = m.transcribe(f, language="en")
    heard = " ".join(s.text.strip() for s in segs)
    r = difflib.SequenceMatcher(a=norm(L[i]["text"]), b=norm(heard)).ratio()
    print(f"{i:02d} {r:.2f} {'CHECK' if r < 0.85 else 'ok   '} | {L[i]['text']} | {heard}", flush=True)
