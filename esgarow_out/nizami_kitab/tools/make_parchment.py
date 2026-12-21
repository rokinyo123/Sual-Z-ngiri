"""Procedural parchment background (1920x1080) -> public/perqament.jpg. Replace the file with your own photo if you like."""
import numpy as np
from PIL import Image, ImageFilter
W, H = 1920, 1080
rng = np.random.default_rng(1174)
def noise(scale):
    small = rng.random((max(2, H // scale), max(2, W // scale)))
    return np.asarray(Image.fromarray((small * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), dtype=np.float32) / 255
n = 0.45 * noise(180) + 0.30 * noise(60) + 0.17 * noise(18) + 0.08 * noise(4)
base = np.array([242, 226, 186], np.float32)          # warm parchment
img = base[None, None, :] * (0.93 + 0.12 * n[..., None])
# stains
for _ in range(14):
    cx, cy, r = rng.uniform(0, W), rng.uniform(0, H), rng.uniform(60, 260)
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / r
    ring = np.exp(-((d - 1) ** 2) * 18) * 0.10 + np.exp(-d ** 2) * 0.05
    img *= (1 - ring[..., None] * np.array([0.6, 0.75, 1.0]))
# fibres
fib = np.zeros((H, W), np.float32)
for _ in range(900):
    x, y, l, a = rng.uniform(0, W), rng.uniform(0, H), rng.uniform(20, 120), rng.uniform(0, np.pi)
    xs = (x + np.cos(a) * np.linspace(0, l, 60)).astype(int) % W
    ys = (y + np.sin(a) * np.linspace(0, l, 60)).astype(int) % H
    fib[ys, xs] += rng.uniform(0.2, 0.6)
fib = np.asarray(Image.fromarray((np.clip(fib, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)), np.float32) / 255
img *= (1 - 0.10 * fib[..., None])
# burnt / darker edges
yy, xx = np.mgrid[0:H, 0:W]
ex = np.minimum(xx, W - 1 - xx) / W; ey = np.minimum(yy, H - 1 - yy) / H
e = np.clip(np.minimum(ex * 2.2, ey * 2.2 * H / W * 1.6), 0, 1) ** 0.6
edge = 0.62 + 0.38 * e + 0.05 * (noise(30) - 0.5)
img *= np.clip(edge, 0, 1)[..., None] * np.array([1.0, 0.97, 0.9])
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6)).save('public/perqament.jpg', quality=93)
print('public/perqament.jpg')
