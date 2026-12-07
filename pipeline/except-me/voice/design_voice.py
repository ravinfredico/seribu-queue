# Design a natural child voice for Raka (Ravin, 7 Dec 2026: the Kokoro-cloned raka_puck sounded like a bot).
# Step 1 (parler venv): Parler-TTS (Apache 2.0, trained on real recorded speech) makes 8-10 s reference clips from a text
#   description of the voice. Usage: python design_voice.py parler <outdir>
# Step 2 (chatterbox venv): Chatterbox clones each reference and reads two test lines with emotion, so Ravin can pick.
#   Usage: python design_voice.py clone <outdir>
import os, sys, warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, torch
mode, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
REF_TEXT = ("Okay, so listen. I just moved here, and honestly? Everybody in this town is a little bit weird. "
            "But that's fine! I'm totally fine. Totally.")
VOICES = {
    "kidA": "A young boy with a bright, high-pitched voice speaks quickly and expressively, full of energy and emotion. "
            "Very clear, close-up recording with no background noise.",
    "kidB": "A ten year old boy speaks in a warm, slightly nervous, animated voice with lots of expression and a fast pace. "
            "The recording is very clear and intimate, with no noise.",
    "kidC": "A cheerful young boy with a light, playful voice tells a story, his tone rising and falling with excitement. "
            "Studio quality, very clear audio, close to the microphone.",
}
TESTS = [("In this town, everyone is a serial killer. Except me.", 0.8),
         ("I practiced my scary stare in the mirror. The mirror looked bored.", 0.45)]

if mode == "parler":
    from parler_tts import ParlerTTSForConditionalGeneration
    from transformers import AutoTokenizer
    dev = "cuda" if torch.cuda.is_available() else "cpu"
    name = "parler-tts/parler-tts-large-v1"
    model = ParlerTTSForConditionalGeneration.from_pretrained(name, torch_dtype=torch.float16 if dev == "cuda" else torch.float32).to(dev)
    tok = AutoTokenizer.from_pretrained(name)
    for k, desc in VOICES.items():
        for take in range(2):
            torch.manual_seed(100 + take)
            ids = tok(desc, return_tensors="pt").input_ids.to(dev); pr = tok(REF_TEXT, return_tensors="pt").input_ids.to(dev)
            a = model.generate(input_ids=ids, prompt_input_ids=pr).cpu().float().numpy().squeeze()
            sf.write(f"{OUT}/{k}_{take}.wav", a / max(1e-6, np.abs(a).max()) * 0.9, model.config.sampling_rate)
            print("ref", k, take, round(len(a) / model.config.sampling_rate, 2), flush=True)
else:
    import glob, torchaudio.functional as AF
    from chatterbox.tts import ChatterboxTTS
    m = ChatterboxTTS.from_pretrained(device="cuda" if torch.cuda.is_available() else "cpu")
    for ref in sorted(glob.glob(f"{OUT}/kid*_?.wav")):
        parts = []
        for j, (txt, ex) in enumerate(TESTS):
            torch.manual_seed(7 + j)
            w = m.generate(txt, audio_prompt_path=ref, exaggeration=ex, cfg_weight=0.4, temperature=0.8).squeeze().cpu().numpy()
            parts += [w, np.zeros(int(0.5 * m.sr))]
        sf.write(ref.replace(".wav", "_test.wav"), np.concatenate(parts), m.sr); print("test", ref, flush=True)
