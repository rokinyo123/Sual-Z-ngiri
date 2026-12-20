"""Sound design for a chapter: synthesized SFX (no third-party audio) + soft room bed, ducked under the voice.
usage: python3 tools/sound.py fesiller/fesilN.json <duration>  ->  public/mix.m4a"""
import json, sys, subprocess, numpy as np, soundfile as sf
SR = 48000; cfg = json.load(open(sys.argv[1])); DUR = float(sys.argv[2]); N = int(DUR * SR)
rng = np.random.default_rng(7)
def tt(d): return np.arange(int(d * SR)) / SR
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
def nz(d): return rng.standard_normal(int(d * SR))
def norm(x, pk=1.0): return x / (np.abs(x).max() + 1e-9) * pk
def fade(x, a=0.01, r=0.05):
    A, R = int(a * SR), int(r * SR); x = x.copy(); x[:A] *= np.linspace(0, 1, A); x[-R:] *= np.linspace(1, 0, R); return x
def bell(f0, d=2.5, dec=1.6):
    t = tt(d); parts = [(1, 1), (2.76, .5), (5.4, .25), (8.9, .12)]
    return norm(sum(a * np.sin(2 * np.pi * f0 * m * t) * np.exp(-t * dec * (1 + m * .35)) for m, a in parts))
def shimmer(d=1.6):
    x = np.zeros(int(d * SR))
    for _ in range(6):
        b = bell(rng.uniform(1800, 3200), 1.0, 4); o = int(rng.uniform(0, .5) * SR); n = min(len(b), len(x) - o); x[o:o + n] += b[:n] * rng.uniform(.3, .8)
    return norm(x)
def scatter(gen, k, d, spread):
    x = np.zeros(int(d * SR))
    for _ in range(k):
        b = gen(); o = int(rng.uniform(0, spread) * SR); n = min(len(b), len(x) - o); x[o:o + n] += b[:n] * rng.uniform(.4, 1)
    return norm(x)
S = {
 'paper':   lambda: norm(bp(nz(.7), 1200, 7000) * np.convolve((rng.random(int(.7*SR)) < .003).astype(float), np.exp(-np.arange(500)/90), 'same') + .15*bp(nz(.7),1500,6000)*np.sin(np.pi*tt(.7)/.7)),
 'ink':     lambda: norm(bp(nz(.9), 2500, 9000) * (0.5 + 0.5 * np.sin(2*np.pi*9*tt(.9))) * np.sin(np.pi*tt(.9)/.9)),
 'scratch': lambda: norm(bp(nz(.45), 1800, 8000) * np.sin(np.pi*tt(.45)/.45)**.5),
 'whoosh':  lambda: norm(bp(nz(1.0), 250, 3500) * np.sin(np.pi*tt(1.0)/1.0)**2),
 'swish':   lambda: norm(bp(nz(.6), 600, 6000) * np.sin(np.pi*tt(.6)/.6)**2),
 'inkblot': lambda: norm(np.sin(2*np.pi*70*tt(.8))*np.exp(-tt(.8)*6) + .6*bp(nz(.8),200,1800)*np.exp(-tt(.8)*5)),
 'boom':    lambda: norm(np.sin(2*np.pi*46*tt(2.2))*np.exp(-tt(2.2)*1.8) + .3*bp(nz(2.2),30,180)*np.exp(-tt(2.2)*3)),
 'shimmer': lambda: shimmer(),
 'tick':    lambda: norm(bp(nz(.08), 800, 4000) * np.exp(-tt(.08)*60) + np.sin(2*np.pi*900*tt(.08))*np.exp(-tt(.08)*70)),
 'chime':   lambda: bell(rng.choice([784, 880, 988, 1175]), 2.0, 2.2),
 'metal':   lambda: norm(bell(310, 1.5, 3) + .4*bp(nz(1.5),2000,8000)*np.exp(-tt(1.5)*9)),
 'drum':    lambda: norm(np.sin(2*np.pi*(90*np.exp(-tt(.8)*3)+55)*tt(.8))*np.exp(-tt(.8)*5)),
 'sword':   lambda: norm(bp(nz(1.4), 3000, 10000)*np.exp(-tt(1.4)*4)*np.minimum(1,tt(1.4)*30) + .5*bell(2400, 1.4, 2.5)),
 'coins':   lambda: scatter(lambda: bell(rng.uniform(2500, 4200), .5, 9), 7, .9, .45),
 'door':    lambda: norm(bp(nz(1.6),120,900)*(0.6+0.4*np.sin(2*np.pi*13*tt(1.6)))*np.sin(np.pi*tt(1.6)/1.6) + 0.8*np.pad(np.sin(2*np.pi*60*tt(.6))*np.exp(-tt(.6)*7),(int(1.2*SR),0))[:int(1.6*SR)]),
 'stamp':   lambda: norm(np.sin(2*np.pi*80*tt(.7))*np.exp(-tt(.7)*9) + .7*bp(nz(.7),300,2500)*np.exp(-tt(.7)*14)),
}
DB = {'paper': -24, 'ink': -27, 'scratch': -22, 'whoosh': -24, 'swish': -26, 'inkblot': -20, 'boom': -15, 'shimmer': -28, 'tick': -28,
      'chime': -26, 'metal': -21, 'drum': -19, 'sword': -21, 'coins': -23, 'door': -20, 'stamp': -15}
out = np.zeros(N)
def put(x, at, db):
    s = int(at * SR); e = min(N, s + len(x)); out[s:e] += fade(x)[:e - s] * 10 ** (db / 20)
for ev in cfg['sfx']:
    name, at = ev[0], ev[1]
    if name == 'windNight':
        d = ev[2]; w = bp(nz(d), 100, 900) * (0.6 + 0.4 * np.sin(2*np.pi*.21*tt(d) + 1)); put(norm(w) * np.minimum(1, np.minimum(tt(d), d - tt(d)) / 1.2), at, -31)
    elif name == 'bells':
        d = ev[2]
        for k in range(int(d / 0.55)):
            put(bell(rng.choice([1320, 1480, 1660, 1760]) * rng.uniform(.98, 1.02), 1.8, 2.6) * (0.5 + 0.5 * np.sin(np.pi * k / (d / .55))), at + k * .55 + rng.uniform(-.06, .06), -30)
    elif name == 'candle':
        d = ev[2]; c = np.zeros(int(d * SR))
        for _ in range(int(d * 9)):
            s = int(rng.random() * (len(c) - 600)); c[s:s+600] += bp(rng.standard_normal(600), 1500, 7000) * np.exp(-np.arange(600)/80) * rng.uniform(.2, 1)
        put(norm(c) * np.minimum(1, np.minimum(tt(d), d - tt(d)) / .8), at, -32)
    else:
        put(S[name](), at, DB[name])
# soft room bed (very low, filtered noise + 55 Hz hum-free drone)
bed = bp(nz(DUR), 60, 500); put(norm(bed) * np.minimum(1, np.minimum(tt(DUR), DUR - tt(DUR)) / 2), 0, -40)
v, _ = sf.read('public/voice.wav'); v = v if v.ndim == 1 else v[:, 0]; v = np.pad(v, (0, max(0, N - len(v))))[:N]
hop = 480; r = np.sqrt(np.convolve(v**2, np.ones(1920)/1920, 'same'))[::hop]; g = []; s_ = 0
for x in (r > 0.01).astype(float): s_ = s_ + (x - s_) * (0.5 if x > s_ else 0.04); g.append(s_)
duck = np.interp(np.arange(N), np.arange(len(g)) * hop, 1 - 0.5 * np.array(g))
mix = v + out * duck; e = np.ones(N); R = int(1.0 * SR); e[-R:] = np.linspace(1, 0, R); mix *= e
sf.write('public/mix.wav', np.stack([mix, mix], 1), SR, subtype='PCM_24')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'public/mix.wav', '-af', 'alimiter=limit=0.89:attack=2:release=60:level=0', '-c:a', 'aac', '-b:a', '256k', 'public/mix.m4a'], check=True)
print('public/mix.m4a', round(DUR, 2))
