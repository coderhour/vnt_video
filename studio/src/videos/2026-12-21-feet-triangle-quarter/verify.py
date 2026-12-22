"""Checks for amc_practice_amc10_geometry_template:c2-056 (feet-of-perpendiculars triangle).

Equilateral triangle, side 8*sqrt3. P inside, distances 3 and 4 to two sides.
Feet of the three perpendiculars form a triangle: area = 47*sqrt3/4 (choice C, index 2).
"""
from fractions import Fraction as F
import itertools, math, random

r3 = math.sqrt(3)

def foot(P, A, B):
    ax, ay = A; bx, by = B; px, py = P
    dx, dy = bx - ax, by - ay
    t = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)
    assert -1e-12 <= t <= 1 + 1e-12, "foot must land on the side itself"
    return (ax + t * dx, ay + t * dy)

def dist_line(P, A, B):
    ax, ay = A; bx, by = B; px, py = P
    return abs((bx - ax) * (py - ay) - (by - ay) * (px - ax)) / math.hypot(bx - ax, by - ay)

def shoelace(pts):
    s = 0
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        s += x1 * y2 - x2 * y1
    return abs(s) / 2

def setup(side, d_bc, d_ab):
    """Maths coords (y up): B=(0,0), C=(side,0), A=(side/2, side*sqrt3/2). AB is y = sqrt3 x."""
    B = (0.0, 0.0); C = (side, 0.0); A = (side / 2, side * r3 / 2)
    y = d_bc
    x = (2 * d_ab + y) / r3          # (sqrt3 x - y)/2 = d_ab
    P = (x, y)
    return A, B, C, P

def feet_area(side, d_bc, d_ab):
    A, B, C, P = setup(side, d_bc, d_ab)
    feet = [foot(P, B, C), foot(P, C, A), foot(P, A, B)]
    return A, B, C, P, feet, shoelace(feet)

# ---------- main question ----------
side = 8 * r3
h = side * r3 / 2
assert abs(h - 12) < 1e-12                       # height 12 (half side 4 sqrt3, sqrt(192-48)=12)
A, B, C, P, feet, area = feet_area(side, 3, 4)
dists = [dist_line(P, B, C), dist_line(P, A, B), dist_line(P, C, A)]
assert all(abs(a - b) < 1e-9 for a, b in zip(dists, [3, 4, 5])), dists   # third distance 5
assert abs(sum(dists) - h) < 1e-9                # Viviani: sum = height
ans = 47 * r3 / 4
assert abs(area - ans) < 1e-9, area
print("P =", P, "feet =", feet, "area =", area, "= 47 sqrt3/4 =", ans)

# P inside (all three distances positive and sum = height) - checked above; also P is
# NOT the centre (centre is (4 sqrt3, 4) = distances 4,4,4).
assert abs(P[0] - 11 / r3) < 1e-12 and P[1] == 3

# Viviani by area split: 1/2 * side * (3+4+d) = big area = 48 sqrt3
big = r3 / 4 * side ** 2
assert abs(big - 48 * r3) < 1e-9
assert abs(0.5 * side * 12 - big) < 1e-9

# 120 degrees at P between perpendiculars to two sides meeting at 60 degrees
def angle(P, X, Y):
    v = (X[0] - P[0], X[1] - P[1]); w = (Y[0] - P[0], Y[1] - P[1])
    return math.degrees(math.acos((v[0] * w[0] + v[1] * w[1]) / math.hypot(*v) / math.hypot(*w)))
for X, Y in itertools.combinations(feet, 2):
    assert abs(angle(P, X, Y) - 120) < 1e-9

# Solution 1: each piece = 1/2 * a * (b * sqrt3/2)
pieces = {(3, 4): 3 * r3, (4, 5): 5 * r3, (5, 3): 15 * r3 / 4}
for (a, b), v in pieces.items():
    assert abs(0.5 * a * (b * r3 / 2) - v) < 1e-12
    assert abs(0.5 * a * b * math.sin(math.radians(120)) - v) < 1e-12
assert abs(sum(pieces.values()) - ans) < 1e-12
# the three pieces really are the three triangles P-foot-foot
fb, fc, fa = feet  # foot on BC (3), on CA (5), on AB (4)
assert abs(shoelace([P, fb, fa]) - 3 * r3) < 1e-9          # arms 3 and 4
assert abs(shoelace([P, fa, fc]) - 5 * r3) < 1e-9          # arms 4 and 5
assert abs(shoelace([P, fc, fb]) - 15 * r3 / 4) < 1e-9     # arms 5 and 3
# 30-60-90 height: arm 4 at 60 deg to the extension of arm 3 -> height 2 sqrt3
assert abs(4 * math.sin(math.radians(60)) - 2 * r3) < 1e-12

# Solution 2: tiny unit equilateral triangles (area sqrt3/4).
unit = r3 / 4
# flipping one arm (120 -> 60 deg) keeps the area: same base, same height
for a, b in [(3, 4), (4, 5), (5, 3)]:
    assert abs(0.5 * a * b * math.sin(math.radians(60)) - 0.5 * a * b * math.sin(math.radians(120))) < 1e-12
# a x b parallelogram on the triangle grid holds 2ab unit triangles (count them by brute force)
def count_unit_triangles(a, b):
    # lattice coords (i, j) -> i*(1,0) + j*(1/2, sqrt3/2); up triangles at (i,j),(i+1,j),(i,j+1); down at (i+1,j),(i,j+1),(i+1,j+1)
    n = 0
    for i in range(a):
        for j in range(b):
            n += 2
    return n
for a, b in [(3, 4), (4, 5), (5, 3)]:
    assert count_unit_triangles(a, b) == 2 * a * b
    assert abs(a * b * r3 / 2 - 2 * a * b * unit) < 1e-12        # parallelogram area = 2ab units
assert 3 * 4 + 4 * 5 + 5 * 3 == 47
assert abs(47 * unit - ans) < 1e-12

# Hook: bigger or smaller than a quarter of the big triangle?
assert abs(big / unit - 192) < 1e-9 and 192 // 4 == 48
assert area < big / 4 and abs(big / 4 - 48 * unit) < 1e-9          # 47 < 48 tiny triangles: smaller, by one
print("ratio =", area / big, "(quarter = 0.25), 47/192 =", 47 / 192)
# centre: distances 4,4,4 -> 48 units = exactly a quarter
_, _, _, Pc, _, ac = feet_area(side, 4, 4)
assert abs(Pc[0] - 4 * r3) < 1e-12 and abs(ac - big / 4) < 1e-9
# anywhere else inside it is smaller (ab+bc+ca <= (a+b+c)^2/3 = 48)
random.seed(1)
for _ in range(20000):
    a = random.uniform(0.01, 11.98); b = random.uniform(0.01, 12 - a - 0.005); c = 12 - a - b
    assert a * b + b * c + c * a <= 48 + 1e-9
    _, _, _, _, _, ar = feet_area(side, a, b)
    assert ar <= big / 4 + 1e-9

# Wrong choices
choices = [47 * r3 / 8, 35 * r3 / 4, 47 * r3 / 4, 47 * r3 / 2, 47 * r3]
assert choices.index(min(choices, key=lambda v: abs(v - area))) == 2   # correct_index 2
assert abs(choices[1] - (4 * 5 + 5 * 3) * unit) < 1e-12               # B: leaves out the 3*4 piece
assert abs(choices[3] - 47 * r3 / 2) < 1e-12 and abs(choices[3] - 47 * math.sin(math.radians(120))) < 1e-12  # D: no 1/2
assert abs(choices[0] - ans / 2) < 1e-12                               # A: halved one time too many
assert abs(choices[4] - 47 * r3) < 1e-12                               # E: drops both halves (ab * sqrt3)
assert abs(choices[4] - 4 * ans) < 1e-12

# ---------- variant ----------
# Equilateral triangle with side 6 sqrt3, distances 2 and 3 -> height 9, third 4.
vs = 6 * r3
assert abs(vs * r3 / 2 - 9) < 1e-12
A2, B2, C2, P2, feet2, area2 = feet_area(vs, 2, 3)
d2 = [dist_line(P2, B2, C2), dist_line(P2, A2, B2), dist_line(P2, C2, A2)]
assert all(abs(x - y) < 1e-9 for x, y in zip(d2, [2, 3, 4])), d2
assert 2 * 3 + 3 * 4 + 4 * 2 == 26
assert abs(area2 - 26 * unit) < 1e-9 and abs(area2 - 13 * r3 / 2) < 1e-9
bigv = r3 / 4 * vs ** 2
assert abs(bigv / unit - 108) < 1e-9 and area2 < bigv / 4         # 26 < 27 tiny triangles
print("variant area =", area2, "= 13 sqrt3/2")
print("ALL CHECKS PASS")
