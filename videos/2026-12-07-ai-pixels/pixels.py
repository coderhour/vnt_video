"""Pixel grids of the episode's kitten (studio/public/<slug>/cat.jpg), so every number on screen is the photo's real data.
Box-average (PIL BOX) down to n×n; gray = round(0.299 R + 0.587 G + 0.114 B) (ITU-R BT.601 luma), 0–255.
Writes studio/src/videos/<slug>/grids.json = {n: ...} = {"n", "gray": [[...]], "rgb": [[[r,g,b]...]]}. Run: python3 videos/2026-12-07-ai-pixels/pixels.py"""
import json, pathlib
from PIL import Image
P = pathlib.Path(__file__).resolve().parents[2] / 'studio/public/2026-12-07-ai-pixels'
img = Image.open(P / 'cat.jpg').convert('RGB')
out = {}
for n in (8, 12, 16, 24):
    s = img.resize((n, n), Image.BOX)
    rgb = [[list(s.getpixel((x, y))) for x in range(n)] for y in range(n)]
    gray = [[round(0.299 * r + 0.587 * g + 0.114 * b) for r, g, b in row] for row in rgb]
    assert all(0 <= v <= 255 for row in gray for v in row)
    out[n] = {'n': n, 'gray': gray, 'rgb': rgb}
    print(n, 'min', min(map(min, gray)), 'max', max(map(max, gray)))
# Thumbnail b: a tighter crop (bigger face at feed size), its own photo + 16×16 grid so the halves line up exactly.
BOX = (205, 246, 1843, 1884)  # 1638 px square around the face
crop = img.crop(BOX)
crop.save(P / 'cat-thumb.jpg', quality=92)
s = crop.resize((16, 16), Image.BOX)
rgb = [[list(s.getpixel((x, y))) for x in range(16)] for y in range(16)]
out['thumb16'] = {'n': 16, 'rgb': rgb, 'gray': [[round(0.299 * r + 0.587 * g + 0.114 * b) for r, g, b in row] for row in rgb]}
(P.parents[1] / 'src/videos/2026-12-07-ai-pixels/grids.json').write_text(json.dumps(out))
