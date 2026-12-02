# Sound for "A Thousand Rupiah That Doubles" (skill step 8): event table from the locked picture (events.json),
# synthesized SFX, an original bouncy score (C major, 112 bpm, glock + pizzicato + pad + brushes) that climbs one step
# per "day" beat, stops dead on "wake up", turns sparse for the explanation and resolves warm on "today".
# Mix like the template: voice unchanged, music ducked -3 dB under speech (keyed from words.json) sitting ~10 LU
# under the voice ("+3 dB music" standard), SFX -6 dB, master to -15 LUFS, limiter ceiling -1.2 dBTP, 48 kHz stereo.
import json, numpy as np
from scipy import signal
from dsp import SR, ns, st, rng, pan, place, fades, dbg, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav, lp, hp, modal
import instruments as I

E = json.load(open('/home/claude/seribu-short/events.json'))
WD = json.load(open('/home/claude/seribu-short/voice/words.json'))
FPS = 30; DUR = E['TOTAL'] / FPS; N = ns(DUR)
fr = lambda f: f / FPS
SH = {s['id']: (fr(s['a']), fr(s['b'])) for s in E['shots']}
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------------- music
BPM = 112; Q = 60 / BPM; BAR = 4 * Q
music = np.zeros((2, N))
R = rng(7)
PROG = {'C': [48, 52, 55, 60], 'Am': [45, 52, 57, 60], 'F': [41, 48, 53, 57], 'G': [43, 50, 55, 59], 'Dm': [50, 53, 57, 62], 'Em': [40, 47, 52, 55]}
MEL = [72, 74, 76, 79, 76, 74, 72, 67, 69, 72, 74, 76, 74, 72, 69, 67]
wake = fr(E['wake'])
expl0, expl1 = SH[13][0], SH[17][0]  # luckily .. "which means"
def section_of(t):
    if t < SH[2][0]: return 'hook'
    if t < SH[11][0]: return 'montage'
    if t < wake: return 'peak'
    if t < wake + 0.9: return 'stop'
    if t < expl1: return 'explain'
    return 'end'
t = 0.0; b = 0
while t < DUR - 0.5:
    sec = section_of(t)
    if sec == 'stop': t += Q; continue
    prog = ['C', 'Am', 'F', 'G'] if sec in ('hook', 'montage', 'peak', 'end') else ['Dm', 'G', 'Em', 'Am']
    ch = PROG[prog[b % 4]]
    # montage climbs a semitone every 2 bars (the money doubling), capped at +5
    up = 0 if sec != 'montage' else min(5, int((t - SH[2][0]) / (2 * BAR)))
    if sec == 'peak': up = 5
    vel = {'hook': 0.55, 'montage': 0.6, 'peak': 0.8, 'explain': 0.38, 'end': 0.55}[sec]
    place(music, I.pad([m2f(n + up) for n in ch], BAR, vel=0.22 * vel, r=R, att=0.3, rel=0.6), t)
    for k in range(4):
        tb = t + k * Q
        if section_of(tb) == 'stop': break
        place(music, pan(I.pluck(m2f(ch[0] - 12 + up), vel=0.75 * vel, r=R, dur=0.5), -0.2), tb)
        if sec != 'explain':
            place(music, pan(I.brush(0.35 * vel, R, swish=(k % 2 == 1)), 0.3), tb)
            place(music, pan(I.pluck(m2f(ch[1 + k % 3] + up), vel=0.45 * vel, r=R, dur=0.35, bright=0.7), 0.25), tb + Q / 2)
    nmel = 8 if sec != 'explain' else 3
    for k in range(nmel):
        if sec == 'explain' and k % 2: continue
        tm = t + k * BAR / nmel
        if section_of(tm) == 'stop': break
        place(music, pan(I.glock(m2f(MEL[(b * 8 + k) % 16] + up), vel=0.5 * vel, r=R, dur=1.2), 0.15), tm)
    t += BAR; b += 1
# peak hit + final resolve
place(music, I.cymbal(0.7, R, dur=2.6), fr(E['trillion']))
place(music, I.timpani(m2f(36 + 5), 0.9, R), fr(E['trillion']))
for i, n in enumerate([72, 76, 79, 84]): place(music, pan(I.glock(m2f(n), 0.6, R, dur=2.4), -0.3 + 0.2 * i), fr(E['today']) + i * 0.09)
place(music, I.pad([m2f(n) for n in PROG['C']], 2.6, vel=0.25, r=R, att=0.1, rel=1.2), fr(E['today']))
music = convolve_st(music, make_ir(1.1, 3)) * 0.18 + music
fade = ns(1.0); music[:, -fade:] *= np.linspace(1, 0, fade)

# ---------------- sfx
sfx = np.zeros((2, N))
def whoosh(d=0.32, seed=1):
    r = rng(seed); x = lp(hp(r.standard_normal(ns(d)), 300), 3000); e = np.sin(np.linspace(0, np.pi, len(x))) ** 2
    return x * e * 0.5
def thud(): return modal(0.6, [(62, 1.0, 0.18), (95, 0.5, 0.09), (140, 0.25, 0.05)]) * 1.2
def clink(f=2400): return modal(0.6, [(f, 1, 0.12), (f * 2.7, 0.4, 0.05), (f * 4.1, 0.2, 0.03)])
def rustle(d, seed): r = rng(seed); x = hp(r.standard_normal(ns(d)), 2500) * (0.5 + 0.5 * np.abs(np.sin(np.arange(ns(d)) / SR * 37))); return fades(x * 0.18, 0.02, 0.2)
def scratch():
    n = ns(0.45); tt_ = np.arange(n) / SR; f = 900 * np.exp(-tt_ * 6) + 150; r = rng(9)
    return fades(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 + hp(r.standard_normal(n), 1500) * 0.25 * np.exp(-tt_ * 4), 0.002, 0.05)
def horn():
    n = ns(0.5); tt_ = np.arange(n) / SR; x = np.sign(np.sin(2 * np.pi * 400 * tt_)) * 0.3 + np.sign(np.sin(2 * np.pi * 500 * tt_)) * 0.3
    return fades(lp(x, 2500) * np.where(tt_ < 0.18, 1, np.where(tt_ > 0.26, 1, 0)), 0.005, 0.03)
def flick(seed): r = rng(seed); x = hp(r.standard_normal(ns(0.06)), 2000) * np.exp(-np.arange(ns(0.06)) / SR / 0.012); return x * 0.5
def step(seed): return modal(0.15, [(180 + seed % 5 * 10, 1, 0.03), (420, 0.4, 0.015)]) * 0.6
def sparkle(seed=0):
    out = np.zeros(ns(0.7))
    for i, n in enumerate([96, 100, 103]): y = I.glock(m2f(n), 0.35, rng(seed + i), dur=0.6); s = ns(i * 0.05); out[s:s + len(y)] += y[:len(out) - s]
    return out
for s in E['shots'][1:]: place(sfx, pan(whoosh(seed=s['id']), 0.3 if s['id'] % 2 else -0.3), fr(s['a']) - 0.16, 0.6)
place(sfx, sparkle(1), fr(E['FLASH_AT']), 0.6)
place(sfx, clink(2600), fr(E['coin']), 0.5)
place(sfx, clink(1900), fr(E['tahu']), 0.4)
place(sfx, sparkle(3), fr(E['egg']), 0.35)
place(sfx, pan(clink(900) * 0.5, 0.3), fr(E['still']), 0.4)
place(sfx, thud(), fr(E['are']), 0.8); place(sfx, rustle(2.0, 4), fr(E['are']) + 0.1, 1.0)
place(sfx, sparkle(5), fr(E['sixteen']) + 0.2, 0.4); place(sfx, clink(3000), fr(E['cash']), 0.4)
place(sfx, horn(), fr(E['nineteen']) + 0.4, 0.35)
place(sfx, rustle(3.0, 6), SH[10][0], 1.0)
place(sfx, thud(), fr(E['trillion']), 1.0); place(sfx, rustle(3.0, 7), fr(E['trillion']), 1.2)
place(sfx, scratch(), fr(E['wake']) - 0.05, 0.9)
place(sfx, sparkle(8), fr(E['double']), 0.4)
for i in range(10): place(sfx, pan(flick(20 + i), (-1) ** i * 0.4), SH[14][0] + 0.25 + i * 0.22, 0.5)
for i in range(int((SH[15][1] - SH[15][0]) / (7 / FPS))): place(sfx, pan(step(i), (-1) ** i * 0.15), SH[15][0] + i * 7 / FPS, 0.35)
place(sfx, clink(2200), fr(E['today']), 0.7); place(sfx, clink(1500), fr(E['today']) + 0.18, 0.4); place(sfx, sparkle(9), fr(E['today']) + 0.3, 0.5)

# ---------------- voice + mix
v, _sr = read_wav('/home/claude/seribu-short/voice/voice48.wav'); v = st(v)[:, :N]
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
music *= dbg((Lv - 10.0) - Lm)          # music ~10 LU under the voice ("+3 dB" bed standard)
sfx *= dbg((Lv - 10.0 - 6.0) - Ls + 6)  # SFX stem sits 6 dB under the music bed peak level, transients poke out
mix = v + music + sfx
G = -15.0 - integrated(mix); mix *= dbg(G)
from scipy import ndimage
for it in range(3):  # look-ahead peak limiter, ceiling -1.2 dBTP (4x oversampled peak detection)
    up = np.abs(signal.resample_poly(mix, 4, 1, axis=-1)).max(0)[::4][:mix.shape[1]]
    g = np.minimum(1, dbg(-1.4) / (up + 1e-9))
    g = ndimage.minimum_filter1d(g, ns(0.004))
    k2 = np.exp(-np.arange(ns(0.08)) / ns(0.02)); k2 /= k2.sum()
    g = np.minimum(g, np.convolve(g, np.ones(ns(0.004)) / ns(0.004), 'same'))
    mix *= g
    print('limiter pass', it, 'max GR dB', round(-20 * np.log10(g.min()), 2), 'TP', round(true_peak(mix), 2))
write_wav('/home/claude/seribu-short/audio/mix.wav', mix)
write_wav('/home/claude/seribu-short/audio/stem_music.wav', music * dbg(G)); write_wav('/home/claude/seribu-short/audio/stem_sfx.wav', sfx * dbg(G))
print(f"mix {integrated(mix):.2f} LUFS, TP {true_peak(mix):.2f} dBTP, voice {integrated(v * dbg(G)):.2f}, music {integrated(music * dbg(G)):.2f}, sfx {integrated(sfx * dbg(G)):.2f}, dur {mix.shape[1] / SR:.3f}s")
