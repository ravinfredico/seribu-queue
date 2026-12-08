# Sound for "In This Town: F Tier" (skill step 8): event table from the locked picture (events.json), synthesized SFX
# and an original score for a twist story with a comic-book superhero coat of paint:
#   hook + proofs: a bouncy heroic bed (brass stabs, snare brushes, glock), a brass + cymbal "music button" on the white
#   flash right after the hook, then the soft piano-like bed (C major / A minor, 92 bpm) for the want and the clues
#   (music box under the clues), timpani and low pads for Hero Day and the fall, a hard stop on "Please." (the silence
#   beat before the reveal), a rising pad + vibes swell for the ants, a warm resolve for the payoff and final line.
# Mix (cartoon-3d-short standard): template levels, then music +3 dB, SFX -6 dB, voice unchanged, a -3 dB speech duck
# keyed from words.json, master to -15 LUFS integrated, limiter ceiling about -1 dBTP, 48 kHz stereo.
import json, os, numpy as np
from scipy import signal, ndimage
from dsp import SR, ns, st, rng, pan, place, fades, dbg, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav, lp, hp, bp, modal
import instruments as I

HERE = os.path.dirname(os.path.abspath(__file__)); PROJ = os.path.dirname(HERE)
E = json.load(open(os.path.join(PROJ, 'events.json')))
WD = json.load(open(os.path.join(PROJ, 'voice', 'words.json')))
FPS = 30; DUR = E['TOTAL'] / FPS; N = ns(DUR)
fr = lambda f: f / FPS
SH = {s['id']: (fr(s['a']), fr(s['b'])) for s in E['shots']}
F_ = E['F']; T = lambda k: fr(F_[k])
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
please_end = max(w['e'] for w in WD['words'] if w['line'] == 29)
SIL0, SIL1 = please_end + 0.05, T('black')      # the silence beat: after "Please." until the ground turns black

# ---------------- music
BPM = 92; Q = 60 / BPM; BAR = 4 * Q; EIGHTH = Q / 2
music = np.zeros((2, N)); R = rng(41)
PROG = {'C': [36, 48, 52, 55], 'Am': [45, 48, 52, 57], 'F': [41, 48, 53, 57], 'G': [43, 50, 55, 59], 'Em': [40, 47, 52, 55], 'Dm': [38, 50, 53, 57], 'Bb': [46, 50, 53, 58], 'E': [40, 47, 52, 56]}
MEL_HERO = [72, 76, 79, 84, 83, 79, 76, 79, 81, 77, 74, 77, 79, 76, 72, 74]
MEL_SOFT = [76, 74, 72, 74, 76, 76, 76, 79, 77, 76, 74, 72, 74, 76, 72, 71]
MEL_CLUE = [69, 72, 76, 74, 72, 71, 69, 64, 65, 69, 72, 71, 69, 67, 64, 67]
MEL_WARM = [72, 76, 79, 77, 76, 74, 72, 71, 72, 76, 81, 79, 77, 76, 74, 76]
def section_of(t):
    if SIL0 <= t < SIL1: return 'silence'
    if t < SH[3][0]: return 'hook'
    if t < SH[8][0]: return 'proof'
    if t < SH[15][0]: return 'want'
    if t < SH[21][0]: return 'clues'
    if t < SH[23][0]: return 'low'
    if t < SH[27][0]: return 'heroday'
    if t < SIL0: return 'fall'
    if t < SH[44][0]: return 'reveal'
    if t < SH[47][0]: return 'facts'
    if t < SH[52][0]: return 'callback'
    return 'final'
PROGS = {'hook': ['C', 'F', 'G', 'C'], 'proof': ['C', 'F', 'G', 'C'], 'want': ['Am', 'F', 'C', 'G'], 'clues': ['Am', 'F', 'C', 'Em'], 'low': ['Am', 'F', 'Dm', 'E'],
         'heroday': ['C', 'G', 'F', 'G'], 'fall': ['Am', 'Bb', 'Am', 'E'], 'reveal': ['F', 'G', 'Em', 'Am'], 'facts': ['F', 'G', 'C', 'Am'], 'callback': ['F', 'G', 'Em', 'Am'], 'final': ['F', 'G', 'C', 'C']}
VEL = {'hook': 0.62, 'proof': 0.62, 'want': 0.5, 'clues': 0.48, 'low': 0.36, 'heroday': 0.62, 'fall': 0.5, 'reveal': 0.62, 'facts': 0.5, 'callback': 0.52, 'final': 0.56}
t = 0.0; b = 0
while t < DUR - 0.5:
    sec = section_of(t)
    if sec == 'silence': t = SIL1; b = 0; continue
    ch = PROG[PROGS[sec][b % 4]]; vel = VEL[sec]
    if sec in ('want', 'clues', 'low', 'fall', 'reveal', 'facts', 'callback', 'final'):
        place(music, I.pad([m2f(n) for n in ch], BAR, vel=(0.3 if sec in ('fall', 'reveal') else 0.18) * vel, r=R, att=0.5, rel=0.9), t)
    if sec in ('hook', 'proof', 'heroday'):  # heroic stabs on beats 1 and 3, snare brushes in eighths
        for k in (0, 2):
            tb = t + k * Q
            if tb < DUR - 0.3: place(music, pan(I.brass(m2f(ch[1]), 0.22, vel=0.45 * vel, r=R, kind='horn'), -0.2), tb); place(music, pan(I.brass(m2f(ch[2]), 0.22, vel=0.4 * vel, r=R, kind='horn'), 0.2), tb)
        for k in range(8):
            tb = t + k * EIGHTH
            if tb < DUR - 0.3: place(music, pan(I.brush(0.26 * vel, R, swish=(k % 4 == 2)), 0.3), tb)
    if sec == 'fall':
        place(music, I.timpani(m2f(ch[0] - 12 + 12), vel=0.5 * vel, r=R), t); place(music, I.timpani(m2f(ch[0]), vel=0.35 * vel, r=R), t + 2 * Q)
    for k in range(8):  # piano-like broken chord
        tb = t + k * EIGHTH
        if section_of(tb) == 'silence' or tb >= DUR - 0.3: break
        if sec in ('low', 'fall') and k % 2: continue
        n = ch[[0, 2, 3, 1, 2, 3, 1, 2][k]] + (12 if k else 0)
        place(music, pan(I.pluck(m2f(n), vel=0.5 * vel, r=R, dur=1.1, bright=0.3 if sec in ('hook', 'proof', 'heroday') else 0.22), -0.15 + 0.05 * (k % 3)), tb)
    nmel = {'hook': 8, 'proof': 8, 'want': 4, 'clues': 4, 'low': 2, 'heroday': 8, 'fall': 2, 'reveal': 4, 'facts': 4, 'callback': 4, 'final': 4}[sec]
    mel = MEL_HERO if sec in ('hook', 'proof', 'heroday') else MEL_WARM if sec in ('reveal', 'callback', 'final') else MEL_CLUE if sec == 'clues' else MEL_SOFT
    for k in range(nmel):
        tm = t + k * BAR / nmel
        if section_of(tm) == 'silence' or tm >= DUR - 0.5: break
        note = m2f(mel[(b * 4 + k) % 16])
        if sec in ('hook', 'proof', 'heroday'): place(music, pan(I.glock(note, vel=0.4 * vel, r=R, dur=1.0), 0.2), tm)
        elif sec in ('reveal', 'callback', 'final', 'facts'): place(music, pan(I.vibes(note, vel=0.55 * vel, r=R, dur=2.2), 0.15), tm)
        else: place(music, pan(I.musicbox(note * 2, vel=0.4 * vel, r=R, dur=1.6), 0.2), tm)
    t += BAR; b += 1
# music button on the white flash after the hook: brass chord + cymbal
for i, n in enumerate([60, 64, 67, 72]): place(music, pan(I.brass(m2f(n), 0.5, vel=0.7, r=R, kind='horn'), -0.3 + 0.2 * i), T('mia') - 1 / FPS)
place(music, I.cymbal(0.55, R, dur=2.0), T('mia') - 1 / FPS)
# reveal swell under "The ground turns black" -> "Billions"
sw0, sw1 = SIL1, T('billions') + 0.8; n_sw = ns(sw1 - sw0)
swell = I.pad([m2f(n) for n in (41, 53, 57, 60, 65)], sw1 - sw0, vel=0.5, r=R, att=sw1 - sw0 - 0.3, rel=0.6)
place(music, swell, sw0)
place(music, I.cymbal(0.6, R, dur=3.0), T('billions'))
# last word: a music-box sparkle and a final chord
for i, n in enumerate([72, 76, 79, 84]): place(music, pan(I.musicbox(m2f(n) * 2, 0.5, R, dur=2.6), -0.3 + 0.2 * i), T('friends') + 0.2 + i * 0.12)
music = convolve_st(music, make_ir(1.8, 5)) * 0.28 + music
music[:, ns(SIL0):ns(SIL1)] *= 0.0  # hard stop: the silence beat
k0 = ns(SIL0); music[:, max(0, k0 - ns(0.06)):k0] *= np.linspace(1, 0, min(k0, ns(0.06)))
k1 = ns(SIL1); music[:, k1:k1 + ns(0.3)] *= np.linspace(0, 1, ns(0.3))
fade = ns(1.2); music[:, -fade:] *= np.linspace(1, 0, fade)

# ---------------- sfx
sfx = np.zeros((2, N))
def whoosh(d=0.32, seed=1, lo=300, hi=3000):
    r = rng(seed); x = lp(hp(r.standard_normal(ns(d)), lo), hi); e = np.sin(np.linspace(0, np.pi, len(x))) ** 2
    return x * e * 0.4
def thud(f0=70, d=0.5, a=1.0): return modal(d, [(f0, 1, d * 0.4), (f0 * 1.7, 0.4, d * 0.15)]) * a
def boing(): n = ns(0.5); tt = np.arange(n) / SR; f = 160 + 120 * np.exp(-tt * 9) * np.cos(2 * np.pi * 7 * tt); return fades(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 * np.exp(-tt * 4), 0.005, 0.05)
def sparkle(seed=0, base=96):
    out = np.zeros(ns(0.8))
    for i, n in enumerate([base, base + 4, base + 7]): y = I.glock(m2f(n), 0.35, rng(seed + i), dur=0.6); s = ns(i * 0.05); out[s:s + len(y)] += y[:len(out) - s]
    return out
def squeak(seed=0, n=3):  # Queen Pip's tiny voice: quick high blips
    out = np.zeros(ns(0.12 * n + 0.1)); r = rng(seed)
    for i in range(n):
        d = 0.07; tt = np.arange(ns(d)) / SR; f = (3200 + 600 * r.random()) * (1 + 0.25 * np.sin(np.pi * tt / d))
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d) * 0.12; s = ns(i * 0.11); out[s:s + len(y)] += y
    return out
def sizzle(d=1.2, seed=4):
    r = rng(seed); x = hp(r.standard_normal(ns(d)), 3000) * 0.08 * (0.6 + 0.4 * (r.random(ns(d)) > 0.97))
    return fades(x, 0.1, 0.4)
def murmur(d, seed=9, g=0.06):
    r = rng(seed); x = lp(bp(r.standard_normal(ns(d)), 250, 900), 900) * g
    return fades(x, 0.3, 0.4)
def cheer(d, seed=11):
    r = rng(seed); x = bp(r.standard_normal(ns(d)), 400, 3200) * 0.09 * (1 + 0.3 * np.sin(np.linspace(0, 9, ns(d))))
    return fades(x, 0.25, 0.6)
def pop(f0=1000): return modal(0.2, [(f0, 1, 0.02), (f0 * 2, 0.4, 0.01)]) * 0.6
def crackle(d=1.0, seed=6):
    r = rng(seed); x = np.zeros(ns(d))
    for i in range(int(d * 40)): k = int(r.random() * (len(x) - 200)); x[k:k + 60] += r.standard_normal(60) * np.exp(-np.arange(60) / 12) * 0.3
    return fades(hp(x, 1500), 0.01, 0.2)
def firework(seed=0):
    r = rng(seed); n = ns(0.45); tt = np.arange(n) / SR; f = 600 + 2600 * tt / 0.45
    rise = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.05 * np.linspace(0.2, 1, n)
    out = np.zeros(ns(1.8)); out[:n] += rise; bang = thud(90, 0.4, 0.8) + np.pad(hp(r.standard_normal(ns(0.15)), 800) * np.exp(-np.arange(ns(0.15)) / ns(0.03)) * 0.4, (0, ns(0.25)))
    out[n:n + len(bang)] += bang[:len(out) - n]; c = crackle(1.0, seed); out[n + ns(0.1):n + ns(0.1) + len(c)] += c[:len(out) - n - ns(0.1)] * 0.6
    return out
def stone_crack(seed=2):
    r = rng(seed); x = np.zeros(ns(0.6))
    for i in range(6): k = ns(i * 0.03 + r.random() * 0.02); y = modal(0.2, [(900 + 600 * r.random(), 1, 0.02), (2400, 0.5, 0.01)]) * (1 - i / 7); x[k:k + len(y)] += y[:len(x) - k]
    return x + np.pad(thud(60, 0.5, 0.7), (0, max(0, len(x) - ns(0.5))))[:len(x)]
def rumble(d=2.0, seed=3):
    r = rng(seed); x = lp(r.standard_normal(ns(d)), 140) * 0.6
    return fades(x, 0.2, 0.6)
def scream(d=1.6, seed=5):  # distant crowd shriek: band noise with a falling formant
    r = rng(seed); n = ns(d); x = r.standard_normal(n); tt = np.arange(n) / SR
    y = np.zeros(n)
    for f0 in (900, 1400, 2200): y += bp(x, f0 * 0.85, f0 * 1.15) * (0.7 + 0.3 * np.sin(2 * np.pi * 6 * tt))
    return fades(y * 0.12 * np.exp(-tt * 0.7), 0.05, 0.5)
def swarm(d, seed=7, g=0.05):  # billions of tiny feet: dense granular rustle
    r = rng(seed); x = np.zeros(ns(d))
    for i in range(int(d * 900)): k = int(r.random() * (len(x) - 80)); x[k:k + 40] += r.standard_normal(40) * np.exp(-np.arange(40) / 6)
    return fades(bp(x, 2500, 9000) * g, 0.3, 0.6)
def tick(f0=3500): return modal(0.06, [(f0, 1, 0.01)]) * 0.4
def groan(d=1.0, f0=90):
    n = ns(d); tt = np.arange(n) / SR; f = f0 + 20 * np.sin(2 * np.pi * 0.8 * tt)
    return fades(bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.12, 120, 1400), 0.1, 0.3)
def coin(seed=0): return sparkle(seed, 100) * 0.8

for s in E['shots'][1:]:
    a = fr(s['a'])
    if SIL0 - 0.3 <= a <= SIL1 + 0.1: continue
    if s['xfade'] or s['set'] != E['shots'][s['id'] - 2]['set']: place(sfx, pan(whoosh(0.4, seed=s['id']), 0.3 if s['id'] % 2 else -0.3), a - 0.18, 0.4)
# hook: flyby, fire palms, distant kids
place(sfx, pan(whoosh(0.9, 21, 200, 2400), -0.4), 0.3, 0.8); place(sfx, sizzle(1.4, 2), 0.2, 0.25); place(sfx, murmur(3.6, 3, 0.05), 0.0, 0.7)
place(sfx, thud(55, 0.6, 0.9), T('last') + 2 / FPS, 0.6)
# proofs: Mia's flyby + dog yap, the bus lift, melting trays
place(sfx, pan(whoosh(1.2, 22, 200, 2600), 0.3), T('mia') + 0.2, 0.9); place(sfx, squeak(31, 2) * 0.6, T('dog') + 0.1, 0.5)
place(sfx, groan(1.2, 70), T('lifts'), 0.8); place(sfx, thud(48, 0.7, 1.0), T('lifts') + 0.4, 0.8); place(sfx, boing(), T('flat'), 0.35)
place(sfx, sizzle(2.4, 5), T('melts'), 0.9); place(sfx, murmur(3.0, 7, 0.06), SH[5][0], 0.6)
# board stings on 412
place(sfx, thud(60, 0.4, 0.8), T('n412b'), 0.6)
# Queen Pip's squeaks
place(sfx, squeak(1, 3), T('morning') + 0.5, 0.7); place(sfx, squeak(2, 2), T('waves'), 0.6)
place(sfx, sparkle(3, 96), T('waves') + 0.1, 0.35)
# cafeteria: murmur bed, hover hum under the floating table, Blaze's laugh hit
place(sfx, murmur(SH[14][0] - SH[11][0], 12, 0.07), SH[11][0], 0.8)
n_h = ns(SH[13][0] - SH[11][0]); tt = np.arange(n_h) / SR; place(sfx, fades(np.sin(2 * np.pi * 110 * tt) * 0.04 * (1 + 0.3 * np.sin(2 * np.pi * 0.5 * tt)), 0.4, 0.4), SH[11][0], 0.6)
# Nova's low flyby
place(sfx, pan(whoosh(1.0, 23, 300, 2000), 0.2), SH[14][0] + 0.5, 0.6)
# clues: pencil sparkle, the trip (thud + boing), crumbs ticking, anthill sparkle
place(sfx, sparkle(5, 91), T('back'), 0.4)
place(sfx, thud(70, 0.5, 1.0), T('trips') + 0.15, 0.9); place(sfx, boing(), T('trips') + 0.2, 0.5)
for i in range(10): place(sfx, tick(3000 + 200 * (i % 3)), SH[19][0] + 0.3 + i * 0.28, 0.25)
place(sfx, sparkle(7, 98), T('thumbs'), 0.4)
place(sfx, pop(1300), T('who'), 0.5)
# Hero Day: crowd cheer bed, fireworks, Strand's neck stretching (a rubbery creak), the spark, crack, snap, fall
place(sfx, cheer(SH[27][0] - SH[23][0], 13), SH[23][0], 0.8)
for i in range(2): place(sfx, firework(20 + i), SH[23][0] + 0.1 + i * 0.5, 0.6)
n_s = ns(1.0); tt = np.arange(n_s) / SR; place(sfx, fades(bp(np.sign(np.sin(2 * np.pi * np.cumsum(200 + 300 * tt) / SR)) * 0.08, 200, 2400), 0.05, 0.2), T('stretches'), 0.6)
for i in range(4): place(sfx, firework(30 + i), T('fireworks') + i * 0.13, 0.8)
n_s = ns(1.2); tt = np.arange(n_s) / SR; place(sfx, fades(np.sin(2 * np.pi * np.cumsum(800 + 1600 * tt) / SR) * 0.05, 0.02, 0.1), T('spark'), 0.6)
place(sfx, stone_crack(2), T('crack'), 1.0); place(sfx, stone_crack(3), T('snap'), 1.0); place(sfx, rumble(3.0, 4), T('snap'), 0.9)
place(sfx, scream(2.0, 5), T('falling') - 0.2, 0.7); place(sfx, pan(whoosh(2.5, 24, 100, 900), 0), T('falling'), 0.8)
place(sfx, scream(1.6, 8), T('unluckily') + 0.4, 0.6); place(sfx, thud(150, 0.25, 0.8), T('panic'), 0.7); place(sfx, boing(), T('panic') + 0.05, 0.5)
place(sfx, groan(1.5, 60), T('theoPush'), 0.8); place(sfx, stone_crack(9) * 0.6, T('sinks'), 0.8); place(sfx, sizzle(2.0, 10) * 1.4, T('blazeFire'), 0.9)
place(sfx, pan(whoosh(0.9, 25, 300, 2400), 0.3), T('novaGrab') + 0.4, 0.7); place(sfx, murmur(2.8, 14, 0.08), T('running') - 1.0, 0.7)
for i in range(3): place(sfx, tick(2600), T('tap') + 0.6 + i * 0.25, 0.45)
place(sfx, squeak(15, 2), T('looking'), 0.6)
# reveal: swarm rustle rising from the silence, ant pillars landing the statue, the walking carpet
sw = swarm(T('asked') - SIL1 + 1.0, 7, 0.05); sw *= np.linspace(0.2, 1, len(sw)) ** 0.5; place(sfx, sw, SIL1, 0.9)
place(sfx, thud(55, 0.8, 0.6), T('stops') + 4 / FPS, 0.7)
place(sfx, sparkle(16, 93), T('above') + 0.1, 0.35)
place(sfx, thud(45, 1.0, 0.5), T('carpet') + 0.6, 0.6)
# facts: counter ticks, scale clunk on "Combined"
for i in range(12): place(sfx, tick(2800), T('quad') - 0.6 + i * 0.05, 0.25)
for i in range(6): place(sfx, tick(3200), T('million') - 0.2 + i * 0.05, 0.25)
place(sfx, groan(0.8, 110) * 0.6, T('outweigh') + 0.7, 0.5); place(sfx, thud(80, 0.5, 0.9), T('combined'), 0.8); place(sfx, modal(0.6, [(1800, 1, 0.2), (4200, 0.4, 0.08)]) * 0.3, T('combined'), 0.6)
# callbacks: pencil roll, laces, payday coin, thumbs-up sparkle
for i in range(5): place(sfx, tick(1800 + 100 * i), SH[47][0] + 0.4 + i * 0.4, 0.3)
place(sfx, swarm(2.0, 17, 0.03), SH[48][0], 0.5); place(sfx, sparkle(18, 96), T('night'), 0.35)
place(sfx, coin(19), T('payday'), 0.5); place(sfx, sparkle(20, 98), T('them'), 0.4)
# payoff: Blaze's bow (cloth rustle), the board, Pip climbing (tiny ticks), final sparkle
place(sfx, whoosh(0.4, 26, 400, 1800) * 0.6, T('thx') - 0.2, 0.4)
for i in range(6): place(sfx, tick(4200), T('climbs') + 0.2 + i * 0.18, 0.2)
place(sfx, squeak(21, 2), T('badge'), 0.5)
place(sfx, sparkle(22, 96), T('friends'), 0.5)

# ---------------- voice + mix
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
music *= dbg((Lv - 10.0) - Lm + 3.0)     # template: bed ~10 LU under the voice, then the standard mix +3 dB
sfx *= dbg((Lv - 10.0) - Ls - 6.0)       # template: SFX stem near the bed, then -6 dB
mix = v + music + sfx
G = -15.0 - integrated(mix); mix *= dbg(G)
for it in range(3):  # look-ahead peak limiter, ceiling ~ -1.2 dBTP (4x oversampled peak detection)
    up = np.abs(signal.resample_poly(mix, 4, 1, axis=-1)).max(0)[::4][:mix.shape[1]]
    g = np.minimum(1, dbg(-1.4) / (up + 1e-9))
    g = ndimage.minimum_filter1d(g, ns(0.004))
    g = np.minimum(g, np.convolve(g, np.ones(ns(0.004)) / ns(0.004), 'same'))
    mix *= g
    print('limiter pass', it, 'max GR dB', round(-20 * np.log10(g.min()), 2), 'TP', round(true_peak(mix), 2))
G2 = -15.0 - integrated(mix); mix *= dbg(G2)
write_wav(os.path.join(HERE, 'mix.wav'), mix)
print(f"mix {integrated(mix):.2f} LUFS, TP {true_peak(mix):.2f} dBTP, voice {integrated(v * dbg(G + G2)):.2f}, music {integrated(music * dbg(G + G2)):.2f}, sfx {integrated(sfx * dbg(G + G2)):.2f}, dur {mix.shape[1] / SR:.3f}s, silence {SIL0:.2f}-{SIL1:.2f}")
