"""Verify amc_practice_amc10_mixed_template:c2-026 (square side 6, four radius-6 disks at the corners).

Square A(0,0) B(6,0) C(6,6) D(0,6), y up. Region = inside all four disks.
"""
from math import sqrt, pi, radians, sin, atan2, degrees, isclose

R3 = sqrt(3)
A, B, C, D = (0, 0), (6, 0), (6, 6), (0, 6)
ANSWER = 36 + 12 * pi - 36 * R3
CHOICES = [12 * pi - 36, 72 - 36 * R3, 36 + 12 * pi - 36 * R3, 72 + 24 * pi - 72 * R3, 36 * R3 - 36]
CORRECT_INDEX = 2


def area_inside_all(centers, r, xlo, xhi, n=400_000):
    """Midpoint-rule integral over x of the y-interval inside every disk (exact per x)."""
    h = (xhi - xlo) / n
    tot = 0.0
    for i in range(n):
        x = xlo + (i + 0.5) * h
        lo, hi = -1e9, 1e9
        ok = True
        for (cx, cy) in centers:
            dx = x - cx
            if abs(dx) >= r:
                ok = False
                break
            w = sqrt(r * r - dx * dx)
            lo, hi = max(lo, cy - w), min(hi, cy + w)
        if ok and hi > lo:
            tot += (hi - lo) * h
    return tot


# brute force
num = area_inside_all([A, B, C, D], 6, -1, 7)
print("numeric area", num, "formula", ANSWER)
assert abs(num - ANSWER) < 1e-6
best = min(range(5), key=lambda i: abs(CHOICES[i] - num))
assert best == CORRECT_INDEX
print("choices ~", [round(c, 3) for c in CHOICES])

# corners of the region
PT, PR, PB, PL = (3, 3 * R3), (3 * R3, 3), (3, 6 - 3 * R3), (6 - 3 * R3, 3)
dist = lambda p, q: sqrt((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2)
assert isclose(dist(PT, A), 6) and isclose(dist(PT, B), 6)   # equilateral ABPT
assert isclose(dist(PR, A), 6) and isclose(dist(PR, D), 6)   # equilateral ADPR
assert isclose(dist(PB, C), 6) and isclose(dist(PB, D), 6)   # triangle on top side pointing down
for P in (PT, PR, PB, PL):
    assert all(dist(P, Q) <= 6 + 1e-12 for Q in (A, B, C, D))
assert isclose(3 * R3, sqrt(36 - 9))  # equilateral height by Pythagoras

# Solution 1: tilted square + 4 caps
d = 3 * R3 - (6 - 3 * R3)
assert isclose(d, 6 * R3 - 6)
assert isclose(d * d, 144 - 72 * R3)
sq = d * d / 2
assert isclose(sq, 72 - 36 * R3)
assert isclose(dist(PT, PR) ** 2, sq)  # really a square with that area (side^2)
angT, angR = degrees(atan2(PT[1], PT[0])), degrees(atan2(PR[1], PR[0]))
assert isclose(angT, 60) and isclose(angR, 30)
sector = pi * 36 * 30 / 360
assert isclose(sector, 3 * pi)
tri = 0.5 * 6 * 3  # height = 6 sin30 = 3
assert isclose(tri, 0.5 * 6 * 6 * sin(radians(30)))
cap = sector - tri
assert isclose(cap, 3 * pi - 9)
assert isclose(4 * cap, 12 * pi - 36)
assert isclose(sq + 4 * cap, ANSWER)
# the cap between PT and PR is bounded by circle A (far corner): midpoint of that arc is on circle A and inside others
m = (6 * __import__("math").cos(radians(45)), 6 * sin(radians(45)))
assert all(dist(m, Q) <= 6 for Q in (B, C, D))

# Solution 2: four slices = 30deg sector from A minus dart A-PR-O-PT
O = (3, 3)
assert dist(O, A) < 6
tri_AOPT = 0.5 * (PT[1] - O[1]) * 3  # base on x=3, height 3
assert isclose(tri_AOPT, (9 * R3 - 9) / 2)
dart = 2 * tri_AOPT
assert isclose(dart, 9 * R3 - 9)
# O is on A's side of chord PT-PR (so slice = sector - dart)
assert O[0] + O[1] < PT[0] + PT[1]
slice_ = 3 * pi - dart
assert isclose(slice_, 3 * pi - 9 * R3 + 9)
assert isclose(4 * slice_, ANSWER)
# numeric check of one slice: region in the angle at O between rays to PR (0 deg) and PT (90 deg) = quarter of region by symmetry
assert isclose(num / 4, slice_, rel_tol=1e-7)

# Traps
assert isclose(CHOICES[0], 4 * cap)                  # A: caps only
assert isclose(CHOICES[1], sq)                       # B: square only
cap60 = pi * 36 / 6 - 9 * R3
assert isclose(CHOICES[3], sq + 4 * cap60)           # D: 60-degree caps
box = (3 * R3 - (6 - 3 * R3)) ** 2
assert isclose(box, 144 - 72 * R3)
assert box < 20 and CHOICES[3] > 22 and CHOICES[4] > 26   # D, E don't fit in the bounding box
assert num < box
# region inside bounding box: arc of circle A from 30 to 60 deg has max x at 30 deg = 3 root 3
assert isclose(6 * __import__("math").cos(radians(30)), 3 * R3)
print("box", box, "D", CHOICES[3], "E", CHOICES[4])

# Variant: equilateral triangle side 6, radius-6 disks at its corners -> Reuleaux triangle
T = [(0, 0), (6, 0), (3, 3 * R3)]
vnum = area_inside_all(T, 6, -1, 7)
tri_area = R3 / 4 * 36
assert isclose(tri_area, 9 * R3)
cap_v = 36 * pi / 6 - 9 * R3
assert isclose(cap_v, 6 * pi - 9 * R3)
v = tri_area + 3 * cap_v
assert isclose(v, 18 * pi - 18 * R3)
assert abs(vnum - v) < 1e-6
print("variant", vnum, v)
print("ALL CHECKS PASSED")
