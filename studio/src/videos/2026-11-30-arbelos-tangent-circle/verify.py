"""Verify amc_practice_amc10_geometry_template:c2-026 (circle inside the arbelos).

AC = 4, CB = 8. Semicircles on AB (radius 6), AC (radius 2), CB (radius 4), same side.
A circle inside the big semicircle touches all three. Radius? Bank: 12/7 (index 2).
"""
from fractions import Fraction as F
import math

CHOICES = [F(4, 3), F(3, 2), F(12, 7), F(7, 4), F(15, 8)]
CORRECT_INDEX = 2


def solve_numeric(a, b, steps=200000):
    """Brute force: scan the upper region on a grid, refine; no algebra used.
    Small semicircles radius a (center a), b (center 2a+b), big radius a+b (center a+b)."""
    R = a + b
    c1, c2, c0 = a, 2 * a + b, R

    def err(x, y):
        # radius forced by touching the big one from inside
        r = R - math.hypot(x - c0, y)
        if r <= 0:
            return 1e9, r
        e1 = math.hypot(x - c1, y) - (a + r)
        e2 = math.hypot(x - c2, y) - (b + r)
        return e1 * e1 + e2 * e2, r

    best = (1e9, 0, 0, 0)
    n = 600
    for i in range(1, n):
        for j in range(1, n):
            x, y = 2 * R * i / n, R * j / n
            e, r = err(x, y)
            if e < best[0]:
                best = (e, x, y, r)
    # local refine
    _, x, y, r = best
    h = 2 * R / n
    for _ in range(80):
        improved = True
        while improved:
            improved = False
            for dx, dy in ((h, 0), (-h, 0), (0, h), (0, -h)):
                e, rr = err(x + dx, y + dy)
                if e < err(x, y)[0]:
                    x, y, r = x + dx, y + dy, rr
                    improved = True
        h /= 2
    return x, y, r


# --- brute force on the real problem ---
x, y, r = solve_numeric(2, 4)
assert abs(r - 12 / 7) < 1e-9, r
assert abs(x - 24 / 7) < 1e-9 and abs(y - 24 / 7) < 1e-9, (x, y)
assert CHOICES.index(F(12, 7)) == CORRECT_INDEX
print("numeric radius", r, "center", x, y)

# --- Solution 1: coordinates, three distance equations, subtract pairs ---
r = F(12, 7)
X, Y2 = F(24, 7), F(24, 7) ** 2
assert (X - 2) ** 2 + Y2 == (2 + r) ** 2      # touches small (outside)
assert (X - 8) ** 2 + Y2 == (4 + r) ** 2      # touches middle (outside)
assert (X - 6) ** 2 + Y2 == (6 - r) ** 2      # touches big (inside)
# (small) - (big): (x-2)^2 - (x-6)^2 = 8x - 32 ; (2+r)^2 - (6-r)^2 = 16r - 32  -> x = 2r
for xx in range(-20, 21):
    assert (xx - 2) ** 2 - (xx - 6) ** 2 == 8 * xx - 32
    assert (xx - 8) ** 2 - (xx - 6) ** 2 == -4 * xx + 28
for rr in range(-20, 21):
    assert (2 + rr) ** 2 - (6 - rr) ** 2 == 16 * rr - 32
    assert (4 + rr) ** 2 - (6 - rr) ** 2 == 20 * rr - 20
# 8x - 32 = 16r - 32 -> x = 2r ;  -4x + 28 = 20r - 20 -> 4x = 48 - 20r -> x = 12 - 5r
assert X == 2 * r and X == 12 - 5 * r
# 2r = 12 - 5r -> 7r = 12
assert 7 * r == 12
# height: y^2 = (2+r)^2 - (x-2)^2 = (26/7)^2 - (10/7)^2 = 576/49 -> y = 24/7
assert (X - 2) == F(10, 7) and 2 + r == F(26, 7) and Y2 == F(576, 49)

# tangency points lie on the UPPER halves (so touching the full circles = touching the semicircles)
for (cx, cr, inside) in ((2, 2, False), (8, 4, False), (6, 6, True)):
    dx, dy = float(X) - cx, 24 / 7
    d = math.hypot(dx, dy)
    ty = dy / d * cr
    assert ty > 0, (cx, ty)

# --- Solution 2: Descartes circle theorem with bends (1/radius, big circle negative) ---
k1, k2, k3 = F(1, 2), F(1, 4), F(-1, 6)
s = k1 + k2 + k3
assert s == F(7, 12)
prod = k1 * k2 + k2 * k3 + k3 * k1
assert prod == 0                      # 1/8 - 1/24 - 1/12 = 0, so the root term vanishes
assert F(1, 8) - F(1, 24) - F(1, 12) == 0
k4 = s  # +- 2*sqrt(0)
assert 1 / k4 == F(12, 7)
# the three full circles really are mutually tangent: small/middle touch at C, both inside big
assert abs(2 - 8) == 2 + 4 and abs(2 - 6) == 6 - 2 and abs(8 - 6) == 6 - 4
# the root term is zero for ANY arbelos (a, b): 1/(ab) - 1/(b(a+b)) - 1/(a(a+b)) = 0
for a in range(1, 10):
    for b in range(1, 10):
        assert F(1, a * b) - F(1, b * (a + b)) - F(1, a * (a + b)) == 0

# --- wrong choices: each fails "2r = 12 - 5r" (trap cards) ---
cards = {}
for c in CHOICES:
    cards[str(c)] = (2 * c, 12 - 5 * c)
    if c != F(12, 7):
        assert 2 * c != 12 - 5 * c
assert cards["4/3"] == (F(8, 3), F(16, 3))
assert cards["3/2"] == (F(3), F(9, 2))
assert cards["7/4"] == (F(7, 2), F(13, 4))
assert cards["15/8"] == (F(15, 4), F(21, 8))
assert cards["12/7"] == (F(24, 7), F(24, 7))
# Choice A story: product over sum of the small radii, 2*4/(2+4) = 4/3 (bank note) ...
assert F(2 * 4, 2 + 4) == F(4, 3)
# ... which is a REAL circle in this figure: Archimedes' twin circle, touching the vertical line
# through C (x = 4), the small semicircle (outside) and the big one (inside).
# center (4 - p, y): (2 - p)^2 + y^2 = (2 + p)^2 -> y^2 = 8p ; (-2 - p)^2 + y^2 = (6 - p)^2 -> 24p = 32
p = F(4, 3)
ty2 = 8 * p
assert (4 - p - 2) ** 2 + ty2 == (2 + p) ** 2
assert (4 - p - 6) ** 2 + ty2 == (6 - p) ** 2
xt, yt = float(4 - p), math.sqrt(ty2)   # (8/3, 3.266)
# right-hand twin (touching CB's semicircle) has the same radius 4/3
q = F(4, 3)
ty2b = 2 * (4 + q) ** 2 - 2 * (4 + q) ** 2 + ((4 + q) ** 2 - (q - 4) ** 2)  # (x-8)^2 with x = 4+q
assert (4 + q - 8) ** 2 + ((4 + q) ** 2 - (4 + q - 8) ** 2) == (4 + q) ** 2
yb2 = (4 + q) ** 2 - (q - 4) ** 2
assert (4 + q - 6) ** 2 + yb2 == (6 - q) ** 2
# Choice B story (worded "what you'd get if"): half the average of the small radii
assert F(2 + 4, 2) / 2 == F(3, 2)
# Choices D, E: look-alikes close to the picture (12/7 ~ 1.714); 7/4 misses by only 1/28
assert F(7, 4) - F(12, 7) == F(1, 28)
assert F(15, 8) - F(12, 7) == F(9, 56)
print("choice checks:", {k: (str(a), str(b)) for k, (a, b) in cards.items()})

# Pappus bonus (not narrated, just a consistency check): center height = 2r
assert F(24, 7) == 2 * r

# --- Variant: AC = 2, CB = 6 (radii 1, 3, big 4) -> 12/13 ---
x, y, rv = solve_numeric(1, 3)
assert abs(rv - 12 / 13) < 1e-9, rv
assert abs(x - 20 / 13) < 1e-9 and abs(y - 24 / 13) < 1e-9, (x, y)   # center for the figure
rv = F(12, 13)
# coords: centers 1, 5, 4.  (small)-(big): (x-1)^2-(x-4)^2 = 6x - 15 ; (1+r)^2-(4-r)^2 = 10r - 15 -> x = 5r/3
# (middle)-(big): (x-5)^2-(x-4)^2 = -2x + 9 ; (3+r)^2-(4-r)^2 = 14r - 7 -> x = 8 - 7r
for t in range(-10, 11):
    assert (t - 1) ** 2 - (t - 4) ** 2 == 6 * t - 15
    assert (t - 5) ** 2 - (t - 4) ** 2 == -2 * t + 9
    assert (1 + t) ** 2 - (4 - t) ** 2 == 10 * t - 15
    assert (3 + t) ** 2 - (4 - t) ** 2 == 14 * t - 7
assert 5 * rv / 3 == 8 - 7 * rv
# Descartes: 1 + 1/3 - 1/4 = 13/12, root term 1/3 - 1/12 - 1/4 = 0
assert F(1) + F(1, 3) - F(1, 4) == F(13, 12)
assert F(1, 3) - F(1, 12) - F(1, 4) == 0
assert 1 / F(13, 12) == rv
print("variant radius", rv)
print("ALL CHECKS PASSED")
