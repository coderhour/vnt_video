"""Checks for 2026-12-15-tug-of-war-max (amc_practice_amc10_mock_test_template:c4-079).

a^2 + b^2 = 1, maximise |a - b| + |a^3 - b^3|. Answer 5*sqrt(15)/9 (choice C, index 2).
Variant: a^2 + b^2 = 3, maximise |a^3 - b^3|. Answer 3*sqrt(3).
"""
from fractions import Fraction as F
from math import sqrt, cos, sin, pi, isclose
import sympy as sp

def f(a, b):
    return abs(a - b) + abs(a**3 - b**3)

# --- brute force over the circle -------------------------------------------
N = 2_000_000
best, arg = -1, None
for i in range(N):
    t = 2 * pi * i / N
    v = f(cos(t), sin(t))
    if v > best:
        best, arg = v, t
ANS = 5 * sqrt(15) / 9
assert isclose(best, ANS, rel_tol=1e-9), (best, ANS)
choices = [2, 3 * sqrt(2) / 2, 5 * sqrt(15) / 9, sqrt(5), 2 * sqrt(2)]
assert min(range(5), key=lambda k: abs(choices[k] - best)) == 2  # correct_index 2
assert choices[3] > ANS and choices[4] > ANS  # D and E are never reached
print("brute max", best, "at a,b =", cos(arg), sin(arg))

# --- the reduction (symbolic) ----------------------------------------------
a, b, d, x = sp.symbols('a b d x', real=True)
assert sp.expand((a - b) * (a**2 + a*b + b**2) - (a**3 - b**3)) == 0
# with a^2+b^2 = 1: a^2+ab+b^2 = 1+ab ; (a+b)^2 = 1+2ab >= 0 -> ab >= -1/2 -> 1+ab >= 1/2
# (a-b)^2 = 1 - 2ab -> ab = (1-d^2)/2 ; 2+ab = (5-d^2)/2 ; d^2 <= 2
ab = (1 - d**2) / 2
assert sp.simplify(d * (2 + ab) - d * (5 - d**2) / 2) == 0
for i in range(2000):  # numeric check of the one-letter formula on the circle
    t = 2 * pi * i / 2000 + 0.0001
    A, B = cos(t), sin(t)
    D = abs(A - B)
    assert isclose(f(A, B), D * (5 - D**2) / 2, abs_tol=1e-12)
    assert D**2 <= 2 + 1e-12 and A * B >= -0.5 - 1e-12

# --- Solution 1: AM-GM on 2d^2, 5-d^2, 5-d^2 (sum 10) -----------------------
assert sp.expand(2*d**2 + 2*(5 - d**2)) == 10
# f^2 = d^2 (5-d^2)^2 / 4 = [2d^2 (5-d^2)^2] / 8 <= (10/3)^3 / 8 = 125/27
assert F(10, 3)**3 / 8 == F(125, 27)
X = F(5, 3)                       # 2x = 5 - x
assert 2 * X == 5 - X == F(10, 3) and X <= 2
dstar = sp.sqrt(15) / 3
assert sp.simplify(dstar**2 - sp.Rational(5, 3)) == 0
val = dstar * sp.Rational(10, 3) / 2
assert sp.simplify(val - 5 * sp.sqrt(15) / 9) == 0
assert sp.simplify(sp.sqrt(sp.Rational(125, 27)) - 5 * sp.sqrt(15) / 9) == 0
# a point that reaches it: a - b = sqrt(15)/3, a + b = 1/sqrt(3)
A = (sp.sqrt(15) + sp.sqrt(3)) / 6; B = (sp.sqrt(3) - sp.sqrt(15)) / 6
assert sp.simplify(A**2 + B**2 - 1) == 0 and sp.simplify(A * B + sp.Rational(1, 3)) == 0
assert isclose(f(float(A), float(B)), ANS, rel_tol=1e-12)

# --- Solution 2: perfect-square identity ------------------------------------
lhs = 500 - 27 * x * (5 - x)**2
rhs = (3*x - 5)**2 * (20 - 3*x)
assert sp.expand(lhs - rhs) == 0
assert sp.expand(lhs) == -27*x**3 + 270*x**2 - 675*x + 500
assert F(500, 27) / 4 == F(125, 27) and 27 * 4 == 108
# hill values used on the graph (x = d^2)
g = lambda X: sqrt(X) * (5 - X) / 2
assert isclose(g(1), 2) and isclose(g(2), 3 * sqrt(2) / 2) and isclose(g(5/3), ANS)
assert all(g(i / 1000) <= ANS + 1e-12 for i in range(2001))

# --- traps -------------------------------------------------------------------
assert isclose(f(1, 0), 2)                                   # A: a=1, b=0
assert isclose(f(1/sqrt(2), -1/sqrt(2)), 3 * sqrt(2) / 2)    # B: a=-b, d^2=2
assert isclose(2 * sqrt(2), 2 * sqrt(2))                     # E: treat a^2+ab+b^2 as 1 -> 2d <= 2*sqrt(2)
print("choices ~", [round(c, 4) for c in choices])

# --- Variant: a^2 + b^2 = 3, max |a^3 - b^3| = 3 sqrt 3 ----------------------
best2 = max(abs(sqrt(3)*cos(2*pi*i/N)**3 * 3 - 3*sqrt(3)*sin(2*pi*i/N)**3) for i in range(0, N, 4))
assert isclose(best2, 3 * sqrt(3), rel_tol=1e-9), best2
ab3 = (3 - d**2) / 2
assert sp.simplify((3 + ab3) - (9 - d**2) / 2) == 0       # a^2+ab+b^2 = (9-d^2)/2
assert sp.expand(2*d**2 + 2*(9 - d**2)) == 18             # parts add to 18
# equal parts 6 each -> d^2 = 3 ; d^2 can reach 2*3 = 6
assert sp.simplify(sp.sqrt(3) * 6 / 2 - 3 * sp.sqrt(3)) == 0
assert 3 <= 6
print("variant max", best2)
print("all checks pass")
