"""Verification for amc_practice_amc10_mixed_template:c2-015 (and the variant).

x = 2y^2/(1+y^2), y = 2z^2/(1+z^2), z = 2x^2/(1+x^2).  How many real ordered triples?
Bank: correct_index 1 -> "2".  Run: python3 verify.py
"""
from fractions import Fraction as F
import sympy as sp

t = sp.symbols('t', real=True)


def count_triples(a, b):
    """Machine g(t) = a t^2 / (b + t^2). Count real (x,y,z) with x=g(y), y=g(z), z=g(x).
    Every solution has z=g(x), y=g(z), x=g(y) = g(g(g(x))), so the real roots of g(g(g(x))) = x
    are exactly the x-values, and each x fixes the whole triple."""
    g = lambda u: a * u**2 / (b + u**2)
    expr = sp.together(g(g(g(t))) - t)
    num, den = sp.fraction(expr)
    num = sp.Poly(sp.expand(num), t)
    roots = sorted(set(sp.real_roots(num)))
    triples = []
    for r in roots:
        assert sp.simplify(den.subs(t, r)) != 0
        x = sp.nsimplify(r)
        z = sp.simplify(g(x)); y = sp.simplify(g(z))
        assert sp.simplify(g(y) - x) == 0
        triples.append((x, y, z))
    return triples


# ---- main question ----
tri = count_triples(2, 1)
print("triples:", tri)
assert tri == [(0, 0, 0), (1, 1, 1)]
choices = [1, 2, 3, 4, 8]
correct_index = 1
assert choices[correct_index] == len(tri) == 2

# brute-force numeric scan as a second check: sign changes of g(g(g(x))) - x on [-3, 3]
def g2(u):
    return 2 * u * u / (1 + u * u)
import math
vals = []
N = 600000
for i in range(N + 1):
    x = -3 + 6 * i / N
    vals.append(g2(g2(g2(x))) - x)
near_zero = [(-3 + 6 * i / N) for i in range(N + 1) if abs(vals[i]) < 1e-4]
clusters = []
for x in near_zero:
    if not clusters or x - clusters[-1][-1] > 1e-3:
        clusters.append([x])
    else:
        clusters[-1].append(x)
print("numeric root clusters near:", [round(c[0], 4) for c in clusters])
assert len(clusters) == 2 and abs(clusters[0][0]) < 0.05 and abs(clusters[1][0] - 1) < 0.01

# ---- facts used in the script ----
# right sides are >= 0
# rewrite: 2 - 2/(1+t^2) == 2t^2/(1+t^2)
assert sp.simplify(2 - 2 / (1 + t**2) - 2 * t**2 / (1 + t**2)) == 0
# increasing for t >= 0: derivative 4t/(1+t^2)^2 >= 0
assert sp.simplify(sp.diff(2 * t**2 / (1 + t**2), t) - 4 * t / (1 + t**2)**2) == 0
# fixed-point equation: x + x^3 = 2x^2  ->  x(x-1)^2 = 0
assert sp.expand(t**3 - 2 * t**2 + t - t * (t - 1)**2) == 0
# solution 2: y - g(y) = y (y-1)^2 / (1+y^2)
assert sp.simplify(t - 2 * t**2 / (1 + t**2) - t * (t - 1)**2 / (1 + t**2)) == 0
# surprise hook: for y >= 0, 2y^2/(1+y^2) <= y (exact rational samples)
for k in range(0, 4001):
    y = F(k, 400)
    assert 2 * y * y / (1 + y * y) <= y
# ...and it fails for negative y (so "y zero or more" is needed)
assert F(2, 2) > F(-1)
# check (1,1,1): 2*1/(1+1) = 1
assert F(2 * 1, 1 + 1) == 1

# ---- traps ----
# E (8): each of x,y,z in {1,-1}: only (1,1,1) works
from itertools import product
ok = [p for p in product([1, -1], repeat=3)
      if F(2 * p[1]**2, 1 + p[1]**2) == p[0] and F(2 * p[2]**2, 1 + p[2]**2) == p[1]
      and F(2 * p[0]**2, 1 + p[0]**2) == p[2]]
assert ok == [(1, 1, 1)]
# (-1,-1,-1) gives right side 1, not -1
assert F(2 * 1, 2) == 1
# C (3): x(x-1)^2 has 3 roots counted with multiplicity, 2 distinct
assert sp.degree(t * (t - 1)**2, t) == 3 and len(set(sp.roots(t * (t - 1)**2))) == 2
# D (4): no triple with unequal entries (already: only two triples, both constant)
assert all(a == b == c for a, b, c in tri)
# no mixes of 0 and 1 other than constant
mixes = [p for p in product([0, 1], repeat=3)
         if F(2 * p[1]**2, 1 + p[1]**2) == p[0] and F(2 * p[2]**2, 1 + p[2]**2) == p[1]
         and F(2 * p[0]**2, 1 + p[0]**2) == p[2]]
assert mixes == [(0, 0, 0), (1, 1, 1)]

# ---- variant: x = 3y^2/(2+y^2) cyclic ----
vtri = count_triples(3, 2)
print("variant triples:", vtri)
assert vtri == [(0, 0, 0), (1, 1, 1), (2, 2, 2)]
assert sp.simplify(3 - 6 / (2 + t**2) - 3 * t**2 / (2 + t**2)) == 0
assert sp.expand(t**3 - 3 * t**2 + 2 * t - t * (t - 1) * (t - 2)) == 0
# shrink trick fails for the variant: input 3/2 comes out bigger (27/17)
gv = 3 * F(3, 2)**2 / (2 + F(3, 2)**2)
assert gv == F(27, 17) and gv > F(3, 2)
print("all checks passed")
