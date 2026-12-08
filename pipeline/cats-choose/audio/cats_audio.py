# Sound for "In This Town: The Cats Choose" (cartoon-3d-short step 8, template kit: dsp.py + instruments.py from
# templates/audio, timeline = events.json from the locked picture, synthesized SFX, original score, mix.py levels).
# Music by engine (in-this-town section 6): twist = soft plucks and bells. Here in D with the raised-third "Egyptian"
# colour (D Eb F# G A Bb C, a phrygian-dominant flavour common in film scores for old Egypt), 88 bpm: harp plucks +
# glock for the rule and the proofs, a sly pizzicato-ish pluck for the priest's plan, a march of cat paws (brush) for
# Choosing Day, a hush pad for the back of the hall, a full stop for the silence beat after "Impossible!", then a
# warm vibes + bell swell for the reveal and a gentle resolve under the final line.
# White flash after the hook gets a music button (cymbal + brass stab). Gold flash on the throne = big bell swell.
# mromidev standard mix: template levels (music 10 LU under the voice, SFX 10 LU under), then music +3 dB and
# SFX -6 dB, voice unchanged, music ducked -3 dB under speech (keyed from words.json), master -15 LUFS, about -1 dBTP.
import json, os, numpy as np
from scipy import signal, ndimage
from dsp import SR, ns, st, rng, pan, place, fades, dbg, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav, lp, hp, bp, modal
import instruments as I

HERE = os.path.dirname(os.path.abspath(__file__)); PROJ = os.path.dirname(HERE)
E = json.load(open(os.path.join(PROJ, 'events.json')))
WD = json.load(open(os.path.join(PROJ, 'voice', 'words.json')))
FPS = 30; DUR = E['TOTAL'] / FPS; N = ns(DUR)
fr = lambda f: f / FPS
SH = {s['key']: (fr(s['a']), fr(s['b'])) for s in E['shots']}
F_ = {k: fr(v) for k, v in E['F'].items()}
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
SIL0, SIL1 = F_['silence0'], F_['silence1']

# ---------------- music ----------------
BPM = 88; Q = 60 / BPM; BAR = 4 * Q; EIGHTH = Q / 2
music = np.zeros((2, N)); R = rng(51)
CH = {'D': [38, 50, 54, 57], 'Eb': [39, 51, 55, 58], 'Gm': [43, 50, 55, 58], 'Cm': [36, 51, 55, 60], 'A7': [45, 52, 55, 61], 'Bb': [46, 50, 53, 58],
      'G': [43, 50, 55, 59], 'Dmaj': [38, 54, 57, 62], 'Asus': [45, 50, 52, 57], 'F': [41, 53, 57, 60]}
MEL = [74, 75, 78, 79, 81, 79, 78, 75, 74, 78, 81, 82, 81, 79, 78, 74]  # D Eb F# G A ... the Egyptian colour
MELs = [69, 70, 66, 63, 62, 63, 66, 62]
MELr = [78, 81, 86, 85, 83, 81, 78, 76, 78, 81, 83, 86, 85, 81, 78, 74]
def section_of(t):
    if SIL0 <= t < SIL1: return 'silence'
    if t < SH['stream'][0]: return 'hook'
    if t < SH['market'][0]: return 'proof'
    if t < SH['sennu'][0]: return 'me'
    if t < SH['gates'][0]: return 'plan'
    if t < SH['back'][0]: return 'choosing'
    if t < SIL0: return 'hush'
    if t < SH['watched'][0]: return 'reveal'
    if t < SH['rub'][0]: return 'replay'
    return 'final'
PROGS = {'hook': ['D', 'Eb', 'D', 'A7'], 'proof': ['D', 'Gm', 'Eb', 'D'], 'me': ['Gm', 'Eb', 'D', 'D'], 'plan': ['Gm', 'D', 'Cm', 'D'],
         'choosing': ['D', 'Eb', 'Cm', 'D'], 'hush': ['Gm', 'Eb', 'Gm', 'Eb'], 'reveal': ['Bb', 'F', 'Gm', 'Dmaj'], 'replay': ['Bb', 'F', 'G', 'D'], 'final': ['Bb', 'F', 'Asus', 'Dmaj']}
VEL = {'hook': 0.6, 'proof': 0.52, 'me': 0.42, 'plan': 0.5, 'choosing': 0.6, 'hush': 0.28, 'reveal': 0.62, 'replay': 0.42, 'final': 0.5}
t = 0.0; b = 0
while t < DUR - 0.4:
    sec = section_of(t)
    if sec == 'silence': t = SIL1; b = 0; continue
    ch = CH[PROGS[sec][b % 4]]; vel = VEL[sec]
    if sec in ('me', 'hush', 'reveal', 'replay', 'final'):
        place(music, I.pad([m2f(n) for n in ch], BAR, vel=(0.32 if sec == 'reveal' else 0.2) * vel, r=R, att=0.5, rel=0.9), t)
    for k in range(8):
        tb = t + k * EIGHTH
        if section_of(tb) == 'silence' or tb >= DUR - 0.3: break
        if sec in ('hush', 'replay') and k % 2: continue
        n = ch[[0, 2, 3, 1, 2, 3, 1, 2][k]] + (12 if k else 0)
        place(music, pan(I.pluck(m2f(n), vel=0.5 * vel, r=R, dur=1.1, bright=0.35 if sec in ('hook', 'proof', 'choosing') else 0.2, pos=0.12), -0.15 + 0.05 * (k % 3)), tb)
        if sec in ('hook', 'proof', 'choosing') and k % 2 == 0: place(music, pan(I.brush(0.22 * vel, R, swish=(k % 4 == 2)), 0.3), tb)
        if sec == 'plan' and k in (0, 3, 6): place(music, pan(I.pluck(m2f(ch[0]), vel=0.45 * vel, r=R, dur=0.4, bright=0.6), -0.3), tb)  # sly low pluck
        if sec == 'choosing' and k % 4 == 0: place(music, pan(I.timpani(m2f(ch[0] if ch[0] < 44 else ch[0] - 12), 0.28 * vel, R, dur=1.0), -0.1), tb)
    nmel = {'hook': 8, 'proof': 8, 'me': 4, 'plan': 4, 'choosing': 8, 'hush': 1, 'reveal': 4, 'replay': 4, 'final': 4}[sec]
    mel = MELs if sec in ('me', 'hush', 'replay') else MELr if sec in ('reveal', 'final') else MEL
    for k in range(nmel):
        tm = t + k * BAR / nmel
        if section_of(tm) == 'silence' or tm >= DUR - 0.5: break
        note = m2f(mel[(b * 4 + k) % len(mel)])
        if sec in ('hook', 'proof', 'choosing', 'plan'): place(music, pan(I.glock(note, vel=0.34 * vel, r=R, dur=1.0), 0.2), tm)
        elif sec in ('reveal', 'final'): place(music, pan(I.vibes(note, vel=0.55 * vel, r=R, dur=2.2), 0.15), tm)
        else: place(music, pan(I.musicbox(note * 2, vel=0.34 * vel, r=R, dur=1.5), 0.2), tm)
    t += BAR; b += 1
music = convolve_st(music, make_ir(1.9, 5)) * 0.32 + music
# silence beat before the reveal: music out 0.25 s before, back in over 0.5 s
k0 = ns(SIL0); music[:, max(0, k0 - ns(0.25)):k0] *= np.linspace(1, 0, min(k0, ns(0.25))); music[:, k0:ns(SIL1)] = 0
k1 = ns(SIL1); music[:, k1:k1 + ns(0.5)] *= np.linspace(0, 1, ns(0.5))
fade = ns(0.8); music[:, -fade:] *= np.linspace(1, 0, fade)
# music button after the hook: cymbal + brass stab on the white flash
place(music, I.cymbal(0.5, rng(3), dur=2.0), F_['flash'], 0.8)
for n in (62, 66, 69, 74): place(music, I.brass(m2f(n), 0.22, vel=0.55, r=rng(n), kind="stab"), F_['flash'], 0.5)

# ---------------- sfx ----------------
sfx = np.zeros((2, N))
def whoosh(d=0.32, seed=1):
    r = rng(seed); x = lp(hp(r.standard_normal(ns(d)), 300), 3000); e = np.sin(np.linspace(0, np.pi, len(x))) ** 2
    return x * e * 0.35
def ding(f0=2093.0, seed=0, big=1.0):
    r = rng(seed); f0 *= 1 + 0.01 * (r.random() - 0.5)
    y = modal(2.2 if big > 1 else 1.4, [(f0, 1.0, 0.9 * big), (f0 * 2.0, 0.5, 0.5), (f0 * 2.63, 0.4, 0.35), (f0 * 3.31, 0.25, 0.2), (f0 * 0.5, 0.3, 0.6)])
    sh = np.zeros_like(y)
    for i, k in enumerate([0, 4, 7]):
        g = I.glock(f0 * 2 ** (k / 12), 0.25, rng(seed + i), dur=0.8); s = ns(0.04 * i); sh[s:s + len(g)] += g[:len(sh) - s]
    return (y * 0.55 + sh * 0.5) * big
def thud(d=0.5, f=60, seed=2):
    r = rng(seed); n = ns(d); tt = np.arange(n) / SR
    return fades((np.sin(2 * np.pi * f * tt * (1 - 0.3 * tt)) * np.exp(-tt * 9) + lp(r.standard_normal(n), 300) * np.exp(-tt * 20) * 0.6) * 0.6, 0.001, 0.05)
def paws(d, dens=40, seed=5):  # many soft cat paws on stone
    out = np.zeros(ns(d)); r = rng(seed)
    for i in range(int(d * dens)):
        y = lp(r.standard_normal(ns(0.03)), 900) * np.exp(-np.arange(ns(0.03)) / SR * 120) * 0.15 * r.random(); s = ns(r.random() * (d - 0.04)); out[s:s + len(y)] += y[:len(out) - s]
    return fades(out, 0.1, 0.2)
def meow(f0=620, d=0.5, seed=6):
    n = ns(d); tt = np.arange(n) / SR; r = rng(seed); f0 *= 0.85 + 0.3 * r.random()
    f = f0 * (1 + 0.35 * np.sin(np.pi * tt / d) - 0.15 * tt / d)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + np.sin(2 * np.pi * np.cumsum(f) / SR)
    env = np.sin(np.pi * np.minimum(1, tt / d)) ** 0.7
    return fades(bp(x, 500, 3200) * env * 0.12, 0.01, 0.06)
def purr(d, seed=7):
    r = rng(seed); n = ns(d); tt = np.arange(n) / SR
    return fades(lp(r.standard_normal(n), 300) * (0.5 + 0.5 * np.sin(2 * np.pi * 24 * tt)) * 0.35, 0.2, 0.3)
def splash(seed=8, d=0.7):
    r = rng(seed); n = ns(d); x = bp(r.standard_normal(n), 800, 6000) * np.exp(-np.arange(n) / SR * 6) * 0.4
    for i in range(8):
        y = modal(0.06, [(900 + 1800 * r.random(), 1, 0.008)]) * 0.15; s = ns(0.05 + r.random() * 0.4); x[s:s + len(y)] += y[:len(x) - s]
    return fades(x, 0.005, 0.1)
def buzz(d, seed=9):
    n = ns(d); tt = np.arange(n) / SR; f = 230 + 25 * np.sin(2 * np.pi * 3.1 * tt)
    return fades(bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 200, 2400) * 0.05 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * tt)), 0.2, 0.2)
def boing(f0=180, d=0.5):
    n = ns(d); tt = np.arange(n) / SR; f = f0 * (1 + 0.6 * np.exp(-tt * 6) * np.sin(2 * np.pi * 9 * tt))
    return fades(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 5) * 0.35, 0.002, 0.05)
def pop(): return modal(0.2, [(1000, 1, 0.02), (2000, 0.4, 0.01)]) * 0.5
def swish(d=0.4, seed=9): r = rng(seed); return fades(bp(r.standard_normal(ns(d)), 600, 2500) * 0.12 * np.sin(np.linspace(0, np.pi, ns(d))), 0.02, 0.05)
def crowd(d, seed=10, gasp=False):
    r = rng(seed); n = ns(d); x = bp(r.standard_normal(n), 300, 2500) * 0.12
    am = 0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * np.arange(n) / SR + r.random() * 6)
    if gasp: am *= np.exp(-np.arange(n) / SR * 2.5) * 2
    return fades(x * am, 0.05 if gasp else 0.3, 0.4)
def river(d, seed=11):
    r = rng(seed); n = ns(d); return fades(lp(r.standard_normal(n), 700) * 0.09 * (0.8 + 0.2 * np.sin(np.arange(n) / SR * 0.9)), 0.4, 0.4)
def growl(d=0.7, seed=12):
    n = ns(d); tt = np.arange(n) / SR; f = 70 + 15 * np.sin(2 * np.pi * 5 * tt)
    return fades(lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 400) * 0.18 * np.sin(np.pi * tt / d), 0.02, 0.05)
def scratch(seed=13): r = rng(seed); n = ns(0.5); return fades(bp(r.standard_normal(n), 2000, 7000) * 0.06 * (0.5 + 0.5 * np.abs(np.sin(np.arange(n) / SR * 40))), 0.01, 0.05)
def lick(seed=14): r = rng(seed); n = ns(0.12); return fades(bp(r.standard_normal(n), 1500, 5000) * 0.08 * np.sin(np.linspace(0, np.pi, n)), 0.005, 0.02)

for s in E['shots'][1:]:
    a = fr(s['a'])
    if SIL0 - 0.3 <= a <= SIL1 + 0.05: continue
    prev = E['shots'][s['id'] - 2]
    if s['xfade'] or s['set'] != prev['set']: place(sfx, pan(whoosh(0.4, seed=s['id']), 0.3 if s['id'] % 2 else -0.3), a - 0.18, 0.35)
# hook: a hall full of cats, a few meows, the crowd's murmur
place(sfx, crowd(SH['hook'][1], 1), 0.0, 0.4)
for i in range(4): place(sfx, pan(meow(600 + 80 * i, 0.45, i), -0.5 + 0.3 * i), 0.3 + i * 0.35, 0.5)
# proof: the paw stream, the baker's smell (a happy chime) and purring cats, the eyebrows (razor scratch + boing), the scroll
place(sfx, paws(SH['stream'][1] - SH['stream'][0], 70, 2), SH['stream'][0], 0.7)
place(sfx, ding(1760, 3, 0.6), F_['baker'], 0.4); place(sfx, purr(SH['baker'][1] - F_['amazing'], 4), F_['amazing'], 0.5); place(sfx, pop(), F_['amazing'], 0.4)
place(sfx, scratch(5), F_['eyebrows'] - 0.25, 0.6); place(sfx, boing(150, 0.5), F_['eyebrows'] + 0.2, 0.5)
place(sfx, swish(0.5, 6) * 0.8, F_['wrote'], 0.4); place(sfx, ding(2349, 7, 0.4), F_['real'], 0.4)
# me: the market and the Nile, the last fish, Ears' meow, the step-aside clue
place(sfx, river(SH['sennu'][0] - SH['market'][0], 8), SH['market'][0], 0.5); place(sfx, crowd(SH['evening'][0] - SH['market'][0], 9) * 0.7, SH['market'][0], 0.4)
place(sfx, swish(0.3, 10), F_['gives'], 0.4); place(sfx, meow(700, 0.55, 11), F_['gives'] + 0.6, 0.6); place(sfx, purr(1.5, 12), F_['ears7'], 0.5)
for i in range(3): place(sfx, pan(swish(0.25, 13 + i), -0.3 + 0.3 * i), F_['aside'] + i * 0.18, 0.4)
place(sfx, meow(420, 0.45, 16), F_['grumpy'], 0.5)
# the plan: the oil glug + splash, three quick "ding" counts, flies buzzing, the smug pop
place(sfx, splash(17), F_['bathes'] + 0.15, 0.6)
for i in range(3): place(sfx, ding(1568 + 200 * i, 18 + i, 0.5), F_['three'] + i * 0.2, 0.4)
place(sfx, buzz(SH['gates'][0] - F_['harbour'] + 0.3, 21), F_['harbour'] - 0.3, 0.6); place(sfx, pop(), F_['pharaoh12'], 0.4)
# Choosing Day: ten thousand paws, the gates, meows, the cats walking past (whoosh), the mystery sting
place(sfx, paws(SH['back'][0] - F_['pour'], 160, 22), F_['pour'], 0.9); place(sfx, thud(0.6, 55, 23), F_['choosing'], 0.5)
for i in range(6): place(sfx, pan(meow(560 + 60 * i, 0.4, 24 + i), -0.6 + 0.24 * i), F_['pour'] + 0.3 + i * 0.4, 0.4)
place(sfx, whoosh(0.8, 30) * 1.2, F_['past'], 0.6)
for i, n in enumerate([74, 73, 72]): place(sfx, I.musicbox(m2f(n), 0.4, rng(50 + i), dur=1.2), F_['wait'] + i * 0.14, 0.4)
# the turn: eyes glint (tiny pings), paws turn, they sit, the shout, then the silence beat
for i in range(6): place(sfx, ding(3136 + 150 * i, 60 + i, 0.25), F_['can'] + i * 0.05, 0.3)
place(sfx, paws(2.5, 120, 31), F_['turn'], 0.7); place(sfx, purr(2.0, 32), F_['sitDown'] + 0.8, 0.5)
place(sfx, crowd(1.4, 33, gasp=True), F_['impossible'] + 0.3, 0.6)
# the reveal: Ears' paws up the steps, the gold flash bell swell, every cat bows (one big purr), the queen chime
place(sfx, paws(1.6, 25, 34), F_['steps'], 0.6)
place(sfx, ding(1175, 60, 1.6), F_['goldFlash'], 0.8); place(sfx, ding(1760, 61, 1.2), F_['goldFlash'] + 0.08, 0.6)
place(sfx, purr(2.6, 35) * 1.5, F_['bows'], 0.7); place(sfx, crowd(2.0, 36, gasp=True), F_['bows'] + 0.2, 0.5); place(sfx, ding(2349, 37, 0.8), F_['queen'], 0.5)
# replays: a soft meow on the roof, the night (crickets) and the stomach growl
place(sfx, meow(650, 0.4, 38) * 0.7, F_['watched'], 0.4)
for i in range(6): place(sfx, modal(0.08, [(4400, 1, 0.01)]) * 0.15, SH['hungry'][0] + 0.2 + i * 0.32, 0.5)
place(sfx, growl(0.8, 39), F_['hungry'] + 0.1, 0.7)
# ending: the jump, purring rub, the licking, the crown bell, a last chime on the final word
place(sfx, boing(260, 0.4) * 0.7, F_['jumps'], 0.5); place(sfx, purr(SH['tomorrow'][1] - F_['rubs'], 40), F_['rubs'], 0.6)
for i in range(14): place(sfx, pan(lick(41 + i), -0.4 + 0.06 * i), F_['licking'] + i * 0.11, 0.5)
place(sfx, crowd(SH['final'][1] - F_['crown'], 42) * 0.8, F_['crown'], 0.4); place(sfx, ding(1568, 43, 1.0), F_['crown'] + 0.3, 0.6)
place(sfx, ding(2093, 44, 1.2), F_['finalEnd'] - 0.2, 0.5)

# ---------------- voice + mix (template mix.py levels) ----------------
v24, vsr = read_wav(os.path.join(PROJ, 'voice', 'voice.wav'))
v24 = np.asarray(v24, dtype=np.float64); v24 = v24 if v24.ndim == 1 else v24.mean(axis=0 if v24.shape[0] <= 2 else 1)
v = signal.resample_poly(v24, SR // 24000, 1) if vsr == 24000 else v24
v = st(v)[:, :N]
if v.shape[1] < N: v = np.pad(v, ((0, 0), (0, N - v.shape[1])))
spans = []
for w in WD['words']:
    if spans and w['s'] - spans[-1][1] < 0.3: spans[-1][1] = w['e']
    else: spans.append([w['s'], w['e']])
duck = np.zeros(N)
for a, b_ in spans: duck[ns(max(0, a - 0.08)):ns(min(DUR, b_ + 0.12))] = 1
k = signal.windows.hann(ns(0.25)); duck = np.convolve(duck, k / k.sum(), 'same')
music *= dbg(-3.0 * duck)
Lv = integrated(v); Lm = integrated(music); Ls = integrated(sfx)
music *= dbg((Lv - 10.0 + 3.0) - Lm)
sfx *= dbg((Lv - 10.0 - 6.0) - Ls)
mix = v + music + sfx
G = -15.0 - integrated(mix); mix *= dbg(G)
for it in range(3):
    uu = np.abs(signal.resample_poly(mix, 4, 1, axis=-1)).max(0); up = uu[:mix.shape[1] * 4].reshape(-1, 4).max(1)
    g = np.minimum(1, dbg(-1.4) / (up + 1e-9))
    g = ndimage.minimum_filter1d(g, ns(0.004))
    g = np.minimum(g, np.convolve(g, np.ones(ns(0.004)) / ns(0.004), 'same'))
    mix *= g
    print('limiter pass', it, 'max GR dB', round(-20 * np.log10(g.min()), 2), 'TP', round(true_peak(mix), 2))
write_wav(os.path.join(HERE, 'mix.wav'), mix)
print(f"mix {integrated(mix):.2f} LUFS, TP {true_peak(mix):.2f} dBTP, voice {integrated(v * dbg(G)):.2f}, music {integrated(music * dbg(G)):.2f}, sfx {integrated(sfx * dbg(G)):.2f}, dur {mix.shape[1] / SR:.3f}s")
