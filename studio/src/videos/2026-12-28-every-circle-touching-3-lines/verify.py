"""Checks for amc_practice_amc10_mixed_template:c1-713 (circles tangent to x=0, y=0, 3x+4y=12) and its variant."""
import json, math
from fractions import Fraction as F
from itertools import combinations, product
from pathlib import Path


def tangent_circles(a, b, c):
    """All circles tangent to x=0, y=0 and ax+by=c, as {(cx, cy): r}. Touching both axes forces |cx| = |cy| = r."""
    n = math.isqrt(a * a + b * b)
    assert n * n == a * a + b * b
    out = {}
    for sx, sy, sign in product((1, -1), repeat=3):
        k = a * sx + b * sy - sign * n  # (a sx + b sy) r - c = sign * n r
        if k and F(c, k) > 0:
            r = F(c, k)
            assert abs(a * sx * r + b * sy * r - c) == n * r
            out[sx * r, sy * r] = r
    return out


def touch(cx, cy, a, b, c):
    t = F(a * cx + b * cy - c, a * a + b * b)
    return cx - a * t, cy - b * t


# --- the question
circ = tangent_circles(3, 4, 12)
assert circ == {(1, 1): 1, (6, 6): 6, (-2, 2): 2, (3, -3): 3}
# independent search over a fine grid of centers on y = x and y = -x
grid = {(F(i, 20), s * F(i, 20)) for i in range(-1000, 1001) if i for s in (1, -1)}
assert {p for p in grid if abs(3 * p[0] + 4 * p[1] - 12) == 5 * abs(p[0])} == set(circ)
choices = [7, 9, 10, 12, 13]
assert choices.index(sum(circ.values())) == 3  # D

# asked: A = (0, 3), B = (4, 0), sides 3, 4, 5
assert 4 * 3 == 12 and 3 * 4 == 12 and math.hypot(3, 4) == 5
# seven regions: sign patterns of the 3 lines that really occur
pts = [(F(i, 7), F(j, 7)) for i in range(-90, 91) for j in range(-90, 91)]
assert len({(x > 0, y > 0, 3 * x + 4 * y > 12) for x, y in pts if x and y and 3 * x + 4 * y != 12}) == 7

# solution 1, line by line
r = 1; assert (4 - r) + (3 - r) == 5
r = 6; assert (r - 4) + (r - 3) == 5 and 2 * r == 12
r = 2; assert 4 + r == 5 + (3 - r)
r = 3; assert 3 + r == 5 + (4 - r) == 9 - r
assert touch(1, 1, 3, 4, 12) == (F(8, 5), F(9, 5))
assert touch(6, 6, 3, 4, 12) == (F(12, 5), F(6, 5))
assert touch(-2, 2, 3, 4, 12) == (F(-4, 5), F(18, 5))   # beyond A
assert touch(3, -3, 3, 4, 12) == (F(24, 5), F(-3, 5))   # beyond B

# solution 2, the four sign cases
assert 7 * 6 - 12 == 5 * 6 and 12 - 7 * 1 == 5 * 1
assert 12 - 2 == 5 * 2
assert 3 + 12 == 5 * 3
assert F(12, 5 - 7) < 0  # 7r + 12 = 5r
assert 3 + 4 + 5 == 12

# wrong choices
assert 1 + 6 == 7 and {r for (x, y), r in circ.items() if x == y} == {1, 6}  # only center (r, r)
assert 1 + 2 + 6 == 9 == 12 - 3   # circle below missing
assert 1 + 6 + 3 == 10 == 12 - 2  # circle on the left missing
assert 12 + 1 == 13               # inside circle twice
# grey "can't reach" circle in the brief
assert F(abs(7 * F(-3, 2) - 12), 5) > F(3, 2)

# four radii add to the perimeter in every right triangle (here: all integer ones up to 120)
for a, b in combinations(range(1, 120), 2):
    h = math.isqrt(a * a + b * b)
    if h * h == a * a + b * b:
        assert sum(tangent_circles(a, b, a * b).values()) == a + b + h

# --- the variant: 20x + 21y = 420, A = (0, 20), B = (21, 0)
v = tangent_circles(20, 21, 420)
assert v == {(6, 6): 6, (35, 35): 35, (-14, 14): 14, (15, -15): 15}
assert math.hypot(20, 21) == 29
r = 6; assert (21 - r) + (20 - r) == 29
r = 35; assert (r - 21) + (r - 20) == 29
r = 14; assert 21 + r == 29 + (20 - r)
r = 15; assert 20 + r == 29 + (21 - r)
assert 6 + 35 + 14 + 15 == 70 == 20 + 21 + 29

# --- the script's size limits
n = json.loads((Path(__file__).parent / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and max(map(len, lines)) <= 98, (len(lines), max(lines, key=len))
print('all checks pass:', len(lines), 'lines, longest', max(map(len, lines)))
