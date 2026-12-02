"""Verify amc_practice_amc10_algebra_template:c2-028 (answer 17, choice D) and the variant (answer 7).

f(x) = a x^2 + b x + c with |f(x)| <= 1 on [0, 1]. Max |a|+|b|+|c|?
"""
from fractions import Fraction as F
import itertools
import numpy as np
from scipy.optimize import linprog

XS = np.linspace(0, 1, 4001)


def ok(a, b, c, xs=XS, tol=1e-9):
    return np.max(np.abs(a * xs**2 + b * xs + c)) <= 1 + tol


# --- Solution 1: three checkpoints p=f(0), q=f(1/2), r=f(1) ---
def coeffs(p, q, r):
    return 2*p - 4*q + 2*r, 4*q - 3*p - r, p   # a, b, c

for p, q, r in itertools.product([F(-1), F(0), F(1), F(1, 3)], repeat=3):
    a, b, c = coeffs(p, q, r)
    assert c == p and a + b + c == r and a/4 + b/2 + c == q
# intermediate rows shown on screen
for p, q, r in itertools.product(range(-3, 4), repeat=3):
    a, b, c = coeffs(p, q, r)
    assert a + b == r - p and a + 2*b == 4*q - 4*p
assert 2 + 4 + 2 == 8 and 4 + 3 + 1 == 8 and 8 + 8 + 1 == 17

# extremal example 8x^2 - 8x + 1 from p, q, r = 1, -1, 1
assert coeffs(1, -1, 1) == (8, -8, 1)
assert ok(8, -8, 1)
assert 8*F(1, 4) - 8*F(1, 2) + 1 == -1          # bottom at x = 1/2
assert 8 - 8 + 1 == 1                             # top at x = 1 (and f(0) = 1)

# --- brute force: grid over checkpoint values (bijective with (a, b, c)) ---
grid = np.linspace(-1, 1, 41)
best = 0
for p in grid:
    for q in grid:
        for r in grid:
            a, b, c = coeffs(p, q, r)
            s = abs(a) + abs(b) + abs(c)
            if s > best + 1e-12 and ok(a, b, c):
                best = s
assert abs(best - 17) < 1e-9, best

# --- LP over all sign patterns, dense constraints ---
xs = np.linspace(0, 1, 2001)
A_rows = np.stack([xs**2, xs, np.ones_like(xs)], axis=1)
A_ub = np.vstack([A_rows, -A_rows]); b_ub = np.ones(2 * len(xs))
lp_best = 0
for s in itertools.product([1, -1], repeat=3):
    res = linprog(-np.array(s, float), A_ub=A_ub, b_ub=b_ub, bounds=[(None, None)]*3)
    lp_best = max(lp_best, -res.fun)
assert abs(lp_best - 17) < 1e-6, lp_best

# --- Solution 2: stretch (2x-1)^2 ---
# (2x-1)^2 = 4x^2 - 4x + 1 stays in [0,1] on [0,1], sizes add to 9 (choice A)
assert ok(4, -4, 1) and np.min(4*XS**2 - 4*XS + 1) >= -1e-12 and 4 + 4 + 1 == 9
# 2(2x-1)^2 - 1 = 8x^2 - 8x + 1
assert (2*4, 2*-4, 2*1 - 1) == (8, -8, 1)
# sag: a/4 = (f(0)+f(1))/2 - f(1/2)  -> |a| <= 4 * 2 = 8
for p, q, r in itertools.product(range(-3, 4), repeat=3):
    a, b, c = coeffs(p, q, r)
    assert F(a, 4) == F(p + r, 2) - q
    assert b == r - p - a                         # b = f(1) - f(0) - a
assert 4 * (1 - (-1)) == 8 and 1 + 1 + 8 == 10 and 8 + 10 + 1 == 19 < 25
# the size bound |a/4| <= 2 (not just an upper bound): |(p+r)/2| <= 1 and |q| <= 1 on the grid
for p in grid:
    for q in grid:
        for r in grid:
            a, b, c = coeffs(p, q, r)
            assert abs(a / 4) <= 2 + 1e-12 and abs(a) <= 8 + 1e-12
            assert abs(b) <= abs(r) + abs(p) + abs(a) + 1e-12 <= 10 + 1e-9
# sol2 conclusion: 17 is reachable (8x^2 - 8x + 1) and 25 > 19, so D is the only choice left
assert ok(8, -8, 1) and 19 < 25 and [c for c in [9, 11, 15, 17, 25] if c >= 17 and c <= 19] == [17]

# --- traps ---
choices = [9, 11, 15, 17, 25]
assert choices[3] == 17                            # correct_index 3 -> D
# B: values 1, -1, -1 -> 4x^2 - 6x + 1, sum 11, dips to -5/4 at x = 3/4
assert coeffs(1, -1, -1) == (4, -6, 1) and 4 + 6 + 1 == 11
assert 4*F(9, 16) - 6*F(3, 4) + 1 == F(-5, 4) and not ok(4, -6, 1)
# C: 15 is reachable (scale the champion by 15/17) but not the max
k = 15 / 17
assert ok(8*k, -8*k, k) and abs(17*k - 15) < 1e-12
# E: 25 > 17 bound

# --- variant: |f(x)| <= 1 for x in [0, 2]; answer 7 ---
# checkpoints p=f(0), q=f(1), r=f(2): c=p, a=(p-2q+r)/2, b=(4q-3p-r)/2
def vcoeffs(p, q, r):
    return F(p - 2*q + r, 2), F(4*q - 3*p - r, 2), F(p)
for p, q, r in itertools.product(range(-3, 4), repeat=3):
    a, b, c = vcoeffs(p, q, r)
    assert c == p and a + b + c == q and 4*a + 2*b + c == r
assert F(1, 2) + 1 + F(1, 2) == 2 and F(4, 2) + F(3, 2) + F(1, 2) == 4 and 2 + 4 + 1 == 7
assert vcoeffs(1, -1, 1) == (2, -4, 1)
xs2 = np.linspace(0, 2, 4001)
assert ok(2, -4, 1, xs2)
A2 = np.stack([xs2**2, xs2, np.ones_like(xs2)], axis=1)
v_best = 0
for s in itertools.product([1, -1], repeat=3):
    res = linprog(-np.array(s, float), A_ub=np.vstack([A2, -A2]), b_ub=np.ones(2*len(xs2)), bounds=[(None, None)]*3)
    v_best = max(v_best, -res.fun)
assert abs(v_best - 7) < 1e-6, v_best

print("all checks pass: answer 17 (choice D), variant 7")
