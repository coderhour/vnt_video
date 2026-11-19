"""Verify every number in the SAT exponential-two-points video (run: python3 verify.py)."""
from fractions import Fraction as F
import itertools
import numpy as np
import sympy as sp

a, b, x = sp.symbols("a b x", positive=True)

# --- Main question: f(x) = a*b^x, a, b > 0, f(2) = 18, f(5) = 486. f(0)? ---
sol = sp.solve([a * b**2 - 18, a * b**5 - 486], [a, b], dict=True)
assert sol == [{a: 2, b: 3}]
f = lambda t: 2 * 3**t
assert f(0) == 2 and f(2) == 18 and f(5) == 486
choices = [-294, 2, 3, 6]
assert choices[1] == f(0)                                  # correct_index 1 -> B
# brute force: search positive rationals a = p/q, b = r/s with small terms
hits = set()
for p, q, r, s in itertools.product(range(1, 41), range(1, 6), range(1, 13), range(1, 5)):
    A, B = F(p, q), F(r, s)
    if A * B**2 == 18 and A * B**5 == 486:
        hits.add((A, B))
assert hits == {(F(2), F(3))}

# Solution 1 (table): 3 steps from x=2 to x=5, 18*b^3 = 486, b^3 = 27, b = 3
assert 5 - 2 == 3 and F(486, 18) == 27 and 3**3 == 27
assert [f(t) for t in range(6)] == [2, 6, 18, 54, 162, 486]   # table row; check 18, 54, 162, 486
assert F(18, 3) == 6 and F(6, 3) == 2                       # walk back: f(1) = 6, f(0) = 2
# Solution 2 (divide): (a b^5)/(a b^2) = b^3; 486/18 = 27; a*9 = 18 -> a = 2; f(0) = a*b^0 = a
assert sp.simplify((a * b**5) / (a * b**2)) == b**3
assert F(18, 9) == 2 and sp.Integer(3)**0 == 1
# Solution 3 (Desmos regression y1 ~ a b^x1 through (2,18), (5,486)): exact fit a = 2, b = 3
xs, ys = np.array([2.0, 5.0]), np.array([18.0, 486.0])
slope, icpt = np.polyfit(xs, np.log(ys), 1)               # log-linear fit through 2 points is exact
assert abs(np.exp(icpt) - 2) < 1e-9 and abs(np.exp(slope) - 3) < 1e-9

# --- Traps ---
# -294: straight line through (2,18), (5,486): rise 468 over 3 steps -> 156 per step; 18 - 2*156
assert 486 - 18 == 468 and F(468, 3) == 156 and 2 * 156 == 312 and 18 - 312 == -294
# ... and f is always positive (a, b > 0), so a negative answer is impossible
assert all(f(t) > 0 for t in np.linspace(-5, 5, 101))
# 3: b itself (stopped early); 6: divided by b once = f(1), not f(0)
assert choices[2] == 3 and choices[3] == f(1) == 6

# --- Variant: g(x) = a*b^x, a, b > 0, g(2) = 80, g(4) = 20. g(0)? ---
vs = sp.solve([a * b**2 - 80, a * b**4 - 20], [a, b], dict=True)
assert vs == [{a: 320, b: sp.Rational(1, 2)}]
assert F(20, 80) == F(1, 4)                                 # b^2 = 1/4; b > 0 -> b = 1/2 (not -1/2)
assert sp.solve(sp.Symbol("t")**2 - sp.Rational(1, 4)) == [-sp.Rational(1, 2), sp.Rational(1, 2)]
g = lambda t: 320 * F(1, 2)**t
assert [g(t) for t in range(5)] == [320, 160, 80, 40, 20]  # g(1) = 160, g(0) = 320
# variant trap: straight line through (2,80), (4,20): -30 per step, back 2 steps -> 140
assert F(20 - 80, 2) == -30 and 80 + 2 * 30 == 140
print("all checks pass")
