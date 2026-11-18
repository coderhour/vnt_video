"""Verify every number in the sectors & segments formula video (run: python3 verify.py).

Exact values are kept as (pi coefficient, whole part, sqrt3 coefficient) with Fractions; every region is also
measured numerically (point counting on a fine grid) and compared with the closed form.
"""
from fractions import Fraction as F
import math

PI, S3 = math.pi, math.sqrt(3)


def val(p=0, w=0, s=0):
    """p*pi + w + s*sqrt3 as a float."""
    return float(p) * PI + float(w) + float(s) * S3


def grid_area(inside, x0, x1, y0, y1, n=1500):
    """Midpoint-rule area of {inside(x, y)} over the box."""
    dx, dy = (x1 - x0) / n, (y1 - y0) / n
    cnt = 0
    for i in range(n):
        x = x0 + (i + 0.5) * dx
        for j in range(n):
            if inside(x, y0 + (j + 0.5) * dy):
                cnt += 1
    return cnt * dx * dy


def close(a, b, tol):
    assert abs(a - b) < tol, (a, b)


def sector_area(theta, r):   # -> pi coefficient
    return F(theta, 360) * r * r


def arc(theta, r):           # -> pi coefficient
    return F(theta, 360) * 2 * r


# ---------------- Proof: pizza slices ----------------
# k equal slices: angle 360/k each, area 1/k, crust 1/k; 1-degree slices: theta of them = theta/360
for k in range(1, 361):
    assert F(360, k) * k == 360
assert F(360, 6) == 60 and F(60, 360) == F(1, 6)
for theta in range(1, 361):
    for r in range(1, 13):
        assert sector_area(theta, r) == F(theta, 360) * r * r          # theta/360 * pi r^2
        assert arc(theta, r) == F(theta, 360) * 2 * r                   # theta/360 * 2 pi r
        # pro tip: sector area = 1/2 * r * arc
        assert sector_area(theta, r) == F(1, 2) * r * arc(theta, r)
# numeric: a 60-degree sector of radius 3 really is pi*9/6
th = math.radians(60)
close(grid_area(lambda x, y: x * x + y * y <= 9 and 0 <= math.atan2(y, x) <= th, -3, 3, -3, 3, 1200),
      val(sector_area(60, 3)), 0.02)

# Special triangles: 90 deg -> right isosceles r^2/2; 60 deg -> equilateral sqrt3/4 r^2
for r in range(1, 20):
    # two radii at 90 degrees: legs r, r
    assert F(r * r, 2) == F(1, 2) * r * r
    # isosceles with apex 60: base angles equal, sum 120 -> each 60 -> equilateral
    assert (180 - 60) / 2 == 60
    # height^2 = r^2 - (r/2)^2 = 3r^2/4 ; area = 1/2 * r * (sqrt3/2) r = sqrt3/4 r^2
    assert F(r * r) - F(r, 2) ** 2 == F(3 * r * r, 4)
    close(0.5 * r * math.sqrt(F(3 * r * r, 4)), S3 / 4 * r * r, 1e-9)
    # chord of a 60-degree sector equals r (law of cosines)
    close(math.sqrt(2 * r * r - 2 * r * r * math.cos(th)), r, 1e-9)

# ---------------- Hook: square side 2, quarter circle centred at a corner, radius 2 ----------------
# corner O=(0,0); square (0,0)-(2,2); arc from (2,0) to (0,2); chord = diagonal (2,0)-(0,2)
assert sector_area(90, 2) == 1                        # pi
assert F(90, 360) == F(1, 4) and 2 * 2 == 4          # a quarter of 4 pi
tri = F(2 * 2, 2)                                     # 2
assert tri == 2
slice_ = (1, -2, 0)                                   # pi - 2   (segment)
corner = (-1, 4, 0)                                   # 4 - pi   (square minus sector)
close(grid_area(lambda x, y: x * x + y * y <= 4 and x + y >= 2, 0, 2, 0, 2), val(*slice_), 0.01)
close(grid_area(lambda x, y: x * x + y * y > 4, 0, 2, 0, 2), val(*corner), 0.01)
assert 3 < PI < 4
assert val(*slice_) > 1 > val(*corner)                # pi-2 > 1 (pi>3), 4-pi < 1 (pi>3)
assert abs(val(*slice_) - 1.14) < 0.01 and abs(val(*corner) - 0.86) < 0.01   # "about" only, not spoken
# summary of the check line: 90/360 = 1/4, circle r=2 area 4 pi, quarter = pi
assert sector_area(360, 2) == 4

# ---------------- Example 1 (bank amc_practice_amc10_geometry_template:c1-688, d1) ----------------
# chord 12, central angle 60 -> equilateral -> r = 12; major arc 300 deg
r = 12
close(math.sqrt(2 * r * r - 2 * r * r * math.cos(th)), 12, 1e-9)
assert 360 - 60 == 300 and F(300, 360) == F(5, 6)
assert 2 * 12 == 24                                   # whole circle 24 pi
assert F(5, 6) * 24 == 20 and arc(300, 12) == 20      # 20 pi  (bank answer E = 20pi: agrees)
assert arc(60, 12) == 4                               # trap: minor arc 4 pi
# pro tip: sector area with the major arc = 1/2 * 12 * 20 pi = 120 pi = 300/360 * 144 pi
assert F(1, 2) * 12 * 20 == 120 == sector_area(300, 12)

# ---------------- Example 2 (bank amc_practice_amc10_geometry_template:c1-717, d2) ----------------
# circles radius 2 centred A=(0,0), B=(2*sqrt2, 0); area inside A, outside B. Bank answer D = 2pi + 4.
d = 2 * math.sqrt(2)
assert 2 ** 2 + 2 ** 2 == 8                           # AX^2 + XB^2 = AB^2 = (2 sqrt2)^2 = 8
close(d * d, 8, 1e-9)
# crossing points X, Y = (sqrt2, +-sqrt2): AXBY has all sides 2 and a right angle -> square, area 4
X, Y = (math.sqrt(2), math.sqrt(2)), (math.sqrt(2), -math.sqrt(2))
close(math.dist((0, 0), X), 2, 1e-12); close(math.dist((d, 0), X), 2, 1e-12)
close((X[0]) * (X[0] - d) + X[1] * X[1], 0, 1e-12)   # XA . XB = 0 -> right angle at X
close(math.degrees(math.atan2(X[1], X[0]) - math.atan2(Y[1], Y[0])), 90, 1e-9)  # angle XAY = 90
seg90 = (sector_area(90, 2), -F(2 * 2, 2), 0)         # pi - 2 (same as the hook's slice)
assert seg90 == (1, -2, 0)
lens = (2 * seg90[0], 2 * seg90[1], 0)                # 2pi - 4
assert lens == (2, -4, 0)
inA = lambda x, y: x * x + y * y <= 4
inB = lambda x, y: (x - d) ** 2 + y * y <= 4
close(grid_area(lambda x, y: inA(x, y) and inB(x, y), -2, 2, -2, 2), val(*lens), 0.01)
ans2 = (4 - lens[0], 0 - lens[1], 0)                  # 4pi - (2pi - 4) = 2pi + 4
assert ans2 == (2, 4, 0)
close(grid_area(lambda x, y: inA(x, y) and not inB(x, y), -2, 2, -2, 2), val(*ans2), 0.01)
choices2 = [(2, -4, 0), (2, 2, 0), (4, -4, 0), (2, 4, 0), (3, 2, 0)]
assert choices2.index(ans2) == 3                      # D, as in the bank
# wrong-choice stories
assert choices2[0] == lens                            # A: the overlap itself
assert (4, -4, 0) == (4, -4, 0) and 2 * 2 == 4        # C: circle minus just the square (area 4): 4pi - 4
assert (4 - seg90[0], -seg90[1], 0) == (3, 2, 0)      # E: took away only one segment: 4pi - (pi - 2)
one_tri_lens = (2 * sector_area(90, 2), -2, 0)        # two sectors minus ONE triangle = 2pi - 2
assert (4 - one_tri_lens[0], -one_tri_lens[1], 0) == (2, 2, 0)   # B: 4pi - (2pi - 2) = 2pi + 2

# ---------------- Example 3 (adapted from bank amc_practice_amc10_geometry_template:c2-057, d4) ----------------
# equilateral ABC side 4; semicircle on each side (diameter = side) drawn toward the triangle; area inside all three.
# Bank answer 2pi - 2sqrt3 (index 2) agrees. Bank choice B (pi - sqrt3) had no natural story, so we replace it
# with 8pi - 8sqrt3 (radius 4 instead of 2) and reorder: answer becomes B.
A, B, C = (2, 2 * S3), (0, 0), (4, 0)
def mid(P, Q): return ((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2)
def in_semi(P, Q, R):
    M = mid(P, Q)
    cr = lambda Z: (Q[0] - P[0]) * (Z[1] - P[1]) - (Q[1] - P[1]) * (Z[0] - P[0])
    sR = cr(R)
    return lambda x, y: (x - M[0]) ** 2 + (y - M[1]) ** 2 <= 4 and cr((x, y)) * sR >= 0
s1, s2, s3 = in_semi(B, C, A), in_semi(C, A, B), in_semi(A, B, C)
ans3 = (2, 0, -2)                                     # 2pi - 2sqrt3
close(grid_area(lambda x, y: s1(x, y) and s2(x, y) and s3(x, y), 0, 4, 0, 2 * S3, 1600), val(*ans3), 0.01)
# radius 2 = half the side (the side is a diameter)
assert F(4, 2) == 2
# corner B: BM_BC = BM_AB = 2 around a 60 angle -> equilateral -> M_AB is 2 from M_BC (on the semicircle)
Mbc, Mab, Mca = mid(B, C), mid(A, B), mid(C, A)
for P, Q, R in [(Mbc, Mab, Mca), (Mab, Mca, Mbc), (Mca, Mbc, Mab)]:
    close(math.dist(P, Q), 2, 1e-12); close(math.dist(P, R), 2, 1e-12)
# each cap: 60-degree segment of radius 2 (apex of the middle equilateral triangle)
assert sector_area(60, 2) == F(2, 3)                  # 60/360 * 4 pi = 2pi/3
assert F(60, 360) * 4 == F(2, 3)
tri2 = F(1, 4) * 4                                    # sqrt3/4 * 2^2 = sqrt3
assert tri2 == 1
cap = (F(2, 3), 0, -1)                                # 2pi/3 - sqrt3
three_caps = (3 * cap[0], 0, 3 * cap[2])              # 2pi - 3sqrt3
assert three_caps == (2, 0, -3)
assert (three_caps[0], 0, three_caps[2] + tri2) == ans3
# numeric check of one cap: inside semicircle on BC, beyond the middle side Mab-Mca (toward A)
cap_in = lambda x, y: s1(x, y) and y >= S3
close(grid_area(cap_in, 0, 4, 0, 2 * S3, 1600), val(*cap), 0.01)
choices3 = [(2, 0, -3), (2, 0, -2), (2, 0, -1), (2, 0, 1), (8, 0, -8)]
assert sorted(choices3, key=lambda c: val(*c)) == choices3   # listed smallest to largest
assert choices3.index(ans3) == 1                     # B
# wrong-choice stories
assert choices3[0] == three_caps                      # A: caps alone, forgot the middle triangle
assert (3 * sector_area(60, 2), 0, -tri2) == (2, 0, -1)       # C: three sectors minus the triangle once
assert (3 * sector_area(60, 2), 0, +tri2) == (2, 0, 1)        # D: middle triangle + three whole sectors
big = (3 * sector_area(60, 4), 0, -2 * F(1, 4) * 16)          # E: radius 4 (the side): 3*(8pi/3) - 2*(4sqrt3)
assert big == (8, 0, -8)
assert sector_area(60, 4) == F(8, 3) and F(1, 4) * 16 == 4
# same E with the caps method: 3*(8pi/3 - 4sqrt3) + 4sqrt3
assert (3 * F(8, 3), 0, 3 * -4 + 4) == big
# the whole region also = three sectors minus two triangles (pro tip)
assert (3 * sector_area(60, 2), 0, -2 * tri2) == ans3

# ---------------- Traps ----------------
assert sector_area(90, 2) == 1                        # trap 1: forgetting the triangle -> just pi (the sector)
assert arc(60, 12) == 4 and arc(300, 12) == 20        # trap 2: minor arc 4pi vs major 20pi
assert 4 / 2 == 2                                     # trap 3: diameter 4 -> radius 2

# ---------------- Short (no new maths: all from above) ----------------
assert F(360, 6) == 60 and F(60, 360) == F(1, 6)      # six slices, sixty degrees, one sixth
assert F(300, 360) == F(5, 6) and F(5, 6) * 24 == 20  # chord 12 at 60 -> r = 12 -> long arc 5/6 of 24 pi = 20 pi

print("all checks pass")
