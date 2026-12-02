"""Verify 2026-12-01-diagonal-fold-overlap (amc_practice_amc8_geometry_template:c1-009).

Rectangle ABCD, AB = 16, BC = 12 (A bottom left, B bottom right, C top right, D top left).
Fold along diagonal AC: B -> B'. AB' crosses side CD at E. Area of triangle ACE?
Bank: correct_index 2 -> 75.  Variant: AB = 8, BC = 4 -> 10.
Also checks every number the narration says, and the off-scale drawing.
"""
from fractions import Fraction as F
import math

CHOICES = [48, 72, 75, 84, 96]
CORRECT_INDEX = 2


def reflect(p, a, b):
    """Reflect point p over the line through a and b (exact Fractions)."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / F(dx * dx + dy * dy)
    fx, fy = a[0] + t * dx, a[1] + t * dy
    return (2 * fx - p[0], 2 * fy - p[1])


def intersect(p1, p2, p3, p4):
    """Intersection of line p1p2 with line p3p4 (exact)."""
    x1, y1 = p1; x2, y2 = p2; x3, y3 = p3; x4, y4 = p4
    den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    px = ((x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4)) / F(den)
    py = ((x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4)) / F(den)
    return (px, py)


def area(p, q, r):
    return abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / F(2)


def overlap_polygon_area(W, H, n=400):
    """Independent brute-force check: grid-sample points covered by BOTH layers
    (the rectangle, and the reflected triangle AB'C) and inside triangle ACD side."""
    A, B, C, D = (0, 0), (W, 0), (W, H), (0, H)
    Bp = reflect(B, A, C)

    def in_tri(p, a, b, c):
        def s(u, v, w):
            return (v[0] - u[0]) * (w[1] - u[1]) - (w[0] - u[0]) * (v[1] - u[1])
        d1, d2, d3 = s(a, b, p), s(b, c, p), s(c, a, p)
        neg = d1 < 0 or d2 < 0 or d3 < 0
        pos = d1 > 0 or d2 > 0 or d3 > 0
        return not (neg and pos)

    Bpf = (float(Bp[0]), float(Bp[1]))
    hit = 0
    for i in range(n):
        for j in range(n):
            p = ((i + 0.5) * W / n, (j + 0.5) * H / n)  # inside the rectangle (bottom layer, ACD half)
            # top layer = folded flap AB'C; it overlaps the rectangle only on the D side
            if in_tri(p, (0, 0), Bpf, (W, H)):
                hit += 1
    return hit * (W * H) / (n * n)


def solve(W, H):
    A, B, C, D = (0, 0), (W, 0), (W, H), (0, H)
    Bp = reflect(B, A, C)
    E = intersect(A, Bp, D, C)
    return A, B, C, D, Bp, E


# ---------- 1. Main problem: exact geometry ----------
A, B, C, D, Bp, E = solve(16, 12)
assert Bp[1] > 12, "B' must land above side DC"
assert 0 < E[0] < 16 and E[1] == 12
DE = E[0]
EC = 16 - E[0]
assert DE == F(7, 2) and EC == F(25, 2)
ans = area(A, C, E)
assert ans == 75
assert CHOICES[CORRECT_INDEX] == ans
# brute force overlap area (sampling) agrees
approx = overlap_polygon_area(16, 12)
assert abs(approx - 75) < 0.5, approx
print("main: DE =", DE, " EC =", EC, " area ACE =", ans, " sampled overlap ~", round(approx, 2))

# ---------- 2. Narration numbers, Solution 1 ----------
EA = math.dist(map(float, A), map(float, E))
assert abs(EA - float(EC)) < 1e-12               # E A equals E C (isosceles)
# angle CAB = angle CAE = angle ACE
def ang(p, q, r):  # angle at q
    v1 = (p[0] - q[0], p[1] - q[1]); v2 = (r[0] - q[0], r[1] - q[1])
    return math.degrees(math.atan2(v1[0] * v2[1] - v1[1] * v2[0], v1[0] * v2[0] + v1[1] * v2[1]))
fl = lambda p: (float(p[0]), float(p[1]))
a_CAB = abs(ang(fl(C), fl(A), fl(B)))
a_CAE = abs(ang(fl(C), fl(A), fl(E)))
a_ACE = abs(ang(fl(A), fl(C), fl(E)))
assert abs(a_CAB - a_CAE) < 1e-9 and abs(a_CAB - a_ACE) < 1e-9
# B'C still 12, angle at B' still 90
assert math.isclose(math.dist(fl(Bp), fl(C)), 12) and math.isclose(math.dist(fl(Bp), fl(A)), 16)
assert abs(abs(ang(fl(A), fl(Bp), fl(C))) - 90) < 1e-9
# Pythagoras: t^2 + 144 = (16 - t)^2 ; (16-t)^2 = 256 - 32t + t^2 ; 32t = 256 - 144 = 112
t = DE
assert t * t + 12 ** 2 == (16 - t) ** 2
assert 12 ** 2 == 144 and 16 ** 2 == 256 and 2 * 16 == 32
assert 256 - 144 == 112 and F(112, 32) == F(7, 2) and 16 - F(7, 2) == F(25, 2)
# area: 1/2 * 25/2 * 12 = 75 (height = AD = 12)
assert F(1, 2) * F(25, 2) * 12 == 75

# ---------- 3. Solution 2: diagonal as the base ----------
AC2 = 144 + 256
assert AC2 == 400 and math.isqrt(AC2) == 20
M = ((A[0] + C[0]) / 2, (A[1] + C[1]) / 2)
MC = math.dist(fl(M), fl(C))
assert math.isclose(MC, 10)
# EM perpendicular to AC
v_em = (float(E[0] - M[0]), float(E[1] - M[1])); v_ac = (16.0, 12.0)
assert abs(v_em[0] * v_ac[0] + v_em[1] * v_ac[1]) < 1e-9
ME = math.dist(fl(M), fl(E))
assert math.isclose(ME, 7.5)
assert F(12, 16) == F(3, 4) and F(3, 4) * 10 == F(15, 2)
assert F(1, 2) * 20 * F(15, 2) == 75

# ---------- 4. Traps (as spoken) ----------
assert F(1, 2) * 16 * 12 == 96                      # half the rectangle = triangle ACD
assert area(A, C, D) == 96
corner = F(1, 2) * F(7, 2) * 12
assert corner == 21 and area(A, D, E) == 21          # corner triangle ADE, one layer
assert 96 - 21 == 75
# 84 would leave a corner of 12 -> DE = 2
assert 96 - 84 == 12 and F(12) / (F(1, 2) * 12) == 2 and F(7, 2) != 2
# 72 = 1/2 * 12 * 12 (if EC were 12 like B'C); but EC is the hypotenuse of right triangle CB'E
assert F(1, 2) * 12 * 12 == 72
assert math.isclose(abs(ang(fl(C), fl(Bp), fl(E))), 90) and EC > 12
# 48 = 1/2 * 8 * 12 (if E were the middle of DC); EC is 25/2, not 8
assert F(1, 2) * 8 * 12 == 48 and EC != 8
print("traps ok: 96 (half), 84 (corner 12 -> DE 2), 72 (EC=12), 48 (E at middle)")

# ---------- 5. Variant: 8 by 4 ----------
A2, B2, C2, D2, Bp2, E2 = solve(8, 4)
t2 = E2[0]
assert t2 == 3 and 8 - t2 == 5
assert t2 ** 2 + 4 ** 2 == (8 - t2) ** 2
assert 4 ** 2 == 16 and 8 ** 2 == 64 and 2 * 8 == 16 and 64 - 16 == 48 and F(48, 16) == 3
v_ans = area(A2, C2, E2)
assert v_ans == 10 == F(1, 2) * 5 * 4
assert abs(overlap_polygon_area(8, 4) - 10) < 0.2
print("variant: DE = 3, EC = 5, area =", v_ans)

# ---------- 6. Off-scale drawing check ----------
# Main figure drawn with W:H = 640:360 (16:9) instead of 16:12. A kid measuring with the labelled
# 16 (horizontal ruler) and 12 (vertical ruler) would read the shaded area as:
def measured(Wpx, Hpx, Wlab, Hlab):
    _, _, _, _, _, Ed = solve(F(Wpx), F(Hpx))
    ec_px = Wpx - Ed[0]
    ec_units = ec_px / Wpx * Wlab
    return float(F(1, 2) * ec_units * Hlab), Ed

m_true, _ = measured(16, 12, 16, 12)
assert m_true == 75  # a to-scale figure would give the answer away
m, Ed = measured(640, 360, 16, 12)
nearest = min(CHOICES, key=lambda c: abs(c - m))
assert nearest != 75, (m, nearest)
# shaded fraction of the drawn rectangle -> area by "share of 192"
_, _, Cd, _, Bpd, Ed2 = solve(F(640), F(360))
frac = float(area((0, 0), Cd, Ed2) / (640 * 360))
m2 = frac * 192
assert min(CHOICES, key=lambda c: abs(c - m2)) != 75
# DE vs EC visual ratio
de_px = float(Ed[0]); ec_px = 640 - de_px
print(f"off-scale 640x360: E at x={de_px:.2f}px, B'={tuple(round(float(v),2) for v in Bpd)}, "
      f"measured area ~{m:.1f} (nearest {nearest}), share-of-192 ~{m2:.1f}")
# variant drawn at 8:5 (400x250 px) -> not to scale
mv, Ev = measured(400, 250, 8, 4)
print(f"variant off-scale 400x250: E at x={float(Ev[0]):.2f}px, B'={tuple(round(float(v),2) for v in solve(F(400),F(250))[4])}, measured ~{mv:.2f}")
assert abs(mv - 10) > 1

print("ALL CHECKS PASS: answer 75 (index 2), variant 10")
