# Sound for "In This Town: The 4 A.M. Bell" (skill step 8): event table from the locked picture (events.json),
# synthesized SFX and an original score for a twist story: a soft piano-and-bell bed (F major / D minor, 72 bpm).
# Light plucks and glock for the rule and the proofs, a curious music-box line under the suspects and the clues,
# sparse pads for the memory of last Lebaran, a full stop for the silence beat before the reveal, warm vibes for the
# reveal and a gentle resolve under the final line. Every magic bell is a small tuned bell "ding" with a shimmer.
# mromidev standard mix (CLAUDE.md step 6): template levels (music 10 LU under the voice, SFX 10 LU under) then music
# +3 dB and SFX -6 dB, voice unchanged, music ducked -3 dB under speech (keyed from words.json), master to -15 LUFS,
# limiter ceiling about -1 dBTP, 48 kHz stereo.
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
SIL0, SIL1 = fr(F_['silence0']), fr(F_['silence1'])

# ---------------- music
BPM = 72; Q = 60 / BPM; BAR = 4 * Q
music = np.zeros((2, N)); R = rng(44)
PROG = {'F': [41, 53, 57, 60], 'Dm': [38, 50, 53, 57], 'Bb': [46, 50, 53, 58], 'C': [36, 52, 55, 60], 'Am': [45, 52, 57, 60], 'Gm': [43, 50, 55, 58], 'Csus': [36, 53, 55, 60]}
MEL = [72, 74, 77, 74, 72, 69, 67, 69, 72, 77, 79, 77, 74, 72, 69, 72]
MELc = [69, 72, 74, 72, 69, 67, 65, 62, 64, 65, 69, 67, 65, 64, 62, 64]
MELr = [77, 76, 74, 72, 74, 77, 81, 79, 77, 76, 74, 76, 77, 81, 84, 81]
def section_of(t):
    if SIL0 <= t < SIL1: return 'silence'
    if t < SH[4][0]: return 'hook'
    if t < SH[9][0]: return 'me'
    if t < SH[15][0]: return 'list'
    if t < SH[22][0]: return 'clues'
    if t < SH[29][0]: return 'turn'
    if t < SH[37][0]: return 'reveal'
    return 'final'
PROGS = {'hook': ['F', 'Dm', 'Bb', 'C'], 'me': ['Dm', 'Bb', 'F', 'C'], 'list': ['Dm', 'Gm', 'Bb', 'C'], 'clues': ['Dm', 'Bb', 'F', 'Am'],
         'turn': ['Bb', 'F', 'Gm', 'Csus'], 'reveal': ['Bb', 'C', 'Am', 'Dm'], 'final': ['Bb', 'C', 'F', 'F']}
VEL = {'hook': 0.55, 'me': 0.45, 'list': 0.5, 'clues': 0.46, 'turn': 0.34, 'reveal': 0.58, 'final': 0.5}
EIGHTH = Q / 2
t = 0.0; b = 0
while t < DUR - 0.5:
    sec = section_of(t)
    if sec == 'silence': t = SIL1; b = 0; continue
    ch = PROG[PROGS[sec][b % 4]]; vel = VEL[sec]
    if sec != 'hook':
        place(music, I.pad([m2f(n) for n in ch], BAR, vel=(0.3 if sec in ('turn', 'reveal', 'final') else 0.17) * vel, r=R, att=0.6, rel=1.0), t)
    for k in range(8):
        tb = t + k * EIGHTH
        if section_of(tb) == 'silence' or tb >= DUR - 0.3: break
        if sec in ('turn', 'me') and k % 2: continue
        n = ch[[0, 2, 3, 1, 2, 3, 1, 2][k]] + (12 if k else 0)
        place(music, pan(I.pluck(m2f(n), vel=0.5 * vel, r=R, dur=1.2, bright=0.22), -0.15 + 0.05 * (k % 3)), tb)
        if sec == 'hook' and k % 2 == 0: place(music, pan(I.brush(0.2 * vel, R, swish=(k % 4 == 2)), 0.3), tb)
    nmel = {'hook': 8, 'me': 4, 'list': 8, 'clues': 4, 'turn': 2, 'reveal': 4, 'final': 4}[sec]
    mel = MEL if sec == 'hook' else MELr if sec in ('reveal', 'final') else MELc
    for k in range(nmel):
        tm = t + k * BAR / nmel
        if section_of(tm) == 'silence' or tm >= DUR - 0.5: break
        note = m2f(mel[(b * 4 + k) % 16])
        if sec == 'hook': place(music, pan(I.glock(note, vel=0.38 * vel, r=R, dur=1.1), 0.2), tm)
        elif sec in ('reveal', 'final'): place(music, pan(I.vibes(note, vel=0.55 * vel, r=R, dur=2.4), 0.15), tm)
        else: place(music, pan(I.musicbox(note * 2, vel=0.38 * vel, r=R, dur=1.6), 0.2), tm)
    t += BAR; b += 1
music = convolve_st(music, make_ir(2.0, 5)) * 0.32 + music
music[:, ns(SIL0):ns(SIL1)] *= 0.0
k0 = ns(SIL0); music[:, max(0, k0 - ns(0.25)):k0] *= np.linspace(1, 0, min(k0, ns(0.25)))
k1 = ns(SIL1); music[:, k1:k1 + ns(0.5)] *= np.linspace(0, 1, ns(0.5))
fade = ns(1.2); music[:, -fade:] *= np.linspace(1, 0, fade)

# ---------------- sfx
sfx = np.zeros((2, N))
def whoosh(d=0.32, seed=1):
    r = rng(seed); x = lp(hp(r.standard_normal(ns(d)), 300), 3000); e = np.sin(np.linspace(0, np.pi, len(x))) ** 2
    return x * e * 0.35
def ding(f0=2093.0, seed=0, big=1.0):  # the magic bell: small tuned bell partials + a glock shimmer
    r = rng(seed); f0 *= 1 + 0.01 * (r.random() - 0.5)
    y = modal(2.2 if big > 1 else 1.4, [(f0, 1.0, 0.9 * big), (f0 * 2.0, 0.5, 0.5), (f0 * 2.63, 0.4, 0.35), (f0 * 3.31, 0.25, 0.2), (f0 * 0.5, 0.3, 0.6)])
    sh = np.zeros_like(y)
    for i, k in enumerate([0, 4, 7]):
        g = I.glock(f0 * 2 ** (k / 12), 0.25, rng(seed + i), dur=0.8); s = ns(0.04 * i); sh[s:s + len(g)] += g[:len(sh) - s]
    return (y * 0.55 + sh * 0.5) * big
def jingle(d, seed=0, dens=14):  # many little bells
    out = np.zeros(ns(d)); r = rng(seed)
    for i in range(int(d * dens)):
        y = modal(0.5, [(2400 + 1600 * r.random(), 1, 0.25), (6100 + 900 * r.random(), 0.4, 0.1)]) * (0.25 + 0.2 * r.random())
        s = ns(r.random() * (d - 0.5)); out[s:s + len(y)] += y[:len(out) - s]
    return fades(out, 0.05, 0.3)
def beep(f=2000, d=0.12): n = ns(d); tt = np.arange(n) / SR; return fades(np.sign(np.sin(2 * np.pi * f * tt)) * 0.12, 0.003, 0.01)
def buzz(d=0.5): n = ns(d); tt = np.arange(n) / SR; return fades(bp(np.sign(np.sin(2 * np.pi * 180 * tt)), 150, 900) * 0.25 * (np.sin(2 * np.pi * 6 * tt) > -0.3), 0.01, 0.05)
def tick(): return modal(0.06, [(3200, 1, 0.006), (5400, 0.4, 0.004)]) * 0.4
def scribble(d=0.6, seed=2):
    r = rng(seed); x = bp(r.standard_normal(ns(d)), 2500, 7000) * 0.12; e = np.abs(np.sin(np.linspace(0, 9 * np.pi, len(x)))) ** 2
    return fades(x * e, 0.02, 0.05)
def hum(d, f=55, seed=3):
    r = rng(seed); n = ns(d); tt = np.arange(n) / SR
    x = (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * 2 * f * tt)) * 0.08 + lp(r.standard_normal(n), 300) * 0.08
    return fades(x, 0.3, 0.4)
def crackle(d, seed=4):
    out = np.zeros(ns(d)); r = rng(seed)
    for i in range(int(d * 25)):
        y = modal(0.03, [(1500 + 2500 * r.random(), 1, 0.004)]) * 0.15 * r.random(); s = ns(r.random() * (d - 0.05)); out[s:s + len(y)] += y[:len(out) - s]
    return out + lp(r.standard_normal(ns(d)), 600) * 0.03
def meow():
    n = ns(0.55); tt = np.arange(n) / SR; f = 520 + 380 * np.sin(np.pi * tt / 0.55) ** 0.7
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return fades(bp(x, 400, 3000) * 0.2 * np.sin(np.pi * tt / 0.55), 0.02, 0.05)
def woo(d=1.2):
    n = ns(d); tt = np.arange(n) / SR; f = 380 + 120 * np.sin(2 * np.pi * 1.2 * tt)
    return fades(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.12 * np.sin(np.pi * tt / d), 0.1, 0.2)
def bubble(d, seed=6):
    out = np.zeros(ns(d)); r = rng(seed)
    for i in range(int(d * 6)):
        n = ns(0.06); tt = np.arange(n) / SR; f = 300 + 500 * r.random() + 4000 * tt
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 50) * 0.15; s = ns(r.random() * (d - 0.1)); out[s:s + n] += y
    return out
def rustle(d=0.5, seed=7):
    r = rng(seed); x = bp(r.standard_normal(ns(d)), 1500, 6000) * 0.12 * np.abs(np.sin(np.linspace(0, 5 * np.pi, ns(d))))
    return fades(x, 0.02, 0.1)
def flip(seed=8): return rustle(0.18, seed) * 1.4
def swish(d=0.4, seed=9): r = rng(seed); return fades(bp(r.standard_normal(ns(d)), 600, 2500) * 0.12 * np.sin(np.linspace(0, np.pi, ns(d))), 0.02, 0.05)
def pop(): return modal(0.2, [(1000, 1, 0.02), (2000, 0.4, 0.01)]) * 0.5

for s in E['shots'][1:]:
    a = fr(s['a'])
    if SIL0 - 0.3 <= a <= SIL1 + 0.05: continue
    if s['xfade'] or s['set'] != E['shots'][s['id'] - 1]['set']: place(sfx, pan(whoosh(0.4, seed=s['id']), 0.3 if s['id'] % 2 else -0.3), a - 0.18, 0.35)
# the rule: six bells pop over the street, one by one
for i, r_ in enumerate(E['RINGS'][:6]): place(sfx, pan(ding(1760 * 2 ** ((i * 2) / 12), i), -0.5 + 0.2 * i), fr(r_), 0.55)
# the pop star's ears: a cloud of bells; the mayor's street jingles
place(sfx, jingle(SH[1][1] - SH[1][0], 1, 18), SH[1][0], 0.8)
place(sfx, jingle(SH[3][1] - fr(F_['jingle']), 2, 22), fr(F_['jingle']), 0.9)
# the bus: engine hum, one bell, a wedding chime
place(sfx, hum(SH[2][1] - SH[2][0], 48), SH[2][0], 0.8)
place(sfx, ding(2349, 20), fr(F_['ladyBell']) + 0.12, 0.7)
for i, n in enumerate([84, 88, 91, 96]): place(sfx, pan(I.glock(m2f(n), 0.4, rng(30 + i), dur=1.0), -0.3 + 0.2 * i), fr(F_['married']) + i * 0.08, 0.5)
# Raka's bell: the clock flips to 4:00, a beep, the bell
place(sfx, beep(1800, 0.09), fr(F_['clock4']) - 0.1, 0.5)
place(sfx, ding(2093, 40, 1.3), fr(F_['clock4']), 0.6)
place(sfx, ding(2093, 41), SH[7][0] + 0.3, 0.45)
place(sfx, pop(), fr(F_['never']), 0.5)
# suspects: pencil, bakery oven, bells over the bread, the cat, the ghost
place(sfx, scribble(0.9, 2), fr(F_['suspects']), 0.7)
place(sfx, crackle(SH[11][1] - SH[10][0]), SH[10][0], 0.8)
place(sfx, jingle(SH[11][1] - fr(F_['breadBell']), 3, 10), fr(F_['breadBell']), 0.6)
place(sfx, meow(), fr(F_['cat']) + 0.2, 0.6)
place(sfx, scribble(0.5, 5), SH[13][0] + 0.3, 0.7)
place(sfx, woo(1.4), SH[14][0] + 0.1, 0.6); place(sfx, ding(1975, 50), fr(F_['ghost']), 0.4)
# Grandma's kitchen: pot bubbling, clock ticks on the two clocks, the box
place(sfx, bubble(SH[15][1] - SH[15][0]), SH[15][0], 0.6)
for sh_ in (16, 17, 18, 30):
    a, b_ = SH[sh_]
    for i in range(int((b_ - a) / 0.5)): place(sfx, pan(tick(), -0.2 if i % 2 else 0.2), a + 0.1 + i * 0.5, 0.5)
place(sfx, rustle(0.6), fr(F_['box']), 0.6); place(sfx, rustle(0.4, 11), fr(F_['eat']), 0.5)
# the turn: memory shimmer, last Lebaran, the morning with no bell (nothing)
for i, n in enumerate([77, 81, 84]): place(sfx, pan(I.musicbox(m2f(n) * 2, 0.35, rng(60 + i), dur=2.0), -0.2 + 0.2 * i), fr(F_['remember']) + i * 0.12, 0.45)
# reveal: Hong Kong harbour hum, the phone alarm at 5:00, split screen beeps, work sounds
place(sfx, hum(SH[29][1] - SH[29][0], 41, 12) * 0.6, SH[29][0], 0.6)
for i in range(3): place(sfx, buzz(0.35), SH[31][0] + 0.25 + i * 0.5, 0.5)
for i in range(3): place(sfx, beep(2100, 0.08), SH[32][0] + 0.1 + i * 0.3, 0.35)
place(sfx, swish(0.6, 21), SH[34][0] + 0.5, 0.5); place(sfx, swish(0.6, 22), SH[34][0] + 1.2, 0.5)
place(sfx, ding(2093, 70, 1.2), fr(F_['thinkMe']), 0.55)
for i in range(3): place(sfx, flip(80 + i), SH[36][0] + 0.2 + i * 0.4, 0.6)
# final: setting the alarm, it beeps at 4:00, the bell in Hong Kong
place(sfx, tick(), SH[37][0] + 0.8, 0.7); place(sfx, tick(), SH[37][0] + 0.95, 0.7)
for i in range(4): place(sfx, beep(2000, 0.1), fr(F_['alarm4']) - 0.05 + i * 0.22, 0.4)
place(sfx, ding(2093, 90, 1.5), fr(F_['finalBell']), 0.6)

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
music *= dbg((Lv - 10.0 + 3.0) - Lm)    # template 10 LU under the voice, +3 dB standard
sfx *= dbg((Lv - 10.0 - 6.0) - Ls)      # template 10 LU under the voice, -6 dB standard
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
