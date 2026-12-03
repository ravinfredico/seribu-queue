# Sound for "In This Town #2: The Heaviest Coat" (skill step 8): event table from the locked picture (events.json),
# synthesized SFX and an original score for a twist story: a soft piano-like bell bed (C major / A minor, 76 bpm).
# Playful plucks and glock for the rule and the three proofs, a curious music-box line under the clues, sparse pads for
# the turn, a full stop on Dad's "Clack." (the silence beat before the reveal), a warm vibes melody for the reveal and a
# gentle resolve for the final line. Every pebble is a stone "clack" plus a sparkle (the magic moment).
# Mix like the template: voice unchanged, music ducked -3 dB under speech (keyed from words.json) sitting ~10 LU
# under the voice, SFX under the bed with transients poking out, master to -15 LUFS, limiter ceiling about -1 dBTP, 48 kHz stereo.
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
F_ = E['F']
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
SIL0, SIL1 = fr(F_['clack4']) + 0.05, fr(F_['lie']) + 0.05   # the silence beat before the reveal

# ---------------- music
BPM = 76; Q = 60 / BPM; BAR = 4 * Q
music = np.zeros((2, N)); R = rng(31)
PROG = {'C': [36, 48, 52, 55], 'Am': [45, 48, 52, 57], 'F': [41, 48, 53, 57], 'G': [43, 50, 55, 59], 'Em': [40, 47, 52, 55], 'Dm': [38, 50, 53, 57], 'Fm': [41, 48, 53, 56]}
MEL = [76, 79, 81, 79, 76, 74, 72, 74, 76, 79, 84, 81, 79, 76, 74, 72]
MELc = [69, 72, 76, 74, 72, 71, 69, 64, 65, 69, 72, 71, 69, 67, 64, 67]
MELr = [72, 76, 79, 77, 76, 74, 72, 71, 72, 76, 81, 79, 77, 76, 74, 76]
def section_of(t):
    if SIL0 <= t < SIL1: return 'silence'
    if t < SH[3][0]: return 'hook'
    if t < SH[9][0]: return 'proof'
    if t < SH[14][0]: return 'anomaly'
    if t < SH[23][0]: return 'clues'
    if t < SH[24][0]: return 'list'
    if t < SH[32][0]: return 'turn'
    if t < SH[38][0]: return 'reveal'
    return 'final'
PROGS = {'hook': ['C', 'Am', 'F', 'G'], 'proof': ['C', 'Am', 'F', 'G'], 'anomaly': ['Am', 'F', 'C', 'G'], 'clues': ['Am', 'F', 'C', 'Em'], 'list': ['Am', 'F', 'Dm', 'G'],
         'turn': ['Am', 'F', 'Am', 'Em'], 'reveal': ['F', 'G', 'Em', 'Am'], 'final': ['F', 'G', 'C', 'C']}
VEL = {'hook': 0.55, 'proof': 0.6, 'anomaly': 0.5, 'clues': 0.48, 'list': 0.5, 'turn': 0.36, 'reveal': 0.6, 'final': 0.55}
EIGHTH = Q / 2
t = 0.0; b = 0
while t < DUR - 0.5:
    sec = section_of(t)
    if sec == 'silence': t = SIL1; b = 0; continue
    ch = PROG[PROGS[sec][b % 4]]; vel = VEL[sec]
    if sec in ('anomaly', 'clues', 'list', 'turn', 'reveal', 'final'):
        place(music, I.pad([m2f(n) for n in ch], BAR, vel=(0.28 if sec in ('turn', 'reveal') else 0.18) * vel, r=R, att=0.5, rel=0.9), t)
    for k in range(8):  # piano-like broken chord in eighths
        tb = t + k * EIGHTH
        if section_of(tb) == 'silence' or tb >= DUR - 0.3: break
        if sec == 'turn' and k % 2: continue
        n = ch[[0, 2, 3, 1, 2, 3, 1, 2][k]] + (12 if k else 0)
        place(music, pan(I.pluck(m2f(n), vel=0.5 * vel, r=R, dur=1.1, bright=0.25), -0.15 + 0.05 * (k % 3)), tb)
        if sec in ('hook', 'proof') and k % 2 == 0: place(music, pan(I.brush(0.22 * vel, R, swish=(k % 4 == 2)), 0.3), tb)
    nmel = {'hook': 4, 'proof': 8, 'anomaly': 4, 'clues': 4, 'list': 8, 'turn': 2, 'reveal': 4, 'final': 4}[sec]
    mel = MEL if sec in ('hook', 'proof') else MELr if sec in ('reveal', 'final') else MELc
    for k in range(nmel):
        tm = t + k * BAR / nmel
        if section_of(tm) == 'silence' or tm >= DUR - 0.5: break
        note = m2f(mel[(b * 4 + k) % 16])
        if sec in ('hook', 'proof'): place(music, pan(I.glock(note, vel=0.4 * vel, r=R, dur=1.1), 0.2), tm)
        elif sec in ('reveal', 'final'): place(music, pan(I.vibes(note, vel=0.55 * vel, r=R, dur=2.2), 0.15), tm)
        else: place(music, pan(I.musicbox(note * 2, vel=0.4 * vel, r=R, dur=1.6), 0.2), tm)
    t += BAR; b += 1
for i, n in enumerate([72, 76, 79, 84]): place(music, pan(I.musicbox(m2f(n) * 2, 0.5, R, dur=2.6), -0.3 + 0.2 * i), fr(F_['quiet']) + i * 0.14)
music = convolve_st(music, make_ir(1.8, 5)) * 0.28 + music
music[:, ns(SIL0):ns(SIL1)] *= 0.0  # hard stop: the silence beat
k0 = ns(SIL0); music[:, max(0, k0 - ns(0.06)):k0] *= np.linspace(1, 0, min(k0, ns(0.06)))
k1 = ns(SIL1); music[:, k1:k1 + ns(0.4)] *= np.linspace(0, 1, ns(0.4))
fade = ns(1.4); music[:, -fade:] *= np.linspace(1, 0, fade)

# ---------------- sfx
sfx = np.zeros((2, N))
def whoosh(d=0.32, seed=1):
    r = rng(seed); x = lp(hp(r.standard_normal(ns(d)), 300), 3000); e = np.sin(np.linspace(0, np.pi, len(x))) ** 2
    return x * e * 0.4
def clack(seed=0, big=1.0):  # a pebble dropping into a pocket: two stone ticks and a muffled cloth thump
    r = rng(seed); out = np.zeros(ns(0.5))
    for i, (d, a) in enumerate([(0.0, 1.0), (0.055 + 0.01 * r.random(), 0.55)]):
        y = modal(0.12, [(2100 + 300 * r.random(), 1.0, 0.018), (3700 + 400 * r.random(), 0.6, 0.01), (1250, 0.5, 0.03)]) * a
        s = ns(d); out[s:s + len(y)] += y[:len(out) - s]
    out += np.pad(modal(0.3, [(110, 0.9, 0.06), (190, 0.4, 0.03)]), (0, len(out)))[:len(out)] * big
    return out * 0.9
def sparkle(seed=0, base=96):
    out = np.zeros(ns(0.8))
    for i, n in enumerate([base, base + 4, base + 7]): y = I.glock(m2f(n), 0.35, rng(seed + i), dur=0.6); s = ns(i * 0.05); out[s:s + len(y)] += y[:len(out) - s]
    return out
def fall(d=0.26):  # tiny falling whistle before a pebble lands
    n = ns(d); tt = np.arange(n) / SR; f = 2400 - 1400 * tt / d
    return fades(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.08 * np.linspace(0.3, 1, n), 0.01, 0.02)
def step(seed, heavy=False): return modal(0.14, [(150 + seed % 5 * 10 if heavy else 220 + seed % 5 * 12, 1, 0.03), (420, 0.35, 0.012)]) * (0.7 if heavy else 0.5)
def creak(d=0.8):
    n = ns(d); tt = np.arange(n) / SR; f = 300 + 90 * np.sin(2 * np.pi * 1.3 * tt)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (np.sin(2 * np.pi * 23 * tt) > 0) * 0.08
    return fades(bp(x, 400, 2400), 0.05, 0.2)
def strain():  # wooden hook groaning under weight
    n = ns(1.2); tt = np.arange(n) / SR; f = 140 + 30 * np.sin(2 * np.pi * 0.7 * tt)
    return fades(bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.12, 200, 1600), 0.1, 0.3)
def clink(f0=2600): return modal(0.5, [(f0, 1, 0.12), (f0 * 2.7, 0.4, 0.05), (f0 * 4.1, 0.2, 0.03)]) * 0.35
def scrape(d=0.6, seed=3):  # spoon scraping an empty pot
    r = rng(seed); x = bp(r.standard_normal(ns(d)), 1200, 4200) * 0.18; e = np.abs(np.sin(np.linspace(0, 3 * np.pi, len(x))))
    return fades(x * e, 0.02, 0.1)
def pour(d=1.0, seed=5):
    r = rng(seed); x = bp(r.standard_normal(ns(d)), 500, 2500) * 0.15 * (1 + 0.5 * np.sin(np.linspace(0, 40, ns(d))))
    return fades(x, 0.1, 0.3)
def pop(): return modal(0.2, [(1000, 1, 0.02), (2000, 0.4, 0.01)]) * 0.6
def murmur(d, seed=9):
    r = rng(seed); x = lp(bp(r.standard_normal(ns(d)), 250, 900), 900) * 0.06
    return fades(x, 0.3, 0.4)
def boing(): n = ns(0.5); tt = np.arange(n) / SR; f = 160 + 120 * np.exp(-tt * 9) * np.cos(2 * np.pi * 7 * tt); return fades(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 * np.exp(-tt * 4), 0.005, 0.05)

for s in E['shots'][1:]:
    a = fr(s['a'])
    if SIL0 - 0.3 <= a <= SIL1: continue
    if s['xfade'] or s['set'] != E['shots'][s['id'] - 2]['set']: place(sfx, pan(whoosh(0.4, seed=s['id']), 0.3 if s['id'] % 2 else -0.3), a - 0.18, 0.4)
# every pebble: falling whistle + clack + sparkle
for i, key in enumerate(['pocket', 'clack1', 'clack2a', 'clack2b', 'clack3', 'clack4', 'clack5']):
    at = fr(F_[key]) + (-4 / FPS if key == 'pocket' else 0)
    place(sfx, fall(), at - 0.26, 0.6)
    place(sfx, clack(i, 1.4 if key == 'clack4' else 1.0), at, 1.3 if key == 'clack4' else 1.0)
    place(sfx, sparkle(10 + i, 96 if key != 'clack4' else 91), at + 0.02, 0.45)
# the mayor's wheelbarrow: creaky wheel + a pile of pebbles shifting
place(sfx, creak(1.8), SH[5][0], 0.7)
for i in range(10): place(sfx, clack(40 + i, 0.2) * 0.35, fr(F_['trousers']) + i * 0.05, 0.5)
place(sfx, boing(), fr(F_['trousers']), 0.6)
# the neighbours agree
place(sfx, murmur(SH[10][1] - SH[10][0]), SH[10][0], 0.8)
# the coat: hook strain while Raka hangs off it, then a dead thump
place(sfx, strain(), SH[12][0] + 0.2, 0.8)
place(sfx, modal(0.5, [(70, 1, 0.2), (120, 0.4, 0.08)]), fr(F_['swing']), 0.9)
# Dad's slow heavy steps at dusk, and on the replay
for sh, sp in ((15, 0.62), (16, 0.7), (33, 0.66)):
    a, b_ = SH[sh]; n = int((b_ - a) / sp)
    for i in range(n): place(sfx, pan(step(i, True), (-1) ** i * 0.15), a + 0.1 + i * sp, 0.55)
# front door at the late dinner, plate clinks, the warung kettle and tea
place(sfx, creak(0.9), fr(F_['after']) - 0.3, 0.6)
for i in range(3): place(sfx, clink(2400 + 300 * i), SH[17][0] + 0.4 + i * 0.7, 0.35)
place(sfx, clink(3100), fr(F_['clean']), 0.45)
place(sfx, clink(2800), fr(F_['tea']), 0.5); place(sfx, pour(1.2), SH[35][0] + 0.3, 0.6)
# list: pencil ticks and three pops for the guesses
for key in ('debt', 'family', 'spy'): place(sfx, pop(), fr(F_[key]), 0.6)
# the turn: scooping, plates, the empty pot scrape
place(sfx, scrape(0.5, 3), SH[25][0] + 0.5, 0.6); place(sfx, clink(2500), SH[25][0] + 1.4, 0.4); place(sfx, clink(2900), fr(F_['mine']), 0.4)
place(sfx, scrape(0.9, 7), fr(F_['empty']), 0.8)
# final: rice pushed across, plate clink, a last music-box sparkle on "quiet"
place(sfx, clink(2700), fr(F_['half']) + 0.6, 0.45)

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
music *= dbg((Lv - 10.0) - Lm)          # music ~10 LU under the voice
sfx *= dbg((Lv - 10.0 - 6.0) - Ls + 6)  # SFX stem near the bed level, transients poke out
mix = v + music + sfx
G = -15.0 - integrated(mix); mix *= dbg(G)
for it in range(3):  # look-ahead peak limiter, ceiling ~ -1.2 dBTP (4x oversampled peak detection)
    up = np.abs(signal.resample_poly(mix, 4, 1, axis=-1)).max(0)[::4][:mix.shape[1]]
    g = np.minimum(1, dbg(-1.4) / (up + 1e-9))
    g = ndimage.minimum_filter1d(g, ns(0.004))
    g = np.minimum(g, np.convolve(g, np.ones(ns(0.004)) / ns(0.004), 'same'))
    mix *= g
    print('limiter pass', it, 'max GR dB', round(-20 * np.log10(g.min()), 2), 'TP', round(true_peak(mix), 2))
write_wav(os.path.join(HERE, 'mix.wav'), mix)
print(f"mix {integrated(mix):.2f} LUFS, TP {true_peak(mix):.2f} dBTP, voice {integrated(v * dbg(G)):.2f}, music {integrated(music * dbg(G)):.2f}, sfx {integrated(sfx * dbg(G)):.2f}, dur {mix.shape[1] / SR:.3f}s")
