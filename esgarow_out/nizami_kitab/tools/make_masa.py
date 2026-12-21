"""Procedural dark walnut desk, lamp-lit from the upper left -> public/masa.jpg (1920x1080). Replace with a photo if you like."""
import numpy as np, os
from PIL import Image, ImageFilter
W, H = 1920, 1080; rng = np.random.default_rng(1141)
def noise(sx, sy):
    s = rng.random((max(2, H // sy), max(2, W // sx)))
    return np.asarray(Image.fromarray((s * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), np.float32) / 255
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
warp = noise(400, 30) * 40 + noise(90, 12) * 8
grain = np.sin((yy + warp) * 0.11 + noise(600, 60) * 6) * 0.5 + 0.5
fine = noise(3, 1) * 0.5 + noise(12, 2) * 0.5
wood = 0.55 * grain ** 3 + 0.3 * fine + 0.15 * noise(200, 50)
dark = np.array([28, 15, 8], np.float32); light = np.array([92, 52, 26], np.float32)
img = dark + (light - dark) * wood[..., None]
# plank seams
for y in (250, 560, 880):
    img *= (1 - 0.55 * np.exp(-((yy - y - warp * 0.1) / 2.5) ** 2))[..., None]
# lamp: warm pool upper-left, falloff to the corners
d = np.sqrt(((xx - 560) / 1300) ** 2 + ((yy - 120) / 900) ** 2)
lamp = np.clip(1.35 - d, 0.18, 1.25)
img *= lamp[..., None] * np.array([1.08, 0.98, 0.85])
img = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
img.save(os.path.join(os.path.dirname(__file__), '..', 'public', 'masa.jpg'), quality=92); print('masa ok')
