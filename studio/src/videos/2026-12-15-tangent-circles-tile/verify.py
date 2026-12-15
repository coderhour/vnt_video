"""verify.py for 2026-12-15-tangent-circles-tile (amc_practice_amc10_mixed_template:c2-050).
Square ABCD, side s, A=(0,0), B=(s,0), C=(s,s), D=(0,s) (math coords, y up).
For each side: circle through its endpoints, tangent to the opposite side.
Second crossing points of neighboring circles -> quadrilateral -> area."""
from fractions import Fraction as F
import math, itertools

CHOICES = [36, 64, 72, 81, 100]
CORRECT_INDEX = 3

def circles(s):
    s = F(s)
    # side AB: center (s/2, k), radius s-k, (s/2)^2 + k^2 = (s-k)^2  ->  k = 3s/8
    k = F(3, 8) * s
    r = s - k
    assert (s / 2) ** 2 + k ** 2 == r ** 2
    # check tangency to top side: center height + r == s
    assert k + r == s
    cAB = ((s / 2, k), r)
    cBC = ((s - k, s / 2), r)      # through B, C; tangent to x=0
    cCD = ((s / 2, s - k), r)      # through C, D; tangent to y=0
    cDA = ((k, s / 2), r)          # through D, A; tangent to x=s
    return [cAB, cBC, cCD, cDA], k, r

def on(c, p, tol=1e-9):
    (cx, cy), r = c
    return abs(math.hypot(p[0] - cx, p[1] - cy) - r) < tol

def intersect(c1, c2):
    (x1, y1), r1 = c1; (x2, y2), r2 = c2
    x1, y1, r1, x2, y2, r2 = map(float, (x1, y1, r1, x2, y2, r2))
    d = math.hypot(x2 - x1, y2 - y1)
    a = (r1 * r1 - r2 * r2 + d * d) / (2 * d)
    h = math.sqrt(max(r1 * r1 - a * a, 0))
    xm, ym = x1 + a * (x2 - x1) / d, y1 + a * (y2 - y1) / d
    return [(xm + h * (y2 - y1) / d, ym - h * (x2 - x1) / d), (xm - h * (y2 - y1) / d, ym + h * (x2 - x1) / d)]

def shoelace(pts):
    return abs(sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))) / 2

def solve(s):
    cs, k, r = circles(s)
    corners = [(0, 0), (s, 0), (s, s), (0, s)]  # A B C D
    shared = [corners[1], corners[2], corners[3], corners[0]]  # AB&BC share B, BC&CD share C, ...
    pts = []
    for i in range(4):
        P = intersect(cs[i], cs[(i + 1) % 4])
        other = [p for p in P if math.hypot(p[0] - shared[i][0], p[1] - shared[i][1]) > 1e-6]
        assert len(other) == 1
        pts.append(other[0])
    # order around the center for shoelace
    cx = cy = s / 2
    pts_sorted = sorted(pts, key=lambda p: math.atan2(p[1] - cy, p[0] - cx))
    return pts, shoelace(pts_sorted), k, r

# ---------- main question, s = 12 ----------
pts, area, k, r = solve(12)
assert k == F(9, 2) and r == F(15, 2)             # "k is four and a half, radius seven and a half"
assert 6 ** 2 + k ** 2 == (12 - k) ** 2           # 6^2 + k^2 = (12-k)^2
assert 36 == 144 - 24 * k                          # "36 = 144 - 24k"
P = pts[0]                                         # circles AB & BC
assert abs(P[0] - 1.5) < 1e-9 and abs(P[1] - 10.5) < 1e-9   # near D, on BD
assert abs(P[0] + P[1] - 12) < 1e-9                # on diagonal BD (x + y = 12)
expected = {(1.5, 10.5), (1.5, 1.5), (10.5, 1.5), (10.5, 10.5)}
assert {(round(x, 9), round(y, 9)) for x, y in pts} == expected
print("crossings:", [(round(x, 3), round(y, 3)) for x, y in pts])
# which diagonal each crossing is on: AB&BC -> BD (near D), BC&CD -> AC (near A), CD&DA -> BD (near B), DA&AB -> AC (near C)
assert [(round(x, 3), round(y, 3)) for x, y in pts] == [(1.5, 10.5), (1.5, 1.5), (10.5, 1.5), (10.5, 10.5)]
assert abs(area - 81) < 1e-9
assert CHOICES[CORRECT_INDEX] == 81
assert 12 - 3 == 9 and 9 * 9 == 81                 # "side 12 minus 3 is 9; 9 times 9"

# fold along BD: (x, y) -> (12 - y, 12 - x) swaps circle AB and circle BC, fixes B and D, A <-> C
fold = lambda p: (12 - p[1], 12 - p[0])
cs, _, _ = circles(12)
assert fold((0, 0)) == (12, 12) and fold((12, 0)) == (12, 0) and fold((0, 12)) == (0, 12)
c_ab, c_bc = cs[0], cs[1]
assert fold(tuple(map(float, c_ab[0]))) == tuple(map(float, c_bc[0])) and c_ab[1] == c_bc[1]
# top side y=12 maps to left side x=0
assert fold((5, 12))[0] == 0
# quarter turn about (6,6): (x,y) -> (12 - y, x) maps each circle to the next and each point to the next
turn = lambda p: (12 - p[1], p[0])
for i in range(4):
    a = tuple(map(float, cs[i][0])); b = tuple(map(float, cs[(i + 1) % 4][0]))
    assert turn(a) == b, (i, a, b)
assert {tuple(round(v, 9) for v in turn(p)) for p in pts} == expected

# solution 1 algebra on diagonal BD: point (t, 12 - t)
# (t-6)^2 + (15/2 - t)^2 = (15/2)^2  ->  2t^2 - 27t + 36 = 0 = (t-12)(2t-3)
for t in [F(x, 4) for x in range(-40, 100)]:
    lhs = (t - 6) ** 2 + (F(15, 2) - t) ** 2 - F(15, 2) ** 2
    assert lhs == 2 * t * t - 27 * t + 36 == (t - 12) * (2 * t - 3)
roots = [t for t in [F(x, 2) for x in range(-50, 50)] if 2 * t * t - 27 * t + 36 == 0]
assert roots == [F(3, 2), 12]
assert 12 - F(3, 2) == F(21, 2)                    # "ten and a half up"

# solution 2: tangent-secant from D. Circle AB touches top side at its middle M=(6,12); DM = 6
M = (6, 12)
assert on(c_ab, M)
assert abs(math.hypot(6 - float(c_ab[0][0]), 12 - float(c_ab[0][1])) - float(c_ab[1])) < 1e-12
DM2 = 36
power_D = (0 - 6) ** 2 + (12 - F(9, 2)) ** 2 - F(15, 2) ** 2
assert power_D == DM2
x = F(3, 2)
DP = x * math.sqrt(2); DB = 12 * math.sqrt(2)
assert abs(DP * DB - 36) < 1e-9 and abs(math.hypot(P[0] - 0, P[1] - 12) - DP) < 1e-9
assert 24 * x == 36                                 # x root 2 * 12 root 2 = 24x = 36

# ---------- traps ----------
# A 36: each point a quarter of the side (3) in -> side 12 - 6 = 6 -> 36
assert (12 - 2 * 3) ** 2 == 36 and 12 / 4 == 3
# C 72: square through the side midpoints = half of 144
mids = [(6, 0), (12, 6), (6, 12), (0, 6)]
assert shoelace(mids) == 72 == 144 / 2
# B 64, E 100: squares of side 8 and 10 = points 2 and 1 in from the sides
assert 8 ** 2 == 64 and 10 ** 2 == 100 and 12 - 2 * 2 == 8 and 12 - 2 * 1 == 10
assert x not in (1, 2)

# ---------- variant: side 24 ----------
pts24, area24, k24, r24 = solve(24)
assert k24 == 9 and r24 == 15                       # 9-12-15 triangle
assert abs(area24 - 324) < 1e-9
# tangent-secant: DM = 12, DM^2 = 144, x root2 * 24 root2 = 48x = 144 -> x = 3; side 24 - 6 = 18; area 324
assert 12 ** 2 == 144 and 144 / 48 == 3 and 24 - 2 * 3 == 18 and 18 * 18 == 324
P24 = pts24[0]
assert abs(P24[0] - 3) < 1e-9 and abs(P24[1] - 21) < 1e-9
assert 324 not in CHOICES
# the variant answer (324) and its side 18 are never spoken before the variant pause
spoken_before = {12, 6, 4.5, 7.5, 36, 144, 24, 2, 27, 3, 1.5, 9, 81, 64, 72, 100, 8, 10, 1, 4}
assert 324 not in spoken_before and 18 not in spoken_before

# general: the gap is always s/8
for s in range(2, 41):
    p, a, _, _ = solve(s)
    assert abs(p[0][0] - s / 8) < 1e-9 and abs(a - (3 * s / 4) ** 2) < 1e-6

# ---------- pre-pause figure: off-scale check ----------
# Before the pause only the square (side 12) and circle AB (center height 4.5, radius 7.5) are drawn;
# no crossing point, no inner quadrilateral. Squares of the drawn lengths used as a "ruler" for the area:
drawn = {"side 12": 12, "radius 7.5": 7.5, "center height 4.5": 4.5, "gap below AB 3": 3}
for name, L in drawn.items():
    a = L * L
    nearest = min(CHOICES, key=lambda c: abs(c - a))
    assert nearest != 81, (name, a)
    print(f"pre-pause {name}: square = {a}, nearest choice {nearest}")
# Known exception (brief: never marked before the pause): circle AB re-crosses AD and BC at height 9 -> 81.
assert on(c_ab, (0, 9)) and on(c_ab, (12, 9))
# thumb: off-scale circles, radius 0.55*side through each side's corners -> inner square area must not be nearest 81
def thumb_area(s=12, rf=0.55):
    r = rf * s; k = math.sqrt(r * r - (s / 2) ** 2)
    cs_ = [((s / 2, k), r), ((s - k, s / 2), r), ((s / 2, s - k), r), ((k, s / 2), r)]
    shared = [(s, 0), (s, s), (0, s), (0, 0)]
    ps = []
    for i in range(4):
        P_ = [p for p in intersect(cs_[i], cs_[(i + 1) % 4]) if math.hypot(p[0] - shared[i][0], p[1] - shared[i][1]) > 1e-6]
        ps.append(P_[0])
    ps.sort(key=lambda p: math.atan2(p[1] - s / 2, p[0] - s / 2))
    return shoelace(ps)
ta = thumb_area()
assert min(CHOICES, key=lambda c: abs(c - ta)) != 81
print(f"thumb (r = 0.55 side): inner area {ta:.1f}, nearest choice {min(CHOICES, key=lambda c: abs(c - ta))}")
print("area:", area, "-> choice D (81). Variant (side 24):", area24)
print("ALL OK")
