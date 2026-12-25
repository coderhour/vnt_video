"""Verify 2026-12-24-trapezoid-diagonal-angle (amc_practice_amc8_geometry_template:c1-035).
AB || DC, AD = DC = CB, angle ABC = 70; the diagonals meet at O; x = angle AOB. correct_index 3 (110)."""
from math import acos, cos, degrees, dist, hypot, radians, sin

CHOICES = [35, 70, 105, 110, 140]
CORRECT_INDEX = 3


def ang(V, P, Q):
    a, b = (P[0] - V[0], P[1] - V[1]), (Q[0] - V[0], Q[1] - V[1])
    return degrees(acos(max(-1, min(1, (a[0] * b[0] + a[1] * b[1]) / hypot(*a) / hypot(*b)))))


def meet(A, B, C, D):
    d = (A[0] - C[0]) * (B[1] - D[1]) - (A[1] - C[1]) * (B[0] - D[0])
    t = ((A[0] - B[0]) * (B[1] - D[1]) - (A[1] - B[1]) * (B[0] - D[0])) / d
    return (A[0] + t * (C[0] - A[0]), A[1] + t * (C[1] - A[1]))


def shape(base, s=1.0, x0=0.0, y0=0.0, up=1):
    """Three equal sides s, both base angles = base (y grows upward if up=1, downward on screen if up=-1)."""
    h, c = s * sin(radians(base)), s * cos(radians(base))
    A, B, C, D = (x0, y0), (x0 + s + 2 * c, y0), (x0 + c + s, y0 + up * h), (x0 + c, y0 + up * h)
    return A, B, C, D, meet(A, B, C, D)


near = lambda a, b: abs(a - b) < 1e-6


def solve_x(target):
    """Every x from the givens alone: B at 0, |CB| = 1 with angle ABC = target, |DC| = 1 parallel to AB, then all A with |AD| = 1."""
    B, C = (0.0, 0.0), (-cos(radians(target)), sin(radians(target)))
    D, out = (C[0] - 1, C[1]), []
    for ax in (D[0] - cos(radians(target)), D[0] + cos(radians(target))):
        A = (ax, 0.0)
        assert near(dist(A, D), 1) and near(dist(D, C), 1) and near(dist(C, B), 1)
        out.append((-ax, ang(meet(A, B, C, D), A, B)))
    return out


sol = solve_x(70)
assert sol[0][0] > 1 and near(sol[0][1], 110)          # AB longer than DC: the trapezoid in the figure
assert near(sol[1][0], 1) and near(sol[1][1], 90)      # the other one is a rhombus, not a trapezoid; 90 isn't a choice
assert CHOICES[CORRECT_INDEX] == 110 and 90 not in CHOICES

A, B, C, D, O = shape(70)
y = ang(A, C, B)
# Solution 1
assert near(y, 35) and near(ang(C, D, A), y) and near(ang(A, D, C), y) and near(ang(A, D, B), 2 * y) and near(ang(B, A, C), 70)
assert near(ang(B, A, D), 35) and 180 - 35 - 35 == 110 and near(ang(O, A, B), 110)
# Solution 2
assert near(ang(B, A, C) + ang(C, D, B), 180) and near(ang(C, D, B), 110) and near(ang(D, A, C), 110)
assert 180 - 110 == 70 and near(ang(D, B, C), 35) and near(ang(C, O, D), 35) and near(ang(D, O, C), 35) and near(ang(O, D, C), 110)

# traps
assert 70 / 2 == CHOICES[0] and CHOICES[1] == 70 and 70 + 35 == CHOICES[2] and 2 * 70 == CHOICES[4]
assert 35 + 35 + 105 == 175 and 35 + 35 + 140 == 210

# variant: angle AOB = 124 -> angle ABC; scan every base angle
hits = [b / 100 for b in range(100, 8990) if abs(ang(shape(b / 100)[4], *shape(b / 100)[:2]) - 124) < 1e-6]
assert hits == [56.0] and 180 - 124 == 56

# brief figures (px, y down)
r = lambda P: [(round(float(a), 1), round(float(b), 1)) for a, b in P]
off, true = shape(50, 340, 140, 760, -1), shape(70, 400, 180, 780, -1)
assert r(off) == [(140, 760), (917.1, 760), (698.5, 499.5), (358.5, 499.5), (528.5, 578.8)], r(off)
assert r(true) == [(180, 780), (853.6, 780), (716.8, 404.1), (316.8, 404.1), (516.8, 544.2)], r(true)
drawn = ang(off[4], off[0], off[1])
assert near(drawn, 130) and min(CHOICES, key=lambda c: abs(c - drawn)) == 140    # measuring the first picture misleads
voff, vtrue = shape(72, 380, 180, 780, -1), shape(56, 380, 140, 780, -1)
print('variant off', r(voff), 'true', r(vtrue))
assert near(ang(voff[4], voff[0], voff[1]), 108) and near(ang(vtrue[4], vtrue[0], vtrue[1]), 124)
print("ok: 110 (D), variant 56")
