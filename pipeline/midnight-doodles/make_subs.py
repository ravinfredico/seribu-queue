# Subtitles from voice/words.json: one cue per script line, lines over 42 characters split at the punctuation
# (or space) nearest the middle. Usage: python pipeline/midnight-doodles/make_subs.py
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)); W = json.load(open(f"{H}/voice/words.json"))
def ts(t): h, r = divmod(t, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)) % 1000:03d}"
def split(t):
    if len(t) <= 42: return t
    mid = len(t) / 2; cands = [m.end() for m in re.finditer(r"[,.!?;:] ", t)] or [m.start() for m in re.finditer(" ", t)]
    k = min(cands, key=lambda i: abs(i - mid)); return split(t[:k].rstrip()) + "\n" + split(t[k:].lstrip())
out = []
for i, line in enumerate(W["lines"]):
    ws = [w for w in W["words"] if w["line"] == i]
    nxt = [w for w in W["words"] if w["line"] == i + 1]; end = ws[-1]["e"] + 0.15
    if nxt: end = min(end, nxt[0]["s"] - 0.01)
    out.append(f"{i + 1}\n{ts(ws[0]['s'])} --> {ts(end)}\n{split(line)}\n")
open(os.path.join(H, "..", "..", "jobs", "midnight-doodles", "subtitles.en.srt"), "w").write("\n".join(out))
print(len(out), "cues")
