#!/usr/bin/env python3
"""Story sound bed -> public/sfx_bed.wav. All raw sounds: BigSoundBank (CC0, free for commercial use), fetched into sfx/ on demand.
usage: mix_sfx.py [end_seconds]. Scene ambiences/events are in sfx_scenes.py; the bed ducks under the narration."""
import numpy as np, subprocess, os, sys, urllib.request
from scipy.signal import butter, sosfilt
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); sys.path.insert(0, R + '/tools')
import sfx_scenes as S
SR = 44100; END = float(sys.argv[1]) if len(sys.argv) > 1 else 787.6; N = int(END * SR); bed = np.zeros((N, 2), np.float32); fol = bed.copy()
cache = {}
def cut(x, src): return x[int(min(src, max(0, len(x) / SR - 1.2) if len(x) > 2.4 * SR else 0) * SR):] if src * SR > len(x) - .3 * SR else x[int(src * SR):]   # start point past the end → play from what exists

def raw(i, rate=1.):
    f = f'{R}/sfx/{i}.mp3'
    if not os.path.exists(f):
        os.makedirs(R + '/sfx', exist_ok=True); subprocess.run(['curl', '-sSLf', '-m', '90', '-o', f, f'https://bigsoundbank.com/UPLOAD/mp3/{i}.mp3'], check=True)
    if (i, rate) not in cache:
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '2', '-ar', str(int(SR / rate)), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).reshape(-1, 2).copy()
        cache[(i, rate)] = x
    return cache[(i, rate)]
def filt(x, lo=None, hi=None):
    if lo: x = sosfilt(butter(2, lo, 'high', fs=SR, output='sos'), x, axis=0)
    if hi: x = sosfilt(butter(2, hi, 'low', fs=SR, output='sos'), x, axis=0)
    return x.astype(np.float32)
db = lambda d: 10 ** (d / 20)
def put(dst, x, t, pan=0.):
    a = int(t * SR)
    if a >= N: return
    if a < 0: x = x[-a:]; a = 0
    x = x[:N - a] * np.float32([min(1, 1 - pan), min(1, 1 + pan)]); dst[a:a + len(x)] += x
def one(i, t, pk, src=0., dur=None, rate=1., lo=None, hi=None, pan=0., fade=.03):       # foley hit, peak-normalised (dBFS)
    x = cut(raw(i, rate), src); x = x[:int(dur * SR)] if dur else x; x = filt(x, lo, hi); x = x / (abs(x).max() + 1e-6) * db(pk)
    k = min(int(fade * SR), len(x) // 2); w = np.linspace(0, 1, k)[:, None]; x = x.copy(); x[:k] *= w; x[-k:] *= w[::-1]; put(fol, x, t, pan)
def amb(i, t0, t1, rms, src=1., lo=None, hi=None, fi=.9, fo=.9, rate=1.):               # looped ambience, RMS-normalised
    x = filt(cut(raw(i, rate), src), lo, hi); n = int((t1 - t0) * SR); xf = int(min(.8, len(x) / SR / 3) * SR); out = x[:n].copy()
    while len(out) < n:
        w = np.linspace(0, 1, xf)[:, None]; out = np.concatenate([out[:-xf], out[-xf:] * np.sqrt(1 - w) + x[:xf] * np.sqrt(w), x[xf:]])[:max(n, len(out) + 1)]
    out = out[:n]; out *= db(rms) / (np.sqrt((out ** 2).mean()) + 1e-6); out = np.tanh(out / db(rms + 13)) * db(rms + 13)
    a, b = int(fi * SR), int(fo * SR); out[:a] *= np.linspace(0, 1, a)[:, None] ** 1.5; out[-b:] *= np.linspace(1, 0, b)[:, None] ** 1.5; put(bed, out, t0)
def ticks(t, dur, pk=-24):                                                                # year drum: brass clicks that slow down, then a clunk
    k = np.linspace(0, 1, 26); n = np.arange(int(.05 * SR)) / SR; r = np.random.default_rng(1)
    for j, u in enumerate(1 - (1 - k) ** .55):
        f = 1900 + 500 * r.random(); c = (np.sin(2 * np.pi * f * n) + .5 * np.sin(2 * np.pi * f * 2.7 * n)) * np.exp(-n * 190); put(fol, np.repeat((c * db(pk - 4 + 4 * k[j])).astype(np.float32)[:, None], 2, 1), t + u * dur, .25)
    one('1411', t + dur - .38, pk + 6, rate=.8, hi=1800)
S.build(one, amb, ticks)
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-t', str(END), '-i', R + '/public/ses.mpeg', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32); v = np.pad(v, (0, max(0, N - len(v))))[:N]
env = np.sqrt(np.convolve(v[::441] ** 2, np.ones(25) / 25, 'same')); g = 1 - .42 * np.clip(env / .05, 0, 1); g = np.convolve(np.pad(g, 20, 'edge'), np.ones(41) / 41, 'valid')
g = np.interp(np.arange(N), np.arange(len(g)) * 441, g)[:, None]                        # -4.7 dB under the voice, smooth
out = np.clip(1.4 * bed * g + 1.25 * fol * (1 - (1 - g) * .5), -.9, .9)
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', R + '/public/sfx_bed.wav'], stdin=subprocess.PIPE); p.communicate(out.astype(np.float32).tobytes())
for a in range(0, int(END), 4): print(a, f'{20*np.log10(np.sqrt((out[a*SR:(a+4)*SR]**2).mean())+1e-6):.0f}/{20*np.log10(np.sqrt((v[a*SR:(a+4)*SR]**2).mean())+1e-6):.0f}', end='  ')
