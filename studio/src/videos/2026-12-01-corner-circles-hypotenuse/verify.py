"""Verify amc_practice_amc10_mock_test_template:c3-020 (answer A = 47) and the variant (90)."""
from fractions import Fraction as F
from math import sqrt, isclose, atan, tan, atan2


def corner_center(V, P, Q, r):
    """Center of the circle of radius r inside angle PVQ, tangent to both rays."""
    ux, uy = P[0] - V[0], P[1] - V[1]
    vx, vy = Q[0] - V[0], Q[1] - V[1]
    lu, lv = sqrt(ux * ux + uy * uy), sqrt(vx * vx + vy * vy)
    bx, by = ux / lu + vx / lv, uy / lu + vy / lv  # bisector direction
    lb = sqrt(bx * bx + by * by)
    bx, by = bx / lb, by / lb
    half = atan2(abs(ux * vy - uy * vx), ux * vx + uy * vy) / 2
    d = r / __import__("math").sin(half)
    return (V[0] + d * bx, V[1] + d * by)


def dist_line(Pt, U, V):
    (x, y), (x1, y1), (x2, y2) = Pt, U, V
    return abs((x2 - x1) * (y1 - y) - (x1 - x) * (y2 - y1)) / sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)


def solve(ab_ratio, ac_ratio, rB, rC):
    """Right angle at A, AB:AC = ab_ratio:ac_ratio. Circle rB in corner B, rC in corner C, externally tangent.
    Bisection on the scale k; returns (BC, A, B, C, O1, O2)."""
    def build(k):
        A, B, C = (0.0, 0.0), (ab_ratio * k, 0.0), (0.0, ac_ratio * k)
        O1, O2 = corner_center(B, A, C, rB), corner_center(C, A, B, rC)
        return A, B, C, O1, O2
    def f(k):
        *_, O1, O2 = build(k)
        return sqrt((O1[0] - O2[0]) ** 2 + (O1[1] - O2[1]) ** 2) - (rB + rC)
    # scan for the sign change (circles overlap -> apart) among triangles big enough to hold both circles
    inr = (ab_ratio + ac_ratio - sqrt(ab_ratio ** 2 + ac_ratio ** 2)) / 2  # inradius per unit k
    ks = [max(rB, rC) / inr + i * 0.01 for i in range(100000)]
    roots = [(a, b) for a, b in zip(ks, ks[1:]) if f(a) < 0 <= f(b)]
    assert len(roots) == 1, roots  # exactly one triangle works
    lo, hi = roots[0]
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if f(mid) < 0 else (lo, mid)
    k = (lo + hi) / 2
    A, B, C, O1, O2 = build(k)
    BC = sqrt(ab_ratio ** 2 + ac_ratio ** 2) * k
    # both circles really inside: distance from each center to each side >= radius (tangent sides = radius)
    for O, r in ((O1, rB), (O2, rC)):
        for U, V in ((A, B), (A, C), (B, C)):
            assert dist_line(O, U, V) >= r - 1e-9, (O, r, U, V)
    return BC, A, B, C, O1, O2


# ---- main question ----
BC, A, B, C, O1, O2 = solve(4, 3, 9, 4)
assert isclose(BC, 47, abs_tol=1e-9), BC
choices = [47, 48, 51, 56, 61]
assert choices.index(round(BC)) == 0  # correct_index 0
print("BC =", BC)

# Solution 1: unit 3-4-5 incircle: r = 1, tangent lengths 3 (from B, opposite the 3-side) and 2 (from C)
r = F(3 + 4 - 5, 2)
assert r == 1 and (4 - r) + (3 - r) == 5
tB, tC = 4 - r, 3 - r
assert (tB, tC) == (3, 2)
BT1, T2C = 3 * 9, 2 * 4
gap = sqrt(13 ** 2 - 5 ** 2)
assert gap == 12 == 2 * sqrt(9 * 4)
assert BT1 + gap + T2C == 47

# check against coordinates: foot points of O1, O2 on BC measured from B
def foot_from_B(O):
    ux, uy = C[0] - B[0], C[1] - B[1]
    L = sqrt(ux * ux + uy * uy)
    return ((O[0] - B[0]) * ux + (O[1] - B[1]) * uy) / L
assert isclose(foot_from_B(O1), 27, abs_tol=1e-9)
assert isclose(foot_from_B(O2), 47 - 8, abs_tol=1e-9)

# Solution 2: fold. Extend AB past B by BC=5 -> right triangle with legs 3 and 9 -> tan(B/2) = 1/3
angB = atan(3 / 4)
assert isclose(tan(angB / 2), 3 / (4 + 5))
angC = atan(4 / 3)
assert isclose(tan(angC / 2), 4 / (3 + 5))

# the real incircle (radius 9.4) is barely bigger than circle 1 (radius 9): honest figure note
assert isclose((37.6 + 28.2 - 47) / 2, 9.4)

# ---- traps ----
assert 27 + 13 + 8 == 48   # B: center distance as gap
assert 27 + 12 + 12 == 51  # C: multiplier 3 at both ends
assert 36 + 12 + 8 == 56   # D: leg ratio 4 at B
assert 27 + 26 + 8 == 61   # E: doubled center distance

# ---- variant: AB:AC = 3:4, radius 9 at B, radius 16 at C ----
BCv, *_ = solve(3, 4, 9, 16)
assert isclose(BCv, 90, abs_tol=1e-9), BCv
assert 2 * 9 + sqrt(25 ** 2 - 7 ** 2) + 3 * 16 == 90
assert sqrt(25 ** 2 - 7 ** 2) == 24 == 2 * sqrt(9 * 16)
# both radii fit under the variant's inradius (18)
assert 16 <= (54 + 72 - 90) / 2

# screen coordinates of the main figure (BC on x-axis, B at origin)
foot = 37.6 ** 2 / 47
h = 37.6 * 28.2 / 47
print("A =", (foot, h), "O1 = (27, 9)  O2 = (39, 4)")
assert isclose(sqrt((39 - 27) ** 2 + 5 ** 2), 13)
print("all checks passed")
