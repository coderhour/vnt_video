"""Verify amc_practice_amc10_counting_template:c2-064 (bisector of AP crossing BC or CD).

Square A(0,0) B(1,0) C(1,1) D(0,1), P uniform inside.
Perpendicular bisector of AP: points X with |X-A| = |X-P|, i.e. 2 X.P = |P|^2.
A side is crossed iff g = 2 X.P - |P|^2 changes sign along it (g < 0: nearer A, g > 0: nearer P).
"""
import math
import numpy as np
import sympy as sp

A, B, C, D = (0, 0), (1, 0), (1, 1), (0, 1)
N = 1500  # grid of P = cell midpoints (N*N points)
t = (np.arange(N) + 0.5) / N
px, py = np.meshgrid(t, t, indexing="xy")
pp = px * px + py * py


def g(X):
    return 2 * (X[0] * px + X[1] * py) - pp


def crosses(U, V):
    return g(U) * g(V) < 0


gA, gB, gC, gD = g(A), g(B), g(C), g(D)
# corner facts
assert (gA < 0).all()                     # A always nearer A
assert (gC > 0).all()                     # C always nearer P (CP < sqrt2 = CA)
bc, cd, ab, da = crosses(B, C), crosses(C, D), crosses(A, B), crosses(D, A)
dist_B = np.hypot(px - 1, py)
dist_D = np.hypot(px, py - 1)
assert (bc == (dist_B > 1)).all()         # BC crossed iff BP > 1
assert (cd == (dist_D > 1)).all()         # CD crossed iff DP > 1
assert (ab == (dist_B < 1)).all()         # AB crossed iff BP < 1
assert not (bc & cd).any()                # never both BC and CD (the hook)

# midpoint argument: M = P/2 has x+y <= 1 (below BD); a chord BC-CD lies in triangle BCD (x+y >= 1)
assert ((px / 2 + py / 2) <= 1).all()

pi = math.pi
ans = 2 - pi / 2
lens = pi / 2 - 1
p_grid = (bc | cd).mean()
print("grid P(BC or CD) =", p_grid, " exact 2 - pi/2 =", ans)
assert abs(p_grid - ans) < 2e-3
assert abs((~(bc | cd)).mean() - lens) < 2e-3          # the lens = misses both
assert abs(cd.mean() - (1 - pi / 4)) < 2e-3            # corner piece outside D's circle
assert abs(bc.mean() - (1 - pi / 4)) < 2e-3

# exact areas (sympy)
x, y = sp.symbols("x y", real=True)
quarter = sp.pi / 4
tri = sp.Rational(1, 2)
slice_ = quarter - tri
lens_exact = 2 * slice_
assert sp.simplify(lens_exact - (sp.pi / 2 - 1)) == 0
# lens by integration: inside both circles. Region DP<1: y > 1 - sqrt(1 - x^2); BP<1: y < sqrt(1-(1-x)^2)
lens_int = sp.integrate(sp.sqrt(1 - (1 - x) ** 2) - (1 - sp.sqrt(1 - x ** 2)), (x, 0, 1))
assert abs(float(lens_int) - (pi / 2 - 1)) < 1e-12
assert sp.simplify(1 - lens_exact - (2 - sp.pi / 2)) == 0
assert sp.simplify(2 * (1 - quarter) - (2 - sp.pi / 2)) == 0   # solution 2: two corners, no overlap

# the choices
choices = [1 - pi / 4, 2 - pi / 2, pi / 2 - 1, 1.5 - pi / 4, pi / 4]
correct_index = 1
assert abs(choices[correct_index] - ans) < 1e-12
assert sum(abs(c - ans) < 1e-9 for c in choices) == 1
# traps
assert abs(choices[0] - cd.mean()) < 2e-3                         # A: only CD
assert abs(choices[2] - (~(bc | cd)).mean()) < 2e-3               # C: the lens (misses both)
assert abs(choices[3] - (1 - (pi / 4 - 0.5))) < 1e-12             # D: subtract one slice only
assert abs(choices[4] - (~cd).mean()) < 2e-3                      # E: misses CD
print("about", round(ans * 100), "percent; choices:", [round(c, 4) for c in choices])
assert round(ans * 100) == 43

# example figure points used in the brief
for P, want in [((0.75, 0.15), "CD"), ((0.15, 0.75), "BC"), ((0.5, 0.5), "none")]:
    gp = lambda X: 2 * (X[0] * P[0] + X[1] * P[1]) - (P[0] ** 2 + P[1] ** 2)
    hit = [n for n, (U, V) in {"AB": (A, B), "BC": (B, C), "CD": (C, D), "DA": (D, A)}.items()
           if gp(U) * gp(V) < 0]
    got = "BC" if "BC" in hit else "CD" if "CD" in hit else "none"
    assert got == want, (P, hit)
    print("P =", P, "crosses", hit)

# variant: P(bisector crosses AB or CD) = pi/4
var = (ab | cd).mean()
print("variant grid =", var, " exact pi/4 =", pi / 4)
assert abs(var - pi / 4) < 2e-3
miss_both = (~ab) & (~cd)                 # inside D's circle, outside B's
assert ((miss_both) == ((dist_D < 1) & (dist_B > 1))).all()
assert abs(miss_both.mean() - (1 - pi / 4)) < 2e-3
assert sp.simplify(quarter - lens_exact - (1 - sp.pi / 4)) == 0
assert sp.simplify(1 - (quarter - lens_exact) - sp.pi / 4) == 0

# Monte Carlo cross-check of the main answer with real line-segment intersection
rng = np.random.default_rng(64)
P = rng.random((400000, 2))
M = P / 2
dvec = np.stack([-P[:, 1], P[:, 0]], axis=1)  # direction of bisector


def seg_hit(U, V):
    U, V = np.array(U, float), np.array(V, float)
    e = V - U
    den = dvec[:, 0] * e[1] - dvec[:, 1] * e[0]
    w = U - M
    s = (w[:, 0] * dvec[:, 1] - w[:, 1] * dvec[:, 0]) / den   # param along the side
    return (s >= 0) & (s <= 1)


mc = (seg_hit(B, C) | seg_hit(C, D)).mean()
print("Monte Carlo =", mc)
assert abs(mc - ans) < 5e-3
print("all checks passed")
