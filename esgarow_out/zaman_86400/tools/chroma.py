"""Green screen -> transparent PNG.  python3 tools/chroma.py <zip or folder>  ->  public/assets/*.png + src/assets.json
Colour-difference key: soft alpha for glass, smoke and motion blur; the green light is removed from semi-transparent pixels."""
import sys, os, glob, json, zipfile, tempfile
import cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OUT = f'{ROOT}/public/assets'; os.makedirs(OUT, exist_ok=True)
MAX = 1500
SHEETS = [[(512, 803), (722, 880), (722, 912), (592, 1192), (378, 1078), (440, 992), (492, 912)],
          [(543, 287), (600, 290), (668, 318), (812, 366), (796, 430), (765, 510), (725, 610), (688, 690), (600, 667), (520, 635), (425, 600), (470, 525), (497, 450), (515, 380)],
          [(222, 608), (290, 684), (360, 719), (404, 727), (389, 770), (330, 882), (250, 862), (180, 817), (113, 755), (165, 690)]]
def smooth(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def key(path):
    im = cv2.imread(path).astype(np.float32) / 255; B, G, R = cv2.split(im); m = np.maximum(R, B); d = G - m
    pure = d > np.percentile(d, 99) * .82                                        # background, estimated locally
    w = cv2.resize(pure.astype(np.float32), None, fx=.1, fy=.1, interpolation=cv2.INTER_AREA)
    bg = np.dstack([cv2.resize(c * pure, None, fx=.1, fy=.1, interpolation=cv2.INTER_AREA) for c in (B, G, R)])
    k = (0, 0); W = cv2.GaussianBlur(w, k, 25) + 1e-4; bg = cv2.GaussianBlur(bg, k, 25) / W[..., None]
    bg = cv2.resize(bg, (im.shape[1], im.shape[0]))
    bd = np.maximum(bg[..., 1] - np.maximum(bg[..., 0], bg[..., 2]), .2)
    raw = 1 - np.clip(d / bd, 0, 1); a = np.clip((raw - .10) / .82, 0, 1)
    fg = (im - (1 - raw[..., None]) * bg) / np.maximum(raw[..., None], .12)       # take the green light out
    fg = np.clip(fg, 0, 1); lim = np.maximum(fg[..., 2] * .5 + fg[..., 0] * .5, np.minimum(fg[..., 2], fg[..., 0]))
    near = cv2.dilate((a < .97).astype(np.uint8), np.ones((9, 9)))                # despill: strong at edges, gentle inside
    hard = np.minimum(fg[..., 1], lim + .02); soft = np.minimum(fg[..., 1], np.maximum(fg[..., 2], fg[..., 0]))
    fg[..., 1] = np.where(near > 0, np.minimum(hard, soft) * .5 + soft * .5, soft)
    r, b = fg[..., 2], fg[..., 0]; fg[..., 1] = np.where(r > b, np.minimum(fg[..., 1], .80 * r + .20 * b), fg[..., 1])   # olive tint -> gold
    return fg, a
def save(fg, a, name, pad=6):
    ys, xs = np.where(a > .08); y0, y1, x0, x1 = max(ys.min() - pad, 0), ys.max() + pad, max(xs.min() - pad, 0), xs.max() + pad
    f, q = fg[y0:y1, x0:x1], a[y0:y1, x0:x1]; k = min(1, MAX / max(q.shape))
    pm = cv2.resize(np.dstack([f * q[..., None], q]), None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    al = pm[..., 3:]; out = np.dstack([pm[..., :3] / np.maximum(al, 1e-3), al]); cv2.imwrite(f'{OUT}/{name}.png', (np.clip(out, 0, 1) * 255).round().astype(np.uint8))
    return [out.shape[1], out.shape[0]]
def pieces(fg, a, name, lo, n, cut=0, solid=.9):
    """single coins / cards that do not touch the picture's edge"""
    m0 = (a > .5).astype(np.uint8); m0 = cv2.erode(m0, np.ones((3, 3)), iterations=cut) if cut else m0
    c, l, st, _ = cv2.connectedComponentsWithStats(m0); H, W = a.shape; r = {}
    def full(i):                                                                 # one single thing, not a clump
        h = max(cv2.findContours((l == i).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0], key=cv2.contourArea); return cv2.contourArea(h) / max(cv2.contourArea(cv2.convexHull(h)), 1) > solid
    ok = [i for i in range(1, c) if st[i, 4] > lo and st[i, 0] > 2 and st[i, 1] > 2 and st[i, 0] + st[i, 2] < W - 2 and st[i, 1] + st[i, 3] < H - 2 and full(i)]
    for j, i in enumerate(sorted(ok, key=lambda i: -st[i, 4])[:n]):
        mk = cv2.dilate((l == i).astype(np.uint8), np.ones((7 + 2 * cut, 7 + 2 * cut))); r[f'{name}_{j}'] = save(fg, a * mk, f'{name}_{j}')
    return r
def one(p):
    n = os.path.splitext(os.path.basename(p))[0]; fg, a = key(p)
    if n.startswith('Quran'):                                                      # the cover IS green: keep the picture's own colour inside
        core = cv2.erode((a > .5).astype(np.uint8), np.ones((9, 9))) > 0; fg[core] = (cv2.imread(p).astype(np.float32) / 255)[core]; a = np.where(core, 1, a)
    if n.startswith(('Gold_coins', 'Hand')): fg[..., 1] = np.minimum(fg[..., 1], .75 * fg[..., 2] + .25 * fg[..., 0])
    r = {n: save(fg, a, n)}
    if n.startswith('Gold_coins'): r |= pieces(fg, a, 'coin', 4000, 12, 0, .95)
    if n.startswith('Vintage'): r |= pieces(fg, a, 'card', 30000, 6)
    if n.startswith('Calendar'):
        for j, q in enumerate(SHEETS):                                             # three single sheets, outlined by hand
            mk = np.zeros(a.shape, np.float32); cv2.fillPoly(mk, [np.int32([[x / .6, (y + 150) / .6] for x, y in q])], 1); r[f'sheet_{j}'] = save(fg, a * cv2.GaussianBlur(mk, (0, 0), 1.5), f'sheet_{j}')
    print(n, r[n], len(r) - 1); return r
if __name__ == '__main__':
    src = sys.argv[1]
    if src.endswith('.zip'): d = tempfile.mkdtemp(); zipfile.ZipFile(src).extractall(d); src = d
    res = {}
    with ThreadPoolExecutor(3) as ex:
        for r in ex.map(one, sorted(glob.glob(f'{src}/**/*.jpg', recursive=True))): res |= r
    rng = np.random.default_rng(4); g = rng.normal(128, 38, (256, 256)).clip(0, 255).astype(np.uint8); cv2.imwrite(f'{OUT}/grain.png', cv2.merge([g, g, g]))
    json.dump(res, open(f'{ROOT}/src/assets.json', 'w'), ensure_ascii=False, indent=1)
