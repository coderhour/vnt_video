"""Verify every number in the SAT trapezoid-brace video (run: python3 verify.py)."""
from fractions import Fraction as F
import json
import math
import os
import random

Q = json.load(open(os.path.join(os.path.dirname(__file__), "question.json")))


def inter(p1, p2, p3, p4):
    """Intersection of lines p1p2 and p3p4 (exact Fractions)."""
    (x1, y1), (x2, y2), (x3, y3), (x4, y4) = p1, p2, p3, p4
    den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    assert den != 0
    a = x1 * y2 - y1 * x2
    b = x3 * y4 - y3 * x4
    return ((a * (x3 - x4) - (x1 - x2) * b) / den, (a * (y3 - y4) - (y1 - y2) * b) / den)


def x_at(p, q, y):
    """x on segment pq at height y."""
    t = (y - p[1]) / (q[1] - p[1])
    return p[0] + t * (q[0] - p[0])


def brace(top, bottom, shift, h):
    """Trapezoid D=(0,0), C=(bottom,0), A=(shift,h), B=(shift+top,h).
    Returns (O, P, Q, brace length, midsegment length, piece of midsegment between diagonals)."""
    D, C = (F(0), F(0)), (F(bottom), F(0))
    A, B = (F(shift), F(h)), (F(shift) + top, F(h))
    O = inter(A, C, B, D)
    P = (x_at(D, A, O[1]), O[1])
    Qp = (x_at(C, B, O[1]), O[1])
    ym = F(h) / 2
    mid = x_at(C, B, ym) - x_at(D, A, ym)
    piece = abs(x_at(A, C, ym) - x_at(B, D, ym))
    return A, B, C, D, O, P, Qp, Qp[0] - P[0], mid, piece


# --- Main question: bases 6 (top) and 12 (bottom) ---
# Figure coordinates for the video: D(0,0) C(12,0) A(3/2,6) B(15/2,6)
A, B, C, D, O, P, Qp, L, mid, piece = brace(6, 12, F(3, 2), 6)
assert (A, B) == ((F(3, 2), 6), (F(15, 2), 6))
assert O == (5, 4) and P == (1, 4) and Qp == (9, 4)          # Desmos: cross at (5,4), legs at x=1, x=9
assert L == 8 and O[0] - P[0] == 4 and Qp[0] - O[0] == 4     # 4 + 4 = 8
assert mid == 9 and piece == 3                               # traps 9 and 3
# crossing point 1/3 of the way down each diagonal (ratio 1:2), and 1/3 of the way down the height
def frac_along(p, q, r):
    return (r[0] - p[0]) / (q[0] - p[0])
assert frac_along(A, C, O) == F(1, 3) and frac_along(B, D, O) == F(1, 3)
assert (6 - O[1]) / 6 == F(1, 3)
# similar triangles AOB ~ COD, ratio 2 (sides)
dist = lambda p, q: math.dist([float(v) for v in p], [float(v) for v in q])
assert math.isclose(dist(O, C) / dist(A, O), 2) and math.isclose(dist(O, D) / dist(B, O), 2)
# Solution 1 pieces: left piece PO = 12 * 1/3 (triangle A D C), right OQ = 12 * 1/3 (triangle B C D)
assert F(12) * F(1, 3) == 4 and F(6) * F(2, 3) == 4          # also 6 * 2/3 via the short base
# Solution 2: width grows linearly; 1/3 of the way down -> 6 + (12-6)/3 = 8; halfway -> 9
assert 6 + F(12 - 6, 3) == 8 and 6 + F(12 - 6, 2) == 9 and F(12 - 6, 3) == 2
assert F(2 * 6 * 12, 6 + 12) == 8 and 2 * 6 * 12 == 144 and 6 + 12 == 18
# Midsegment piece between diagonals = (12 - 6)/2
assert F(12 - 6, 2) == 3
# Shape independence: any slant / height gives 8 (Desmos "change the slant")
for s in [F(3, 4), F(1), F(2), F(5, 2), F(3), F(4), F(9, 2), F(-1), F(7)]:
    for h in [1, 3, 6, 10]:
        assert brace(6, 12, s, h)[7] == 8
random.seed(1)
for _ in range(200):
    s, h = random.uniform(-5, 10), random.uniform(0.5, 20)
    A2, B2, C2, D2 = (s, h), (s + 6, h), (12, 0), (0, 0)
    O2 = inter(A2, C2, B2, D2)
    assert math.isclose(x_at(C2, B2, O2[1]) - x_at(D2, A2, O2[1]), 8)
# figure is not special: legs and diagonals not perpendicular, not isosceles, no right angles
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
vec = lambda p, q: (q[0] - p[0], q[1] - p[1])
assert dot(vec(A, C), vec(B, D)) != 0                         # diagonals not perpendicular
assert dot(vec(D, A), vec(C, B)) != 0                         # legs not perpendicular
assert dot(vec(D, A), vec(D, C)) != 0 and dot(vec(C, B), vec(C, D)) != 0   # no right angle at D, C
assert dist(D, A) != dist(C, B)                               # not isosceles
print("angle D %.1f, angle C %.1f, diagonals meet at %.1f deg" % (
    math.degrees(math.atan2(6, 1.5)), math.degrees(math.atan2(6, 4.5)),
    math.degrees(math.acos(dot(vec(A, C), vec(B, D)) / dist(A, C) / dist(B, D)))))

# Variant figure: D(0,0) C(12,0) A(3,6) B(7,6): O(21/4, 9/2), P(9/4, 9/2), Q(33/4, 9/2); midsegment y=3 from 3/2 to 19/2
Av, Bv, Cv, Dv, Ov, Pv, Qv, Lv, midv, _ = brace(4, 12, 3, 6)
assert Ov == (F(21, 4), F(9, 2)) and Pv[0] == F(9, 4) and Qv[0] == F(33, 4) and Lv == 6
assert x_at(Dv, Av, F(3)) == F(3, 2) and x_at(Cv, Bv, F(3)) == F(19, 2)
assert dist(Dv, Av) != dist(Cv, Bv) and dot(vec(Av, Cv), vec(Bv, Dv)) != 0
# Main midsegment endpoints / diagonal hits at y=3 (for the trap drawing)
assert x_at(D, A, F(3)) == F(3, 4) and x_at(C, B, F(3)) == F(39, 4)
assert x_at(B, D, F(3)) == F(15, 4) and x_at(A, C, F(3)) == F(27, 4)

# --- Choices: 3, 4, 8, 9; correct index 2 ---
choices = [3, 4, 8, 9]
assert choices[Q["correct_index"]] == L == 8
assert choices[0] == piece and choices[1] == O[0] - P[0] and choices[3] == mid

# --- Variant: bases 4 and 12 -> brace 6 (midsegment trap 8) ---
for s in [F(3), F(2), F(3, 2), F(5)]:
    Av, Bv, Cv, Dv, Ov, Pv, Qv, Lv, midv, piecev = brace(4, 12, s, 6)
    assert Lv == 6 and midv == 8
    assert frac_along(Av, Cv, Ov) == F(1, 4)
    assert Ov[0] - Pv[0] == 3 and Qv[0] - Ov[0] == 3
assert F(4, 12) == F(1, 3)                                   # ratio 1 : 3
assert F(12, 4) == 3 and F(2 * 4 * 12, 4 + 12) == 6 and 2 * 4 * 12 == 96 and 4 + 12 == 16
print("all checks pass")
