# Sound for "In This Town: F Tier" (cartoon-3d-short step 8, template kit: dsp.py + instruments.py from
# templates/audio, timeline = events.json from the locked picture, synthesized SFX, original score, mix.py levels).
# Music by engine (in-this-town section 6): twist = soft piano-pluck and bells, here in a bright comic key (C major /
# A minor, 92 bpm): bouncy plucks + glock for the rule and the proofs, a small sad music box for "Nobody helps an F",
# a heroic brass-and-timpani lift for Hero Day, tension strings-pad for the fall, a full stop for the silence beat
# after "Please.", then warm vibes + bells for the ants and the reveal, and a gentle resolve under the final line.
# White flash after the hook gets a music button (cymbal + brass stab). Gold flash = big bell swell.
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
BPM = 92; Q = 60 / BPM; BAR = 4 * Q; EIGHTH = Q / 2
music = np.zeros((2, N)); R = rng(44)
CH = {'C': [36, 52, 55, 60], 'Am': [45, 52, 57, 60], 'F': [41, 53, 57, 60], 'G': [43, 50, 55, 59], 'Dm': [38, 50, 53, 57], 'Em': [40, 52, 55, 59], 'Gsus': [43, 50, 55, 60], 'Ab': [44, 51, 56, 60], 'Bb': [46, 50, 53, 58]}
MEL = [72, 76, 79, 76, 77, 74, 72, 74, 72, 76, 79, 84, 83, 79, 77, 74]
MELs = [69, 67, 64, 62, 64, 65, 64, 60]
MELr = [76, 79, 84, 83, 81, 79, 77, 76, 77, 81, 84, 86, 84, 83, 79, 77]
def section_of(t):
    if SIL0 <= t < SIL1: return 'silence'
    if t < SH['board'][0]: return 'hook'
    if t < SH['cafewide'][0]: return 'proof'
    if t < SH['weird'][0]: return 'hurt'
    if t < SH['nobody'][0]: return 'clues'
    if t < SH['heroday'][0]: return 'sad'
    if t < SH['spark'][0]: return 'hero'
    if t < SH['shoe'][0]: return 'crisis'
    if t < SIL0: return 'hush'
    if t < SH['count'][0]: return 'ants'
    if t < SH['rpencil'][0]: return 'yousee'
    if t < SH['thanks'][0]: return 'reveal'
    return 'final'
PROGS = {'hook': ['C', 'Am', 'F', 'G'], 'proof': ['C', 'F', 'G', 'C'], 'hurt': ['Am', 'F', 'C', 'G'], 'clues': ['Am', 'Dm', 'F', 'G'],
         'sad': ['Am', 'F', 'Dm', 'Em'], 'hero': ['C', 'G', 'F', 'G'], 'crisis': ['Am', 'Ab', 'Bb', 'Gsus'], 'hush': ['Am', 'F', 'Am', 'F'],
         'ants': ['F', 'G', 'Em', 'Am'], 'yousee': ['C', 'F', 'G', 'C'], 'reveal': ['F', 'G', 'Em', 'Am'], 'final': ['F', 'G', 'C', 'C']}
VEL = {'hook': 0.6, 'proof': 0.55, 'hurt': 0.45, 'clues': 0.48, 'sad': 0.36, 'hero': 0.6, 'crisis': 0.6, 'hush': 0.28, 'ants': 0.62, 'yousee': 0.5, 'reveal': 0.52, 'final': 0.5}
t = 0.0; b = 0
while t < DUR - 0.4:
    sec = section_of(t)
    if sec == 'silence': t = SIL1; b = 0; continue
    ch = CH[PROGS[sec][b % 4]]; vel = VEL[sec]
    if sec in ('hurt', 'sad', 'crisis', 'hush', 'ants', 'reveal', 'final'):
        place(music, I.pad([m2f(n) for n in ch], BAR, vel=(0.32 if sec in ('ants', 'reveal', 'crisis') else 0.2) * vel, r=R, att=0.5, rel=0.9), t)
    for k in range(8):
        tb = t + k * EIGHTH
        if section_of(tb) == 'silence' or tb >= DUR - 0.3: break
        if sec in ('sad', 'hush') and k % 2: continue
        n = ch[[0, 2, 3, 1, 2, 3, 1, 2][k]] + (12 if k else 0)
        place(music, pan(I.pluck(m2f(n), vel=0.5 * vel, r=R, dur=1.0, bright=0.3 if sec in ('hook', 'proof', 'hero', 'yousee') else 0.2), -0.15 + 0.05 * (k % 3)), tb)
        if sec in ('hook', 'proof', 'hero', 'yousee') and k % 2 == 0: place(music, pan(I.brush(0.22 * vel, R, swish=(k % 4 == 2)), 0.3), tb)
        if sec == 'crisis' and k % 2 == 0: place(music, pan(I.timpani(m2f(ch[0] - 12 if ch[0] > 40 else ch[0]), 0.3 * vel, R, dur=0.9), -0.1), tb)
    if sec == 'hero':  # heroic brass on the bar
        for k, n in enumerate([ch[1], ch[2], ch[3] + 12 - 12]):
            place(music, pan(I.brass(m2f(n), 0.5 * Q, vel=0.42 * vel, r=R, kind="horn"), 0.1 * (k - 1)), t + k * Q)
        place(music, I.timpani(m2f(ch[0] - 12 if ch[0] > 40 else ch[0]), 0.35, R), t)
    nmel = {'hook': 8, 'proof': 8, 'hurt': 4, 'clues': 4, 'sad': 4, 'hero': 4, 'crisis': 2, 'hush': 1, 'ants': 4, 'yousee': 8, 'reveal': 4, 'final': 4}[sec]
    mel = MELs if sec in ('sad', 'hurt', 'hush') else MELr if sec in ('ants', 'reveal', 'final') else MEL
    for k in range(nmel):
        tm = t + k * BAR / nmel
        if section_of(tm) == 'silence' or tm >= DUR - 0.5: break
        note = m2f(mel[(b * 4 + k) % len(mel)])
        if sec in ('hook', 'proof', 'yousee', 'hero'): place(music, pan(I.glock(note, vel=0.36 * vel, r=R, dur=1.0), 0.2), tm)
        elif sec in ('ants', 'reveal', 'final'): place(music, pan(I.vibes(note, vel=0.55 * vel, r=R, dur=2.2), 0.15), tm)
        else: place(music, pan(I.musicbox(note * 2, vel=0.36 * vel, r=R, dur=1.5), 0.2), tm)
    t += BAR; b += 1
music = convolve_st(music, make_ir(1.8, 5)) * 0.3 + music
# silence beat before the turn: music out 0.25 s before, back in over 0.5 s
k0 = ns(SIL0); music[:, max(0, k0 - ns(0.25)):k0] *= np.linspace(1, 0, min(k0, ns(0.25))); music[:, k0:ns(SIL1)] = 0
k1 = ns(SIL1); music[:, k1:k1 + ns(0.5)] *= np.linspace(0, 1, ns(0.5))
fade = ns(0.8); music[:, -fade:] *= np.linspace(1, 0, fade)
# music button after the hook: cymbal + brass stab on the white flash
place(music, I.cymbal(0.5, rng(3), dur=2.0), F_['flash'], 0.8)
for n in (60, 64, 67, 72): place(music, I.brass(m2f(n), 0.22, vel=0.55, r=rng(n), kind="stab"), F_['flash'], 0.5)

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
def crack(seed=3):
    r = rng(seed); out = np.zeros(ns(0.6))
    for i in range(12):
        y = modal(0.12, [(800 + 2400 * r.random(), 1, 0.01), (300 + 300 * r.random(), 0.5, 0.03)]) * (0.3 + 0.4 * r.random()); s = ns(i * 0.03 + r.random() * 0.02); out[s:s + len(y)] += y[:len(out) - s]
    return out + lp(r.standard_normal(len(out)), 1500) * np.exp(-np.arange(len(out)) / SR * 12) * 0.3
def rumble(d, seed=4):
    r = rng(seed); n = ns(d); x = lp(r.standard_normal(n), 120) * 1.2 + lp(r.standard_normal(n), 400) * 0.2
    return fades(x * np.linspace(0.6, 1, n), 0.2, 0.3)
def skitter(d, dens=60, seed=5):  # thousands of tiny feet
    out = np.zeros(ns(d)); r = rng(seed)
    for i in range(int(d * dens)):
        y = modal(0.02, [(3000 + 5000 * r.random(), 1, 0.002)]) * 0.12 * r.random(); s = ns(r.random() * (d - 0.03)); out[s:s + len(y)] += y[:len(out) - s]
    return fades(out + bp(r.standard_normal(ns(d)), 4000, 9000) * 0.02, 0.1, 0.2)
def sizzle(d, seed=6): r = rng(seed); n = ns(d); return fades(bp(r.standard_normal(n), 3000, 9000) * 0.15 * (0.6 + 0.4 * np.abs(np.sin(np.linspace(0, 30, n)))), 0.05, 0.2)
def firework(seed=7):
    r = rng(seed); up = fades(bp(r.standard_normal(ns(0.5)), 2000, 6000) * np.linspace(0.1, 0.3, ns(0.5)), 0.01, 0.01)
    bang = thud(0.6, 90, seed) * 1.2; crk = skitter(0.8, 120, seed) * 2
    out = np.zeros(ns(1.9)); out[:len(up)] += up; s = ns(0.5); out[s:s + len(bang)] += bang; out[s + ns(0.05):s + ns(0.05) + len(crk)] += crk[:len(out) - s - ns(0.05)]
    return out
def boing(f0=180, d=0.5):
    n = ns(d); tt = np.arange(n) / SR; f = f0 * (1 + 0.6 * np.exp(-tt * 6) * np.sin(2 * np.pi * 9 * tt))
    return fades(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 5) * 0.35, 0.002, 0.05)
def squeak(): n = ns(0.12); tt = np.arange(n) / SR; f = 2600 + 1200 * np.sin(np.pi * tt / 0.12); return fades(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.12, 0.005, 0.02)
def pop(): return modal(0.2, [(1000, 1, 0.02), (2000, 0.4, 0.01)]) * 0.5
def swish(d=0.4, seed=9): r = rng(seed); return fades(bp(r.standard_normal(ns(d)), 600, 2500) * 0.12 * np.sin(np.linspace(0, np.pi, ns(d))), 0.02, 0.05)
def crowd(d, seed=10, panic=False):
    r = rng(seed); n = ns(d); x = bp(r.standard_normal(n), 300, 2500) * 0.12
    am = 0.6 + 0.4 * np.sin(2 * np.pi * (3 if panic else 0.7) * np.arange(n) / SR + r.random() * 6)
    return fades(x * am * (1.4 if panic else 1.0), 0.3, 0.4)
def bark(seed=11):
    n = ns(0.18); tt = np.arange(n) / SR; f = 500 + 300 * np.exp(-tt * 20)
    return fades(bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 300, 2500) * 0.15 * np.exp(-tt * 12), 0.003, 0.02)
def creak(d=0.8, seed=12):
    n = ns(d); tt = np.arange(n) / SR; f = 90 + 30 * np.sin(2 * np.pi * 1.3 * tt)
    return fades(bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 200, 1500) * 0.08, 0.05, 0.1)
def chalk_tick(): return modal(0.05, [(2800, 1, 0.004)]) * 0.3

for s in E['shots'][1:]:
    a = fr(s['a'])
    if SIL0 - 0.3 <= a <= SIL1 + 0.05: continue
    prev = E['shots'][s['id'] - 2]
    if s['xfade'] or s['set'] != prev['set']: place(sfx, pan(whoosh(0.4, seed=s['id']), 0.3 if s['id'] % 2 else -0.3), a - 0.18, 0.35)
# hook: the held statue creaks, ants skitter, the crowd gasps
place(sfx, creak(SH['hook'][1] - 0.2, 1), 0.1, 0.5); place(sfx, skitter(SH['hook'][1], 50, 1), 0.0, 0.6); place(sfx, crowd(SH['hook'][1], 1), 0.0, 0.5)
# proof: Mia's whoosh by, the dog's bark, the bus lifting with a groan, the flat, Blaze's sizzle
place(sfx, pan(whoosh(0.9, 31), 0.4), SH['mia'][0] + 0.3, 0.7); place(sfx, bark(1), F_['flap'] + 0.3, 0.6); place(sfx, bark(2), F_['flap'] + 0.6, 0.5)
place(sfx, creak(1.2, 2) * 1.4, F_['lift'], 0.6); place(sfx, thud(0.4, 70), F_['lift'] + 0.5, 0.5); place(sfx, swish(0.5, 3) * 0.6, F_['flat'], 0.5)
place(sfx, sizzle(SH['trays'][1] - F_['melts']), F_['melts'], 0.6); place(sfx, pop(), F_['forFun'], 0.5)
# me: the board ding, Queen Pip's tiny squeaks and wave
place(sfx, ding(1568, 3, 0.6), SH['rank'][0] + 0.2, 0.4)
for i in range(3): place(sfx, squeak(), F_['wave'] + i * 0.18, 0.5)
# hurt: the floating table hum, Blaze's taunt pop
place(sfx, rumble(SH['cafewide'][1] - SH['cafewide'][0], 6) * 0.3, SH['cafewide'][0], 0.5); place(sfx, pop(), F_['ant'], 0.5)
place(sfx, pan(whoosh(0.6, 40), -0.3), SH['nova'][0] + 0.2, 0.5)
# clues: pencil tick, the trip (boing + thud + stars), crumbs, the anthill ding, the mystery sting
place(sfx, chalk_tick(), F_['pencil'], 0.6); place(sfx, skitter(1.2, 20, 9) * 0.6, SH['pencil'][0] + 0.4, 0.4)
place(sfx, boing(160), F_['trips'], 0.6); place(sfx, thud(0.5, 55, 4), F_['trips'] + 0.18, 0.6)
for i in range(3): place(sfx, ding(2600 + 300 * i, 20 + i, 0.4), F_['trips'] + 0.3 + i * 0.12, 0.3)
place(sfx, skitter(1.6, 30, 10), F_['crumbs'], 0.5); place(sfx, ding(1760, 30, 0.7), F_['thumbs'], 0.5)
for i, n in enumerate([76, 75, 74]): place(sfx, I.musicbox(m2f(n), 0.4, rng(50 + i), dur=1.2), F_['wait'] + i * 0.14, 0.4)
# Hero Day: crowd cheer, the neck stretch boing, fireworks, the spark, the crack, the snap, falling whoosh
place(sfx, crowd(SH['spark'][0] - SH['heroday'][0], 12), SH['heroday'][0], 0.7)
place(sfx, boing(110, 1.0) * 1.2, F_['neck'], 0.5)
for i in range(4): place(sfx, pan(firework(70 + i), -0.4 + 0.25 * i), F_['fireworks'] - 0.3 + i * 0.35, 0.6)
place(sfx, sizzle(0.8, 13), F_['spark'], 0.6); place(sfx, crack(14), F_['crack'], 0.9); place(sfx, crack(15), F_['snaps'], 1.0)
place(sfx, rumble(2.2, 16), F_['snaps'], 0.8); place(sfx, whoosh(1.4, 17) * 1.3, F_['falling'], 0.8)
place(sfx, crowd(SH['shoe'][0] - F_['panic'], 18, panic=True), F_['panic'], 0.8)
place(sfx, thud(0.8, 45, 19), F_['sinks'], 0.6); place(sfx, sizzle(1.6, 20), F_['hot'], 0.6)
place(sfx, swish(0.4, 21), F_['grab'], 0.5); place(sfx, squeak(), F_['taps'], 0.6); place(sfx, squeak(), F_['taps'] + 0.25, 0.5)
# the turn: gold flash bell swell, ants pour (skitter rising), the stop thud, the walking carpet
place(sfx, ding(1046, 60, 1.6), F_['goldFlash'], 0.8); place(sfx, ding(1568, 61, 1.2), F_['goldFlash'] + 0.08, 0.6)
place(sfx, skitter(SH['listen'][1] - F_['black'], 160, 22) * np.linspace(0.3, 1.0, ns(SH['listen'][1] - F_['black'])), F_['black'], 0.8)
place(sfx, thud(0.9, 50, 23), F_['stops'], 0.9); place(sfx, creak(1.2, 24), F_['stops'] + 0.1, 0.6)
place(sfx, thud(0.7, 60, 25) * 0.6, F_['lands'], 0.6); place(sfx, crowd(2.5, 26), F_['lands'] + 0.2, 0.6)
# You see: counter ticks, the seesaw clunk
for i in range(12): place(sfx, chalk_tick(), F_['counted'] + i * 0.11, 0.5)
place(sfx, thud(0.5, 80, 27), F_['combined'] - 0.05, 0.7); place(sfx, creak(0.6, 28), F_['combined'], 0.5)
place(sfx, skitter(SH['share'][1] - SH['share'][0], 120, 29), SH['share'][0], 0.6)
# replays: the pencil carried (tiny skitter), the night shift (crickets), payday (coin ding), the anthill
place(sfx, skitter(SH['rpencil'][1] - SH['rpencil'][0], 40, 30), SH['rpencil'][0], 0.5)
for i in range(6): place(sfx, modal(0.08, [(4400, 1, 0.01)]) * 0.15, SH['rlaces'][0] + 0.2 + i * 0.32, 0.5)
place(sfx, ding(2637, 31, 0.6), F_['payday'], 0.5); place(sfx, ding(1760, 32, 0.7), F_['fine'], 0.4)
# ending: the board ding, Pip on the badge, a last tiny bell on the final word
place(sfx, ding(1568, 33, 0.6), F_['board'], 0.4); place(sfx, squeak(), F_['badge'], 0.5); place(sfx, ding(2093, 34, 1.2), F_['finalEnd'] - 0.2, 0.5)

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
