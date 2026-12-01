"""Checks for 2026-11-30-xy-plus-2yz-max.

Question (amc_practice_amc10_mock_test_template:c4-078): real x, y, z with x^2 + y^2 + z^2 = 1.
Largest possible value of xy + 2yz?  Choices: 1, sqrt5/2, sqrt2, 3/2, sqrt5; correct_index 1 (sqrt5/2).
Variant: x^2 + y^2 + z^2 = 2, largest 3xy + 4yz = 5.
Run: python3 verify.py  (asserts; prints OK)
"""
import math
import random

import numpy as np

S5 = math.sqrt(5)
ANS = S5 / 2
CHOICES = [1.0, S5 / 2, math.sqrt(2), 1.5, S5]
CORRECT_INDEX = 1


def score(x, y, z):
    return x * y + 2 * y * z


# --- 1. Brute force: dense random search on the sphere + exact eigenvalue -------------------
rng = random.Random(1)
best = -1e9
for _ in range(400_000):
    v = [rng.gauss(0, 1) for _ in range(3)]
    n = math.sqrt(sum(t * t for t in v))
    x, y, z = (t / n for t in v)
    best = max(best, score(x, y, z))
assert best <= ANS + 1e-12, best
assert ANS - best < 1e-3, best
# The max of a quadratic form on the unit sphere = largest eigenvalue of its matrix.
M = np.array([[0, 0.5, 0], [0.5, 0, 1], [0, 1, 0]])
lam = max(np.linalg.eigvalsh(M))
assert abs(lam - ANS) < 1e-12
assert min(range(5), key=lambda i: abs(CHOICES[i] - ANS)) == CORRECT_INDEX

# --- 2. Equality point (sol1 L30-L32) ------------------------------------------------------
x, y, z = 1 / math.sqrt(10), 1 / math.sqrt(2), 2 / math.sqrt(10)
assert abs(x * x + y * y + z * z - 1) < 1e-12
assert abs(x * y - 1 / math.sqrt(20)) < 1e-12          # xy = 1/sqrt20
assert abs(2 * y * z - 4 / math.sqrt(20)) < 1e-12      # 2yz = 4/sqrt20
assert abs(score(x, y, z) - 5 / math.sqrt(20)) < 1e-12
assert abs(5 / math.sqrt(20) - ANS) < 1e-12            # 5/sqrt20 = sqrt5/2
r = math.sqrt(x * x + z * z)
assert abs(r - 1 / math.sqrt(2)) < 1e-12 and abs(y - r) < 1e-12
assert abs(x - r / S5) < 1e-12 and abs(z - 2 * r / S5) < 1e-12   # touch point r(1,2)/sqrt5

# --- 3. Sample round from "asked": (2/3, 2/3, 1/3) scores 8/9 -------------------------------
from fractions import Fraction as F
a, b, c = F(2, 3), F(2, 3), F(1, 3)
assert a * a + b * b + c * c == 1
assert a * b + 2 * b * c == F(8, 9)
assert float(F(8, 9)) < ANS and all(abs(float(F(8, 9)) - ch) > 0.05 for ch in CHOICES)

# --- 4. Solution 1 steps ----------------------------------------------------------------------
# Flipping all three signs keeps the score and the squares.
for _ in range(1000):
    p = [rng.uniform(-1, 1) for _ in range(3)]
    assert abs(score(*p) - score(*[-t for t in p])) < 1e-12
# Line x + 2z = c has slope -1/2 (two across, one down); radius direction (1, 2) is perpendicular.
assert (2) * 1 + (-1) * 2 == 0
assert abs(math.hypot(1, 2) - S5) < 1e-12
# On a circle of radius r, max of x + 2z is sqrt5 * r, at (r/sqrt5, 2r/sqrt5); 5r/sqrt5 = sqrt5 r.
for rr in [0.3, 0.7, 1.0]:
    m = max(rr * math.cos(t) + 2 * rr * math.sin(t) for t in np.linspace(0, 2 * math.pi, 200001))
    assert abs(m - S5 * rr) < 1e-8
    assert abs(rr / S5 + 2 * (2 * rr / S5) - 5 * rr / S5) < 1e-12
    assert abs(5 * rr / S5 - S5 * rr) < 1e-12
# Right triangle, legs y and r, hypotenuse 1 (Thales): height <= 1/2, so area yr/2 <= 1/4, yr <= 1/2.
for _ in range(10000):
    t = rng.uniform(0, math.pi / 2)
    yy, rr = math.cos(t), math.sin(t)
    h = yy * rr / 1.0                      # height to the hypotenuse = legs product / hypotenuse
    assert h <= 0.5 + 1e-12 and yy * rr <= 0.5 + 1e-12
assert abs((1 / math.sqrt(2)) ** 2 - 0.5) < 1e-12

# --- 5. Solution 2 identities -----------------------------------------------------------------
for _ in range(10000):
    x, z, y = (rng.uniform(-2, 2) for _ in range(3))
    lhs = (2 * x - z) ** 2
    assert abs(lhs - (4 * x * x - 4 * x * z + z * z)) < 1e-9
    assert abs((x + 2 * z) ** 2 - (x * x + 4 * x * z + 4 * z * z)) < 1e-9
    # 4x^2 - 4xz + z^2 + (x^2 + 4xz + 4z^2) = 5x^2 + 5z^2  -> (x+2z)^2 <= 5(x^2+z^2)
    assert abs(lhs + (x + 2 * z) ** 2 - 5 * (x * x + z * z)) < 1e-9
    rr = math.hypot(x, z)
    assert (y - rr) ** 2 >= 0 and 2 * y * rr <= y * y + rr * rr + 1e-12
# 2x - z = 0 exactly at the touch point direction z = 2x.
assert abs(2 * (1 / math.sqrt(10)) - 2 / math.sqrt(10)) < 1e-12

# --- 6. Traps ---------------------------------------------------------------------------------
# A = 1: x = 0 gives 2yz <= y^2 + z^2 = 1, reached at y = z = 1/sqrt2; but 1 < sqrt5/2.
best_x0 = max(2 * math.cos(t) * math.sin(t) for t in np.linspace(0, math.pi, 100001))
assert abs(best_x0 - 1) < 1e-9 and 1 < ANS
# D = 3/2: xy <= 1/2 needs x = y = 1/sqrt2 (z = 0); 2yz <= 1 needs y = z = 1/sqrt2 (x = 0).
assert abs(0.5 + 1 - 1.5) < 1e-12
assert 1.5 > ANS
# E = sqrt5: x + 2z = sqrt5 needs x^2 + z^2 = 1, so y = 0; y = 1 forces x = z = 0.
assert S5 > ANS
# C = sqrt2: sqrt2^2 = 2 > 5/4 = (sqrt5/2)^2.
assert abs(ANS ** 2 - 1.25) < 1e-12 and 2 > 1.25
# Every choice above sqrt5/2 is impossible; A is reachable but not the max.
assert all(ch > ANS for i, ch in enumerate(CHOICES) if i in (2, 3, 4))
assert best < 1.5 and best < math.sqrt(2) and best < S5

# --- 7. Variant: x^2 + y^2 + z^2 = 2, max 3xy + 4yz = 5 ---------------------------------------
best_v = -1e9
for _ in range(400_000):
    v = [rng.gauss(0, 1) for _ in range(3)]
    n = math.sqrt(sum(t * t for t in v)) / math.sqrt(2)
    x, y, z = (t / n for t in v)
    best_v = max(best_v, 3 * x * y + 4 * y * z)
assert best_v <= 5 + 1e-9 and 5 - best_v < 5e-3, best_v
Mv = np.array([[0, 1.5, 0], [1.5, 0, 2], [0, 2, 0]])
assert abs(2 * max(np.linalg.eigvalsh(Mv)) - 5) < 1e-12
x, y, z = F(3, 5), F(1), F(4, 5)
assert x * x + y * y + z * z == 2 and 3 * x * y + 4 * y * z == 5
assert math.hypot(3, 4) == 5                     # step three across, four up has length 5
# y^2 + r^2 = 2 -> 2yr <= 2 -> yr <= 1, equality y = r = 1.
assert x * x + z * z == 1

# --- 8. Figure coordinates used in the brief --------------------------------------------------
# Solution-1 circle figure: radius r drawn generic (not 1/sqrt2 shown as a number); touch point direction (1,2).
# Intro "budget bar": segments 4/9, 4/9, 1/9 of the bar.
assert F(4, 9) + F(4, 9) + F(1, 9) == 1

print("OK: max =", ANS, "(choice B), brute", best, "; variant max 5, brute", best_v)
