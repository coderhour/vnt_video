"""Verification for 2026-12-01-corner-circle-kiss
(amc_practice_amc10_geometry_template:c2-022): right triangle C=(0,0), A=(8,0), B=(0,6);
circle inside angle BAC tangent to lines AB, AC and internally tangent to the circumcircle.
Answer 20/9 (choice B, index 1). Variant: legs AC=12, BC=5 -> 52/25."""
from fractions import Fraction as F
import math

CHOICES = [F(9, 5), F(20, 9), F(7, 3), F(12, 5), F(5, 2)]
CORRECT_INDEX = 1


def line_dist(p, a, b):
    (x, y), (x1, y1), (x2, y2) = p, a, b
    return abs((y2 - y1) * x - (x2 - x1) * y + x2 * y1 - y2 * x1) / math.hypot(x2 - x1, y2 - y1)


def solve_corner(A, B, C, at="A"):
    """Brute force: scan centres on a fine grid-free search along all points equidistant from the
    two sides at the vertex (bisector), find r with |PO| = R - r. Returns float r."""
    # circumcircle of right triangle: midpoint of hypotenuse
    ax, ay = A; bx, by = B
    O = ((ax + bx) / 2, (ay + by) / 2); R = math.dist(A, B) / 2
    V, P1, P2 = {"A": (A, B, C), "B": (B, A, C)}[at]
    u1 = [(P1[i] - V[i]) / math.dist(P1, V) for i in range(2)]
    u2 = [(P2[i] - V[i]) / math.dist(P2, V) for i in range(2)]
    d = [u1[i] + u2[i] for i in range(2)]
    n = math.hypot(*d); d = [x / n for x in d]
    sin_half = line_dist((V[0] + d[0], V[1] + d[1]), V, P1)  # distance to side per unit along bisector
    # bisection on s>0 (distance along bisector) for f(s) = |PO| - (R - r)
    def f(s):
        P = (V[0] + s * d[0], V[1] + s * d[1]); r = s * sin_half
        return math.dist(P, O) - (R - r)
    lo, hi = 1e-6, 2 * R
    # f(lo) < 0 (inside), f(hi) > 0
    assert f(lo) < 0 < f(hi)
    for _ in range(200):
        mid = (lo + hi) / 2
        if f(mid) < 0: lo = mid
        else: hi = mid
    s = lo; P = (V[0] + s * d[0], V[1] + s * d[1]); r = s * sin_half
    # also check tangency to the two lines numerically
    assert abs(line_dist(P, V, P1) - r) < 1e-9 and abs(line_dist(P, V, P2) - r) < 1e-9
    return r, P


A, B, C = (8, 0), (0, 6), (0, 0)
r, P = solve_corner(A, B, C, "A")
assert abs(r - 20 / 9) < 1e-9, r
assert CHOICES[CORRECT_INDEX] == F(20, 9)
# uniqueness: only one choice within tolerance
assert [i for i, c in enumerate(CHOICES) if abs(float(c) - r) < 1e-6] == [CORRECT_INDEX]

# --- Solution 1 (coordinates), exact ---
O, R = (F(4), F(3)), F(5)
# angle bisector theorem: CD = 6 * 8/(8+10) = 8/3, bisector A->D: left 8, up 8/3 = left 3, up 1
CD = F(6) * 8 / 18
assert CD == F(8, 3) and F(8) / CD == 3
r = F(20, 9)
Px, Py = 8 - 3 * r, r
assert (Px, Py) == (F(4, 3), F(20, 9))
# expansion: (4-3r)^2 + (3-r)^2 = (5-r)^2  <=>  9r^2 - 20r = 0
for rr in [F(k, 7) for k in range(1, 40)]:
    lhs = (4 - 3 * rr) ** 2 + (3 - rr) ** 2
    assert lhs == 25 - 30 * rr + 10 * rr ** 2
    assert lhs - (5 - rr) ** 2 == 9 * rr ** 2 - 20 * rr
assert (4 - 3 * r) ** 2 + (3 - r) ** 2 == (5 - r) ** 2
# check triangle between centres: 8/3, 7/9, 25/9 = (24, 7, 25)/9
assert (abs(4 - Px), abs(3 - Py), 5 - r) == (F(8, 3), F(7, 9), F(25, 9))
assert 24 ** 2 + 7 ** 2 == 25 ** 2
# tangency point with big circle: T = O + R*(P-O)/|P-O| = (-4/5, 8/5), left of BC (arc BC away from A)
T = (O[0] + R * (Px - O[0]) / (5 - r), O[1] + R * (Py - O[1]) / (5 - r))
assert T == (F(-4, 5), F(8, 5))

# --- Solution 2 (incenter shortcut: midpoint of the touch points = incenter) ---
rin = F(6 + 8 - 10, 2); I = (rin, rin)
assert rin == 2
t = F(20, 3)
K = (8 - t, F(0))                       # touch point on AC
L = (8 - F(4, 5) * t, F(3, 5) * t)      # touch point on AB (left 4/5, up 3/5 per unit)
assert F(3, 10) * t == 2
assert ((K[0] + L[0]) / 2, (K[1] + L[1]) / 2) == I
assert K == (Px, 0) and t / 3 == r       # centre directly above K; r = t/3
# touch point L really is the foot from P to AB
assert abs(line_dist((float(Px), float(Py)), A, B) - float(r)) < 1e-12
assert L == (F(8, 3), F(4))

# --- traps: gap test. dist^2 vs (5-r)^2 ---
def gap(rr):
    return (4 - (8 - 3 * rr)) ** 2 + (3 - rr) ** 2, (5 - rr) ** 2
for c in CHOICES:
    d2, need = gap(c)
    if c == r: assert d2 == need
    elif c < r: assert d2 < need          # floats inside, no touch
    else: assert d2 > need                # pokes out of the big circle
assert F(9, 5) < 2 < r < F(7, 3) < F(12, 5) < F(5, 2)
# every r strictly between 0 and 20/9 floats inside
for k in range(1, 200):
    rr = F(20, 9) * k / 200
    d2, need = gap(rr); assert d2 < need
# 9/5 circle: scaled copy of the incircle from A (factor 9/10), so inside the triangle
assert F(9, 5) / rin == F(9, 10)
# E = 5/2 is the matching circle in corner B
rB, PB = solve_corner(A, B, C, "B")
assert abs(rB - 2.5) < 1e-9 and abs(PB[0] - 2.5) < 1e-9 and abs(PB[1] - 1) < 1e-9
# D = 12/5 is half the altitude from C to AB (altitude = 6*8/10 = 24/5)
assert F(6 * 8, 10) / 2 == F(12, 5)
# C = 7/3 is one ninth more than the answer
assert F(7, 3) - r == F(1, 9)
# matching circle at C would be 4 (not a choice); external tangency would give 40/9 (not a choice)
assert F(2) / F(1, 2) == 4

# --- Variant: legs AC=12, BC=5, hyp 13; circle in angle A -> 52/25 ---
A2, B2 = (12, 0), (0, 5)
rv, Pv = solve_corner(A2, B2, C, "A")
assert abs(rv - 52 / 25) < 1e-9, rv
rin2 = F(12 + 5 - 13, 2); assert rin2 == 2
CD2 = F(5) * 12 / (12 + 13); assert CD2 == F(12, 5) and F(12) / CD2 == 5   # bisector left 5, up 1
t2 = F(52, 5); assert F(5, 26) * t2 == 2                                     # midpoint height (5/13 t)/2
assert t2 / 5 == F(52, 25)
K2 = (12 - t2, F(0)); L2 = (12 - F(12, 13) * t2, F(5, 13) * t2)
assert ((K2[0] + L2[0]) / 2, (K2[1] + L2[1]) / 2) == (2, 2)
rv_ = F(52, 25); O2 = (F(6), F(5, 2))
assert (O2[0] - (12 - 5 * rv_)) ** 2 + (O2[1] - rv_) ** 2 == (F(13, 2) - rv_) ** 2
assert rv_ > 2

print("all checks pass: answer 20/9 (choice B); variant 52/25")
