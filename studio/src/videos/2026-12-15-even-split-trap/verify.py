"""Checks for 2026-12-15-even-split-trap.

Question (amc_practice_amc10_algebra_template:c6-053):
x + y = 6 (real). Smallest (x^2+4)(y^2+4)?  Choices 100, 144, 160, 169, 196; correct_index 1 -> 144.
Every number the narration says is asserted here.
"""
import math
from fractions import Fraction as F

import sympy as sp

x, y, p, d = sp.symbols('x y p d', real=True)
f = (x**2 + 4) * (y**2 + 4)

# --- brute force: scan x finely with y = 6 - x ------------------------------
g = lambda t: (t * t + 4) * ((6 - t) ** 2 + 4)
best = min((g(-20 + i * 1e-4), -20 + i * 1e-4) for i in range(int(40 / 1e-4)))
assert abs(best[0] - 144) < 1e-6, best
choices = [100, 144, 160, 169, 196]
assert choices[1] == 144  # correct_index 1, choice B

# --- solution 1: expand, p = xy --------------------------------------------
assert sp.expand(f) == sp.expand(x**2 * y**2 + 4 * x**2 + 4 * y**2 + 16)
# (x + y)^2 = 36 = x^2 + y^2 + 2p  ->  x^2 + y^2 = 36 - 2p
sub = (p**2 + 4 * (36 - 2 * p) + 16)
assert sp.expand(sub) == p**2 - 8 * p + 160
assert sp.expand((p - 4) ** 2 - 16) == p**2 - 8 * p           # complete the square
assert sp.expand((p - 4) ** 2 + 144) == p**2 - 8 * p + 160
# on the line x + y = 6, f really equals (xy - 4)^2 + 144
assert sp.expand(f.subs(y, 6 - x) - ((x * (6 - x) - 4) ** 2 + 144)) == 0

# check step: x = 3 + d, y = 3 - d -> xy = 9 - d^2 <= 9
assert sp.expand((3 + d) * (3 - d)) == 9 - d**2
# p = 4 <=> d^2 = 5 ; x = 3 + root5, y = 3 - root5
xs, ys = 3 + sp.sqrt(5), 3 - sp.sqrt(5)
assert sp.simplify(xs + ys) == 6 and sp.simplify(xs * ys) == 4
assert sp.simplify(f.subs({x: xs, y: ys})) == 144

# --- solution 2: two squares -----------------------------------------------
assert sp.expand(f - ((x * y - 4) ** 2 + (2 * x + 2 * y) ** 2)) == 0
assert sp.expand((x * y - 4) ** 2) == x**2 * y**2 - 8 * x * y + 16
assert sp.expand((2 * x + 2 * y) ** 2) == 4 * x**2 + 8 * x * y + 4 * y**2
assert 2 * 6 == 12 and 12**2 == 144

# --- traps -----------------------------------------------------------------
assert g(3) == 169 == 13 * 13                 # D: even split, p = 9 (largest p)
assert 3 * 3 == 9 and (9 - 4) ** 2 + 144 == 169
# x = 3 is a local max (a bump) of f along the line
assert g(3) > g(2.9) and g(3) > g(3.1)
assert g(0) == 160 == 4 * 40                  # C: end case, p = 0
assert (0 - 4) ** 2 + 144 == 160
# E: 196 happens: (p-4)^2 = 52, p = 4 - sqrt(52) (<= 9); x = 3 +- sqrt(9 - p)
pE = 4 - math.sqrt(52)
assert pE <= 9
xE = 3 + math.sqrt(9 - pE)
assert abs(g(xE) - 196) < 1e-9
print('196 at x ~ %.2f, y ~ %.2f, p ~ %.2f' % (xE, 6 - xE, pE))
assert 4 + math.sqrt(52) > 9                  # the other root p ~ 11.2 is impossible
# A: 100 is below the floor 144
assert 100 < 144

# graph for the traps scene: x in [-0.5, 6.5]
xmin = 3 - math.sqrt(5)
print('minima at x ~ %.3f and %.3f' % (xmin, 6 - xmin))
print('f(-0.5) = %.2f' % g(-0.5))
assert 196 < g(-0.5) < 200

# --- variant: x + y = 2, smallest (x^2+4)(y^2+4) -> 25 ---------------------
assert sp.expand(f.subs(y, 2 - x) - ((x * (2 - x) - 4) ** 2 + 16)) == 0
assert sp.expand(p**2 + 4 * (4 - 2 * p) + 16) == p**2 - 8 * p + 32
assert sp.expand((p - 4) ** 2 + 16) == p**2 - 8 * p + 32
assert sp.expand((1 + d) * (1 - d)) == 1 - d**2      # p <= 1, never 4
assert (1 - 4) ** 2 == 9 and 9 + 16 == 25 and 5 * 5 == 25
h = lambda t: (t * t + 4) * ((2 - t) ** 2 + 4)
bv = min((h(-20 + i * 1e-4), -20 + i * 1e-4) for i in range(int(40 / 1e-4)))
assert abs(bv[0] - 25) < 1e-6 and abs(bv[1] - 1) < 1e-3, bv
# the two-squares view of the variant: (xy - 4)^2 + (2x + 2y)^2 = (p-4)^2 + 4^2
assert (2 * 2) ** 2 == 16

print('all checks pass: answer 144 (B); variant 25')
