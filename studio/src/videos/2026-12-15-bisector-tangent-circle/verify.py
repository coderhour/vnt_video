"""Verification for amc_practice_amc10_geometry_template:c3-006 (bisector + tangent circle, PQ = 24).

Run: python3 studio/src/videos/2026-12-15-bisector-tangent-circle/verify.py
Every claim the narration makes is asserted here.
"""
from fractions import Fraction as F
import math

EPS = 1e-9


def place(c, b, a):
    """B at origin, C on the +x axis, A above. c = AB, b = AC, a = BC."""
    B = (0.0, 0.0)
    C = (float(a), 0.0)
    ax = (c * c + a * a - b * b) / (2 * a)
    ay = math.sqrt(c * c - ax * ax)
    return (ax, ay), B, C


def dist(p, q):
    return math.hypot(p[0] - q[0], p[1] - q[1])


def second_hit(A, X, O, r):
    """Second intersection (other than A) of line A->X with circle (O, r)."""
    dx, dy = X[0] - A[0], X[1] - A[1]
    fx, fy = A[0] - O[0], A[1] - O[1]
    qa = dx * dx + dy * dy
    qb = 2 * (fx * dx + fy * dy)
    # A is on the circle, so the roots are t = 0 and t = -qb / qa
    t = -qb / qa
    return (A[0] + t * dx, A[1] + t * dy), t


def solve(c, b, a):
    """Brute-force geometry: all lengths for triangle AB=c, AC=b, BC=a."""
    A, B, C = place(c, b, a)

    def ang(p, q):
        return math.acos((p[0] * q[0] + p[1] * q[1]) / (math.hypot(*p) * math.hypot(*q)))

    # D: foot of the internal bisector from A, found numerically (bisection on the angle difference)
    def angdiff(x):
        u = (B[0] - A[0], B[1] - A[1]); v = (x - A[0], -A[1]); w = (C[0] - A[0], C[1] - A[1])
        return ang(u, v) - ang(v, w)

    lo, hi = 0.0, float(a)
    for _ in range(200):
        mid = (lo + hi) / 2
        if angdiff(mid) < 0:
            lo = mid
        else:
            hi = mid
    D = (lo, 0.0)
    # circle tangent to BC (the x axis) at D: centre (D.x, r); through A: (Ax-Dx)^2 + (Ay-r)^2 = r^2
    r = ((A[0] - D[0]) ** 2 + A[1] ** 2) / (2 * A[1])
    O = (D[0], r)
    P, tP = second_hit(A, B, O, r)
    Q, tQ = second_hit(A, C, O, r)
    assert 0 < tP < 1 and 0 < tQ < 1, "P and Q must lie on the sides"
    return dict(A=A, B=B, C=C, D=D, O=O, r=r, P=P, Q=Q,
                BD=D[0], CD=a - D[0], BP=dist(B, P), CQ=dist(C, Q),
                AP=dist(A, P), AQ=dist(A, Q), PQ=dist(P, Q))


# ---------------- the question ----------------
AB, AC, BC = 36, 45, 27
choices = [18, 21, 24, 32, 36]
correct_index = 2

s = solve(AB, AC, BC)
assert abs(s["PQ"] - 24) < 1e-7, s["PQ"]
assert choices[correct_index] == 24
print("PQ =", round(s["PQ"], 9))

# Solution 1: angle bisector theorem, power of a point, same ratio, similar triangles
BD = F(BC * AB, AB + AC); CD = BC - BD
assert (BD, CD) == (12, 15) and F(AB, AC) == F(4, 5)
assert abs(s["BD"] - 12) < 1e-7 and abs(s["CD"] - 15) < 1e-7
BP = BD ** 2 / AB; CQ = CD ** 2 / AC
assert (BP, CQ) == (4, 5)
assert abs(s["BP"] - 4) < 1e-7 and abs(s["CQ"] - 5) < 1e-7
assert 12 ** 2 == 4 * 36 == 144 and 15 ** 2 == 5 * 45 == 225
AP = AB - BP; AQ = AC - CQ
assert (AP, AQ) == (32, 40)
assert F(AP, AB) == F(AQ, AC) == F(8, 9)
assert F(8, 9) * BC == 24

# Solution 2: the hidden right angle (27, 36, 45 = 9 x (3, 4, 5)) and coordinates
assert BC ** 2 + AB ** 2 == AC ** 2 and (27, 36, 45) == tuple(9 * k for k in (3, 4, 5))
A, B, C = s["A"], s["B"], s["C"]
assert abs(A[0]) < EPS and abs(A[1] - 36) < 1e-9          # A = (0, 36): right angle at B
# centre (12, r): 12^2 + (36 - r)^2 = r^2  ->  144 + 1296 - 72 r = 0  ->  r = 20
r = F(12 ** 2 + 36 ** 2, 72)
assert r == 20 and 144 + 1296 == 1440 == 72 * 20
assert abs(s["r"] - 20) < 1e-9 and abs(s["O"][0] - 12) < 1e-9
# P on x = 0: 12^2 + (y - 20)^2 = 400 -> (y - 20)^2 = 256 -> y = 36 or 4
assert 400 - 144 == 256 == 16 ** 2 and {20 + 16, 20 - 16} == {36, 4}
assert abs(s["P"][0]) < 1e-9 and abs(s["P"][1] - 4) < 1e-9
# Mirror of P across x = 12 is (24, 4): on the circle and on line AC (y = 36 - 4x/3)
assert (24 - 12) ** 2 + (4 - 20) ** 2 == 400
assert F(36) - F(4, 3) * 24 == 4
assert (0 - 12) ** 2 + (36 - 20) ** 2 == 400   # A is the other hit of line AC
assert abs(s["Q"][0] - 24) < 1e-9 and abs(s["Q"][1] - 4) < 1e-9
assert abs(s["P"][1] - s["Q"][1]) < 1e-9        # PQ is horizontal: parallel to BC
# figure note: circle top at y = 40 (above A), left edge at x = -8 (left of B)
assert abs(s["O"][1] + s["r"] - 40) < 1e-9 and abs(s["O"][0] - s["r"] + 8) < 1e-9

# The general fact: BP/BA = CQ/CA = (a/(b+c))^2, so PQ is always parallel to BC
for (c, b, a) in [(36, 45, 27), (8, 16, 12), (5, 7, 9), (10, 13, 6), (20, 21, 30), (7, 9, 8)]:
    t = solve(c, b, a)
    k = (a / (b + c)) ** 2
    assert abs(t["BP"] / c - k) < 1e-7 and abs(t["CQ"] / b - k) < 1e-7
    assert abs(t["P"][1] - t["Q"][1]) < 1e-7, (c, b, a)
    assert abs(t["PQ"] - a * (1 - k)) < 1e-7

# ---------------- the traps ----------------
assert BC - (BP + CQ) == 18                     # choice A: subtract 4 + 5 from 27
assert F(8, 9) * AB == 32                       # choice D: scale AB instead of BC
assert F(AP + AQ, 2) == 36                      # choice E: average of 32 and 40
# choice B, 21: scale 7/9 = what you'd get if BP were 8 (double the real 4)
assert F(36 - 8, 36) == F(7, 9) and F(7, 9) * 27 == 21 and 8 == 2 * BP
assert all(abs(x - s["PQ"]) > 1 for i, x in enumerate(choices) if i != correct_index)

# ---------------- the variant ----------------
# AB = 8, AC = 16, BC = 12 (not a right triangle), find PQ -> 9
vc, vb, va = 8, 16, 12
assert vc ** 2 + va ** 2 != vb ** 2 and vc ** 2 + vb ** 2 != va ** 2 and va ** 2 + vb ** 2 != vc ** 2
vBD = F(va * vc, vb + vc); vCD = va - vBD
assert (vBD, vCD) == (4, 8)                     # 8 : 16 = 1 : 2, so 12 splits into 4 and 8
vBP = vBD ** 2 / vc; vCQ = vCD ** 2 / vb
assert (vBP, vCQ) == (2, 4) and 16 == 2 * 8 and 64 == 4 * 16
vAP, vAQ = vc - vBP, vb - vCQ
assert (vAP, vAQ) == (6, 12) and F(vAP, vc) == F(vAQ, vb) == F(3, 4)
assert F(3, 4) * va == 9
v = solve(vc, vb, va)
assert abs(v["PQ"] - 9) < 1e-7, v["PQ"]

print("all checks passed")
