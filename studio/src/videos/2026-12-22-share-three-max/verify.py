"""Checks for amc_practice_amc10_mock_test_template:c2-099.

Nonnegative x, y, z with x + y + z = 3. Max of x + xy + 2xyz?  Choices 4, 17/4, 9/2, 5, 16/3; correct_index 2 (9/2).
Run: python3 verify.py  (asserts everything the narration says).
"""
from fractions import Fraction as F
import sympy as sp

E = lambda x, y, z: x + x * y + 2 * x * y * z
CHOICES = [F(4), F(17, 4), F(9, 2), F(5), F(16, 3)]

# ---- brute force over a fine exact grid (step 3/600 = 1/200) ----
N = 600
best, arg = F(-1), None
for i in range(N + 1):
    for j in range(N + 1 - i):
        x, y = F(3 * i, N), F(3 * j, N)
        v = E(x, y, 3 - x - y)
        if v > best:
            best, arg = v, (x, y, 3 - x - y)
assert best == F(9, 2) and arg == (F(3, 2), F(1), F(1, 2)), (best, arg)
assert CHOICES.index(best) == 2  # bank's correct_index

# ---- warm-up tries (trap A) ----
assert E(1, 1, 1) == 4                     # all ones: 1 + 1 + 2
# z = 0: score x(1 + y), x + (1 + y) = 4, best 2 * 2 = 4 at x = 2, y = 1
assert max(E(F(k, 100), 3 - F(k, 100), 0) for k in range(301)) == 4
assert E(2, 1, 0) == 4

# ---- Solution 1: fix x, pair y and (z + 1/2) ----
x, y, z = sp.symbols("x y z", nonnegative=True)
assert sp.expand(y + 2 * y * z - 2 * y * (z + sp.Rational(1, 2))) == 0
# y + (z + 1/2) = 3 - x + 1/2 = 7/2 - x; equal factors -> each (7/2 - x)/2
B = x + x * 2 * ((sp.Rational(7, 2) - x) / 2) ** 2
assert sp.expand(B - (x + x / 2 * (sp.Rational(7, 2) - x) ** 2)) == 0
# AM-GM step: 2y(z+1/2) <= 2*((y+z+1/2)/2)^2, gap = (y - z - 1/2)^2 / 2 >= 0
gap_amgm = 2 * ((y + z + sp.Rational(1, 2)) / 2) ** 2 - 2 * y * (z + sp.Rational(1, 2))
assert sp.expand(gap_amgm - (y - z - sp.Rational(1, 2)) ** 2 / 2) == 0

Bf = lambda t: t + t / 2 * (F(7, 2) - t) ** 2
table = {F(1): F(33, 8), F(2): F(17, 4), F(3, 2): F(9, 2), F(5, 4): F(565, 128), F(7, 4): F(567, 128)}
for t, v in table.items():
    assert Bf(t) == v, (t, Bf(t))
assert Bf(F(5, 4)) < F(9, 2) and Bf(F(7, 4)) < F(9, 2)
assert F(33, 8) < F(17, 4)  # whole-number table's best is x = 2 -> 17/4 (trap B)
print("table: 1 ->", float(Bf(F(1))), " 5/4 ->", float(Bf(F(5, 4))), " 3/2 ->", float(Bf(F(3, 2))),
      " 7/4 ->", float(Bf(F(7, 4))), " 2 ->", float(Bf(F(2))))
# whole-number x = 0, 1, 2, 3 on the bound
assert max(Bf(F(k)) for k in range(4)) == F(17, 4)
# x = 2 with balanced y = z + 1/2 really reaches 17/4: y = 3/4, z = 1/4
assert E(F(2), F(3, 4), F(1, 4)) == F(17, 4)

# reaching 9/2: x = 3/2, y + z = 3/2, y = z + 1/2 -> y = 1, z = 1/2; each term is 3/2
xs, ys, zs = F(3, 2), F(1), F(1, 2)
assert xs + ys + zs == 3 and ys == zs + F(1, 2)
assert (xs, xs * ys, 2 * xs * ys * zs) == (F(3, 2), F(3, 2), F(3, 2))
assert E(xs, ys, zs) == F(9, 2)

# ---- Solution 2: the gap ----
gap = sp.Rational(9, 2) - B
assert sp.expand(gap - (2 * x - 3) ** 2 * (4 - x) / 8) == 0
assert sp.expand(8 * gap - (36 - 57 * x + 28 * x**2 - 4 * x**3)) == 0
# 4 - x > 0 since x <= 3, so gap >= 0 on [0, 3]: 5 and 16/3 impossible
assert F(5) > F(9, 2) and F(16, 3) > F(9, 2)
# Equality case needs y = z + 1/2 >= 1/2 so x <= 5/2: x = 3/2 fine.

# ---- Variant: x + y + z = 3, max of x + xy + 4xyz -> 25/4 at (5/4, 1, 3/4) ----
E2 = lambda x, y, z: x + x * y + 4 * x * y * z
best2, arg2 = F(-1), None
for i in range(N + 1):
    for j in range(N + 1 - i):
        a, b = F(3 * i, N), F(3 * j, N)
        v = E2(a, b, 3 - a - b)
        if v > best2:
            best2, arg2 = v, (a, b, 3 - a - b)
assert best2 == F(25, 4) and arg2 == (F(5, 4), F(1), F(3, 4)), (best2, arg2)
assert sp.expand(y + 4 * y * z - 4 * y * (z + sp.Rational(1, 4))) == 0
# y + (z + 1/4) = 13/4 - x; 4 * ((13/4 - x)/2)^2 = (13/4 - x)^2
B2 = x + x * 4 * ((sp.Rational(13, 4) - x) / 2) ** 2
assert sp.expand(B2 - (x + x * (sp.Rational(13, 4) - x) ** 2)) == 0
assert sp.expand(sp.Rational(25, 4) - B2 - (4 * x - 5) ** 2 * (4 - x) / 16) == 0
a, b, c = F(5, 4), F(1), F(3, 4)
assert b == c + F(1, 4) and a + b + c == 3
assert (a, a * b, 4 * a * b * c) == (F(5, 4), F(5, 4), F(15, 4)) and E2(a, b, c) == F(25, 4)

print("all checks pass: max 9/2 at (3/2, 1, 1/2); variant 25/4 at (5/4, 1, 3/4)")
