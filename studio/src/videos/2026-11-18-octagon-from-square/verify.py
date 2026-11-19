"""Verify 2026-11-18-octagon-from-square (amc_practice_amc8_geometry_template:c1-536).

A square of side 10 has its four corners cut off to leave a REGULAR octagon. Area of the octagon?
x = each cut-off leg, s = octagon side. Checked two ways: a numeric search for the x that makes all
eight sides equal (shoelace area of the actual octagon), and exact sympy algebra for every number said.
"""
import math
import sympy as sp

r2 = sp.sqrt(2)
CHOICES = [100 * r2 - 100, 400 * r2 - 500, 50 + 20 * r2, 150 - 50 * r2, 200 * r2 - 200]
CORRECT_INDEX = 4
L = 10


def octagon(x, side=L):
    """Vertices (math coords, y up) of the square [0,side]^2 with corner legs x cut off."""
    return [(x, 0), (side - x, 0), (side, x), (side, side - x),
            (side - x, side), (x, side), (0, side - x), (0, x)]


def sides(P):
    return [math.dist(P[i], P[(i + 1) % len(P)]) for i in range(len(P))]


def shoelace(P):
    return abs(sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P)))) / 2


def angle_at(P, i):
    a, b, c = P[i - 1], P[i], P[(i + 1) % len(P)]
    v1 = (a[0] - b[0], a[1] - b[1]); v2 = (c[0] - b[0], c[1] - b[1])
    return math.degrees(math.acos((v1[0] * v2[0] + v1[1] * v2[1]) / (math.hypot(*v1) * math.hypot(*v2))))


def check(name, got, want):
    ok = sp.simplify(sp.nsimplify(got) - want) == 0 if not isinstance(got, float) else abs(got - float(want)) < 1e-9
    assert ok, f"{name}: got {got}, want {want}"
    print(f"ok  {name}: {sp.nsimplify(want) if not isinstance(want, float) else want}")


# ---- numeric brute force: find x (bisection) with straight sides == slanted sides --------------
lo, hi = 0.0, 5.0
for _ in range(200):
    mid = (lo + hi) / 2
    straight, slant = L - 2 * mid, mid * math.sqrt(2)
    lo, hi = (mid, hi) if straight > slant else (lo, mid)
xn = lo
P = octagon(xn)
assert max(sides(P)) - min(sides(P)) < 1e-9, sides(P)
assert all(abs(angle_at(P, i) - 135) < 1e-7 for i in range(8))
area_num = shoelace(P)
vals = [float(c) for c in CHOICES]
best = min(range(5), key=lambda i: abs(vals[i] - area_num))
assert abs(vals[best] - area_num) < 1e-9 and best == CORRECT_INDEX, (area_num, vals)
print(f"ok  numeric octagon: x = {xn:.6f}, area = {area_num:.6f} -> choice {'ABCDE'[best]} (correct_index {CORRECT_INDEX})")

# ---- Solution 1: angles, legs x, area = 100 - 2 x^2 ----------------------------------------------
check("octagon angle sum = 6 x 180", 6 * 180, 1080)
check("each corner = 1080 / 8", sp.Rational(1080, 8), 135)
check("triangle base angle = 180 - 135", 180 - 135, 45)
x = sp.symbols("x", positive=True)
xs = sp.solve(sp.Eq(2 * x + x * r2, 10), x)[0]
check("x = 10 / (2 + root2)", xs, 10 / (2 + r2))
check("(2 + root2)(2 - root2) = 4 - 2 = 2", sp.expand((2 + r2) * (2 - r2)), 2)
check("x = (20 - 10 root2) / 2 = 10(2 - root2) / 2 = (20 - 10 root2) / 2 = 10 - 5 root2", sp.expand(10 * (2 - r2) / 2), 10 - 5 * r2)
check("x numeric", float(xs), xn)
check("10^2 = 100", 10 ** 2, 100)
check("(5 root2)^2 = 25 x 2 = 50", (5 * r2) ** 2, 50)
check("middle part 2 * 10 * 5 root2 = 100 root2", 2 * 10 * 5 * r2, 100 * r2)
x2 = sp.expand(xs ** 2)
check("x^2 = 150 - 100 root2", x2, 150 - 100 * r2)
check("four half-squares = 2 x^2 = 300 - 200 root2", sp.expand(4 * xs ** 2 / 2), 300 - 200 * r2)
A = sp.expand(100 - 2 * xs ** 2)
check("area = 200 root2 - 200", A, 200 * r2 - 200)
check("area matches choice E", A, CHOICES[CORRECT_INDEX])
check("area numeric = shoelace", float(A), area_num)

# hook payoff (exact): 1.4^2 = 1.96 < 2, so root2 > 1.4, 200 root2 > 280, area > 80 (> 80 percent of 100)
F = sp.Rational
check("1.4 squared = 1.96", F(14, 10) ** 2, F(196, 100))
assert F(196, 100) < 2 and r2 > F(14, 10)
assert 200 * r2 > 280 and A > 80 and A / 100 > F(8, 10)
check("200 x 1.4 = 280", 200 * F(14, 10), 280)
print(f"ok  hook: 200 root2 > 280 so area > 80 (area = {float(A):.2f}, {float(A):.1f}% survives)")

# ---- Solution 2: four corners join into one square of side t (variable s here = t in the narration) -------------------------------------
s_ = sp.expand(xs * r2)
check("octagon side s = x root2", s_, 10 * r2 - 10)
# four right isosceles triangles, right angles at the centre, hypotenuses outward: a square of side s
tri = sp.expand(xs ** 2 / 2)
check("4 corner triangles = s^2", sp.expand(4 * tri), sp.expand(s_ ** 2))
check("diagonal of that square = 2 legs = s root2", sp.expand(2 * xs), sp.expand(s_ * r2))
s = sp.symbols("s", positive=True)
ss = sp.solve(sp.Eq(s + s * r2, 10), s)[0]
check("s = 10 / (1 + root2)", ss, 10 / (1 + r2))
check("(1 + root2)(root2 - 1) = 2 - 1 = 1", sp.expand((1 + r2) * (r2 - 1)), 1)
check("t = 10 root2 - 10 = 10(root2 - 1)", ss, 10 * (r2 - 1))
check("(root2 - 1)^2 = 2 - 2 root2 + 1 = 3 - 2 root2", sp.expand((r2 - 1) ** 2), 3 - 2 * r2)
check("s^2 = 100(3 - 2 root2) = 300 - 200 root2", sp.expand(ss ** 2), 300 - 200 * r2)
check("area = 100 - s^2", sp.expand(100 - ss ** 2), 200 * r2 - 200)
# numeric: rotate the 4 corner triangles into a square, check its side & area
check("corner area numeric", 4 * xn * xn / 2, float(ss ** 2))

# ---- traps: every wrong choice ------------------------------------------------------------------
# A: only the middle band, 10 by t (t = octagon side, called s above)
check("A = 10 * t (middle band)", sp.expand(10 * ss), CHOICES[0])
check("1.5 squared = 2.25 > 2, so root2 < 1.5", F(3, 2) ** 2, F(9, 4))
assert F(9, 4) > 2 and r2 < F(3, 2)
check("150 - 100 = 50", 100 * F(3, 2) - 100, 50)
assert CHOICES[0] < 50 and area_num > 50   # A is under half the square; the octagon is far more than half
# B: forgot the half: 100 - 4 x^2
check("4 x^2 = 600 - 400 root2", sp.expand(4 * xs ** 2), 600 - 400 * r2)
check("B = 100 - 4 x^2", sp.expand(100 - 4 * xs ** 2), CHOICES[1])
# C, D: dismissed by size, exactly: C < 50 + 20(1.5) = 80, D < 150 - 50(1.4) = 80
check("20 x 1.5 = 30, 50 + 30 = 80", 50 + 20 * F(3, 2), 80)
check("50 x 1.4 = 70, 150 - 70 = 80", 150 - 50 * F(14, 10), 80)
assert 20 * r2 < 30 and 50 * r2 > 70
assert CHOICES[2] < 80 and CHOICES[3] < 80 and A > 80
print(f"ok  C = {float(CHOICES[2]):.2f} < 80, D = {float(CHOICES[3]):.2f} < 80, B = {float(CHOICES[1]):.2f}, answer {float(A):.2f} > 80")
# no wrong choice equals the true area
assert all(sp.simplify(c - A) != 0 for i, c in enumerate(CHOICES) if i != CORRECT_INDEX)
# only E is over 80 percent, so the hook guess alone separates E from the rest
assert [i for i, v in enumerate(vals) if v > 80] == [CORRECT_INDEX]

# ---- variant: regular octagon with side 2, cut from a square --------------------------------------
vx = sp.solve(sp.Eq(x * r2, 2), x)[0]
check("variant leg x = root2", vx, r2)
side = sp.expand(vx + 2 + vx)
check("variant square side = 2 + 2 root2", side, 2 + 2 * r2)
check("variant 2*2*2root2 = 8 root2", 2 * 2 * 2 * r2, 8 * r2)
check("variant (2 root2)^2 = 4 x 2 = 8", (2 * r2) ** 2, 8)
check("variant 2 squared = 4", 2 ** 2, 4)
check("variant square area = 12 + 8 root2", sp.expand(side ** 2), 12 + 8 * r2)
check("variant corners join to square of side 2, area 4", sp.expand(4 * vx ** 2 / 2), 4)
VA = sp.expand(side ** 2 - 4)
check("variant area = 8 + 8 root2", VA, 8 + 8 * r2)
Pv = octagon(float(vx), float(side))
assert max(sides(Pv)) - min(sides(Pv)) < 1e-9 and abs(sides(Pv)[0] - 2) < 1e-9
check("variant area numeric (shoelace)", shoelace(Pv), float(VA))
print("\nall checks passed")
