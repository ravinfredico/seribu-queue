# Sound for "In This Town: Except Me" (skill step 8), horror-lite engine: a music-box creep plus a sneaky pizzicato
# comedy bed, synthesized SFX on the picture's word anchors, and the silence beat before "The whole town locked their doors."
#   hook: low pizzicato stabs + a creepy music box, a stinger on the white flash after the hook
#   proofs / me / clues (lines 1-14): sneaky pizzicato walk in A minor, music box sprinkles, 104 bpm
#   picnic + faint (15-20): a tension drone that cuts out on "Luckily", plinks on the faints
#   "You see," (21-23): lighter pluck bed; reveal replays (24-27): warm music box over a pad
#   strut (28): bouncy major pizzicato; new family (29): the creep returns, then a hard stop (silence beat)
#   last lines: three door slams, then a small music-box button on "casserole".
# Also writes ../events.json (the shot table and word anchors, from words.json the same way story.js keys them).
# Mix (cartoon-3d-short standard): music +3 dB, SFX -6 dB, voice unchanged, -3 dB speech duck, -15 LUFS, ~-1 dBTP, 48 kHz.
import json, os, numpy as np
from scipy import signal, ndimage
from dsp import SR, ns, st, rng, pan, place, fades, dbg, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav, lp, hp, bp, modal
import instruments as I

HERE = os.path.dirname(os.path.abspath(__file__)); PROJ = os.path.dirname(HERE)
WD = json.load(open(os.path.join(PROJ, 'voice', 'words.json')))
FPS = 30; TOTAL = int(np.ceil(WD['dur'] * FPS)); DUR = TOTAL / FPS; N = ns(DUR)
BY = {}
for w in WD['words']: BY.setdefault(w['line'], []).append(w)
def W(line, i): L = BY[line]; return round(L[min(i, len(L) - 1)]['s'] * FPS)
def T(line, i=0): return W(line, i) / FPS
def LE(line): return BY[line][-1]['e']
SHOT_A = [0] + [W(i, 0) - 4 for i in range(1, 32)]
SETS = ['square', 'bakery', 'street', 'home', 'home', 'street', 'square', 'home', 'home', 'street', 'street', 'street', 'square', 'street', 'street', 'square', 'square',
        'square', 'square', 'square', 'square', 'desert', 'square', 'square', 'street', 'street', 'square', 'street', 'street', 'street', 'street', 'street']
shots = [{'id': i, 'a': SHOT_A[i], 'b': SHOT_A[i + 1] if i < 31 else TOTAL, 'set': SETS[i]} for i in range(32)]
F = {'killer': W(0, 7), 'hookEnd': W(1, 0) - 3, 'already': W(3, 6), 'checked': W(4, 7), 'plan': W(5, 4), 'butter': W(6, 5), 'bored': W(7, 10), 'notOne': W(10, 6),
     'casserole': W(11, 3), 'years': W(12, 7), 'seeMe': W(13, 9), 'wait': W(14, 0), 'fourH': W(15, 8), 'salt': W(16, 4), 'down': W(16, 8), 'lucky': W(17, 0),
     'fainted': W(18, 5), 'please': W(19, 0), 'fight': W(21, 10), 'wrestle': W(21, 15), 'mine': W(23, 5), 'dared': W(24, 3), 'peace': W(25, 2), 'stare': W(27, 2),
     'knife28': W(28, 8), 'waved': W(29, 9), 'locked': W(30, 3), 'last': W(31, 0)}
json.dump({'TOTAL': TOTAL, 'F': F, 'shots': shots}, open(os.path.join(PROJ, 'events.json'), 'w'), indent=1)
fr = lambda f: f / FPS
SIL0, SIL1 = LE(29) + 0.05, T(30) - 0.05     # the silence beat
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------------- music
BPM = 104; Q = 60 / BPM; BAR = 4 * Q; E8 = Q / 2
music = np.zeros((2, N)); R = rng(51)
PROG = {'Am': [45, 52, 57, 60], 'Dm': [38, 50, 53, 57], 'E': [40, 52, 56, 59], 'F': [41, 53, 57, 60], 'C': [36, 52, 55, 60], 'G': [43, 50, 55, 59], 'Bb': [46, 53, 58, 62]}
def section_of(t):
    if SIL0 <= t < SIL1: return 'silence'
    if t < fr(SHOT_A[1]): return 'hook'
    if t < fr(SHOT_A[9]): return 'sneak'
    if t < fr(SHOT_A[15]): return 'clues'
    if t < T(17): return 'tense'
    if t < fr(SHOT_A[21]): return 'faint'
    if t < fr(SHOT_A[24]): return 'yousee'
    if t < fr(SHOT_A[28]): return 'reveal'
    if t < fr(SHOT_A[29]): return 'strut'
    if t < SIL0: return 'creep'
    return 'end'
PROGS = {'hook': ['Am', 'Am', 'E', 'Am'], 'sneak': ['Am', 'Dm', 'E', 'Am'], 'clues': ['Am', 'F', 'Dm', 'E'], 'tense': ['Am', 'Bb', 'Am', 'E'], 'faint': ['Dm', 'E', 'Am', 'E'],
         'yousee': ['C', 'F', 'G', 'C'], 'reveal': ['F', 'C', 'G', 'Am'], 'strut': ['C', 'F', 'G', 'C'], 'creep': ['Am', 'Bb', 'Am', 'E'], 'end': ['Am', 'F', 'E', 'Am']}
VEL = {'hook': 0.6, 'sneak': 0.55, 'clues': 0.5, 'tense': 0.5, 'faint': 0.45, 'yousee': 0.5, 'reveal': 0.55, 'strut': 0.62, 'creep': 0.45, 'end': 0.4}
BOX = [81, 84, 83, 80, 81, 76, 77, 76, 81, 84, 88, 87, 86, 84, 83, 80]
WARM = [76, 79, 81, 79, 77, 76, 74, 72, 74, 76, 79, 84, 83, 81, 79, 76]
t = 0.0; b = 0
while t < DUR - 0.5:
    sec = section_of(t)
    if sec == 'silence': t = SIL1; b = 0; continue
    if sec == 'end': break
    ch = PROG[PROGS[sec][b % 4]]; vel = VEL[sec]
    if sec in ('tense', 'creep', 'reveal', 'faint'):
        place(music, I.pad([m2f(n) for n in ch], BAR, vel=(0.28 if sec in ('tense', 'creep') else 0.18) * vel, r=R, att=0.5, rel=0.9, warm=700 if sec != 'reveal' else 1100), t)
    for k in range(8):  # pizzicato walk: bass on 1 and 3, off-beat chord plucks (the "tiptoe")
        tb = t + k * E8
        if section_of(tb) in ('silence', 'end') or tb >= DUR - 0.3: break
        if sec in ('tense', 'creep') and k % 2: continue
        if k % 4 == 0: place(music, pan(I.pluck(m2f(ch[0]), vel=0.7 * vel, r=R, dur=0.5, bright=0.25), -0.1), tb)
        elif k % 2 == 1 and sec not in ('reveal',): place(music, pan(I.pluck(m2f(ch[1 + (k // 2) % 3] + 12), vel=0.42 * vel, r=R, dur=0.3, bright=0.45), 0.25), tb)
        elif sec == 'strut' and k % 4 == 2: place(music, pan(I.pluck(m2f(ch[0] + 7), vel=0.6 * vel, r=R, dur=0.4, bright=0.35), -0.1), tb)
    nbox = {'hook': 4, 'sneak': 2, 'clues': 4, 'tense': 2, 'faint': 2, 'yousee': 4, 'reveal': 4, 'strut': 4, 'creep': 4}[sec]
    mel = WARM if sec in ('reveal', 'yousee', 'strut') else BOX
    for k in range(nbox):
        tm = t + k * BAR / nbox
        if section_of(tm) in ('silence', 'end') or tm >= DUR - 0.5: break
        note = m2f(mel[(b * 4 + k) % 16])
        if sec in ('yousee', 'strut'): place(music, pan(I.glock(note, vel=0.35 * vel, r=R, dur=1.0), 0.2), tm)
        else: place(music, pan(I.musicbox(note * (2 if sec != 'reveal' else 1), vel=0.42 * vel, r=R, dur=1.8), 0.2), tm)
    if sec in ('tense', 'creep') and b % 2 == 0: place(music, I.timpani(m2f(ch[0] - 12), vel=0.3 * vel, r=R), t)
    t += BAR; b += 1
# stinger on the white flash after the hook
for i, n in enumerate([57, 60, 63, 66]): place(music, pan(I.brass(m2f(n), 0.45, vel=0.55, r=R, kind='horn'), -0.3 + 0.2 * i), fr(F['hookEnd']))
place(music, I.cymbal(0.45, R, dur=1.6), fr(F['hookEnd']))
# hard stop on "Luckily" (a beat of nothing), then the faint section resumes
k0, k1 = ns(T(17) - 0.03), ns(T(18) - 0.05); music[:, k0:k1] *= 0.15
# final music-box button on "casserole"
for i, n in enumerate([81, 84, 88, 93]): place(music, pan(I.musicbox(m2f(n), 0.55, R, dur=2.4), -0.3 + 0.2 * i), T(31, 3) + 0.25 + i * 0.1)
music = convolve_st(music, make_ir(1.6, 5)) * 0.3 + music
music[:, ns(SIL0):ns(SIL1)] *= 0.0
k0 = ns(SIL0); music[:, max(0, k0 - ns(0.08)):k0] *= np.linspace(1, 0, min(k0, ns(0.08)))
fade = ns(0.8); music[:, -fade:] *= np.linspace(1, 0, fade)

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
def tick(f0=3500): return modal(0.06, [(f0, 1, 0.01)]) * 0.4
def murmur(d, seed=9, g=0.06): r = rng(seed); return fades(lp(bp(r.standard_normal(ns(d)), 250, 900), 900) * g, 0.3, 0.4)
def cheer(d, seed=11): r = rng(seed); return fades(bp(r.standard_normal(ns(d)), 400, 3200) * 0.09 * (1 + 0.3 * np.sin(np.linspace(0, 9, ns(d)))), 0.25, 0.6)
def grind(d=1.0, seed=3):  # the grinding wheel: rasp + sparks
    r = rng(seed); n = ns(d); x = bp(r.standard_normal(n), 2500, 8000) * (0.5 + 0.5 * np.abs(np.sin(np.linspace(0, d * 6 * np.pi, n)))) * 0.12
    return fades(x + hp(r.standard_normal(n) * (r.random(n) > 0.995), 4000) * 0.3, 0.05, 0.2)
def dig(seed=4):  # a shovel into dirt
    r = rng(seed); x = lp(r.standard_normal(ns(0.25)), 1200) * np.exp(-np.arange(ns(0.25)) / ns(0.05)) * 0.5
    return x + np.pad(thud(110, 0.2, 0.4), (0, max(0, len(x) - ns(0.2))))[:len(x)]
def rattle(d=1.5, seed=5):  # door + locks jiggling
    r = rng(seed); x = np.zeros(ns(d))
    for i in range(int(d * 22)): k = int(r.random() * (len(x) - ns(0.08))); y = modal(0.08, [(1800 + 1500 * r.random(), 1, 0.012), (4200, 0.4, 0.006)]) * 0.5; x[k:k + len(y)] += y
    return x + lp(r.standard_normal(len(x)), 200) * 0.15
def clink(seed=0): r = rng(seed); return modal(0.5, [(2600 + 900 * r.random(), 1, 0.12), (5900, 0.4, 0.05), (8100, 0.2, 0.03)]) * 0.35
def slam(seed=0): r = rng(seed); return thud(65, 0.5, 1.0) + np.pad(hp(r.standard_normal(ns(0.08)), 600) * 0.4 * np.exp(-np.arange(ns(0.08)) / ns(0.015)), (0, ns(0.42)))
def snake_rattle(d=1.2, seed=8): r = rng(seed); n = ns(d); x = hp(r.standard_normal(n), 3500) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 45 * np.arange(n) / SR))) * 0.12; return fades(x, 0.05, 0.3)
def creak(d=0.6): n = ns(d); tt = np.arange(n) / SR; f = 180 + 90 * np.sin(2 * np.pi * 1.3 * tt); return fades(bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.08, 150, 1800), 0.05, 0.15)

for s in shots[1:]:
    a = fr(s['a'])
    if SIL0 - 0.3 <= a <= SIL1 + 0.1: continue
    if s['set'] != shots[s['id'] - 1]['set']: place(sfx, pan(whoosh(0.4, seed=s['id']), 0.3 if s['id'] % 2 else -0.3), a - 0.18, 0.4)
# hook: picnic murmur, knives drawn, a thud on "killer"
place(sfx, murmur(fr(SHOT_A[1]), 3, 0.05), 0.0, 0.6)
for i in range(4): place(sfx, clink(i), 0.25 + i * 0.12, 0.35)
place(sfx, thud(55, 0.6, 0.9), fr(F['killer']), 0.7)
# baker grinding (sparks), Okafor digging, the mailman jump scare
place(sfx, grind(fr(SHOT_A[2] - SHOT_A[1]), 3), fr(SHOT_A[1]), 0.7)
for k in range(int((T(2, 11) - fr(SHOT_A[2])) / 0.7)): place(sfx, dig(10 + k), fr(SHOT_A[2]) + 0.2 + k * 0.7, 0.6)
place(sfx, sparkle(2, 96), T(2, 11), 0.3)
place(sfx, thud(80, 0.4, 1.0), fr(F['already']) + 1 / FPS, 0.8); place(sfx, boing(), fr(F['already']) + 0.05, 0.5)
# locks, the plan sparkle, butter-knife wobble, the bored mirror
place(sfx, rattle(fr(SHOT_A[5]) - fr(F['checked']), 5), fr(F['checked']), 0.8)
place(sfx, sparkle(4, 98), fr(F['plan']), 0.4); place(sfx, creak(0.5), fr(SHOT_A[5]) + 0.1, 0.5)
place(sfx, boing() * 0.7, fr(F['butter']), 0.4)
place(sfx, pop(700), fr(F['bored']), 0.3)
# street: doors pop open, the casserole lands, the party, the kids scatter, "Wait."
for i in range(6): place(sfx, creak(0.35), fr(SHOT_A[10]) + 0.2 + i * 0.1, 0.3)
place(sfx, pop(900), fr(F['notOne']), 0.5)
place(sfx, thud(140, 0.25, 0.7), fr(F['casserole']), 0.6); place(sfx, sparkle(6, 93), fr(F['casserole']) + 0.05, 0.35)
place(sfx, cheer(fr(SHOT_A[13] - SHOT_A[12]), 13), fr(SHOT_A[12]), 0.8); place(sfx, pop(1400), fr(F['years']), 0.4)
for i in range(3): place(sfx, pan(whoosh(0.3, 40 + i, 600, 3000), 0.5), fr(F['seeMe']) - 0.9 + i * 0.3, 0.45)
place(sfx, thud(90, 0.3, 0.8), fr(F['wait']), 0.6)
# picnic: murmur, 400 knives up (clinks), salt, knives slowly down, faint thuds
place(sfx, murmur(fr(SHOT_A[17] - SHOT_A[15]), 21, 0.06), fr(SHOT_A[15]), 0.7)
for i in range(8): place(sfx, clink(30 + i), fr(F['fourH']) + i * 0.04, 0.3)
place(sfx, tick(1200), fr(F['salt']), 0.5)
for i in range(14): place(sfx, clink(50 + i) * 0.7, fr(F['down']) + 0.3 + i * 0.07, 0.25)
for i in range(12): place(sfx, thud(70 + (i % 3) * 10, 0.4, 0.7), fr(F['fainted'] - 22 + i * 3 + 8), 0.45)
place(sfx, boing(), fr(F['please']) - 0.2, 0.0)
# snakes: rattles, then a wrestle thump
place(sfx, snake_rattle(1.4, 8), fr(SHOT_A[21]) + 0.3, 0.6); place(sfx, snake_rattle(1.0, 9), fr(F['fight']), 0.6)
place(sfx, thud(75, 0.5, 0.9), fr(F['wrestle']), 0.8); place(sfx, whoosh(0.5, 61, 200, 1500), fr(F['wrestle']) - 0.1, 0.5)
place(sfx, boing(), fr(F['mine']), 0.4)
# reveal replays, the strut, the new family, the slams
place(sfx, pop(800), fr(F['peace']), 0.4); for_ = None
place(sfx, sparkle(70, 100), fr(F['knife28']), 0.45)
place(sfx, sparkle(71, 89) * 0.6, fr(F['waved']), 0.3)
for i in range(8): place(sfx, slam(80 + i), fr(F['locked'] - 30 + i * 6), 0.6)
place(sfx, tick(900), T(31, 3) + 0.1, 0.3)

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
