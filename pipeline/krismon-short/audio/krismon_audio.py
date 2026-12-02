# Sound for "Same Money, Smaller" (skill step 8): event table from the locked picture (events.json),
# synthesized SFX, an original bouncy score (C major, 112 bpm, glock + pizzicato + pad + brushes) that climbs one step
# per "day" beat, stops dead on "wake up", turns sparse for the explanation and resolves warm on "today".
# Mix like the template: voice unchanged, music ducked -3 dB under speech (keyed from words.json) sitting ~10 LU
# under the voice ("+3 dB music" standard), SFX -6 dB, master to -15 LUFS, limiter ceiling -1.2 dBTP, 48 kHz stereo.
import json, numpy as np
from scipy import signal
from dsp import SR, ns, st, rng, pan, place, fades, dbg, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav, lp, hp, modal
import instruments as I

E = json.load(open('/home/claude/krismon-short/events.json'))
WD = json.load(open('/home/claude/krismon-short/voice/words.json'))
FPS = 30; DUR = E['TOTAL'] / FPS; N = ns(DUR)
fr = lambda f: f / FPS
SH = {s['id']: (fr(s['a']), fr(s['b'])) for s in E['shots']}
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------------- music: 1997 bright C major -> crisis A minor that sinks a semitone per board change ->
# sparse explanation -> reflective "today" -> warm end. 100 bpm, glock + pizzicato + pad + brushes (template kit).
BPM = 100; Q = 60 / BPM; BAR = 4 * Q
music = np.zeros((2, N)); R = rng(11)
PROG = {'C': [48, 52, 55, 60], 'Am': [45, 52, 57, 60], 'F': [41, 48, 53, 57], 'G': [43, 50, 55, 59], 'Dm': [50, 53, 57, 62], 'Em': [40, 47, 52, 55], 'E': [40, 47, 52, 56]}
MEL = [72, 74, 76, 79, 76, 74, 72, 67, 69, 72, 74, 76, 74, 72, 69, 67]
MELm = [69, 72, 71, 69, 68, 69, 64, 64, 65, 69, 68, 64, 65, 64, 62, 64]
F_ = E['F']
def section_of(t):
    if t < fr(F_['forty']): return 'hook'
    if t < SH[2][0]: return 'drop'
    if t < SH[5][0]: return 'bright'
    if t < SH[9][0]: return 'crisis'
    if t < SH[11][0]: return 'warung'
    if t < SH[14][0]: return 'explain'
    if t < SH[16][0]: return 'today'
    return 'end'
t = 0.0; b = 0
while t < DUR - 0.5:
    sec = section_of(t)
    if sec == 'drop': t += Q; continue
    minor = sec in ('crisis', 'explain', 'today')
    prog = ['C', 'Am', 'F', 'G'] if not minor else (['Am', 'Dm', 'E', 'Am'] if sec != 'today' else ['Am', 'F', 'C', 'E'])
    ch = PROG[prog[b % 4]]
    dn = 0
    if sec == 'crisis': dn = -(1 if t >= fr(F_['ten']) else 0) - (1 if t >= fr(F_['sixteen']) else 0)
    vel = {'hook': 0.55, 'bright': 0.6, 'crisis': 0.62, 'warung': 0.5, 'explain': 0.4, 'today': 0.42, 'end': 0.5}[sec]
    place(music, I.pad([m2f(n + dn) for n in ch], BAR, vel=0.22 * vel, r=R, att=0.3, rel=0.6), t)
    for k in range(4):
        tb = t + k * Q
        if section_of(tb) == 'drop': break
        place(music, pan(I.pluck(m2f(ch[0] - 12 + dn), vel=0.75 * vel, r=R, dur=0.5), -0.2), tb)
        if sec in ('hook', 'bright', 'warung', 'crisis'):
            place(music, pan(I.brush(0.35 * vel, R, swish=(k % 2 == 1)), 0.3), tb)
            place(music, pan(I.pluck(m2f(ch[1 + k % 3] + dn), vel=0.45 * vel, r=R, dur=0.35, bright=0.7), 0.25), tb + Q / 2)
    nmel = 8 if sec in ('hook', 'bright', 'warung', 'end') else 4
    mel = MELm if minor else MEL
    for k in range(nmel):
        tm = t + k * BAR / nmel
        if section_of(tm) == 'drop': break
        place(music, pan(I.glock(m2f(mel[(b * 8 + k) % 16] + dn), vel=0.5 * vel, r=R, dur=1.2), 0.15), tm)
    t += BAR; b += 1
for kf in E['KICKS']: place(music, I.timpani(m2f(33), 0.8, R), fr(kf))
place(music, I.cymbal(0.5, R, dur=2.0), fr(F_['collapses']))
for i, n in enumerate([72, 76, 79, 84]): place(music, pan(I.glock(m2f(n), 0.5, R, dur=2.4), -0.3 + 0.2 * i), fr(F_['thirty']) + i * 0.09)
music = convolve_st(music, make_ir(1.1, 3)) * 0.18 + music
fade = ns(1.2); music[:, -fade:] *= np.linspace(1, 0, fade)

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
place(sfx, rustle(1.6, 3), fr(F_['forty']), 0.9); place(sfx, scratch(), fr(F_['forty']) - 0.03, 0.6)
place(sfx, rustle(0.8, 4), fr(F_['saved']) + 0.2, 0.6); place(sfx, sparkle(2), fr(F_['saved']) + 0.3, 0.35)
place(sfx, sparkle(3), fr(F_['exactly']) + 0.1, 0.45)
place(sfx, thud(), fr(F_['collapses']), 1.0)
for key in ('jan', 'jun'):
    for i in range(8): place(sfx, pan(flick(30 + i + len(key)), (-1) ** i * 0.4), fr(F_[key]) + 0.05 + i * 0.11, 0.5)
for key in ('ten', 'sixteen', 'eighteen'):
    for i in range(5): place(sfx, pan(flick(50 + i), 0.1), fr(F_[key]) + i * 0.035, 0.7)
    place(sfx, clink(1800), fr(F_[key]) + 0.2, 0.4)
place(sfx, thud(), fr(F_['ten']), 0.7); place(sfx, thud(), fr(F_['sixteen']), 0.9)
place(sfx, scratch(), fr(F_['two']), 0.5)
place(sfx, modal(0.5, [(700, 1, 0.08), (1400, 0.5, 0.05)]) * 0.8, fr(F_['smaller']), 0.7)
place(sfx, clink(1900), fr(F_['takes']), 0.4)
place(sfx, thud(), fr(F_['double']), 0.8); place(sfx, rustle(1.4, 5), fr(F_['double']) + 0.05, 0.8)
place(sfx, rustle(3.0, 6), SH[11][0], 1.0)
for i in range(int((SH[12][1] - SH[12][0]) / (5 / FPS))): place(sfx, pan(step(i), (-1) ** i * 0.3), SH[12][0] + i * 5 / FPS, 0.4)
place(sfx, thud(), fr(F_['once']), 0.9)
place(sfx, rustle(1.8, 7), fr(F_['price']), 0.8); place(sfx, thud(), fr(F_['worse']), 1.0)
place(sfx, scratch(), fr(F_['worst']), 0.5)
for i in range(int((fr(F_['thisTime']) - SH[15][0]) / (2.2 / FPS))): place(sfx, pan(step(i), (-1) ** i * 0.15), SH[15][0] + i * 2.2 / FPS, 0.3)
for i in range(int((SH[15][1] - fr(F_['thisTime'])) / (9 / FPS))): place(sfx, pan(step(i + 3), (-1) ** i * 0.15), fr(F_['thisTime']) + i * 9 / FPS, 0.35)
place(sfx, clink(2400), fr(F_['thirty']), 0.5); place(sfx, sparkle(9), fr(F_['thirty']) + 0.2, 0.4)

# ---------------- voice + mix
v, _sr = read_wav('/home/claude/krismon-short/voice/voice48.wav'); v = st(v)[:, :N]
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
write_wav('/home/claude/krismon-short/audio/mix.wav', mix)
write_wav('/home/claude/krismon-short/audio/stem_music.wav', music * dbg(G)); write_wav('/home/claude/krismon-short/audio/stem_sfx.wav', sfx * dbg(G))
print(f"mix {integrated(mix):.2f} LUFS, TP {true_peak(mix):.2f} dBTP, voice {integrated(v * dbg(G)):.2f}, music {integrated(music * dbg(G)):.2f}, sfx {integrated(sfx * dbg(G)):.2f}, dur {mix.shape[1] / SR:.3f}s")
