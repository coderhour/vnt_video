"""Checks for 2026-12-28-three-random-lengths-close-up (amc_practice_amc10_mixed_template:c1-524).

x, y, z uniform on [0, 1], independent. P(sides of a triangle) = 1/2 (choice C). Variant: P(1/2, x, y triangle) = 5/8.
"""
from fractions import Fraction as F
from pathlib import Path
import itertools, json, random

HERE = Path(__file__).resolve().parent
H = F(1, 2)

def tri(x, y, z):
    return x + y > z and x + z > y and y + z > x

def grid_prob(pred, n, dim):
    pts = [F(2 * i + 1, 2 * n) for i in range(n)]
    return F(sum(1 for p in itertools.product(pts, repeat=dim) if pred(*p)), n ** dim)

# --- 1. Brute force: midpoint grid and seeded Monte Carlo ---
for n in (20, 40):
    assert abs(grid_prob(tri, n, 3) - H) < F(3, n)
rnd = random.Random(524)
N = 300_000
P = [(rnd.random(), rnd.random(), rnd.random()) for _ in range(N)]
near = lambda hits, p, n=N: abs(hits / n - p) < 0.006
assert near(sum(tri(*p) for p in P), 1 / 2)
for i in range(3):                                    # each failing corner: 1/6
    assert near(sum(2 * p[i] >= sum(p) for p in P), 1 / 6)

# --- 2. Solution 1: exact pyramid volumes ---
def tet_vol(a, b, c, d):
    u, v, w = ([q[i] - a[i] for i in range(3)] for q in (b, c, d))
    return abs(F(u[0] * (v[1] * w[2] - v[2] * w[1]) - u[1] * (v[0] * w[2] - v[2] * w[0])
                 + u[2] * (v[0] * w[1] - v[1] * w[0]), 6))
FAIL_Z = [(0, 0, 0), (0, 0, 1), (1, 0, 1), (0, 1, 1)]
FAIL_X = [(1, 0, 0), (0, 0, 0), (1, 1, 0), (1, 0, 1)]
FAIL_Y = [(0, 1, 0), (0, 0, 0), (1, 1, 0), (0, 1, 1)]
FOURTH = [(1, 1, 1), (0, 1, 1), (1, 0, 1), (1, 1, 0)]
for t in (FAIL_Z, FAIL_X, FAIL_Y, FOURTH):
    assert tet_vol(*t) == F(1, 6)
assert all(z >= x + y for x, y, z in FAIL_Z)
assert all(x >= y + z for x, y, z in FAIL_X)
assert all(y >= x + z for x, y, z in FAIL_Y)
assert all(x + y + z >= 2 for x, y, z in FOURTH)
assert H * 1 * 1 == H and F(1, 3) * H * 1 == F(1, 6)  # top triangle, pyramid
answer = 1 - 3 * F(1, 6)
assert 3 * F(1, 6) == F(3, 6) == H and answer == H
for x, y, z in itertools.product(range(21), repeat=3):  # exact integer grid
    if z >= x + y and x >= y + z:
        assert y == 0                                 # two failures at once: z >= z + 2y
    if x + y + z > 40:                                # sum over 2 (unit = 20)
        assert min(x + y, x + z, y + z) > 20 >= max(x, y, z) and tri(x, y, z)
    if min(x, y, z) > 0 and not tri(x, y, z):         # only the biggest can be too long
        assert 2 * max(x, y, z) >= x + y + z

# --- 3. Solution 2: given the biggest is z, (x, y) is uniform in a z-by-z square, half works ---
for i in range(3):
    big = [p for p in P if p[i] == max(p)]
    assert abs(sum(tri(*p) for p in big) / len(big) - 1 / 2) < 0.01
for lo, hi in ((0.3, 0.5), (0.5, 0.8), (0.8, 1)):     # whatever z is
    band = [p for p in P if p[2] == max(p) and lo < p[2] <= hi]
    assert abs(sum(tri(*p) for p in band) / len(band) - 1 / 2) < 0.025

# --- 4. Bank answer and traps ---
choices = [F(1, 4), F(1, 3), F(1, 2), F(2, 3), F(5, 6)]
assert choices.index(answer) == 2
assert 1 - 1 * F(1, 6) == choices[4]                  # E: one corner taken away
assert 1 - 2 * F(1, 6) == choices[3]                  # D: two corners taken away
assert 1 - 4 * F(1, 6) == choices[1]                  # B: a fourth corner taken away too
bs = 0                                                # A: broken stick
for a, b, _ in P:
    a, b = sorted((a, b))
    bs += tri(a, b - a, 1 - b)
assert near(bs, 1 / 4)

# --- 5. Variant: sides 1/2, x, y ---
var = lambda x, y: tri(H, x, y)
def area(p, q, r):
    return abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / F(2)
corners = [[(0, 0), (H, 0), (0, H)], [(H, 0), (1, 0), (1, H)], [(0, H), (0, 1), (H, 1)]]
assert all(area(*c) == H * H * H == F(1, 8) for c in corners)
for x, y in itertools.product([F(i, 40) for i in range(41)], repeat=2):
    fails = [x + y <= H, x >= y + H, y >= x + H]
    assert var(x, y) == (not any(fails))
    if sum(fails) > 1:
        assert (x, y) in ((H, 0), (0, H))             # the corners only touch at single points
v = 1 - 3 * F(1, 8)
assert v == F(5, 8) and v not in (answer, F(3, 8))    # differs from this question and the parent's variant
assert abs(grid_prob(var, 200, 2) - v) < F(3, 200)
assert near(sum(tri(0.5, x, y) for x, y, _ in P), 5 / 8)

# --- 6. Script limits and no parent leftovers ---
scenes = json.loads((HERE / "narration.json").read_text())["scenes"]
lines = [l for s in scenes for l in s["lines"]]
assert len(lines) <= 58 and max(map(len, lines)) <= 95, (len(lines), [l for l in lines if len(l) > 95])
assert not any(w in l.lower() for l in lines for w in ("perimeter", "three over eight.", "five over two"))

print(f"all checks pass: answer 1/2 (C); variant 5/8; {len(lines)} lines")
