#!/usr/bin/env python3
"""living.py: turns ONE still picture into a living clip (no AI video): depth parallax +
local puppet warps (flags, cloth, horses, a writing hand), flowing clouds/dust, flames, smoke,
twinkling stars, a walking caravan, birds. Coordinates are fractions of the SOURCE picture.
usage: living.py sehife_02 [seconds]   -> public/live/sehife_02.mp4 (scenes in living_scenes.py)"""
import sys, os, subprocess, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from living_scenes import SCENES
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
W, H, FPS = 1440, 742, 30
rng = np.random.default_rng(7)
def noise(w, h, octs=((8, 1), (16, .5), (32, .25), (64, .12))):
    out = np.zeros((h, w), np.float32)
    for n, a in octs:
        g = rng.random((max(2, n * h // w), n)).astype(np.float32)
        g = np.pad(g, ((0, 1), (0, 1)), 'wrap')
        big = cv2.resize(g, (w + w // n, h + h // max(2, n * h // w)), interpolation=cv2.INTER_CUBIC)[:h, :w]
        out += a * big
    lo, hi = out.min(), out.max(); return (out - lo) / (hi - lo)
N = noise(1024, 1024)
def tile(ox, oy, sx=1., sy=1.):          # scrolled noise, frame-sized
    x = ((np.arange(W) * sx + ox) % 1024).astype(np.float32); y = ((np.arange(H) * sy + oy) % 1024).astype(np.float32)
    return cv2.remap(N, np.tile(x, (H, 1)), np.tile(y[:, None], (1, W)), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
class Scene:
    def __init__(s, name):
        s.c = c = SCENES.get(name, {}); im = cv2.imread(f'{ROOT}/public/{name}.jpg'); h, w = im.shape[:2]
        ch = int(w * H / W); s.y0 = int((h - ch) * c.get('crop', .5)); s.sw, s.sh, s.ch = w, h, ch
        s.im = cv2.resize(im[s.y0:s.y0 + ch], (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
        d = cv2.imread(f'{ROOT}/tools/depth/{name}.png', -1).astype(np.float32) / 65535
        d = cv2.resize(d, (w, h)); s.d = cv2.GaussianBlur(cv2.resize(d[s.y0:s.y0 + ch], (W, H)), (0, 0), 5)
        s.X, s.Y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
        s.R = {k: [(s.box(*r[:4], f=r[4] if len(r) > 4 else 12), r) for r in v] for k, v in c.get('regions', {}).items()}
        hsv = cv2.cvtColor((s.im * 255).astype(np.uint8), cv2.COLOR_BGR2HSV)
        if 'flags' in s.R:
            red = ((hsv[..., 1] > 105) & (hsv[..., 2] > 80)).astype(np.float32)
            red = cv2.GaussianBlur(cv2.dilate(red, np.ones((9, 9))), (0, 0), 4)
            s.R['flags'] = [(m * red, r) for m, r in s.R['flags']]
        s.pop = None
        if 'pop' in c:                                                 # figures that step out of the frame: hide them in the picture afterwards
            pp = cv2.imread(f'{ROOT}/public/live/{name}_pop.png', -1); x0, y0, tp = c['pop']; al = np.zeros((h, w), np.uint8)
            X0, Y0 = round(x0 * w), round(y0 * h); al[Y0:Y0 + pp.shape[0], X0:X0 + pp.shape[1]] = pp[..., 3]
            al = cv2.resize(al[s.y0:s.y0 + ch], (W, H)); mk = cv2.dilate(al, np.ones((11, 11))) > 20
            small = cv2.inpaint((cv2.resize(s.im, (W // 3, H // 3)) * 255).astype(np.uint8), cv2.resize(mk.astype(np.uint8), (W // 3, H // 3)) * 255, 9, cv2.INPAINT_TELEA)
            fill = cv2.GaussianBlur(cv2.resize(small, (W, H)).astype(np.float32) / 255, (0, 0), 5); f = cv2.GaussianBlur(mk.astype(np.float32), (0, 0), 4)[..., None]
            s.pop = (s.im * (1 - f) + fill * f, tp)
        g = cv2.cvtColor(s.im, cv2.COLOR_BGR2GRAY)
        if 'stars' in s.R:
            pk = np.clip((g - cv2.GaussianBlur(g, (0, 0), 6)) * 6, 0, 1); s.star = sum(m for m, _ in s.R['stars']) * pk * np.clip(1.25 - s.d * 5, 0, 1) * np.clip(2 - cv2.GaussianBlur(g, (0, 0), 9) * 6, 0, 1)
            s.tw = noise(W, H, ((180, 1),))
        # ink sketch on paper: the page starts as a drawing and is coloured in like watercolour
        gb = cv2.GaussianBlur(1 - g, (0, 0), 7); dodge = np.clip(g / (1.001 - gb), 0, 1); fine = np.clip(1 - (cv2.GaussianBlur(g, (0, 0), 2.2) - g) * 7, 0, 1)
        k = np.clip((dodge * .75 + .25) ** 1.6 * fine, 0, 1) * (.80 + .20 * np.clip(g * 1.6, 0, 1)); k = np.clip((k - .12) / .88, 0, 1)[..., None]
        paper = np.float32([.63, .80, .90]) * (.95 + .08 * noise(W, H, ((40, 1), (160, .6))))[..., None]; ink = np.float32([.10, .16, .27])
        s.sketch = paper * k + ink * (1 - k); s.rv = .62 * noise(W, H, ((5, 1), (12, .6), (30, .35), (90, .15))) 
        s.sprites = []
        for m, r in s.R.get('walk', []):
            mask = (m > .5).astype(np.uint8) * 255
            bg = cv2.inpaint((s.im * 255).astype(np.uint8), mask, 5, cv2.INPAINT_TELEA).astype(np.float32) / 255
            dark = np.clip((cv2.GaussianBlur(g, (0, 0), 14) - g) * 14, 0, 1); dark = cv2.GaussianBlur(cv2.dilate(dark, np.ones((3, 3))), (0, 0), 1) * m
            s.sprites.append((s.im.copy(), np.clip(dark, 0, 1), r)); s.im = bg * m[..., None] + s.im * (1 - m[..., None])
    def p(s, x, y): return x * W, (y * s.sh - s.y0) / s.ch * H
    def box(s, x0, y0, x1, y1, f=12):
        (a, b), (c, d) = s.p(x0, y0), s.p(x1, y1); q = lambda v: 1 / (1 + np.exp(-np.clip(v / f * 4, -30, 30)))
        return (q(s.X - a) * q(c - s.X) * q(s.Y - b) * q(d - s.Y)).astype(np.float32)
    def frame(s, t):
        c = s.c; img = s.im
        if s.pop is not None and t > s.pop[1]: q = min(1, (t - s.pop[1]) / .35); img = img * (1 - q) + s.pop[0] * q
        for src, a, r in s.sprites:                                    # caravan walks slowly
            dx = r[5] * t; bob = np.sin(t * 5 + s.X / 14) * .8
            mx, my = s.X - dx, s.Y - bob
            q = lambda z: cv2.remap(z, mx, my, cv2.INTER_LINEAR); aa = q(a)[..., None]; img = img * (1 - aa) + q(src) * aa
        dx = np.zeros((H, W), np.float32); dy = dx.copy()
        for m, r in s.R.get('flags', []):                              # travelling wave, free end moves most
            ph = s.X / 13 - t * 9; dy += m * 4.2 * np.sin(ph) ; dx += m * 2.2 * np.cos(ph * .8)
        for m, r in s.R.get('cloth', []):                              # hanging cloth: hinged at the top
            a, b = s.p(r[0], r[1]); _, e = s.p(r[2], r[3]); k = np.clip((s.Y - b) / (e - b), 0, 1) ** 1.3
            dx += m * k * (7 * np.sin(t * 1.7 + a / 70) + 2.5 * np.sin(t * 3.9 - s.Y / 20 + a))
        for m, r in s.R.get('gallop', []):                             # riders bob in a travelling rhythm
            ph = t * 11 - s.X / 48 + s.d * 9; dy += m * (r[5] * np.sin(ph)); dx += m * (r[5] * .5 * np.cos(ph))
        for m, r in s.R.get('hammer', []):
            dy += m * r[5] * max(0, np.sin(t * 2 * np.pi * r[6])) ** 3
        for m, r in s.R.get('write', []):                              # hand + quill write
            on = .5 + .5 * np.tanh(3 * np.sin(t * .9 + 1)); dx += m * on * (2.6 * np.sin(t * 9) + 5 * np.sin(t * 1.1)); dy += m * on * 2.2 * np.sin(t * 13)
        for m, r in s.R.get('breathe', []): dy += m * 2.2 * np.sin(t * 1.5) * -1
        sway = c.get('sway', 13); d = s.d - .45                        # camera: slow arc + dolly, near moves more
        px, py = sway * np.sin(t * .55 - .6), sway * .3 * np.sin(t * .41)
        z = 1.045 + c.get('dolly', .035) * (.5 - .5 * np.cos(min(t / 14, 1) * np.pi)) * (1 + 1.3 * d)
        fx, fy = s.p(*c.get('focus', (.5, .5)))
        mx = (fx + (s.X - fx) / z - px * d - dx).astype(np.float32); my = (fy + (s.Y - fy) / z - py * d - dy).astype(np.float32)
        def flow(regs, speed):                                         # two-phase advection: clouds / dust really move
            nonlocal img
            for m, r in regs:
                vx, vy = r[5], r[6]; T = 5.; a = (t / T) % 1; b = (a + .5) % 1; o = []
                for u in (a, b): o.append(cv2.remap(img, s.X - vx * (u - .5) * T, s.Y - vy * (u - .5) * T, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT))
                wa = 1 - abs(2 * a - 1); f = o[0] * wa + o[1] * (1 - wa); img = img * (1 - m[..., None]) + f * m[..., None]
        rp = (t - c.get('reveal', (1.0, 3.0))[0]) / c.get('reveal', (1.0, 3.0))[1]
        flow(s.R.get('flow', []), 1)
        if 'stars' in s.R: img = img * (1 + (s.star * (1.3 * np.sin(t * 2.6 + s.tw * 40)))[..., None])
        out = cv2.remap(img, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
        add = np.zeros_like(out)
        P = lambda x, y: (lambda q: (fx + (q[0] - fx) * z0 + 0, fy + (q[1] - fy) * z0))(s.p(x, y)); z0 = float(np.mean(z))
        for i, (x, y, rad, a) in enumerate(c.get('lights', [])):       # flames & lanterns flicker
            X, Y = P(x, y); fl = 1 + .28 * np.sin(t * 9.1 + i * 2) + .2 * np.sin(t * 14.7 + i * 5) + .15 * np.sin(t * 23 + i); R = rad * W
            g = np.exp(-((s.X - X) ** 2 + (s.Y - Y) ** 2) / (2 * R * R)) * a * (.45 + .55 * fl); add += g[..., None] * np.float32([.22, .55, 1.])
        for i, (x, y, wd, ht, a) in enumerate(c.get('smoke', [])):     # rising wisps
            X, Y = P(x, y); u = (Y - s.Y) / (ht * H); k = np.clip(u, 0, 1); cx = X + wd * W * (k * 1.1 * np.sin(k * 5 - t * 1.1 + i) + k * .8)
            g = np.exp(-((s.X - cx) / (wd * W * (.18 + .75 * k))) ** 2) * np.clip(u * 12, 0, 1) * (1 - k) ** 1.2 * (u < 1)
            add += (g * a * (.35 + tile(i * 200 + t * 6, t * 60, 2.2, 2.2)))[..., None] * np.float32([.78, .82, .85])
        for m, r in s.R.get('fog', []): add += (m * r[5] * np.clip(tile(t * r[6], 40, .8, 1.6) * 1.7 - .6, 0, 1))[..., None] * np.float32(c.get('fogcol', [.8, .8, .8]))
        for x0, y0, x1, y1, wd, a in c.get('rays', []):                # light shafts breathe
            (ax, ay), (bx, by) = P(x0, y0), P(x1, y1); L = np.hypot(bx - ax, by - ay); ux, uy = (bx - ax) / L, (by - ay) / L
            al = ((s.X - ax) * ux + (s.Y - ay) * uy) / L; ac = (-(s.X - ax) * uy + (s.Y - ay) * ux) / (wd * W * (.35 + np.clip(al, 0, 1)))
            streak = np.interp((ac * 60 + t * 5) % 1024, np.arange(1024), N[300]).astype(np.float32)
            add += (np.exp(-ac ** 2 * 2) * np.clip(al * 6, 0, 1) * np.clip(1.15 - al, 0, 1) * (al > 0) * a * (.4 + streak))[..., None] * np.float32([.55, .8, 1.])
        out = 1 - (1 - np.clip(out, 0, 1)) * (1 - np.clip(add, 0, .95))
        if rp < 1:                                                     # wet edge spreads from the focus point
            sk = cv2.remap(s.sketch, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
            dist = np.hypot((s.X - fx) / W, (s.Y - fy) / W); e = max(0, rp); f = (e * e * (3 - 2 * e)) * 1.75 - .12 - (dist * 1.05 + s.rv * .55)
            m = np.clip(f / .10, 0, 1); m = (m * m * (3 - 2 * m))[..., None]; rim = np.exp(-((f - .02) / .022) ** 2)[..., None] * (rp > 0)
            wash = out * .55 + sk * .45; soft = np.clip((f - .02) / .30, 0, 1)[..., None]; out = sk * (1 - m) + (wash * (1 - soft) + out * soft) * m; out *= 1 - .38 * rim * np.float32([1, .8, .6])
        u8 = (np.clip(out, 0, 1) * 255).astype(np.uint8)
        for i, (x, y, vx, vy, sz, dl) in enumerate(c.get('birds', [])):
            tt = t - dl
            if tt < 0: continue
            X, Y = s.p(x, y); X += vx * W * tt; Y += vy * H * tt + 5 * np.sin(tt * 1.3 + i); fl = np.sin(tt * (8 + i % 3) + i * 1.7)
            pts = np.array([[X - sz, Y - fl * sz * .55], [X - sz * .45, Y - abs(fl) * sz * .12 - sz * .1], [X, Y], [X + sz * .45, Y - abs(fl) * sz * .12 - sz * .1], [X + sz, Y - fl * sz * .55]])
            cv2.polylines(u8, [(pts * 16).astype(np.int32)], False, c.get('birdcol', (35, 30, 28)), max(1, int(sz / 5)), cv2.LINE_AA, 4)
        return u8
if __name__ == '__main__':
    name, dur = sys.argv[1], float(sys.argv[2]); sc = Scene(name); cv2.setNumThreads(1)
    if len(sys.argv) > 3:
        cv2.imwrite(sys.argv[3], np.vstack([sc.frame(t) for t in (.8, 1.9, 2.5, 2.9)])); sys.exit()
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'fast', '-crf', '15', '-g', '15', '-pix_fmt', 'yuv420p', f'{ROOT}/public/live/{name}.mp4'], stdin=subprocess.PIPE)
    for i in range(int(dur * FPS)): ff.stdin.write(sc.frame(i / FPS).tobytes())
    ff.stdin.close(); ff.wait(); print(name, 'ok')
