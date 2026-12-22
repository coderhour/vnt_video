"""Checks for 2026-12-22-function-loop-of-three
(amc_practice_amc10_algebra_template:c6-054).  Run: python3 verify.py

f(x) + f(1/(1-x)) = x for every real x other than 0 and 1.
Sum of all real x with f(x) = 2  ->  4 (choice C, correct_index 2)."""
from fractions import Fraction as Fr
import sympy as sp

x = sp.symbols('x')
B_of = lambda t: 1 / (1 - t)          # the rule's second input
A = x
B = sp.simplify(B_of(A))
C = sp.simplify(B_of(B))

# ---- the loop closes in three steps, for every x != 0, 1 ----
assert sp.simplify(C - (x - 1) / x) == 0
assert sp.simplify(1 - (x - 1) / x - 1 / x) == 0       # on-screen row: 1 - C = 1/x
assert sp.simplify(B_of(C) - x) == 0
# no input is its own next stop (x^2 - x + 1 = 0 has no real root), so the 3 stops differ
assert sp.discriminant(x**2 - x + 1, x) == -3
# B and C never hit 0 or 1 when x != 0, 1 (so the rule applies at every stop)
assert sp.solve(sp.Eq(B, 0), x) == [] and sp.solve(sp.Eq(B, 1), x) == [0]
assert sp.solve(sp.Eq(C, 0), x) == [1] and sp.solve(sp.Eq(C, 1), x) == []

# ---- concrete loop 2 -> -1 -> 1/2 -> 2 (Solution 1 warm-up, hook) ----
b = lambda t: 1 / (1 - t)
assert b(Fr(2)) == -1 and b(Fr(-1)) == Fr(1, 2) and b(Fr(1, 2)) == 2
# f(2)+f(-1)=2, f(-1)+f(1/2)=-1, f(1/2)+f(2)=1/2
rhs = [Fr(2), Fr(-1), Fr(1, 2)]
assert sum(rhs) == Fr(3, 2)
total = sum(rhs) / 2
assert total == Fr(3, 4)
f2, fm1, fh = total - rhs[1], total - rhs[2], total - rhs[0]
assert (f2, fm1, fh) == (Fr(7, 4), Fr(1, 4), Fr(-5, 4))
assert f2 + fm1 == 2 and fm1 + fh == -1 and fh + f2 == Fr(1, 2)
assert f2 > fm1                                         # hook: f(2) is bigger

# ---- general formula f(x) = (A - B + C)/2 ----
fA, fB, fC = sp.symbols('fA fB fC')
sol = sp.solve([fA + fB - A, fB + fC - B, fC + fA - C], [fA, fB, fC])
f = sp.simplify(sol[fA])
assert sp.simplify(f - (A - B + C) / 2) == 0
assert sp.simplify(f - (x**3 - x + 1) / (2 * x * (x - 1))) == 0
F = sp.lambdify(x, f)
# f really satisfies the rule (numeric spot checks) and matches the warm-up values
for t in [2, -1, 0.5, 3.7, -2.25, 0.3, 10]:
    assert abs(F(t) + F(1 / (1 - t)) - t) < 1e-9
assert f.subs(x, 2) == sp.Rational(7, 4) and f.subs(x, -1) == sp.Rational(1, 4)
assert f.subs(x, sp.Rational(1, 2)) == sp.Rational(-5, 4)

# ---- f(x) = 2  ->  cubic ----
assert sp.simplify(-1 / (1 - x) - 1 / (x - 1)) == 0          # sign flip row
cleared = sp.expand(x * x * (x - 1) + x + (x - 1)**2)         # (A - B + C) * x(x-1)
assert cleared == x**3 - x + 1
assert sp.simplify((A - B + C) * x * (x - 1) - cleared) == 0
assert sp.expand(4 * x * (x - 1)) == 4 * x**2 - 4 * x
g = x**3 - 4 * x**2 + 3 * x + 1
assert sp.expand(cleared - 4 * x * (x - 1)) == g
# Vieta: (x-r)(x-s)(x-t) has x^2 coefficient -(r+s+t)
r, s, t = sp.symbols('r s t')
assert sp.Poly(sp.expand((x - r) * (x - s) * (x - t)), x).coeff_monomial(x**2) == -(r + s + t)
# sign table at -1, 0, 1, 2, 3
vals = [g.subs(x, k) for k in (-1, 0, 1, 2, 3)]
assert vals == [-7, 1, 1, -1, 1], vals
roots = sp.Poly(g, x).nroots()
assert all(abs(sp.im(z)) < 1e-12 for z in roots) and len(roots) == 3
roots = sorted(float(sp.re(z)) for z in roots)
assert -1 < roots[0] < 0 and 1 < roots[1] < 2 and 2 < roots[2] < 3
assert all(abs(z) > 1e-6 and abs(z - 1) > 1e-6 for z in roots)
assert abs(sum(roots) - 4) < 1e-9
for z in roots:
    assert abs(F(z) - 2) < 1e-9
# brute force: scan f(x) - 2 for sign changes on a fine grid (avoiding the poles 0, 1)
import math
cnt, prev = [], None
N = 400000
for i in range(N + 1):
    xx = -50 + 100 * i / N
    if abs(xx) < 1e-7 or abs(xx - 1) < 1e-7:
        prev = None; continue
    v = F(xx) - 2
    if prev is not None and prev[1] * v < 0 and abs(v) < 5 and abs(prev[1]) < 5:
        cnt.append(xx)
    prev = (xx, v)
assert len(cnt) == 3, cnt
assert abs(sum(cnt) - 4) < 1e-3

# the answer
choices = [2, 3, 4, 6, 8]
correct_index = 2
assert choices[correct_index] == 4

# ---- Solution 2: pass the 2 along ----
# f(A)=2 -> f(B)=A-2 (eq1), f(C)=C-2 (eq3), eq2: (A-2)+(C-2)=B -> A-B+C=4
a, bb, c = sp.symbols('a b c')
assert sp.expand((a - 2) + (c - 2) - bb) == a - bb + c - 4

# ---- traps ("what you'd get if") ----
def vieta_sum(poly):
    P = sp.Poly(sp.expand(poly), x)
    return -P.coeff_monomial(x**2) / P.coeff_monomial(x**3)
# A: dropped the 1/2 -> A - B + C = 2
trapA = sp.expand(cleared - 2 * x * (x - 1))
assert trapA == x**3 - 2 * x**2 + x + 1 and vieta_sum(trapA) == 2
# B: 3 = number of real solutions
assert len(roots) == 3
# D: C flipped to (1 - x)/x
clearedD = sp.expand(x * x * (x - 1) + x + (1 - x) * (x - 1))
assert sp.simplify((A - B + (1 - x) / x) * x * (x - 1) - clearedD) == 0
trapD = sp.expand(clearedD - 4 * x * (x - 1))
assert trapD == x**3 - 6 * x**2 + 7 * x - 1 and vieta_sum(trapD) == 6
# E: doubled twice -> A - B + C = 8
trapE = sp.expand(cleared - 8 * x * (x - 1))
assert trapE == x**3 - 8 * x**2 + 7 * x + 1 and vieta_sum(trapE) == 8

# ---- variant: same rule, f(x) = 3 -> A - B + C = 6 ----
gv = sp.expand(cleared - 6 * x * (x - 1))
assert gv == x**3 - 6 * x**2 + 5 * x + 1
assert [gv.subs(x, k) for k in (-1, 0, 2, 5)] == [-11, 1, -5, 1]
assert gv.subs(x, 0) != 0 and gv.subs(x, 1) == 1
rv = sp.Poly(gv, x).nroots()
assert all(abs(sp.im(z)) < 1e-12 for z in rv) and len(rv) == 3
rv = sorted(float(sp.re(z)) for z in rv)
assert -1 < rv[0] < 0 and 1 < rv[1] < 2 and 4 < rv[2] < 5
for z in rv:
    assert abs(F(z) - 3) < 1e-9
assert abs(sum(rv) - 6) < 1e-9

print("main roots", [round(z, 4) for z in roots], "sum", round(sum(roots), 9))
print("variant roots", [round(z, 4) for z in rv], "sum", round(sum(rv), 9))
print("all checks passed")
