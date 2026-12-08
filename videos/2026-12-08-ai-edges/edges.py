"""Real edge maps of ep 1's kitten photo for ep 9 "Spotting Edges" (math-ai), so the thumbnail and the reveal are literally true.
The SAME 3x3 filters as the episode: LR = -1 left column, 0 middle, +1 right column (left/right edges);
TB = the same turned on its side (-1 top row, +1 bottom row). Gray = round(0.299 R + 0.587 G + 0.114 B) as ep 1's pixels.py.
The photo is box-averaged to 256x256 (as ep 1 shrinks it to 12x12), then each filter stops at every spot where it fits
(254 x 254 = 64,516 stops; a 1 px black border keeps the map aligned with the photo). Edge strength = |LR| + |TB|
("add the sizes, ignoring minus signs"). Brightness is only scaled for display (divide by the 98th percentile, clip at 1).
Writes into studio/public/2026-12-08-ai-edges/: cat.jpg + cat-thumb.jpg (copied from ep 1), edges.png (both filters),
edges-lr.png (LR only: + green, - amber), edges-thumb.png (both filters on cat-thumb.jpg's crop, aligned with it), all 1024 px;
and studio/src/videos/2026-12-08-ai-edges/edges.json (12x12 gray grid + its LR output, photo stats).
Run: python3 videos/2026-12-08-ai-edges/edges.py"""
import json, pathlib, shutil
import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / 'studio/public/2026-12-07-ai-pixels'
OUT = ROOT / 'studio/public/2026-12-08-ai-edges'
DATA = ROOT / 'studio/src/videos/2026-12-08-ai-edges/edges.json'
OUT.mkdir(parents=True, exist_ok=True)
for f in ('cat.jpg', 'cat-thumb.jpg'):
    shutil.copyfile(SRC / f, OUT / f)

GLOW = np.array([0x7d, 0xf9, 0xc6], float)   # AI.glow (lib/AIView.tsx)
AMBER = np.array([0xff, 0xc2, 0x47], float)  # AI.amber
LR = np.array([[-1, 0, 1]] * 3)
TB = LR.T  # [[-1,-1,-1],[0,0,0],[1,1,1]]
GAMMA = 1.0  # display only
CLIP = 98  # display only: the strongest 2% saturate, so the outline reads at feed size


def gray(img, n):
    s = np.asarray(img.convert('RGB').resize((n, n), Image.BOX), dtype=float)
    return np.round(0.299 * s[..., 0] + 0.587 * s[..., 1] + 0.114 * s[..., 2])


def slide(g, f):
    """Filter output at every spot where the 3x3 filter fits (no padding): (n-2) x (n-2)."""
    n = g.shape[0]
    return sum(f[i, j] * g[i:n - 2 + i, j:n - 2 + j] for i in range(3) for j in range(3))


def shade(v, color):
    """v in 0..1 -> glow colour, whitening toward the top so the strongest edges read as light."""
    w = np.clip((v - 0.6) / 0.4, 0, 1)[..., None] * 0.6
    return v[..., None] * (color * (1 - w) + 255 * w)


def save(rgb, name):
    rgb = np.pad(rgb, ((1, 1), (1, 1), (0, 0)))  # black border: map pixel (r, c) sits on photo pixel (r+1, c+1)
    Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).resize((1024, 1024), Image.BICUBIC).save(OUT / name)


def edge_maps(img, prefix):
    g = gray(img, 256)
    gx, gy = slide(g, LR), slide(g, TB)
    m = np.abs(gx) + np.abs(gy)
    save(shade(np.clip(m / np.percentile(m, CLIP), 0, 1) ** GAMMA, GLOW), f'{prefix}.png')
    return g, gx, gy, m


img = Image.open(SRC / 'cat.jpg')
assert img.size == (2048, 2048)
g, gx, gy, m = edge_maps(img, 'edges')
a = np.clip(np.abs(gx) / np.percentile(np.abs(gx), CLIP), 0, 1) ** GAMMA
save(np.where((gx >= 0)[..., None], shade(a, GLOW), shade(a, AMBER)), 'edges-lr.png')
BOX = (205, 246, 1843, 1884)  # ep 1's thumbnail crop (pixels.py)
edge_maps(img.crop(BOX), 'edges-thumb')

# 12x12 grid (ep 1's kitten-gray numbers) and the LR filter's output where it fits (rows/cols 1..10)
g12 = [[int(v) for v in row] for row in gray(img, 12)]
lr12 = slide(np.array(g12, float), LR).astype(int).tolist()
stops = gx.size
out = {'gray12': g12, 'lr12_rows1to10': lr12,
       'photo': {'n': 256, 'stops_per_filter': stops, 'multiplications_both': stops * 9 * 2,
                 'max_strength': int(m.max()), 'median_strength': float(np.median(m))}}
DATA.write_text(json.dumps(out))
print('stops per filter', stops, '| multiplications (both filters)', stops * 18, '| strength max', int(m.max()), 'median', np.median(m))
