"""Synthesise a real-book page-turn sound -> public/vereq.mp3 (used only if you have no vereq.mp3 of your own).
Shape (1.2 s, matches PageTurn): lift + crackle (0-0.25 s), airy swish peaking mid-turn, soft paper slap when the leaf lands (~1.0 s)."""
import numpy as np, subprocess, wave, os, sys
SR = 44100; T = 1.25; n = int(SR * T); t = np.arange(n) / SR
rng = np.random.default_rng(7)
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))
def env(c, w):  # gaussian envelope
    return np.exp(-0.5 * ((t - c) / w) ** 2)
out = np.zeros(n)
# 1) paper lift: dry crackles
crack = np.zeros(n)
for _ in range(70):
    p = rng.uniform(0.02, 0.32); i = int(p * SR); L = int(rng.uniform(0.002, 0.008) * SR)
    crack[i:i + L] += rng.normal(0, 1, L) * np.hanning(L) * rng.uniform(0.3, 1.0) * np.exp(-p * 4)
out += bp(crack, 1800, 9000) * 0.55
# 2) swish of air under the leaf
sw = bp(rng.normal(0, 1, n), 500, 5000) * (env(0.55, 0.17) ** 1.2)
sw += bp(rng.normal(0, 1, n), 2500, 9000) * env(0.5, 0.12) * 0.4
out += sw * 0.42
# 3) soft slap when the page lies down
land = 1.0
slap = bp(rng.normal(0, 1, n), 150, 2500) * np.exp(-np.clip(t - land, 0, None) * 38) * (t >= land - 0.004)
out += slap * 0.7 + np.sin(2 * np.pi * 95 * (t - land)) * np.exp(-np.clip(t - land, 0, None) * 30) * (t >= land) * 0.18
# 4) tiny settle crackle
for _ in range(14):
    p = rng.uniform(land + 0.01, land + 0.18); i = int(p * SR); L = int(0.003 * SR)
    if i + L < n: out[i:i + L] += rng.normal(0, 0.25, L) * np.hanning(L)
out *= np.minimum(1, t / 0.01) * np.minimum(1, (T - t) / 0.05)
out = out / np.abs(out).max() * 0.7
dst = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'public', 'vereq.mp3')
tmp = dst + '.wav'
with wave.open(tmp, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-b:a', '192k', dst], check=True); os.remove(tmp)
print('vereq ->', dst)
