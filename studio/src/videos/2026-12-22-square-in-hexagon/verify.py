"""Checks for 2026-12-22-square-in-hexagon (amc_practice_amc10_mock_test_template:c2-029).

Largest square inside a regular hexagon with side 1. Answer 3 - sqrt3 (choice B, index 1).
Brute force: for each tilt angle, a linear program finds the biggest square (free centre, free size)
whose 4 corners lie inside the hexagon (all 6 half-planes). Then the same for the variant
(equilateral triangle, side 2): answer 4*sqrt3 - 6.
"""
from math import sqrt, cos, sin, pi, tan, radians, isclose
import numpy as np
from scipy.optimize import linprog

R3 = sqrt(3)

def halfplanes(verts):
    """Inside of a convex CCW polygon as rows (a, b, c): a x + b y <= c."""
    rows = []
    n = len(verts)
    for i in range(n):
        (x1, y1), (x2, y2) = verts[i], verts[(i + 1) % n]
        a, b = (y2 - y1), -(x2 - x1)          # outward normal for CCW
        rows.append((a, b, a * x1 + b * y1))
    return rows

def biggest_square(verts, theta):
    """Max side s of a square tilted by theta with free centre (cx, cy) inside the polygon."""
    hp = halfplanes(verts)
    u = (cos(theta), sin(theta)); v = (-sin(theta), cos(theta))
    A, b = [], []
    for su in (-0.5, 0.5):
        for sv in (-0.5, 0.5):
            # corner = c + s*(su*u + sv*v)
            dx, dy = su * u[0] + sv * v[0], su * u[1] + sv * v[1]
            for (a, bb, c) in hp:
                A.append([a, bb, a * dx + bb * dy]); b.append(c)
    res = linprog([0, 0, -1], A_ub=A, b_ub=b, bounds=[(None, None)] * 2 + [(0, None)])
    assert res.success
    return res.x[2], res.x[:2]

# Hexagon, flat top and bottom (two sides horizontal), centre at the origin.
HEX = [(1, 0), (0.5, R3 / 2), (-0.5, R3 / 2), (-1, 0), (-0.5, -R3 / 2), (0.5, -R3 / 2)]

best = max((biggest_square(HEX, radians(t / 10))[0], t / 10) for t in range(0, 901))
print("hexagon brute force: best side %.6f at tilt %.1f deg" % best)
ANS = 3 - R3
assert isclose(best[0], ANS, abs_tol=1e-6), best
assert best[1] % 30 < 1e-9 or abs(best[1] % 30 - 30) < 1e-9  # upright square (or a 30-degree copy of it)
s0, c0 = biggest_square(HEX, 0)
assert isclose(s0, ANS, abs_tol=1e-9) and abs(c0[0]) < 1e-6 and abs(c0[1]) < 1e-6  # centred
# Tilting really makes it smaller (shown in the sanity scene): 15 degrees is the worst.
s15 = biggest_square(HEX, radians(15))[0]
print("tilt 15 deg: %.4f" % s15)
assert s15 < ANS - 0.03

# Choices: index 1 is 3 - sqrt3, and it is the only one equal to the brute force answer.
choices = [R3 / 2, 3 - R3, sqrt(2), 2 * R3 - 2, R3]
assert [i for i, c in enumerate(choices) if isclose(c, best[0], abs_tol=1e-6)] == [1]

# Solution 1: 30-60-90 corner triangle. Half side h, corner (h, h), hexagon vertex (1, 0).
# Legs h (up) and 1 - h (across), angle 60 deg at (1, 0): h = sqrt3 (1 - h).
h = R3 / (R3 + 1)
assert isclose(h, R3 * (1 - h))
assert isclose(tan(radians(60)), h / (1 - h))
assert isclose(2 * h, 2 * R3 / (R3 + 1)) and isclose(2 * h, ANS)
# Rationalising: 2 sqrt3 (sqrt3 - 1) / ((sqrt3 + 1)(sqrt3 - 1)) = (6 - 2 sqrt3) / 2 = 3 - sqrt3.
assert isclose((R3 + 1) * (R3 - 1), 2) and isclose(2 * R3 * (R3 - 1), 6 - 2 * R3)
# The corner (h, h) is on the slanted side sqrt3 x + y = sqrt3 (from (1,0) to (1/2, sqrt3/2)).
assert isclose(R3 * h + h, R3) and 0.5 <= h <= 1
# Top and bottom sides are NOT touched: h < sqrt3/2.
assert h < R3 / 2 - 0.2
print("half side h = %.4f, top at %.4f (gap %.4f)" % (h, R3 / 2, R3 / 2 - h))

# Solution 2: the hexagon's width shrinks steadily from 2 (middle) to 1 (top, height sqrt3/2).
def width(y):
    return 2 - 2 * abs(y) / R3
assert isclose(width(0), 2) and isclose(width(R3 / 2), 1)
for y in np.linspace(0, R3 / 2, 11):  # matches the real hexagon chord
    x_right = 1 - y / R3
    assert isclose(R3 * x_right + y, R3)
    assert isclose(width(y), 2 * x_right)
# Each side moves in by y/sqrt3 (30-60-90: short leg = long leg / sqrt3).
s = ANS
assert isclose(width(s / 2), s)                 # s = 2 - s/sqrt3
assert isclose(s * (1 + 1 / R3), 2)
assert isclose(s * (R3 + 1), 2 * R3)

# Traps
# A: sqrt3/2 = half the distance between opposite sides (the hexagon's height is sqrt3).
assert isclose(choices[0], R3 / 2)
# C: sqrt2 = square inscribed in the circle of radius 1 through the corners. Its corner pokes out.
c = sqrt(2) / 2
assert R3 * c + c > R3 + 0.15          # (0.707, 0.707) is outside the slanted side
print("sqrt2 corner check: %.3f vs %.3f" % (R3 * c + c, R3))
assert sqrt(2) > ANS
# D: 2 sqrt3 - 2 = a rationalising slip (the right way gives (6 - 2 sqrt3)/2 = 3 - sqrt3).
# D is not equal to 2 sqrt3/(sqrt3 + 1): it is bigger, so that square does not fit.
assert isclose(2 * R3 * (R3 - 1), 6 - 2 * R3) and not isclose(2 * R3 - 2, ANS)
assert 2 * R3 - 2 > 2 * R3 / (R3 + 1)
# Every choice bigger than the answer really fails: the square sticks out.
for i in (2, 3, 4):
    assert choices[i] > ANS + 0.1
    hh = choices[i] / 2
    assert R3 * hh + hh > R3          # upright, centred: corner outside
# E: sqrt3 square: its top side at height sqrt3/2 is 1.732 wide but the hexagon's top is only 1 wide.
assert R3 > width(R3 / 2)
# A is too small: sqrt3/2 < 3 - sqrt3, and a bigger square fits.
assert choices[0] < ANS
print("decimals: A %.3f B %.3f C %.3f D %.3f E %.3f" % tuple(choices))

# Variant: equilateral triangle, side 2, largest square. Answer 4 sqrt3 - 6.
TRI = [(-1, 0), (1, 0), (0, R3)]
bt = max((biggest_square(TRI, radians(t / 10))[0], t / 10) for t in range(0, 901))
VAR = 4 * R3 - 6
print("triangle brute force: best side %.6f at tilt %.1f deg (4 sqrt3 - 6 = %.6f)" % (bt[0], bt[1], VAR))
assert isclose(bt[0], VAR, abs_tol=1e-6)
sq0, cq0 = biggest_square(TRI, 0)
assert isclose(sq0, VAR, abs_tol=1e-9)
# Square on the base, top corners at (s/2, s). Width of the triangle at height y: 2 - 2y/sqrt3.
def twidth(y):
    return 2 - 2 * y / R3
assert isclose(twidth(VAR), VAR)                  # s = 2 - 2s/sqrt3
assert isclose(VAR * (2 + R3), 2 * R3)            # s (2 + sqrt3) = 2 sqrt3
assert isclose(2 * R3 * (2 - R3), VAR)            # times (2 - sqrt3)/(2 - sqrt3), bottom = 4 - 3 = 1
# 30-60-90 corner triangle: legs s (up) and (2 - s)/2 (across), angle 60 deg at the base corner.
assert isclose(VAR / ((2 - VAR) / 2), R3)
print("variant ~ %.3f" % VAR)
print("ALL CHECKS PASS")

# Data for the sol1-tilt graph (biggest square side vs tilt, 0..30 degrees in 1-degree steps).
if __name__ == "__main__":
    import json, os
    pts = [[t, round(biggest_square(HEX, radians(t))[0], 5)] for t in range(0, 31)]
    assert isclose(pts[0][1], ANS, abs_tol=1e-4) and isclose(pts[30][1], ANS, abs_tol=1e-4)
    assert all(p[1] <= ANS + 1e-6 for p in pts)
    json.dump(pts, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "tilt.json"), "w"))
    print("tilt.json written:", pts[0], pts[15], pts[30])
