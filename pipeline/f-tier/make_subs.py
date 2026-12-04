# jobs/f-tier/subtitles.en.srt from voice/words.json: one cue per script line, lines over 42 characters split into two
# rows at the punctuation (else the space) nearest the middle.
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
W = json.load(open(os.path.join(HERE, "voice", "words.json")))
def ts(t): h, r = divmod(t, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)) % 1000:03d}"
def split(txt):
    if len(txt) <= 42: return txt
    mid = len(txt) / 2; best = None
    for m_ in re.finditer(r"[,.!?:] ", txt):
        k = m_.end() - 1
        if best is None or abs(k - mid) < abs(best - mid): best = k
    if best is None or abs(best - mid) > len(txt) * 0.3:
        sp = [i for i, c in enumerate(txt) if c == " "]; best = min(sp, key=lambda i: abs(i - mid))
    return txt[:best].strip() + "\n" + txt[best:].strip()
out = []
for li, txt in enumerate(W["lines"]):
    ws = [w for w in W["words"] if w["line"] == li]
    out.append(f"{li + 1}\n{ts(ws[0]['s'])} --> {ts(ws[-1]['e'] + 0.15)}\n{split(txt)}\n")
os.makedirs(os.path.join(ROOT, "jobs", "f-tier"), exist_ok=True)
open(os.path.join(ROOT, "jobs", "f-tier", "subtitles.en.srt"), "w").write("\n".join(out))
print(len(out), "cues")
