"""Checks for 2026-12-22-fraction-integer-values
(amc_practice_amc10_algebra_template:c6-111).  Run: python3 verify.py"""
from fractions import Fraction as F
import math
import sympy as sp

X, Y = sp.symbols('x y', real=True)


def f(x):
    return (x * x + 3 * x + 6) / (x * x + x + 1)


def g(x):  # variant
    return (x * x + 5 * x + 7) / (x * x + x + 1)


# ---------- main question ----------
# exact range by the discriminant in y
num, den = X**2 + 3*X + 6, X**2 + X + 1
quad = sp.expand(Y*den - num)                 # (y-1)x^2 + (y-3)x + (y-6)
assert sp.expand(quad - ((Y-1)*X**2 + (Y-3)*X + (Y-6))) == 0
disc = sp.expand((Y-3)**2 - 4*(Y-1)*(Y-6))
assert disc == -3*Y**2 + 22*Y - 15
lo, hi = sorted(sp.solve(disc, Y), key=float)
assert sp.simplify(lo - (11 - 2*sp.sqrt(19))/3) == 0
assert sp.simplify(hi - (11 + 2*sp.sqrt(19))/3) == 0
assert abs(float(lo) - 0.7607) < 1e-3 and abs(float(hi) - 6.5726) < 1e-3
table = {k: int(disc.subs(Y, k)) for k in range(0, 8)}
assert table == {0: -15, 1: 4, 2: 17, 3: 24, 4: 25, 5: 20, 6: 9, 7: -8}, table

# brute force: dense sampling of f, plus exact hits
xs = [i / 1000 for i in range(-200000, 200001)]
vals = [f(x) for x in xs]
mn, mx = min(vals), max(vals)
assert abs(mn - float(lo)) < 1e-4 and abs(mx - float(hi)) < 1e-4
# where min / max sit (for the figure)
assert abs(xs[vals.index(mx)] - (-0.32)) < 0.02, xs[vals.index(mx)]
assert abs(xs[vals.index(mn)] - (-4.66)) < 0.05, xs[vals.index(mn)]
hit = sorted(k for k in range(-20, 21) if mn <= k <= mx)
assert hit == [1, 2, 3, 4, 5, 6]
# each integer has an actual real x (exact root of the quadratic in x)
for k in hit:
    a, b, c = k - 1, k - 3, k - 6
    if a == 0:
        x = F(-c, b)
        assert x == F(-5, 2) and f(x) == 1
    else:
        d = b*b - 4*a*c
        assert d >= 0
        x = (-b + math.sqrt(d)) / (2*a)
        assert abs(f(x) - k) < 1e-9
assert f(F(0)) == 6
assert f(F(-5, 2)) == 1 and (F(-5, 2)**2 + 3*F(-5, 2) + 6) == F(19, 4)
assert sum(hit) == 21

# solution 1 fences
for x in xs[::7]:
    t = 7*(x*x + x + 1) - (x*x + 3*x + 6)
    assert abs(t - (6*x*x + 4*x + 1)) < 1e-6
    assert abs(t - (2*x*x + (2*x + 1)**2)) < 1e-6 and t > 0
    assert x*x + 3*x + 6 > 0 and x*x + x + 1 > 0
assert sp.expand((X + sp.Rational(3, 2))**2 + sp.Rational(15, 4) - num) == 0
assert sp.expand((X + sp.Rational(1, 2))**2 + sp.Rational(3, 4) - den) == 0
# no breaks: denominator discriminant 1 - 4 < 0
assert 1 - 4 < 0

# answer key
choices = [14, 20, 21, 27, 28]
correct_index = 2
assert choices[correct_index] == sum(hit)
# wrong-choice stories
assert sum([2, 3, 4, 5, 6]) == 20          # B: drop 1
assert sum(range(1, 8)) == 28              # E: round 6.57 up to 7
assert sum(range(2, 8)) == 27              # D: both mistakes
assert sum([2, 3, 4, 5]) == 14             # A: trust neither end
# f -> 1 far out (why 1 "feels" unreachable)
assert abs(f(1e6) - 1) < 1e-5 and abs(f(-1e6) - 1) < 1e-5

# ---------- variant ----------
gnum = X**2 + 5*X + 7
gq = sp.expand(Y*den - gnum)
assert sp.expand(gq - ((Y-1)*X**2 + (Y-5)*X + (Y-7))) == 0
gd = sp.expand((Y-5)**2 - 4*(Y-1)*(Y-7))
assert gd == -3*Y**2 + 22*Y - 3
gt = {k: int(gd.subs(Y, k)) for k in range(0, 9)}
assert gt == {0: -3, 1: 16, 2: 29, 3: 36, 4: 37, 5: 32, 6: 21, 7: 4, 8: -19}, gt
gv = [g(x) for x in xs]
ghit = sorted(k for k in range(-20, 21) if min(gv) <= k <= max(gv))
assert ghit == [1, 2, 3, 4, 5, 6, 7]
assert g(F(0)) == 7 and g(F(-3, 2)) == 1
assert sum(ghit) == 28
glo, ghi = sorted(sp.solve(gd, Y), key=float)
assert sp.simplify(ghi - (11 + 4*sp.sqrt(7))/3) == 0 and 7 < float(ghi) < 8
assert 0 < float(glo) < 1

print("all checks pass: answer 21 (C), variant 28")
