"""Verify every number in the SAT two-lines-in-quadrant-IV video (run: python3 verify.py)."""
from fractions import Fraction as F
import sympy as sp

x, k = sp.symbols("x k", real=True)


def meet(kk, b1, m2, b2):
    """Meeting point of y = kk x + b1 and y = m2 x + b2 (None if parallel)."""
    kk = F(kk)
    if kk == m2:
        return None
    xx = F(b2 - b1) / (kk - m2)
    return xx, m2 * xx + b2


def good(kk):  # main question: x > 0 and y < 0
    p = meet(kk, 3, 2, -5)
    return p is not None and p[0] > 0 and p[1] < 0


# --- Main question: y = kx + 3, y = 2x - 5 meet with x > 0, y < 0 ---
choices = [-2, -1, 1, 3]
correct_index = 0
assert [c for c in choices if good(c)] == [-2] and choices[correct_index] == -2

# Solution 1: kx + 3 = 2x - 5 -> 8 = (2 - k) x -> x = 8 / (2 - k)
(r,) = sp.solve(sp.Eq(k*x + 3, 2*x - 5), x)
assert sp.simplify(r - 8 / (2 - k)) == 0
assert sp.expand((2*x - 5) - (k*x + 3) - ((2 - k)*x - 8)) == 0     # 8 = 2x - kx
# y < 0 on y = 2x - 5  <=>  x < 5/2
assert sp.solve_univariate_inequality(2*x - 5 < 0, x, relational=False) == sp.Interval.open(-sp.oo, F(5, 2))
# 0 < 8/(2-k) < 5/2: 2 - k > 0, then x 2(2-k): 16 < 5(2-k) = 10 - 5k -> 5k < -6 -> k < -6/5
sol = sp.Intersection(
    sp.solve_univariate_inequality(8/(2 - k) > 0, k, relational=False),
    sp.solve_univariate_inequality(8/(2 - k) < F(5, 2), k, relational=False))
assert sol == sp.Interval.open(-sp.oo, F(-6, 5)), sol
assert sp.solve_univariate_inequality(16 < 10 - 5*k, k, relational=False) == sp.Interval.open(-sp.oo, F(-6, 5))
assert F(-6, 5) < -1 and -2 < F(-6, 5)                            # "a bit below negative one"
# brute force over a fine grid of k: works exactly when k < -6/5
for n in range(-4000, 4001):
    kk = F(n, 500)                                               # k in [-8, 8], step 1/500
    if kk == 2:
        continue
    assert good(kk) == (kk < F(-6, 5)), kk
assert not good(F(-6, 5)) and meet(F(-6, 5), 3, 2, -5) == (F(5, 2), 0)   # boundary lands on the x-axis
# check: k = -2 -> (2, -1)
assert meet(-2, 3, 2, -5) == (2, -1)

# Solution 2: pivot through (0, 3); good piece of y = 2x - 5 from (0, -5) to (5/2, 0)
assert all(F(kk) * 0 + 3 == 3 for kk in choices)
assert 2 * 0 - 5 == -5 and 2 * F(5, 2) - 5 == 0
slope_to_end = (F(0) - 3) / (F(5, 2) - 0)
assert slope_to_end == F(-6, 5)                                   # down three over five halves
# steeper (k < -6/5) hits the piece; any less steep misses (checked by the grid above)
assert all(0 < meet(kk, 3, 2, -5)[0] < F(5, 2) for kk in [F(-13, 10), -2, -5, -100])
assert meet(-1000, 3, 2, -5)[0] < F(1, 100)                        # near-vertical hits near (0, -5)

# Solution 3 (Desmos slider): k = -2 -> (2, -1); k = -6/5 -> (5/2, 0) on the x-axis
assert meet(-2, 3, 2, -5) == (2, -1)

# asked-scene spin k in [-1, 1/2]: meeting point never in quadrant IV, stays in window x<=6, y<=6
assert all(not good(F(n, 100)) and meet(F(n, 100), 3, 2, -5)[0] <= 6 for n in range(-100, 51))
assert meet(F(1, 2), 3, 2, -5) == (F(16, 3), F(17, 3))

# --- Traps ---
assert meet(-1, 3, 2, -5) == (F(8, 3), F(1, 3))      # x = 8/3 > 0, y = 16/3 - 5 = 1/3 > 0
assert 2 * F(8, 3) - 5 == F(1, 3) and -1 > F(-6, 5)
assert meet(1, 3, 2, -5) == (8, 11)                   # x positive, y way positive
assert meet(3, 3, 2, -5) == (-8, -21)                 # y negative, x negative
assert meet(2, 3, 2, -5) is None                      # k = 2: parallel

# --- Variant: y = kx + 2 and y = 3x - 6 meet where x > 0, y < 0. Which k work? ---
(r,) = sp.solve(sp.Eq(k*x + 2, 3*x - 6), x)
assert sp.simplify(r - 8 / (3 - k)) == 0
assert sp.solve_univariate_inequality(3*x - 6 < 0, x, relational=False) == sp.Interval.open(-sp.oo, 2)
vsol = sp.Intersection(
    sp.solve_univariate_inequality(8/(3 - k) > 0, k, relational=False),
    sp.solve_univariate_inequality(8/(3 - k) < 2, k, relational=False))
assert vsol == sp.Interval.open(-sp.oo, -1), vsol
assert sp.solve_univariate_inequality(4 < 3 - k, k, relational=False) == sp.Interval.open(-sp.oo, -1)  # 8 < 2(3-k)
for n in range(-4000, 4001):
    kk = F(n, 500)
    if kk == 3:
        continue
    p = meet(kk, 2, 3, -6)
    assert (p[0] > 0 and p[1] < 0) == (kk < -1), kk
assert meet(-1, 2, 3, -6) == (2, 0)                   # boundary: y = 0 is not negative
assert (F(0) - 2) / (2 - 0) == -1                     # pivot (0,2) aimed at (2,0): slope -1
assert meet(-3, 2, 3, -6) == (F(4, 3), -2)            # spot check k = -3
assert sp.solve_univariate_inequality(8 < 6 - 2*k, k, relational=False) == sp.Interval.open(-sp.oo, -1)
assert F(3) / F(5, 2) == F(6, 5)
# variant choices -3, -1, 0, 4: exactly one works (-3)
vgood = lambda kk: (lambda p: p is not None and p[0] > 0 and p[1] < 0)(meet(kk, 2, 3, -6))
assert [c for c in [-3, -1, 0, 4] if vgood(c)] == [-3]
assert meet(0, 2, 3, -6) == (F(8, 3), 2) and meet(4, 2, 3, -6) == (-8, -30)
print("all checks pass")
