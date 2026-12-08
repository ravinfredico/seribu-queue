# Re-take single lines with Chatterbox (same settings as pipeline/tools/expressive_voice.py, new seed), overwriting
# lines/NN.wav. Then re-run tighten_voice.py. Usage: python retake.py <seed> <line> [<line> ...]
import json, os, sys, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, torch, torchaudio.functional as AF
from chatterbox.tts import ChatterboxTTS
HERE = os.path.dirname(os.path.abspath(__file__)); TOOLS = os.path.join(HERE, "..", "..", "tools")
spec = json.load(open(os.path.join(HERE, "lines.json"))); SR = 24000
seed, idx = int(sys.argv[1]), [int(x) for x in sys.argv[2:]]
m = ChatterboxTTS.from_pretrained(device="cuda" if torch.cuda.is_available() else "cpu")
for li in idx:
    torch.manual_seed(seed + li); L = spec["lines"][li]; say = L["text"]
    for a_, b_ in spec.get("say", {}).items(): say = say.replace(a_, b_)
    w = m.generate(say, audio_prompt_path=os.path.join(TOOLS, "voices", spec["voices"][L["who"]] + ".wav"), exaggeration=L.get("ex", 0.5),
                   cfg_weight=L.get("cfg", 0.45), temperature=L.get("temp", 0.8)).squeeze().cpu().numpy()
    if m.sr != SR: w = AF.resample(torch.tensor(w), m.sr, SR).numpy()
    i = np.where(np.abs(w) > 0.01)[0]; a = w[max(0, i[0] - 200): i[-1] + 300]
    sf.write(os.path.join(HERE, "lines", f"{li:02d}.wav"), a, SR); print("retake", li, round(len(a) / SR, 2), flush=True)
