"""Checks for 2026-12-21-shift-and-flip-roots (amc_practice_amc10_algebra_template:c3-020).

r1, r2, r3 = roots of x^3 - 3x + 1 = 0. Find sum 1/(r_i - 1)^2.  Choices 3, 4, 6, 7, 9 -> 6 (C, index 2).
"""
import numpy as np
import sympy as sp

x, y, z = sp.symbols('x y z')
f = x**3 - 3*x + 1
CHOICES = [3, 4, 6, 7, 9]

# --- brute force: numeric roots ---
r = np.roots([1, 0, -3, 1])
assert np.max(abs(r.imag)) < 1e-12           # three real roots
r = np.sort(r.real)
S = sum(1 / (ri - 1) ** 2 for ri in r)
assert abs(S - 6) < 1e-9
assert CHOICES.index(6) == 2                 # bank correct_index = 2
# exact
roots = sp.Poly(f, x).all_roots()
assert sp.nsimplify(sp.N(sum(1 / (ri - 1) ** 2 for ri in roots), 50)) == 6

# --- Solution 1: shift y = x - 1, then Vieta on fractions of roots ---
g = sp.expand(f.subs(x, y + 1))
assert sp.expand((y + 1)**3) == y**3 + 3*y**2 + 3*y + 1
assert sp.expand(-3*(y + 1)) == -3*y - 3
assert g == y**3 + 3*y**2 - 1
e1, e2, e3 = -3, 0, 1                        # a+b+c, ab+bc+ca, abc for y^3+3y^2+0y-1
ys = r - 1
assert abs(sum(ys) - e1) < 1e-9
assert abs(ys[0]*ys[1] + ys[1]*ys[2] + ys[2]*ys[0] - e2) < 1e-9
assert abs(np.prod(ys) - e3) < 1e-9
sum_flips = sp.Rational(e2, e3)              # 1/a+1/b+1/c = (ab+bc+ca)/abc
pair_flips = sp.Rational(e1, e3)             # 1/(ab)+... = (a+b+c)/abc
assert sum_flips == 0 and pair_flips == -3
assert abs(sum(1/ys) - 0) < 1e-9
assert abs(1/(ys[0]*ys[1]) + 1/(ys[1]*ys[2]) + 1/(ys[2]*ys[0]) + 3) < 1e-9
ans1 = sum_flips**2 - 2*pair_flips          # 0 = ans + 2(-3)
assert ans1 == 6

# --- Solution 2: flip z = 1/y -> cubic whose roots are the fractions ---
h = sp.expand(sp.simplify(g.subs(y, 1/z) * z**3))
assert h == 1 + 3*z - z**3                   # 1/z^3 + 3/z^2 - 1, times z^3
hz = sp.expand(-h)
assert hz == z**3 - 3*z - 1
zs = 1 / ys
for zi in zs:
    assert abs(zi**3 - 3*zi - 1) < 1e-9
ans2 = 0**2 - 2*(-3)
assert ans2 == 6
# aha: z^3 - 3z - 1 is f with x -> -x (times -1), so the fractions are the roots with signs flipped
assert sp.expand(-f.subs(x, -z)) == hz
assert np.allclose(np.sort(zs), np.sort(-r))
assert abs(sum(r**2) - 6) < 1e-9             # sum r^2 = 0^2 - 2(-3)
# the map r -> 1/(1-r) permutes the roots
assert np.allclose(np.sort(1/(1 - r)), r)

# --- decimals for the trap scene: about 3.53, 2.35, 0.12 ---
fr = sorted((1/(ri - 1)**2 for ri in r), reverse=True)
assert [round(v, 2) for v in fr] == [3.53, 2.35, 0.12]
assert abs(3.5 + 7/3 + 1/8 - 6) < 0.05       # spoken: three and a half, two and a third, one eighth

# --- traps ---
assert sum(ys**2).round(9) == 9 and e1**2 - 2*e2 == 9      # E: sum (r-1)^2, forgot the flip
assert sum_flips**2 - pair_flips == 3                       # A: forgot the 2 in the squaring trick
assert abs(sum(zs**3) - 3) < 1e-9                           # A also = sum of cubes (bank note)
for wrong in (4, 7):                                        # B, D: decimal check rules them out
    assert abs(S - wrong) > 0.9

# --- variant: roots of x^3 - 4x + 2, sum 1/(r-1)^2 = 7 ---
fv = x**3 - 4*x + 2
rv = np.roots([1, 0, -4, 2])
assert np.max(abs(rv.imag)) < 1e-12
rv = rv.real
assert abs(sum(1/(rv - 1)**2) - 7) < 1e-9
gv = sp.expand(fv.subs(x, y + 1))
assert gv == y**3 + 3*y**2 - y - 1
hv = sp.expand(sp.simplify(gv.subs(y, 1/z) * z**3))
assert sp.expand(-hv) == z**3 + z**2 - 3*z - 1
assert (-1)**2 - 2*(-3) == 7
print("all checks pass: answer 6 (C), variant 7")
