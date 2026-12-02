# Sound for "In This Town #1: The Shorter Day" (skill step 8): event table from the locked picture (events.json),
# synthesized SFX and an original island score (F major, 104 bpm: marimba-ish plucks, vibes, music box, pad, brushes).
# Bright for the reef town, brushes drive the "late" gag, music box under the stars, a dead stop on "yesterday",
# a deadpan glock for the clam, sparse minor pads in the lab and in space, a warm resolve at home.
# Mix like the template: voice unchanged, music ducked -3 dB under speech (keyed from words.json) sitting ~10 LU
# under the voice, SFX 6 dB under the bed, master to -15 LUFS, limiter ceiling about -1 dBTP, 48 kHz stereo.
import json, os, numpy as np
from scipy import signal, ndimage
from dsp import SR, ns, st, rng, pan, place, fades, dbg, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav, lp, hp, modal
import instruments as I

HERE = os.path.dirname(os.path.abspath(__file__)); PROJ = os.path.dirname(HERE)
E = json.load(open(os.path.join(PROJ, 'events.json')))
WD = json.load(open(os.path.join(PROJ, 'voice', 'words.json')))
FPS = 30; DUR = E['TOTAL'] / FPS; N = ns(DUR)
fr = lambda f: f / FPS
SH = {s['id']: (fr(s['a']), fr(s['b'])) for s in E['shots']}
F_ = E['F']
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------------- music
BPM = 104; Q = 60 / BPM; BAR = 4 * Q
music = np.zeros((2, N)); R = rng(23)
PROG = {'F': [41, 53, 57, 60], 'Dm': [38, 50, 53, 57], 'Bb': [46, 50, 53, 58], 'C': [36, 48, 52, 55], 'Gm': [43, 50, 55, 58], 'Am': [45, 52, 57, 60], 'A': [45, 52, 57, 61]}
MEL = [72, 74, 77, 79, 77, 74, 72, 69, 70, 72, 74, 77, 74, 72, 70, 69]
MELm = [74, 77, 76, 74, 73, 74, 69, 69, 70, 74, 73, 69, 70, 69, 67, 69]
def section_of(t):
    if t < SH[2][0]: return 'hook'
    if t < SH[4][0]: return 'wide'
    if t < SH[7][0]: return 'late'
    if t < SH[8][0]: return 'night'
    if t < fr(F_['yesterday']): return 'late'
    if t < SH[10][0]: return 'drop'
    if t < SH[14][0]: return 'clam'
    if t < SH[18][0]: return 'science'
    if t < SH[19][0]: return 'merry'
    if t < SH[22][0]: return 'science'
    return 'home'
t = 0.0; b = 0
while t < DUR - 0.5:
    sec = section_of(t)
    if sec == 'drop': t += Q; continue
    minor = sec in ('science', 'night')
    prog = ['Dm', 'Bb', 'Gm', 'A'] if minor else (['F', 'Dm', 'Bb', 'C'] if sec != 'clam' else ['F', 'C', 'F', 'C'])
    ch = PROG[prog[b % 4]]
    vel = {'hook': 0.55, 'wide': 0.5, 'late': 0.62, 'night': 0.4, 'clam': 0.45, 'science': 0.38, 'merry': 0.55, 'home': 0.55}[sec]
    place(music, I.pad([m2f(n) for n in ch], BAR, vel=0.2 * vel, r=R, att=0.4, rel=0.7), t)
    for k in range(4):
        tb = t + k * Q
        if section_of(tb) == 'drop': break
        if sec != 'night': place(music, pan(I.pluck(m2f(ch[0] - 12 + 12), vel=0.7 * vel, r=R, dur=0.45, bright=0.35), -0.2), tb)
        if sec in ('hook', 'late', 'merry', 'home'):
            place(music, pan(I.brush(0.32 * vel, R, swish=(k % 2 == 1)), 0.3), tb)
            place(music, pan(I.pluck(m2f(ch[1 + k % 3] + 12), vel=0.42 * vel, r=R, dur=0.3, bright=0.6), 0.25), tb + Q / 2)
    nmel = {'hook': 8, 'wide': 4, 'late': 8, 'night': 4, 'clam': 2, 'science': 4, 'merry': 8, 'home': 8}[sec]
    mel = MELm if minor else MEL
    for k in range(nmel):
        tm = t + k * BAR / nmel
        if section_of(tm) == 'drop': break
        note = m2f(mel[(b * 8 + k) % 16])
        if sec == 'night': place(music, pan(I.musicbox(note * 2, vel=0.45 * vel, r=R, dur=1.6), 0.2), tm)
        elif sec in ('wide', 'science'): place(music, pan(I.vibes(note, vel=0.5 * vel, r=R, dur=1.8), 0.15), tm)
        else: place(music, pan(I.glock(note, vel=0.45 * vel, r=R, dur=1.1), 0.15), tm)
    t += BAR; b += 1
for kf in E['KICKS']: place(music, I.timpani(m2f(41), 0.75, R), fr(kf))
place(music, I.cymbal(0.4, R, dur=2.0), fr(E['FLASH_AT']))
for i, n in enumerate([77, 81, 84, 89]): place(music, pan(I.glock(m2f(n), 0.45, R, dur=2.2), -0.3 + 0.2 * i), fr(F_['perfect']) + i * 0.09)
music = convolve_st(music, make_ir(1.2, 5)) * 0.2 + music
fade = ns(1.2); music[:, -fade:] *= np.linspace(1, 0, fade)

# ---------------- sfx
sfx = np.zeros((2, N))
def whoosh(d=0.32, seed=1):
    r = rng(seed); x = lp(hp(r.standard_normal(ns(d)), 300), 3000); e = np.sin(np.linspace(0, np.pi, len(x))) ** 2
    return x * e * 0.5
def thud(): return modal(0.6, [(62, 1.0, 0.18), (95, 0.5, 0.09), (140, 0.25, 0.05)]) * 1.2
def clunk(): return modal(0.4, [(180, 1.0, 0.06), (420, 0.5, 0.03), (900, 0.2, 0.02)]) * 0.9
def alarm(d=1.6):  # twin-bell alarm: fast hammer between two bells
    n = ns(d); out = np.zeros(n); k = 0; step = ns(0.045)
    while k * step < n - ns(0.2):
        y = modal(0.2, [(2350 if k % 2 else 2600, 1, 0.05), (5400, 0.3, 0.02)]) * 0.6; s = k * step; out[s:s + len(y)] += y[:n - s]; k += 1
    return fades(out, 0.002, 0.08)
def hiss(d=1.4, seed=4):
    r = rng(seed); x = hp(r.standard_normal(ns(d)), 3000) * 0.22
    return fades(x * np.linspace(1, 0.3, len(x)), 0.05, 0.4)
def step(seed): return modal(0.12, [(210 + seed % 5 * 12, 1, 0.025), (460, 0.4, 0.012)]) * 0.55
def sparkle(seed=0):
    out = np.zeros(ns(0.7))
    for i, n in enumerate([96, 100, 103]): y = I.glock(m2f(n), 0.35, rng(seed + i), dur=0.6); s = ns(i * 0.05); out[s:s + len(y)] += y[:len(out) - s]
    return out
def deflate():  # party horn running out of air
    n = ns(0.9); tt = np.arange(n) / SR; f = 520 * np.exp(-tt * 1.6) + 140
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.25
    return fades(lp(x, 1800) * np.linspace(1, 0.4, n), 0.01, 0.15)
def crickets(d, seed=8):
    n = ns(d); tt = np.arange(n) / SR; r = rng(seed)
    chirp = np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 24 * tt) > 0.3) * (np.sin(2 * np.pi * 0.9 * tt + r.random()) > 0)
    return fades(chirp * 0.06, 0.4, 0.4)
def zap(d=1.2):  # laser hum
    n = ns(d); tt = np.arange(n) / SR
    x = np.sin(2 * np.pi * 880 * tt) * 0.15 + np.sin(2 * np.pi * 1760 * tt + np.sin(2 * np.pi * 7 * tt)) * 0.08
    return fades(x, 0.03, 0.2)
def beep(): n = ns(0.18); tt = np.arange(n) / SR; return fades(np.sin(2 * np.pi * 1320 * tt) * 0.4, 0.005, 0.04)
def creak(d=2.4):  # merry-go-round bearing, slowing down
    n = ns(d); tt = np.arange(n) / SR; out = np.zeros(n); r = rng(12); t0 = 0.0; gap = 0.18
    while t0 < d - 0.2:
        y = modal(0.12, [(700 + r.random() * 120, 1, 0.03), (1500, 0.3, 0.015)]) * 0.35; s = ns(t0); out[s:s + len(y)] += y[:n - s]; t0 += gap; gap *= 1.09
    return out
def pop(): return modal(0.25, [(900, 1, 0.02), (1800, 0.4, 0.01)]) * 0.8

for s in E['shots'][1:]:
    if s['xfade'] or s['id'] in (2,): place(sfx, pan(whoosh(seed=s['id']), 0.3 if s['id'] % 2 else -0.3), fr(s['a']) - 0.16, 0.5)
place(sfx, sparkle(1), fr(E['FLASH_AT']), 0.5)
place(sfx, alarm(1.8), fr(F_['alarm']), 0.7)
place(sfx, hiss(1.6, 4), fr(F_['forty']), 0.9)
place(sfx, sparkle(2), fr(F_['tf']), 0.35)
for key, dur_, spd in (('d1', 1.6, 7), ('d2', 1.5, 5)):
    a = fr(F_[key])
    for i in range(int(dur_ / (spd / FPS))): place(sfx, pan(step(i), (-1) ** i * 0.2), a + i * spd / FPS, 0.45)
place(sfx, clunk(), fr(F_['d1']) + 0.02, 0.5); place(sfx, clunk(), fr(F_['d2']) + 0.02, 0.5); place(sfx, clunk(), fr(F_['d24']) + 0.02, 0.5); place(sfx, clunk(), fr(F_['d48']) + 0.02, 0.6)
place(sfx, thud(), fr(F_['full']), 0.6)
place(sfx, crickets(SH[7][1] - SH[7][0]), SH[7][0], 1.0)
for i in range(4): place(sfx, sparkle(5 + i), fr(F_['stars']) + i * 0.12, 0.25)
place(sfx, thud(), fr(F_['whole']), 0.9)
for i in range(int((fr(F_['yesterday']) - SH[9][0]) / (6 / FPS))): place(sfx, pan(step(i + 2), (-1) ** i * 0.2), SH[9][0] + i * 6 / FPS, 0.45)
place(sfx, deflate(), fr(F_['yesterday']) + 0.05, 0.9); place(sfx, thud(), fr(F_['yesterday']), 0.8)
place(sfx, sparkle(9), fr(F_['clock']), 0.5)
place(sfx, thud(), fr(F_['clam']), 0.7)
place(sfx, modal(0.5, [(330, 1, 0.12), (660, 0.4, 0.06)]) * 0.6, fr(F_['lid']), 0.6)
place(sfx, sparkle(11), fr(F_['pastry']), 0.4)
for i in range(int((SH[13][1] - SH[13][0]) / (5 / FPS))): place(sfx, pan(pop() * 0.6, 0.1), SH[13][0] + i * 5 / FPS, 0.25)
place(sfx, zap(fr(F_['count']) - fr(F_['laser']) + 0.6), fr(F_['laser']), 0.8)
for i in range(6): place(sfx, beep() * 0.6, fr(F_['count']) + i * 0.16, 0.3)
place(sfx, beep(), fr(F_['s72']), 0.7); place(sfx, sparkle(13), fr(F_['s72']) + 0.1, 0.4)
place(sfx, sparkle(14), fr(F_['more']), 0.35)
place(sfx, whoosh(0.8, 15), fr(F_['moon']) - 0.2, 0.6)
place(sfx, hiss(1.2, 16) * 0.6, fr(F_['drag']), 0.5)
place(sfx, creak(2.4), SH[18][0], 0.8)
place(sfx, whoosh(1.4, 17), fr(F_['drifts']), 0.6)
place(sfx, zap(1.6) * 0.6, fr(F_['backs']), 0.6)
place(sfx, sparkle(18), fr(F_['nails']), 0.4)
place(sfx, alarm(0.9), fr(F_['home']) + 0.1, 0.4)
place(sfx, sparkle(19), fr(F_['perfect']), 0.4)
place(sfx, alarm(2.0), SH[23][0], 0.75); place(sfx, thud(), fr(F_['late2']), 1.0)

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
sfx *= dbg((Lv - 10.0 - 6.0) - Ls + 6)  # SFX stem 6 dB under the bed, transients poke out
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
