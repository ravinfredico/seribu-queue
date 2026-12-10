# Sound for "In This Town: Midnight Doodles" (cartoon-3d-short skill step 8), escalation engine: a building march.
# Every night the march adds a layer and gets louder (Monday: plucks + glock; Tuesday: + snare; Wednesday: + tuba and
# horns; Thursday: + cymbals and timpani), the bread is a heroic brass fanfare, then the silence beat before "Then the
# potato wakes up", a low creeping tuba for the potato, and a full-band button on "Pens can't be erased."
#   hook: a clock-bell strike on "midnight" plus a sparkle, then the white flash after the hook with a brass stinger
#   SFX on the picture's word anchors: pencil scratches, page rustles, chomps, crashes through the bakery wall, the bark
#   and church bells, eraser rubs, the erasures, bread thuds, bites, the crowd cheer.
# Also writes ../events.json from the locked picture (src/videos/doodles/story.js EVENTS via scripts/md_events.mjs if
# present, else rebuilt from words.json the same way story.js keys it).
# Mix (cartoon-3d-short standard): music +3 dB, SFX -6 dB, voice unchanged, -3 dB speech duck, -15 LUFS, ~-1 dBTP, 48 kHz.
import json, os, numpy as np
from scipy import signal, ndimage
from dsp import SR, ns, st, rng, pan, place, fades, dbg, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav, lp, hp, bp, modal
import instruments as I

HERE = os.path.dirname(os.path.abspath(__file__)); PROJ = os.path.dirname(HERE)
WD = json.load(open(os.path.join(PROJ, 'voice', 'words.json')))
EV = json.load(open(os.path.join(PROJ, 'events.json')))   # written by pipeline/remotion/scripts/md_events.mjs from story.js
FPS = 30; TOTAL = EV['TOTAL']; DUR = TOTAL / FPS; N = ns(DUR)
F = EV['F']; shots = EV['shots']; FLASHES = EV['FLASHES']; KICKS = EV['KICKS']
BY = {}
for w in WD['words']: BY.setdefault(w['line'], []).append(w)
def T(line, i=0): L = BY[line]; return L[min(i, len(L) - 1)]['s']
def LE(line): return BY[line][-1]['e']
fr = lambda f: f / FPS
A = lambda i: fr(shots[i]['a'])
SIL0, SIL1 = LE(22) + 0.05, T(23) - 0.05      # the silence beat before the potato wakes
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------------- music: a march in F that builds night by night
BPM = 116; Q = 60 / BPM; BAR = 4 * Q; E8 = Q / 2
music = np.zeros((2, N)); R = rng(77)
PROG = {'F': [41, 53, 57, 60], 'Bb': [46, 53, 58, 62], 'C': [36, 52, 55, 60], 'Dm': [38, 50, 53, 57], 'Gm': [43, 50, 55, 58], 'Db': [37, 49, 53, 56], 'Fm': [41, 53, 56, 60]}
def section_of(t):
    if SIL0 <= t < SIL1: return 'silence'
    if t < A(1): return 'hook'
    if t < A(4): return 'proof'
    if t < A(8): return 'mon'
    if t < A(11): return 'tue'
    if t < A(13): return 'wed'
    if t < A(17): return 'thu'
    if t < A(19): return 'wait'
    if t < A(20): return 'yousee'
    if t < A(23) and t < SIL0: return 'bread'
    if t < A(25): return 'potato'
    return 'morning'
PROGS = {'hook': ['F', 'C', 'F', 'C'], 'proof': ['F', 'Bb', 'C', 'F'], 'mon': ['F', 'Dm', 'Bb', 'C'], 'tue': ['F', 'Dm', 'Bb', 'C'], 'wed': ['Dm', 'Bb', 'C', 'F'],
         'thu': ['Dm', 'Gm', 'Db', 'C'], 'wait': ['Dm', 'Dm', 'Gm', 'C'], 'yousee': ['F', 'Bb', 'C', 'F'], 'bread': ['F', 'Bb', 'C', 'F'], 'potato': ['Fm', 'Db', 'Fm', 'C'], 'morning': ['F', 'Bb', 'C', 'F']}
LAYERS = {'hook': 2, 'proof': 1, 'mon': 1, 'tue': 2, 'wed': 3, 'thu': 4, 'wait': 1, 'yousee': 0, 'bread': 4, 'potato': 2, 'morning': 1}
VEL = {'hook': 0.6, 'proof': 0.5, 'mon': 0.5, 'tue': 0.55, 'wed': 0.62, 'thu': 0.7, 'wait': 0.4, 'yousee': 0.45, 'bread': 0.72, 'potato': 0.55, 'morning': 0.5}
MEL = [72, 74, 76, 77, 79, 77, 76, 74, 72, 76, 79, 84, 81, 79, 77, 76]
t = 0.0; b = 0
while t < DUR - 0.4:
    sec = section_of(t)
    if sec == 'silence': t = SIL1; b = 0; continue
    ch = PROG[PROGS[sec][b % 4]]; vel = VEL[sec]; L = LAYERS[sec]
    for k in range(8):
        tb = t + k * E8
        s2 = section_of(tb)
        if s2 == 'silence' or tb >= DUR - 0.3: break
        if sec == 'yousee':  # light harp-like plucks for the history fact
            place(music, pan(I.pluck(m2f(ch[k % 4] + 12), vel=0.4 * vel, r=R, dur=0.6, bright=0.5), 0.2 * (k % 2 * 2 - 1)), tb); continue
        if k % 2 == 0: place(music, pan(I.pluck(m2f(ch[0] if k % 4 == 0 else ch[0] + 7), vel=0.65 * vel, r=R, dur=0.45, bright=0.3), -0.15), tb)   # oom
        else: place(music, pan(I.pluck(m2f(ch[1 + (k // 2) % 3] + 12), vel=0.45 * vel, r=R, dur=0.3, bright=0.45), 0.2), tb)                 # pah
        if L >= 2 and sec != 'potato': place(music, pan(I.snare(vel=(0.35 if k % 2 else 0.2) * vel, r=R, dur=0.2), 0.05), tb)
        if L >= 3 and k % 4 == 0: place(music, pan(I.brass(m2f(ch[0] - 12), Q * 1.6, vel=0.55 * vel, r=R, kind='tuba'), -0.1), tb)
        if sec == 'potato' and k % 4 == 0: place(music, pan(I.brass(m2f(ch[0] - 12), Q * 1.8, vel=0.6 * vel, r=R, kind='tuba'), 0.0), tb)
    if sec not in ('wait', 'potato', 'yousee'):
        for k in range(4):
            tm = t + k * Q
            if section_of(tm) == 'silence' or tm >= DUR - 0.4: break
            n = MEL[(b * 4 + k) % 16] + (0 if sec in ('mon', 'proof', 'morning') else 0)
            place(music, pan(I.glock(m2f(n + 12), vel=0.32 * vel, r=R, dur=0.8), 0.25), tm)
            if L >= 3: place(music, pan(I.brass(m2f(n), Q * 0.9, vel=0.4 * vel, r=R, kind='horn'), -0.25), tm)
    if L >= 4 and b % 2 == 0: place(music, I.cymbal(0.3 * vel, R, dur=1.6), t); place(music, I.timpani(m2f(ch[0] - 12), vel=0.4 * vel, r=R), t)
    if sec == 'wait': place(music, I.pad([m2f(n) for n in ch], BAR, vel=0.22, r=R, att=0.4, rel=0.8, warm=800), t)
    t += BAR; b += 1
# clock strike on "midnight", stinger on the white flash after the hook
for k in range(3): place(music, pan(I.vibes(m2f(53 + 12 * (k % 2)), vel=0.5, r=R, dur=2.4), 0.0), fr(F['midnight']) + k * 0.02)
for i, n in enumerate([65, 69, 72, 77]): place(music, pan(I.brass(m2f(n), 0.5, vel=0.6, r=R, kind='horn'), -0.3 + 0.2 * i), fr(F['hookEnd']))
place(music, I.cymbal(0.5, R, dur=1.8), fr(F['hookEnd']))
# bread fanfare on "biggest" and on the rub
for i, n in enumerate([65, 69, 72, 77, 81]): place(music, pan(I.brass(m2f(n), 0.4 + 0.1 * i, vel=0.55, r=R, kind='horn'), -0.3 + 0.15 * i), fr(F['biggest']) + i * 0.09)
place(music, I.cymbal(0.55, R, dur=2.0), fr(F['rubs21']))
# a beat of near-silence on "Unluckily"
k0, k1 = ns(fr(F['unlucky']) - 0.03), ns(fr(F['stop15']) - 0.05); music[:, k0:k1] *= 0.2
# final button on "erased"
for i, n in enumerate([53, 57, 60, 65, 69]): place(music, pan(I.brass(m2f(n), 0.9, vel=0.65, r=R, kind='tuba' if i == 0 else 'horn'), -0.3 + 0.15 * i), fr(F['erased']) + 0.18)
place(music, I.timpani(m2f(41), vel=0.7, r=R), fr(F['erased']) + 0.18); place(music, I.cymbal(0.5, R, dur=2.0), fr(F['erased']) + 0.18)
music = convolve_st(music, make_ir(1.4, 5)) * 0.25 + music
music[:, ns(SIL0):ns(SIL1)] *= 0.0
k0 = ns(SIL0); music[:, max(0, k0 - ns(0.08)):k0] *= np.linspace(1, 0, min(k0, ns(0.08)))
fade = ns(0.5); music[:, -fade:] *= np.linspace(1, 0, fade)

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
def pop(f0=1000): return modal(0.2, [(f0, 1, 0.02), (f0 * 2, 0.4, 0.01)]) * 0.6
def scratch(d=1.0, seed=3):  # pencil on paper: band noise in short strokes
    r = rng(seed); n = ns(d); env = (np.sin(np.linspace(0, d * 2 * np.pi * 5.5, n)) > -0.2).astype(float)
    env = np.convolve(env, np.ones(ns(0.01)) / ns(0.01), 'same'); return fades(bp(r.standard_normal(n), 2500, 7000) * env * 0.12, 0.02, 0.05)
def rustle(d=0.4, seed=4): r = rng(seed); return fades(bp(r.standard_normal(ns(d)), 1500, 6000) * 0.15 * np.abs(np.sin(np.linspace(0, 7, ns(d)))), 0.02, 0.1)
def chomp(seed=5): r = rng(seed); x = lp(r.standard_normal(ns(0.18)), 2200) * np.exp(-np.arange(ns(0.18)) / ns(0.03)) * 0.6; return x + np.pad(thud(160, 0.12, 0.3), (0, max(0, len(x) - ns(0.12))))[:len(x)]
def crash(seed=6):
    r = rng(seed); x = np.zeros(ns(1.2))
    for i in range(16): k = int(r.random() * ns(0.6)); y = modal(0.25, [(300 + 900 * r.random(), 1, 0.05), (1700 + 800 * r.random(), 0.4, 0.02)]) * 0.5; x[k:k + len(y)] += y
    return x + np.pad(thud(55, 0.8, 1.2), (0, ns(0.4)))
def bark(): n = ns(0.45); tt = np.arange(n) / SR; f = 210 * np.exp(-tt * 1.5); x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-tt * 5); return fades(bp(x, 120, 2400) * 0.5, 0.005, 0.08)
def bell(f0=330, seed=0): return modal(3.0, [(f0, 1, 1.4), (f0 * 2.0, 0.5, 0.9), (f0 * 2.76, 0.4, 0.6), (f0 * 5.4, 0.2, 0.3)]) * 0.35
def rub(d=1.0, seed=7): r = rng(seed); n = ns(d); return fades(bp(r.standard_normal(n), 300, 1800) * 0.18 * (0.6 + 0.4 * np.sign(np.sin(np.linspace(0, d * 2 * np.pi * 4.3, n)))), 0.05, 0.1)
def poof(seed=8): r = rng(seed); return fades(lp(r.standard_normal(ns(0.5)), 1400) * np.exp(-np.arange(ns(0.5)) / ns(0.12)) * 0.5, 0.005, 0.1)
def cheer(d, seed=11): r = rng(seed); return fades(bp(r.standard_normal(ns(d)), 400, 3200) * 0.1 * (1 + 0.3 * np.sin(np.linspace(0, 9, ns(d)))), 0.2, 0.5)
def engine(d=1.2, seed=12): n = ns(d); tt = np.arange(n) / SR; f = 70 + 60 * np.minimum(1, tt / 0.6); return fades(bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.12, 80, 1500), 0.05, 0.3)
def screech(): n = ns(0.45); tt = np.arange(n) / SR; return fades(bp(np.sin(2 * np.pi * (1800 + 300 * np.sin(tt * 40)) * tt) * 0.15, 1200, 4000), 0.01, 0.15)
def clop(seed=0): return modal(0.08, [(900, 1, 0.012), (2100, 0.4, 0.006)]) * 0.4
def snore(d=1.5): n = ns(d); tt = np.arange(n) / SR; return fades(lp(rng(2).standard_normal(n), 400) * 0.12 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * tt)) ** 2, 0.1, 0.2)
def burp(): n = ns(0.35); tt = np.arange(n) / SR; return fades(bp(np.sign(np.sin(2 * np.pi * (90 + 20 * np.sin(tt * 30)) * tt)) * 0.25, 60, 900), 0.01, 0.06)

for s in shots[1:]:
    a = fr(s['a'])
    if SIL0 - 0.3 <= a <= SIL1 + 0.1: continue
    if s['set'] != shots[s['id'] - 1]['set'] or s['xfade']: place(sfx, pan(whoosh(0.4, seed=s['id']), 0.3 if s['id'] % 2 else -0.3), a - 0.18, 0.4)
place(sfx, sparkle(1, 98), fr(F['midnight']), 0.5); place(sfx, rustle(0.6, 2), fr(F['midnight']) + 0.1, 0.4)
for k in range(10): place(sfx, clop(k), A(1) + 0.15 + k * 0.2, 0.3)
place(sfx, engine(1.1), fr(F['parks']) - 1.0, 0.4); place(sfx, screech(), fr(F['parks']) + 0.2, 0.2); place(sfx, thud(120, 0.25, 0.6), fr(F['spot']) - 0.05, 0.5)
place(sfx, sparkle(3, 100), fr(F['worst']) - 0.2, 0.3)
for (a, b_, sd) in [(F['doodles4'], F['potato4'] + 14, 4), (F['draws8'], F['cat8'] + 20, 8), (F['draws11'], F['dog11'] + 18, 11), (F['draws13'], F['eraser13'] + 16, 13), (F['draws20'], F['history'] + 10, 20)]:
    place(sfx, scratch(fr(b_ - a), sd), fr(a), 0.5)
place(sfx, pop(1300), fr(F['legs']), 0.4); place(sfx, boing(), fr(F['legs']) + 0.05, 0.3)
place(sfx, rustle(0.5, 5), fr(F['climbs']) - 0.1, 0.5); place(sfx, sparkle(5, 94), fr(F['mid5']), 0.4)
for k in range(9): place(sfx, chomp(20 + k), A(6) + 0.15 + k * 0.17, 0.4)
place(sfx, burp(), fr(F['house']) + 0.4, 0.3); place(sfx, snore(1.4), A(7) + 0.1, 0.3)
place(sfx, thud(70, 0.4, 0.8), fr(F['three']), 0.6)
for k in range(6): place(sfx, clop(40 + k) * 1.2, fr(F['six']) + k * 0.1, 0.4)
for k in range(5): place(sfx, clop(50 + k), fr(F['chases']) + k * 0.13, 0.3)
place(sfx, crash(6), fr(F['through']) + 1 / FPS, 0.7)
place(sfx, thud(60, 0.5, 0.9), fr(F['bus']), 0.6)
place(sfx, bark(), fr(F['barks']), 0.6); place(sfx, bark() * 0.8, fr(F['barks']) + 0.35, 0.6)
for k in range(3): place(sfx, pan(bell(330 if k % 2 == 0 else 392, k), -0.4), fr(F['church']) + k * 0.4, 0.7)
place(sfx, sparkle(7, 90), fr(F['all13']), 0.4)
place(sfx, rub(fr(F['cat14'] + 14 - F['rubs']), 14), fr(F['rubs']), 0.6); place(sfx, poof(1), fr(F['dog14']) + 0.15, 0.4); place(sfx, poof(2), fr(F['cat14']) + 0.3, 0.4)
place(sfx, rub(fr(shots[16]['a'] - F['unlucky']), 15), fr(F['unlucky']), 0.6)
for k, key in enumerate(['busStop', 'school', 'hall']): place(sfx, poof(10 + k) * 1.3, fr(F[key]), 0.6); place(sfx, thud(65, 0.5, 0.8), fr(F[key]), 0.6)
place(sfx, thud(100, 0.25, 0.6), fr(F['who']), 0.5)
place(sfx, pop(700), fr(F['stop18']), 0.4)
for k in range(4): place(sfx, rub(0.3, 30 + k) * 0.6, fr(F['rubbed']) + k * 0.35, 0.4)
place(sfx, chomp(40), fr(F['real']) + 0.15, 0.4)
for k in range(6): place(sfx, thud(55, 0.4, 0.7), fr(F['rolls']) + k * 0.28, 0.5)
place(sfx, thud(45, 0.8, 1.2), fr(F['rubs21']) + 1 / FPS, 0.7)
for k in range(5): place(sfx, poof(60 + k) * 0.8, fr(F['rubs21']) + 0.3 + k * 0.3, 0.5)
place(sfx, cheer(SIL0 - fr(F['cheers']) + 0.6, 11), fr(F['cheers']) - 0.4, 0.8)
place(sfx, pop(500), fr(F['wakes']), 0.4); place(sfx, boing(), fr(F['sees']), 0.3)
place(sfx, chomp(70) * 1.5, fr(F['bite']), 0.5)
for k in range(10): place(sfx, chomp(71 + k), fr(F['ten']) + k * 0.12, 0.5)
for k in range(6): place(sfx, thud(50 - k * 3, 0.5, 0.6), fr(F['grows']) + k * 0.3, 0.5)
place(sfx, pop(1800) * 0.7, fr(F['pens']) - 0.1, 0.4)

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
music *= dbg((Lv - 10.0) - Lm + 3.0)
sfx *= dbg((Lv - 10.0) - Ls - 6.0)
mix = v + music + sfx
G = -15.0 - integrated(mix); mix *= dbg(G)
for it in range(3):
    up = np.abs(signal.resample_poly(mix, 4, 1, axis=-1)).max(0)[::4][:mix.shape[1]]
    g = np.minimum(1, dbg(-1.4) / (up + 1e-9))
    g = ndimage.minimum_filter1d(g, ns(0.004))
    g = np.minimum(g, np.convolve(g, np.ones(ns(0.004)) / ns(0.004), 'same'))
    mix *= g
G2 = -15.0 - integrated(mix); mix *= dbg(G2)
write_wav(os.path.join(HERE, 'mix.wav'), mix)
print(f"mix {integrated(mix):.2f} LUFS, TP {true_peak(mix):.2f} dBTP, dur {mix.shape[1] / SR:.3f}s ({TOTAL} frames), silence {SIL0:.2f}-{SIL1:.2f}")
