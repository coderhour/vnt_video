"""Every number in narration.json / on screen for ep 1 "Every Picture Is a Grid of Numbers" (math-ai).
Pixel data = studio/src/videos/<slug>/grids.json from videos/<slug>/pixels.py (the kitten photo, box-averaged).
Run: python3 studio/src/videos/2026-12-07-ai-pixels/verify.py"""
import json, pathlib
from PIL import Image

HERE = pathlib.Path(__file__).resolve().parent
G = json.loads((HERE / 'grids.json').read_text())
IMG = Image.open(HERE.parents[2] / 'public/2026-12-07-ai-pixels/cat.jpg')

# 1. Toy pictures: 1 = light on (white), 0 = off (black).
SMILEY = ["00111100", "01000010", "10100101", "10000001", "10100101", "10011001", "01000010", "00111100"]
HEART = ["00000000", "01100110", "11111111", "11111111", "01111110", "00111100", "00011000", "00000000"]
for g in (SMILEY, HEART):
    assert len(g) == 8 and all(len(r) == 8 for r in g)
assert 8 * 8 == 64
print('smiley ones', sum(r.count('1') for r in SMILEY), '| heart ones', sum(r.count('1') for r in HEART))
assert all(r == r[::-1] for r in SMILEY) and all(r == r[::-1] for r in HEART)  # symmetric: reads the same left/right

# 2. Gray: 0..255 = 256 values = 2^8.
assert len(range(0, 256)) == 256 == 2 ** 8
g12 = G['12']['gray']
lo, hi = min(map(min, g12)), max(map(max, g12))
print('12x12 gray min', lo, 'max', hi)
assert (lo, hi) == (12, 196)
# background = the 4 corners; eyes = the cells over the pupils (pupil centres measured on the 2048 px photo)
corners = [g12[0][0], g12[0][11], g12[11][0], g12[11][11]]
print('corners', corners)
border = g12[0] + [row[0] for row in g12] + [row[11] for row in g12]
assert min(border) == 12 and max(border) == 25  # top row + side columns (the bottom row is chest fur): "the dark background, twelve to twenty-five"
EYES = [(755, 1166), (1304, 1166)]  # (x, y) px of the two pupils
eye_cells = [(int(y * 12 / 2048), int(x * 12 / 2048)) for x, y in EYES]
print('eye cells (row, col)', eye_cells, [g12[r][c] for r, c in eye_cells])
assert eye_cells == [(6, 4), (6, 7)] and [g12[6][4], g12[6][7]] == [98, 106]
# the eye cells are darker than every other cell of their row inside the face (cols 1..10)
assert all(g12[6][c] > 106 for c in range(1, 11) if c not in (4, 7))

# 3. Colour: one fur pixel's R, G, B; the luma formula gives its gray number.
FUR = (4, 7)  # row, col in the 12x12 grid: forehead fur
r, gg, b = G['12']['rgb'][FUR[0]][FUR[1]]
print('fur pixel rgb', (r, gg, b), 'gray', g12[FUR[0]][FUR[1]])
assert r > gg > b  # lots of red, some green, little blue -> orange
# additive light: red + green = yellow, all three = white, none = black
MIX = {'red': (255, 0, 0), 'green': (0, 255, 0), 'blue': (0, 0, 255), 'yellow': (255, 255, 0), 'white': (255, 255, 255), 'black': (0, 0, 0)}

# 4. How many numbers in the kitten photo?
w, h = IMG.size
assert (w, h) == (2048, 2048) and IMG.mode == 'RGB'
px = w * h
assert px == 4_194_304 and 2000 * 2000 == 4_000_000
assert px * 3 == 12_582_912  # "about twelve and a half million"
assert 12_500_000 <= px * 3 < 12_600_000

# 5. Scale-up: ResNet (He et al. 2015, sec. 3.4) trains on 224x224 crops of colour ImageNet photos.
assert 224 * 224 == 50_176 and 224 * 224 * 3 == 150_528

# 6. Darken by halving (round down): bright fur 196 -> 98, eye 98 -> 49.
assert 196 // 2 == 98 and 98 // 2 == 49
half = [[v // 2 for v in row] for row in g12]
assert max(map(max, half)) == 98

# 7. End challenge: 10 x 10 colour picture -> 300 numbers (also in .claude/skills/math-ai/challenges_verify.py).
assert 10 * 10 * 3 == 300
print('all checks pass')
