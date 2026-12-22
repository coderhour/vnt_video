"""Checks for 2026-12-21-flip-to-a-quadratic-in-a (amc_practice_amc10_algebra_template:c6-071).

x^4 - (2a+1)x^2 + 6x + a^2 - 3a = 0 has exactly three different real solutions: sum of all such a.
"""
from fractions import Fraction as F
import numpy as np
import sympy as sp

x, a = sp.symbols('x a', real=True)
P = x**4 - (2*a + 1)*x**2 + 6*x + a**2 - 3*a

# --- Solution 1: read it as a quadratic in a ---
qa = sp.Poly(sp.expand(P), a)
assert qa.all_coeffs() == [1, -(2*x**2 + 3), x**4 - x**2 + 6*x]
disc = sp.expand((2*x**2 + 3)**2 - 4*(x**4 - x**2 + 6*x))
assert disc == 16*x**2 - 24*x + 9
assert sp.expand((4*x - 3)**2 - disc) == 0
assert sp.expand(((2*x**2 + 3) + (4*x - 3))/2) == x**2 + 2*x
assert sp.expand(((2*x**2 + 3) - (4*x - 3))/2) == x**2 - 2*x + 3
f1 = x**2 + 2*x - a
f2 = x**2 - 2*x + 3 - a
assert sp.expand(f1*f2 - P) == 0
# completed squares
assert sp.expand((x + 1)**2 - (a + 1) - f1) == 0
assert sp.expand((x - 1)**2 - (a - 2) - f2) == 0
# shared root: f1 - f2 = 4x - 3
assert sp.expand(f1 - f2) == 4*x - 3
assert F(3, 4)**2 + 2*F(3, 4) == F(33, 16)
assert F(33, 16) > 2

def distinct_real_roots(aval):
    sols = set()
    for f in (f1, f2):
        for r in sp.solve(f.subs(a, aval), x):
            if r.is_real:
                sols.add(sp.nsimplify(r))
    return sols

def count(aval):
    return len(distinct_real_roots(aval))

# table of counts
assert count(-2) == 0
assert count(-1) == 1 and distinct_real_roots(-1) == {-1}
assert count(0) == 2 and count(F(3, 2)) == 2
assert count(2) == 3
assert distinct_real_roots(2) == {1, -1 + sp.sqrt(3), -1 - sp.sqrt(3)}
assert count(F(33, 16)) == 3
assert distinct_real_roots(F(33, 16)) == {sp.Rational(3, 4), sp.Rational(-11, 4), sp.Rational(5, 4)}
assert count(3) == 4 and distinct_real_roots(3) == {-3, 0, 1, 2}
assert count(F(5, 2)) == 4 and count(10) == 4

# brute force: numeric root counting over a fine grid of a, plus the exact special values
def num_count(av):
    r = np.roots([1, 0, -(2*av + 1), 6, av*av - 3*av])
    real = sorted(z.real for z in r if abs(z.imag) < 1e-6)
    d = []
    for v in real:
        if not d or abs(v - d[-1]) > 1e-5:
            d.append(v)
    return len(d)

three = []
for k in range(-4000, 8001):
    av = k / 1000
    if num_count(av) == 3:
        three.append(av)
# away from the exact special values, never three
for av in three:
    assert abs(av - 2) < 0.01 or abs(av - 33/16) < 0.01, av
# exact check: three only at a = 2 and 33/16 (sympy over the special a plus a rational sweep)
special = [F(-1), F(2), F(33, 16)]
for k in range(-50, 101):
    av = F(k, 16)
    c = count(av)
    assert (c == 3) == (av in (F(2), F(33, 16))), (av, c)
answer = F(2) + F(33, 16)
assert answer == F(65, 16)
choices = [F(33, 16), F(49, 16), F(65, 16), F(81, 16), F(97, 16)]
assert choices.index(answer) == 2  # correct_index 2

# --- Solution 2: the picture (two bowls a = x^2+2x and a = x^2-2x+3, slide a flat line) ---
# vertices (-1,-1) and (1,2); crossing point (3/4, 33/16)
assert (F(-1)**2 + 2*F(-1)) == -1 and (F(1)**2 - 2 + 3) == 2
xc = F(3, 4)
assert xc**2 + 2*xc == xc**2 - 2*xc + 3 == F(33, 16)
# the right bowl's bottom at a=2: left bowl is hit at -1 +- root 3 (not 1)
assert (1 + 2*1 - 2) != 0

# --- Traps ---
assert F(33, 16) == choices[0]                       # A: only the shared root
assert F(33, 16) + 2 - 1 == choices[1]                # B: also a = -1 (only 1 solution there)
assert F(33, 16) + 3 == choices[3]                    # D: a = 3 (constant term 3 - a = 0) instead of a = 2
assert -1 + 2 + 3 + F(33, 16) == choices[4]           # E: every special-looking value
assert F(2) == F(32, 16)

# --- Variant: x^4 - (2a+8)x^2 + 32x + a^2 - 8a = 0 ---
V = x**4 - (2*a + 8)*x**2 + 32*x + a**2 - 8*a
vq = sp.Poly(sp.expand(V), a)
assert vq.all_coeffs() == [1, -(2*x**2 + 8), x**4 - 8*x**2 + 32*x]
vdisc = sp.expand((2*x**2 + 8)**2 - 4*(x**4 - 8*x**2 + 32*x))
assert sp.expand(vdisc - 64*(x - 1)**2) == 0
g1 = x**2 + 4*x - a
g2 = x**2 - 4*x + 8 - a
assert sp.expand(g1*g2 - V) == 0
assert sp.expand((x + 2)**2 - (a + 4) - g1) == 0
assert sp.expand((x - 2)**2 - (a - 4) - g2) == 0
assert sp.expand(g1 - g2) == 8*x - 8

def vroots(aval):
    s = set()
    for f in (g1, g2):
        for r in sp.solve(f.subs(a, aval), x):
            if r.is_real:
                s.add(sp.nsimplify(r))
    return s

assert vroots(4) == {2, -2 + 2*sp.sqrt(2), -2 - 2*sp.sqrt(2)}
assert vroots(5) == {-5, 1, 3}
assert len(vroots(-4)) == 1
for k in range(-100, 201):
    av = F(k, 16)
    assert (len(vroots(av)) == 3) == (av in (F(4), F(5))), av
assert 4 + 5 == 9
print("all checks pass: answer 65/16 (choice C), variant 9")
