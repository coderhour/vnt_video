"""Checks for 2026-11-30-random-triangle-cube (amc_practice_amc10_counting_template:c2-012).

x, y, z uniform on [0, 1], independent. P(sides of a triangle AND x + y + z <= 2) = 1/3 (choice C).
"""
from fractions import Fraction as F
import itertools, random

def tri(x, y, z):
    return x + y > z and x + z > y and y + z > x

def good(x, y, z):
    return tri(x, y, z) and x + y + z <= 2

# --- 1. Exact-ish: midpoint grid counts converge to 1/3 (error O(1/N)) ---
def grid_prob(pred, n, dim=3):
    pts = [(i + F(1, 2)) / n for i in range(n)]
    hit = sum(1 for p in itertools.product(pts, repeat=dim) if pred(*p))
    return F(hit, n ** dim)

for n in (40, 80):
    p = grid_prob(good, n)
    assert abs(p - F(1, 3)) < F(3, n), (n, float(p))
    pt = grid_prob(tri, n)
    assert abs(pt - F(1, 2)) < F(3, n), (n, float(pt))

# --- 2. Monte Carlo, seeded ---
rnd = random.Random(12)
N = 400_000
cnt = cnt_tri = cnt_big = cnt_fail_z = 0
for _ in range(N):
    x, y, z = rnd.random(), rnd.random(), rnd.random()
    cnt += good(x, y, z)
    cnt_tri += tri(x, y, z)
    cnt_big += x + y + z > 2
    cnt_fail_z += z >= x + y
assert abs(cnt / N - 1 / 3) < 0.005
assert abs(cnt_tri / N - 1 / 2) < 0.005
assert abs(cnt_big / N - 1 / 6) < 0.005
assert abs(cnt_fail_z / N - 1 / 6) < 0.005

# --- 3. Exact pieces (pyramid volumes) ---
def tet_vol(a, b, c, d):
    u = [b[i] - a[i] for i in range(3)]
    v = [c[i] - a[i] for i in range(3)]
    w = [d[i] - a[i] for i in range(3)]
    det = (u[0] * (v[1] * w[2] - v[2] * w[1]) - u[1] * (v[0] * w[2] - v[2] * w[0])
           + u[2] * (v[0] * w[1] - v[1] * w[0]))
    return abs(F(det, 6))

# z >= x + y: apex (0,0,0), base = top-face triangle (0,0,1),(1,0,1),(0,1,1)
corner_z = tet_vol((0, 0, 0), (0, 0, 1), (1, 0, 1), (0, 1, 1))
# x + y + z > 2: corner at (1,1,1)
corner_big = tet_vol((1, 1, 1), (0, 1, 1), (1, 0, 1), (1, 1, 0))
assert corner_z == F(1, 6) and corner_big == F(1, 6)
assert F(1, 3) * F(1, 2) * 1 == F(1, 6)          # pyramid: 1/3 * base 1/2 * height 1
p_tri = 1 - 3 * corner_z
assert p_tri == F(1, 2)
answer = p_tri - corner_big
assert answer == F(1, 3)
# Solution 2: cube minus four equal corners = regular tetrahedron (0,0,0),(1,1,0),(1,0,1),(0,1,1)
assert 1 - 4 * F(1, 6) == F(1, 3)
reg = [(0, 0, 0), (1, 1, 0), (1, 0, 1), (0, 1, 1)]
assert tet_vol(*reg) == F(1, 3)
for a, b in itertools.combinations(reg, 2):
    assert sum((a[i] - b[i]) ** 2 for i in range(3)) == 2   # every edge = face diagonal, root 2

# Lemma: sum > 2 always a triangle (no grid counter-example)
pts = [i / 60 for i in range(61)]
for x, y, z in itertools.product(pts, repeat=3):
    if x + y + z > 2 + 1e-12:
        assert tri(x, y, z)
    # two failures at once force a zero
    if z >= x + y and x >= y + z:
        assert y == 0

# --- 4. Bank answer ---
choices = [F(1, 6), F(1, 4), F(1, 3), F(1, 2), F(2, 3)]
assert choices.index(answer) == 2   # correct_index = 2

# --- 5. Traps ---
assert corner_big == choices[0]                 # A: the cut-off corner itself
assert p_tri == choices[3]                      # D: perimeter rule ignored
assert p_tri + corner_big == choices[4]         # E: added instead of subtracted
# B: broken-stick answer (one stick cut at two random points -> triangle with chance 1/4)
bs = 0
for _ in range(N):
    a, b = sorted((rnd.random(), rnd.random()))
    bs += tri(a, b - a, 1 - b)
assert abs(bs / N - 1 / 4) < 0.005

# --- 6. Variant: x, y uniform on [0,1]; P(1, x, y triangle with perimeter <= 5/2) = 3/8 ---
def var_good(x, y):
    return tri(1, x, y) and 1 + x + y <= F(5, 2)
for n in (100, 200):
    pv = grid_prob(var_good, n, dim=2)
    assert abs(pv - F(3, 8)) < F(3, n), (n, float(pv))
assert F(1, 2) - F(1, 2) * F(1, 2) * F(1, 2) == F(3, 8)   # half square minus corner with legs 1/2
mc = sum(var_good(rnd.random(), rnd.random()) for _ in range(N)) / N
assert abs(mc - 3 / 8) < 0.005

print("all checks pass: answer 1/3 (C); variant 3/8")
