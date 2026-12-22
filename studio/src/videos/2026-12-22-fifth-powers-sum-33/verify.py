"""Verify amc_practice_amc10_algebra_template:c1-846.
x + y = 3, x^5 + y^5 = 33 (real x, y). Find x^2 + y^2. Bank: choice C = 5."""
from fractions import Fraction as F
import cmath, itertools

CHOICES = [-5, 0, 5, 7, 9]
CORRECT_INDEX = 2

# --- Solution 2: sum s and product p ------------------------------------------
def power_sums(s, p):
    q2 = s * s - 2 * p                 # x^2 + y^2
    q3 = s ** 3 - 3 * s * p            # x^3 + y^3
    q5 = q2 * q3 - p * p * s           # (x^2+y^2)(x^3+y^3) = x^5 + y^5 + x^2 y^2 (x + y)
    return q2, q3, q5

s = 3
# x^5 + y^5 as a polynomial in p: check 243 - 135p + 15p^2 at many p
for p in range(-10, 11):
    assert power_sums(s, p)[2] == 243 - 135 * p + 15 * p * p
    assert power_sums(s, p)[1] == 27 - 9 * p
    assert power_sums(s, p)[0] == 9 - 2 * p
# 243 - 135p + 15p^2 = 33  ->  15p^2 - 135p + 210 = 0  ->  p^2 - 9p + 14 = 0 = (p-2)(p-7)
assert 243 - 33 == 210 and 210 // 15 == 14 and 135 // 15 == 9
roots = [p for p in range(-50, 51) if p * p - 9 * p + 14 == 0]
assert roots == [2, 7]
assert all(power_sums(3, p)[2] == 33 for p in roots)

# p = 7: x^2+y^2 = -5 < 0, impossible for real numbers; discriminant s^2 - 4p < 0
assert 9 - 2 * 7 == -5 and 9 - 4 * 7 < 0
# the complex pair really does satisfy both equations (so the algebra alone keeps it)
z1 = (3 + cmath.sqrt(9 - 28)) / 2; z2 = (3 - cmath.sqrt(9 - 28)) / 2
assert abs(z1 + z2 - 3) < 1e-12 and abs(z1**5 + z2**5 - 33) < 1e-9
assert abs(z1**2 + z2**2 - (-5)) < 1e-9
# p = 2: t^2 - 3t + 2 = 0 -> 1, 2 ; x^2 + y^2 = 9 - 4 = 5
assert 9 - 4 * 2 == 1 and {1, 2} == {t for t in range(-5, 6) if t * t - 3 * t + 2 == 0}
assert 1 + 2 ** 5 == 33 and 1 + 4 == 5
ANSWER = 9 - 2 * 2
assert CHOICES[CORRECT_INDEX] == ANSWER == 5

# --- Solution 1: try whole numbers, then "spread out = bigger" -----------------
# integer pairs with x + y = 3 (x <= y)
table = {(x, 3 - x): x ** 5 + (3 - x) ** 5 for x in range(-3, 2)}
assert table[(1, 2)] == 33 and table[(0, 3)] == 243 and table[(-1, 4)] == 1023
assert [k for k, v in table.items() if v == 33] == [(1, 2)]
# equal split 1.5, 1.5
assert 2 * F(3, 2) ** 5 == F(243, 16)    # = 15.1875, about 15.2
# x = 3/2 + d, y = 3/2 - d : x^5 + y^5 = 243/16 + (135/2) d^2 + 15 d^4  (odd powers of d cancel)
def spread(d):
    d = F(d)
    return (F(3, 2) + d) ** 5 + (F(3, 2) - d) ** 5
for k in range(-40, 41):
    d = F(k, 8)
    assert spread(d) == F(243, 16) + F(135, 2) * d ** 2 + 15 * d ** 4
# grows strictly as |d| grows -> exactly one gap |d| gives 33: d = 1/2 (x, y = 1, 2)
vals = [spread(F(k, 100)) for k in range(0, 301)]
assert all(a < b for a, b in zip(vals, vals[1:]))
assert spread(F(1, 2)) == 33
assert float(spread(F(1, 4))) < 33 < float(spread(F(3, 4)))
# x^2 + y^2 in spread form = 9/2 + 2 d^2 -> 9/2 + 1/2 = 5
assert 2 * F(3, 2) ** 2 + 2 * F(1, 2) ** 2 == 5
# numeric brute force over a fine real grid: every real solution has x^2+y^2 = 5
sols = []
N = 600000
for i in range(N + 1):
    x = -10 + 20 * i / N
    y = 3 - x
    sols.append((abs(x ** 5 + y ** 5 - 33), x))
best = sorted(sols)[:4]
for _, x in best:
    assert abs(x ** 2 + (3 - x) ** 2 - 5) < 1e-3

# --- wrong choices ---------------------------------------------------------------
assert 9 - 2 * 7 == -5          # A: keep p = 7 (squares can't be negative)
# B: 0 -> x^2 + y^2 = 0 forces x = y = 0 (squares are >= 0), but then x + y = 0, not 3
assert all(x * x + y * y > 0 for x in range(-5, 6) for y in range(-5, 6) if x + y == 3)
# even the smallest possible x^2 + y^2 (equal split 3/2, 3/2) is 9/2 > 0
assert 2 * F(3, 2) ** 2 == F(9, 2)
for k in range(-300, 301):
    x = F(k, 50); assert x * x + (3 - x) ** 2 >= F(9, 2)
assert 9 - 2 * 1 == 7           # D: product taken as 1
assert 3 ** 2 == 9              # E: square the sum, forget the 2xy
# real numbers' squares sum to 0 only if both are 0, but x + y = 3
assert power_sums(3, 1)[2] == 123 and 9 - 2 * 1 == 7   # D also fails the fifth-power check
assert power_sums(3, 0)[2] == 243                       # E: xy = 0 -> 0 and 3 -> 243, not 33
# --- variant: x + y = 4, x^5 + y^5 = 244 ---------------------------------------
s = 4
for p in range(-10, 11):
    assert power_sums(s, p)[2] == 1024 - 320 * p + 20 * p * p
    assert power_sums(s, p)[0] == 16 - 2 * p
    assert power_sums(s, p)[1] == 64 - 12 * p
# 1024 - 320p + 20p^2 = 244 -> 20p^2 - 320p + 780 = 0 -> p^2 - 16p + 39 = 0 = (p-3)(p-13)
assert 1024 - 244 == 780 and 780 // 20 == 39 and 320 // 20 == 16
vroots = [p for p in range(-50, 51) if p * p - 16 * p + 39 == 0]
assert vroots == [3, 13]
assert 16 - 2 * 13 == -10 and 16 - 4 * 13 < 0          # rejected
assert 16 - 2 * 3 == 10 and 16 - 12 == 4               # real: x, y = 1, 3
assert 1 + 3 ** 5 == 244 and 1 + 9 == 10
VARIANT = 10
print("answer", ANSWER, "variant", VARIANT, "all checks pass")
