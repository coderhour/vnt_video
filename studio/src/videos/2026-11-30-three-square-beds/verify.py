"""Verify amc_practice_amc10_algebra_template:c6-088 and its variant.

x >= y >= z >= 0, x + y + z = S, x^2 + y^2 + z^2 = Q. Difference between the largest and smallest x.
Main: S=10, Q=40 -> sqrt(10)/3 (choice B, correct_index 1). Variant: S=9, Q=33 -> 1 (max 5, min 4).
"""
import math
from fractions import Fraction as F

R10 = math.sqrt(10)


def x_range(S, Q, n=400000):
    """Sample the whole solution circle (plane ∩ sphere), keep ordered nonnegative points."""
    c = S / 3
    r2 = Q - S * S / 3            # sum of squared offsets from the average
    r = math.sqrt(r2)
    u = (1 / math.sqrt(2), -1 / math.sqrt(2), 0)
    v = (1 / math.sqrt(6), 1 / math.sqrt(6), -2 / math.sqrt(6))
    lo, hi = float("inf"), float("-inf")
    for k in range(n):
        t = 2 * math.pi * k / n
        p = [c + r * (math.cos(t) * u[i] + math.sin(t) * v[i]) for i in range(3)]
        assert abs(sum(p) - S) < 1e-9 and abs(sum(q * q for q in p) - Q) < 1e-9
        x, y, z = p
        if x >= y >= z >= 0:
            lo, hi = min(lo, x), max(hi, x)
    return lo, hi


# ---- main question: brute force over the solution circle
lo, hi = x_range(10, 40)
xmax = (10 + 2 * R10) / 3
xmin = (10 + R10) / 3
assert abs(hi - xmax) < 1e-6 and abs(lo - xmin) < 1e-4, (lo, hi)
ans = hi - lo
choices = [R10 / 6, R10 / 3, 2 * R10 / 3, R10, 4 * R10 / 3]
assert min(range(5), key=lambda i: abs(choices[i] - ans)) == 1  # correct_index 1
assert abs(ans - R10 / 3) < 1e-4
print("main: x in [%.6f, %.6f], difference %.6f = sqrt(10)/3" % (lo, hi, ans))

# ---- Solution 1, max: y = z -> 3x^2 - 20x + 20 = 0
f = lambda x: 3 * x * x - 20 * x + 20
r_plus, r_minus = (10 + 2 * R10) / 3, (10 - 2 * R10) / 3
assert abs(f(r_plus)) < 1e-12 and abs(f(r_minus)) < 1e-12
assert 400 - 240 == 160 and math.isclose(math.sqrt(160), 4 * R10)
yz = (10 - r_plus) / 2
assert abs(r_plus ** 2 + 2 * yz ** 2 - 40) < 1e-12 and r_plus >= yz >= 0
assert r_minus < 10 / 3  # the minus root is below the average: can't be the biggest
# fixed-sum fact on screen: 5+5 -> 50, 6+4 -> 52, 7+3 -> 58
assert [a * a + (10 - a) ** 2 for a in (5, 6, 7)] == [50, 52, 58]
# leftover area must cover an equal split: 40 - x^2 >= (10-x)^2/2  <=>  3x^2 - 20x + 20 <= 0
for k in range(0, 1001):
    x = 10 * k / 1000
    assert (40 - x * x >= (10 - x) ** 2 / 2 - 1e-12) == (f(x) <= 1e-12)

# ---- Solution 1, min: average and x = 4 test
assert F(10, 3) ** 2 * 3 == F(100, 3)          # all equal -> 100/3, not 40
# x = 4: y+z = 6, y^2+z^2 = 24 -> yz = 6 -> t^2 - 6t + 6 = 0 -> 3 ± sqrt3
assert (36 - 24) / 2 == 6
y4, z4 = 3 + math.sqrt(3), 3 - math.sqrt(3)
assert abs(y4 + z4 - 6) < 1e-12 and abs(y4 ** 2 + z4 ** 2 - 24) < 1e-12 and y4 > 4
# y rises as x drops (on the allowed arc from xmin to xmax): y = (10-x + sqrt(-3x^2+20x-20))/2
yof = lambda x: (10 - x + math.sqrt(max(0.0, -f(x)))) / 2
prev = None
for k in range(0, 1001):
    x = xmin + (xmax - xmin) * k / 1000
    yy = yof(x)
    if prev is not None:
        assert yy <= prev + 1e-12      # y decreases as x increases
    prev = yy
assert abs(yof(xmin) - xmin) < 1e-9
# x = y -> 2x^2 + (10-2x)^2 = 40 -> 6x^2 - 40x + 60 = 0 -> 3x^2 - 20x + 30 = 0
g = lambda x: 3 * x * x - 20 * x + 30
s_plus, s_minus = (10 + R10) / 3, (10 - R10) / 3
assert abs(g(s_plus)) < 1e-12 and abs(g(s_minus)) < 1e-12
assert 400 - 360 == 40 and math.isclose(math.sqrt(40), 2 * R10)
assert 10 - 2 * s_plus <= s_plus and 10 - 2 * s_plus >= 0      # z = 1.23 fits
z_bad = 10 - 2 * s_minus
assert abs(z_bad - (10 + 2 * R10) / 3) < 1e-12 and z_bad > s_minus  # minus root: z on top
# the z >= 0 condition never binds: z = 0 would need x+y=10, x^2+y^2=40 -> xy=30, disc 100-120 < 0
assert 10 ** 2 - 4 * 30 < 0
assert abs((r_plus - s_plus) - R10 / 3) < 1e-12

# ---- Solution 2: offsets from the average
assert F(40) - F(100, 3) == F(20, 3)
# patterns (2,-1,-1)t and (1,1,-2)t both have squares 6t^2
assert 4 + 1 + 1 == 6 and 1 + 1 + 4 == 6
t = math.sqrt(F(20, 3) / 6)
assert F(20, 3) / 6 == F(10, 9) and abs(t - R10 / 3) < 1e-12
assert abs(10 / 3 + 2 * t - xmax) < 1e-12 and abs(10 / 3 + t - xmin) < 1e-12

# ---- traps
assert abs(xmax - 10 / 3 - 2 * R10 / 3) < 1e-12        # C: smallest x taken as the average
assert abs(xmax - s_minus - R10) < 1e-12               # D: minus root of the x = y equation
assert abs(r_plus - r_minus - 4 * R10 / 3) < 1e-12     # E: both roots of the y = z equation
assert abs((xmax - xmin) / 2 - R10 / 6) < 1e-12        # A: half the true gap
print("traps: C=%.4f D=%.4f E=%.4f A=%.4f" % (2 * R10 / 3, R10, 4 * R10 / 3, R10 / 6))

# ---- intro figure configuration (neutral, not an extreme): x=5, y,z = (5 ± sqrt5)/2
yi, zi = (5 + math.sqrt(5)) / 2, (5 - math.sqrt(5)) / 2
assert abs(5 + yi + zi - 10) < 1e-12 and abs(25 + yi ** 2 + zi ** 2 - 40) < 1e-12 and 5 > yi > zi > 0

# ---- variant: S = 9, Q = 33 -> max 5 (5,2,2), min 4 (4,4,1), difference 1
vlo, vhi = x_range(9, 33)
assert abs(vhi - 5) < 1e-6 and abs(vlo - 4) < 1e-4, (vlo, vhi)
assert 5 + 2 + 2 == 9 and 25 + 4 + 4 == 33 and 4 + 4 + 1 == 9 and 16 + 16 + 1 == 33
assert 33 - 27 == 6       # 6t^2 = 6 -> t = 1
# variant traps mirror: y=z eq x^2-6x+5=0 roots 5,1; x=y eq x^2-6x+8=0 roots 4,2 (2 gives z=5)
assert all(x * x - 6 * x + 5 == 0 for x in (5, 1)) and all(x * x - 6 * x + 8 == 0 for x in (4, 2))
assert 9 - 2 * 2 == 5
print("variant: x in [%.6f, %.6f], difference 1" % (vlo, vhi))
print("all checks passed")
