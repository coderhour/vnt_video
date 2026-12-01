"""Verification for 2026-11-30-altitude-twin-incircles
(amc_practice_amc10_geometry_template:c5-058).

Right triangle ABC, right angle at C, altitude CD to AB. Incircles of ACD and BCD have radii 6 and 8.
Distance between their centers = 10*sqrt(2) (choice D, index 3).
Run: python3 verify.py  (asserts; prints figure coordinates for the builder)
"""
import math
import random

CHOICES = {"A": 2 * math.sqrt(2), "B": 10, "C": 14, "D": 10 * math.sqrt(2), "E": 14 * math.sqrt(2)}
CORRECT_INDEX = 3
close = lambda a, b: abs(a - b) < 1e-9


def incircle(P, Q, R):
    """Incenter and inradius of triangle PQR (weighted by opposite sides; r = area / s)."""
    a = math.dist(Q, R); b = math.dist(P, R); c = math.dist(P, Q)
    s = (a + b + c) / 2
    I = ((a * P[0] + b * Q[0] + c * R[0]) / (2 * s), (a * P[1] + b * Q[1] + c * R[1]) / (2 * s))
    area = abs((Q[0] - P[0]) * (R[1] - P[1]) - (R[0] - P[0]) * (Q[1] - P[1])) / 2
    return I, area / s


def foot(P, A, B):
    """Foot of the perpendicular from P to line AB."""
    dx, dy = B[0] - A[0], B[1] - A[1]
    t = ((P[0] - A[0]) * dx + (P[1] - A[1]) * dy) / (dx * dx + dy * dy)
    return (A[0] + t * dx, A[1] + t * dy)


def setup(AC, BC):
    C = (0.0, 0.0); A = (AC, 0.0); B = (0.0, BC)
    D = foot(C, A, B)
    I1, r1 = incircle(A, C, D)
    I2, r2 = incircle(B, C, D)
    return dict(A=A, B=B, C=C, D=D, I1=I1, r1=r1, I2=I2, r2=r2)


def solve(r1, r2):
    """Find the actual triangle with incircle radii r1 (ACD) and r2 (BCD), by bisection on the scale."""
    # ACD ~ ABC with ratio AC/AB, BCD ~ ABC with ratio BC/AB, so AC : BC = r1 : r2.
    lo, hi = 1e-6, 1e6
    for _ in range(200):
        k = (lo + hi) / 2
        if setup(r1 * k, r2 * k)["r1"] < r1:
            lo = k
        else:
            hi = k
    g = setup(r1 * k, r2 * k)
    assert close(g["r1"], r1) and abs(g["r2"] - r2) < 1e-6
    return g


# ---------- main question ----------
g = solve(6, 8)
dist = math.dist(g["I1"], g["I2"])
assert abs(dist - 10 * math.sqrt(2)) < 1e-6
assert min(CHOICES, key=lambda k: abs(CHOICES[k] - dist)) == "D"
assert "ABCDE".index("D") == CORRECT_INDEX
# The actual triangle: AC = 30, BC = 40, AB = 50, CD = 24, AD = 18, BD = 32
AC = math.dist(g["A"], g["C"]); BC = math.dist(g["B"], g["C"]); AB = math.dist(g["A"], g["B"])
for got, want in [(AC, 30), (BC, 40), (AB, 50), (math.dist(g["C"], g["D"]), 24),
                  (math.dist(g["A"], g["D"]), 18), (math.dist(g["B"], g["D"]), 32)]:
    assert abs(got - want) < 1e-6, (got, want)

# Solution 1: D at origin, DC up, DA to the LEFT, DB to the RIGHT (the rigid rotation of the bank figure)
D = g["D"]
u = ((g["B"][0] - D[0]) / 32, (g["B"][1] - D[1]) / 32)      # unit vector D -> B ("right")
v = ((g["C"][0] - D[0]) / 24, (g["C"][1] - D[1]) / 24)      # unit vector D -> C ("up")
loc = lambda P: ((P[0] - D[0]) * u[0] + (P[1] - D[1]) * u[1], (P[0] - D[0]) * v[0] + (P[1] - D[1]) * v[1])
I1 = loc(g["I1"]); I2 = loc(g["I2"])
assert abs(I1[0] + 6) < 1e-6 and abs(I1[1] - 6) < 1e-6, I1    # small center: 6 left, 6 up
assert abs(I2[0] - 8) < 1e-6 and abs(I2[1] - 8) < 1e-6, I2    # big center: 8 right, 8 up
assert loc(g["A"])[0] < 0 and loc(g["B"])[0] > 0             # A left, B right
across, up = 6 + 8, 8 - 6
assert (across, up) == (14, 2) and across ** 2 + up ** 2 == 196 + 4 == 200 == 100 * 2
assert close(math.sqrt(200), 10 * math.sqrt(2))

# Solution 2: D-I1 and D-I2 are 45-degree diagonals of r-by-r squares; angle I1 D I2 = 90
d1 = math.dist(D, g["I1"]); d2 = math.dist(D, g["I2"])
assert abs(d1 - 6 * math.sqrt(2)) < 1e-6 and abs(d2 - 8 * math.sqrt(2)) < 1e-6
assert 6 ** 2 + 6 ** 2 == 72 and close(math.sqrt(72), 6 * math.sqrt(2))
dot = (g["I1"][0] - D[0]) * (g["I2"][0] - D[0]) + (g["I1"][1] - D[1]) * (g["I2"][1] - D[1])
assert abs(dot) < 1e-6                                       # right angle at D
assert 6 ** 2 + 8 ** 2 == 10 ** 2                            # 6-8-10, times root 2
assert abs(math.hypot(d1, d2) - dist) < 1e-6

# General claim used in recap: distance = sqrt(2) * sqrt(r1^2 + r2^2) for ANY right triangle
random.seed(1)
for _ in range(2000):
    h = setup(random.uniform(0.1, 100), random.uniform(0.1, 100))
    dd = math.dist(h["I1"], h["I2"])
    assert abs(dd - math.sqrt(2) * math.hypot(h["r1"], h["r2"])) < 1e-7 * max(1, dd)
    # each center is one radius from each leg of its small triangle (legs DC and DA / DB)
    for I, r, P in [(h["I1"], h["r1"], h["A"]), (h["I2"], h["r2"], h["B"])]:
        Dp = h["D"]
        for Q in (h["C"], P):
            # distance from I to line D-Q
            num = abs((Q[0] - Dp[0]) * (I[1] - Dp[1]) - (Q[1] - Dp[1]) * (I[0] - Dp[0]))
            assert abs(num / math.dist(Dp, Q) - r) < 1e-7 * max(1, r)

# ---------- traps ----------
# A: both centers on the same side of CD: (6,6) and (8,8)
assert close(math.dist((6, 6), (8, 8)), CHOICES["A"]) and 2 ** 2 + 2 ** 2 == 8
# B: sqrt(6^2 + 8^2) = 10, forgetting root 2; it is also the inradius of ABC
assert close(math.hypot(6, 8), CHOICES["B"])
Ibig, rbig = incircle(g["A"], g["B"], g["C"])
assert abs(rbig - 10) < 1e-6
# C: across gap only
assert 6 + 8 == CHOICES["C"]
# E: adding the two diagonals 6r2 + 8r2 (= one center above AB, one below: (-6,6) and (8,-8)... or opposite along a line)
assert close(6 * math.sqrt(2) + 8 * math.sqrt(2), CHOICES["E"])
assert close(math.dist((-6, -6), (8, 8)), CHOICES["E"])
# None of the wrong choices equals the answer
assert all(not close(CHOICES[k], dist) for k in "ABCE")

# ---------- variant: radii 5 and 12 ----------
gv = solve(5, 12)
dv = math.dist(gv["I1"], gv["I2"])
assert abs(dv - 13 * math.sqrt(2)) < 1e-6
assert (5 + 12, 12 - 5) == (17, 7) and 17 ** 2 + 7 ** 2 == 289 + 49 == 338 == 169 * 2
assert 5 ** 2 + 12 ** 2 == 13 ** 2
ACv = math.dist(gv["A"], gv["C"]); BCv = math.dist(gv["B"], gv["C"])
ADv = math.dist(gv["A"], gv["D"]); BDv = math.dist(gv["B"], gv["D"]); CDv = math.dist(gv["C"], gv["D"])
assert abs(ACv - 32.5) < 1e-6 and abs(BCv - 78) < 1e-6
assert abs(ADv - 12.5) < 1e-6 and abs(BDv - 72) < 1e-6 and abs(CDv - 30) < 1e-6

# ---------- figure coordinates for the builder ----------
def px_flat(x, y, Dx, Dy, s):
    return (round(Dx + s * x, 1), round(Dy - s * y, 1))

print("Answer: 10*sqrt(2) =", round(dist, 4), "(choice D)")
print("Flat figure (16 px/unit, D at (388,700)); local units: A(-18,0) B(32,0) C(0,24) I1(-6,6) I2(8,8) Ibig(2,10)")
for name, P in [("A", (-18, 0)), ("B", (32, 0)), ("C", (0, 24)), ("D", (0, 0)), ("I1", (-6, 6)), ("I2", (8, 8))]:
    print(" ", name, px_flat(*P, 388, 700, 16))
ib = loc(Ibig)
assert abs(ib[0] - 2) < 1e-6 and abs(ib[1] - 10) < 1e-6
print("  Ibig", px_flat(*ib, 388, 700, 16), "r =", 10 * 16, "px")
print("Bank-orientation figure: bank SVG x2.6 + (200,170)")
for name, P in [("A", (165, 220)), ("B", (0, 0)), ("C", (0, 220)), ("D", (105.6, 140.8)), ("I6", (99, 187)), ("I8", (44, 132))]:
    print(" ", name, (round(200 + 2.6 * P[0], 1), round(170 + 2.6 * P[1], 1)))
print("  r6 =", round(2.6 * 33, 1), "px, r8 =", round(2.6 * 44, 1), "px")
print("Variant flat figure (9.5 px/unit, D at (238,700)); A(-12.5,0) B(72,0) C(0,30) I1(-5,5) I2(12,12)")
for name, P in [("A", (-12.5, 0)), ("B", (72, 0)), ("C", (0, 30)), ("I1", (-5, 5)), ("I2", (12, 12))]:
    print(" ", name, px_flat(*P, 238, 700, 9.5))
print("all checks passed")
