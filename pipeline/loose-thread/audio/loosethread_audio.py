# Sound for "In This Town #3: The Loose Thread" (skill sound step): event table from the locked picture (events.json),
# synthesized SFX and an original score for an escalation comedy: bouncy pizzicato plucks + glockenspiel in C major,
# a parade snare for the march, and the key steps UP a semitone and the tempo creeps up at every new disaster
# (bakery, bridge, drummers, hills, sky) so the music climbs with the chaos. A low cat purr hides under the bed from the
# parade on (clue 4, heard before it is seen). Music stops dead before "Then the cat woke up." (the silence
# beat before the final beat), then a low drone, the eye-blink shimmer and a final hit on "woke".
# Every unravel is a yarn "zip" (a fast filtered noise sweep with plucky stitch ticks). Pops for the pom-pom trees.
# Mix like the template: voice unchanged, music ducked -3 dB under speech sitting ~10 LU under the voice, SFX under the
# bed with transients poking out (cartoon-3d-short standard mix: music +3 dB), master to -15 LUFS, limiter ceiling about -1 dBTP, 48 kHz stereo.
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
pre_end = max(w['e'] for w in WD['words'] if w['line'] == 24)
SIL0, SIL1 = pre_end + 0.05, fr(F_['cat'])          # the silence beat before the final line

# ---------------- music: stages (start time, transpose, bpm, energy)
STAGES = [(0.0, 0, 112, 0.5), (fr(F_['raka']), 0, 116, 0.6), (fr(F_['zip']), 1, 120, 0.7), (fr(F_['bridge']), 2, 124, 0.78),
          (fr(F_['drummers']), 3, 128, 0.84), (fr(F_['yousee']), 3, 112, 0.55), (fr(F_['hillsR']), 4, 132, 0.9), (fr(F_['sky']), 5, 136, 1.0), (fr(F_['justme']), 5, 100, 0.4)]
def stage(t):
    s = STAGES[0]
    for x in STAGES:
        if t >= x[0]: s = x
    return s
PROG = {'C': [48, 52, 55, 60], 'Am': [45, 52, 57, 60], 'F': [41, 53, 57, 60], 'G': [43, 50, 55, 59]}
ORDER = ['C', 'Am', 'F', 'G']
MEL = [72, 76, 79, 76, 77, 74, 71, 74, 72, 76, 79, 84, 81, 77, 79, 74]
music = np.zeros((2, N)); R = rng(41)
t = 0.0; b = 0
while t < SIL0 - 0.05:
    t0, tr, bpm, en = stage(t); Q = 60 / bpm; BAR = 4 * Q
    ch = [n + tr for n in PROG[ORDER[b % 4]]]
    for k in range(8):  # bouncy pizzicato: bass on 1 and 3, chord stabs on the off-beats
        tb = t + k * Q / 2
        if tb >= SIL0 - 0.05: break
        if k % 4 == 0: place(music, pan(I.pluck(m2f(ch[0] - 12), vel=0.75 * en, r=R, dur=0.5, bright=0.2), -0.1), tb)
        elif k % 2 == 1:
            for j, n in enumerate(ch[1:]): place(music, pan(I.pluck(m2f(n), vel=0.32 * en, r=R, dur=0.28, bright=0.55), -0.25 + 0.25 * j), tb)
        if t >= fr(F_['raka']) - 0.2 and t < fr(F_['sky']) + 2:  # parade snare
            place(music, pan(I.snare(vel=(0.26 if k % 2 else 0.16) * en, r=R, dur=0.2, tune=1.1), 0.25), tb)
    for k in range(4):
        tm = t + k * Q
        if tm >= SIL0 - 0.1: break
        place(music, pan(I.glock(m2f(MEL[(b * 4 + k) % 16] + tr), vel=0.36 * en, r=R, dur=0.8), 0.2), tm)
    t += BAR; b += 1
music = convolve_st(music, make_ir(1.2, 6)) * 0.22 + music
k0 = ns(SIL0); music[:, max(0, k0 - ns(0.05)):k0] *= np.linspace(1, 0, min(k0, ns(0.05))); music[:, k0:] = 0
# low drone + eye shimmer + final hit
d0 = SIL1 - 0.1; dl = DUR - d0
drone = I.pad([m2f(36), m2f(43), m2f(48)], dl, vel=0.5, r=R, att=0.6, rel=0.3, warm=500)
place(music, drone, d0)
for i, n in enumerate([84, 88, 91, 96]): place(music, pan(I.glock(m2f(n), 0.4, R, dur=1.4), -0.3 + 0.2 * i), fr(F_['blinkW'] + 4) + i * 0.06)
hit = fr(F_['woke'])
place(music, I.timpani(m2f(36), vel=0.9, r=R, dur=1.6), hit)
place(music, I.cymbal(vel=0.5, r=R, dur=1.6, bright=0.8), hit)
fade = ns(0.5); music[:, -fade:] *= np.linspace(1, 0, fade)

# ---------------- sfx
sfx = np.zeros((2, N))
def whoosh(d=0.3, seed=1):
    r = rng(seed); x = lp(hp(r.standard_normal(ns(d)), 300), 3000); e = np.sin(np.linspace(0, np.pi, len(x))) ** 2
    return x * e * 0.35
def zip_(d=0.6, seed=1, lo=800, hi=5000):  # yarn unravelling: rising filtered noise + stitch ticks
    r = rng(seed); n = ns(d); x = r.standard_normal(n)
    y = np.zeros(n); seg = ns(0.02)
    for i in range(0, n, seg):
        k = i / n; f = lo + (hi - lo) * k; y[i:i + seg] = bp(x[i:i + seg + 64], max(100, f * 0.7), min(SR / 2 - 100, f * 1.3))[:len(y[i:i + seg])]
    y *= np.sin(np.linspace(0, np.pi, n)) ** 0.7 * 0.5
    for i in range(int(d * 28)):
        s = ns(i / 28 + r.random() * 0.01); tick = modal(0.03, [(2500 + 1500 * r.random(), 1, 0.006)]) * 0.25
        y[s:s + len(tick)] += tick[:max(0, n - s)]
    return fades(y, 0.01, 0.05)
def pop(seed=0): r = rng(seed); return modal(0.18, [(700 + 300 * r.random(), 1, 0.02), (1600, 0.4, 0.01)]) * 0.7
def boing(): n = ns(0.45); tt = np.arange(n) / SR; f = 170 + 140 * np.exp(-tt * 9) * np.cos(2 * np.pi * 7 * tt); return fades(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 * np.exp(-tt * 4), 0.005, 0.05)
def click(seed): r = rng(seed); return modal(0.04, [(3200 + 500 * r.random(), 1, 0.008), (5200, 0.5, 0.004)]) * 0.4
def flop(seed): r = rng(seed); return modal(0.12, [(260 + 60 * r.random(), 1, 0.025), (520, 0.3, 0.01)]) * 0.5
def patter(d, seed=4):
    r = rng(seed); out = np.zeros(ns(d))
    for i in range(int(d * 22)):
        s = ns(r.random() * d); y = modal(0.05, [(900 + 900 * r.random(), 1, 0.012)]) * 0.12 * r.random()
        out[s:s + len(y)] += y[:len(out) - s]
    return out
def purr(d, amp=1.0):  # a low cat purr: 26 Hz pulses on band-passed noise
    n = ns(d); r = rng(77); tt = np.arange(n) / SR
    x = bp(r.standard_normal(n), 60, 420) * (0.55 + 0.45 * np.sin(2 * np.pi * 26 * tt)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.35 * tt) ** 2)
    return fades(x * 0.25 * amp, 0.8, 0.8)
def shiver(d=0.8): r = rng(12); x = bp(r.standard_normal(ns(d)), 2000, 6000) * 0.06 * (0.5 + 0.5 * np.sin(np.linspace(0, 60, ns(d)))); return fades(x, 0.05, 0.1)
def rumble(d=2.0): r = rng(21); return fades(lp(r.standard_normal(ns(d)), 120) * 0.6, 0.3, 0.5)

for s in E['shots'][1:]:
    a = fr(s['a'])
    if SIL0 - 0.2 <= a <= SIL1: continue
    place(sfx, pan(whoosh(0.3, seed=s['id']), 0.3 if s['id'] % 2 else -0.3), a - 0.12, 0.28)
# unravels
for key, off, d, g in [('pulled', 6, 0.7, 0.6), ('tugged', 4, 0.75, 0.6), ('tugW', 8, 1.0, 0.8), ('zip', 0, 2.0, 1.0), ('bridge', 2, 1.1, 0.9), ('river', 2, 1.1, 0.9),
                       ('ash', 0, 0.75, 0.8), ('lina', 0, 0.75, 0.8), ('hat', 0, 0.9, 0.8), ('lasts', 4, 0.75, 0.8), ('yousee', 20, 3.0, 0.6), ('hillsR', 0, 1.4, 1.0), ('sky', 2, 2.2, 1.1)]:
    place(sfx, pan(zip_(d, seed=sum(map(ord, key)), lo=600 if key in ('sky', 'hillsR', 'zip') else 900), 0.1), fr(F_[key] + off), g)
# Granny's new bridge knits up: needle clicks; her needles faster and faster
for i in range(int((fr(F_['nine']) + 0.9 - fr(F_['newb'])) * 9)): place(sfx, click(i), fr(F_['newb']) + 0.15 + i / 9, 0.6)
tk = fr(F_['needles']); i = 0
while tk < fr(F_['bridge']) - 0.1:
    place(sfx, click(100 + i), tk, 0.6); i += 1
    tk += max(0.06, 0.28 - 0.22 * (tk - fr(F_['needles'])) / 3.0)
# Mr. Gruff hops
for k in range(5): place(sfx, boing() * 0.6, fr(F_['hops']) + 0.12 + k * 0.33, 0.5)
# yarn rain patter
place(sfx, patter(2.0), fr(F_['rained']), 0.8)
# fish flop
for k in range(8): place(sfx, pan(flop(k), (-1) ** k * 0.3), fr(F_['fish']) + k * 0.2, 0.6)
# trees pop
for k in range(16): place(sfx, pan(pop(k), -0.5 + (k % 5) * 0.25), fr(F_['pompom'] + 6 + k * 2), 0.55)
# the mayor shivers
place(sfx, shiver(1.2), fr(F_['cold']), 0.7)
# the cat: a purr hidden under the bed from the parade on, louder as the sky goes, rumble on the eyes
place(sfx, purr(fr(F_['sky']) - fr(F_['raka']) + 1, 0.35), fr(F_['raka']), 1.0)
place(sfx, purr(fr(F_['cat']) - fr(F_['fact']), 1.2), fr(F_['fact']), 1.0)
place(sfx, purr(DUR - fr(F_['sky']) - 0.5, 0.8), fr(F_['sky']), 1.0)
place(sfx, rumble(1.6), fr(F_['blinkW'] + 4) - 0.1, 0.7)
place(sfx, rumble(1.2), fr(F_['woke']) - 0.2, 0.9)
sfx[:, ns(SIL0):ns(SIL1)] *= 0.25  # keep only the soft purr in the silence beat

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
music *= dbg((Lv - 7.0) - Lm)           # music ~7 LU under the voice (standard mix: template level +3 dB)
sfx *= dbg((Lv - 10.0 - 6.0) - Ls + 6)  # SFX stem near the bed level, transients poke out
mix = v + music + sfx
G = -15.0 - integrated(mix); mix *= dbg(G)
for it in range(3):  # look-ahead peak limiter, ceiling ~ -1.2 dBTP (4x oversampled peak detection)
    up = np.abs(signal.resample_poly(mix, 4, 1, axis=-1)).max(0)[::4][:mix.shape[1]]
    g = np.minimum(1, dbg(-1.9) / (up + 1e-9))
    g = ndimage.minimum_filter1d(g, ns(0.004))
    g = np.minimum(g, np.convolve(g, np.ones(ns(0.004)) / ns(0.004), 'same'))
    mix *= g
    print('limiter pass', it, 'max GR dB', round(-20 * np.log10(g.min()), 2), 'TP', round(true_peak(mix), 2))
write_wav(os.path.join(HERE, 'mix.wav'), mix)
print(f"mix {integrated(mix):.2f} LUFS, TP {true_peak(mix):.2f} dBTP, voice {integrated(v * dbg(G)):.2f}, music {integrated(music * dbg(G)):.2f}, sfx {integrated(sfx * dbg(G)):.2f}, dur {mix.shape[1] / SR:.3f}s")
