"""Verify every number and claim in the Vieta's formulas video and its short (run: python3 verify.py)."""
from fractions import Fraction as F
from itertools import product
import cmath
import math
import random

random.seed(7)


def roots(a, b, c):
    """Both roots (complex if needed) of a x^2 + b x + c = 0 via the quadratic formula."""
    d = cmath.sqrt(b * b - 4 * a * c)
    return (-b + d) / (2 * a), (-b - d) / (2 * a)


def close(x, y, eps=1e-9):
    return abs(x - y) < eps


def poly_mul(p, q):
    """Multiply polynomials given as coefficient lists, highest power first."""
    out = [0] * (len(p) + len(q) - 1)
    for i, x in enumerate(p):
        for j, y in enumerate(q):
            out[i + j] += x * y
    return out


# --- Hook (own): x^2 - 10x + 1 has roots 5 +- 2 sqrt 6; sum 10, product 1 ---
r1, r2 = roots(1, -10, 1)
assert close(r1, 5 + 2 * math.sqrt(6)) and close(r2, 5 - 2 * math.sqrt(6))
assert close(r1 + r2, 10) and close(r1 * r2, 1)
assert 5 ** 2 - (2 ** 2) * 6 == 25 - 24 == 1           # (5 + 2 root6)(5 - 2 root6) = 25 - 24
assert (100 - 4) == 96 and 96 == 16 * 6                 # sqrt(96)/2 = 4 root6 / 2 = 2 root6
assert F(-(-10), 1) == 10 and F(1, 1) == 1              # -b/a, c/a

# --- What it says: r + s = -b/a, rs = c/a (numeric sweep incl. non-real and double roots) ---
for a, b, c in product([-3, -2, -1, 1, 2, 5], range(-9, 10), range(-9, 10)):
    x, y = roots(a, b, c)
    assert close(x + y, -b / a) and close(x * y, c / a)

# --- check scene (own): x^2 - 5x + 6 = (x - 2)(x - 3) ---
assert poly_mul([1, -2], [1, -3]) == [1, -5, 6]
assert 2 + 3 == 5 == F(5, 1) and 2 * 3 == 6 == F(6, 1)
# double root: x^2 - 6x + 9 = (x - 3)^2, count 3 twice: 3 + 3 = 6, 3 * 3 = 9
assert poly_mul([1, -3], [1, -3]) == [1, -6, 9] and 3 + 3 == 6 and 3 * 3 == 9
assert all(close(z, 3) for z in roots(1, -6, 9))
# the hook's numbers again: -b/a = 10, c/a = 1 (said in check L5)

# --- proof1: box expansion of (x - r)(x - s) and times a; symbolic over many r, s, a ---
for r, s, a in product(range(-6, 7), range(-6, 7), [-3, -1, 1, 2, 4]):
    # box cells: x*x = x^2, x*(-s) = -s x, (-r)*x = -r x, (-r)(-s) = rs
    cells = {"x2": 1, "x": -s + -r, "1": (-r) * (-s)}
    assert poly_mul([1, -r], [1, -s]) == [cells["x2"], cells["x"], cells["1"]] == [1, -(r + s), r * s]
    A, B, Cc = [a * k for k in poly_mul([1, -r], [1, -s])]
    assert A == a and B == -a * (r + s) and Cc == a * r * s
    assert F(-B, a) == r + s and F(Cc, a) == r * s
    # zero at r and at s
    for x in (r, s):
        assert a * (x - r) * (x - s) == 0
# uniqueness: if a x^2 + b x + c has roots r != s, then (a x^2 + b x + c) - a(x - r)(x - s) is a line
# (degree <= 1) that is zero at r and s, so it is the zero line: both quadratics are the same.
for a, b, c in product([1, 2, 3, -1], range(-12, 13), range(-12, 13)):
    rr = [x for x in range(-30, 31) if a * x * x + b * x + c == 0]
    if len(rr) == 2:
        r, s = rr
        A, B, Cc = [a * k for k in poly_mul([1, -r], [1, -s])]
        line = (b - B, c - Cc)                  # the x^2 terms cancel: a - A == 0
        assert a - A == 0 and line == (0, 0)
# a line m x + k zero at two different points is zero everywhere
for m, k in product(range(-5, 6), repeat=2):
    zeros = [x for x in range(-20, 21) if m * x + k == 0]
    if len(zeros) >= 2:
        assert m == 0 and k == 0

# --- proof2: quadratic formula. D = b^2 - 4ac ---
for a, b, c in product([-2, -1, 1, 3], range(-7, 8), range(-7, 8)):
    D = b * b - 4 * a * c
    sq = cmath.sqrt(D)
    x, y = (-b + sq) / (2 * a), (-b - sq) / (2 * a)
    assert close(x + y, -2 * b / (2 * a)) and close(x + y, -b / a)           # root-D parts cancel
    assert close((-b + sq) * (-b - sq), b * b - D)                          # difference of squares on top
    assert (2 * a) * (2 * a) == 4 * a * a                                   # bottoms: 4 a^2
    assert b * b - D == 4 * a * c and F(4 * a * c, 4 * a * a) == F(c, a)    # 4ac / 4a^2 = c/a

# --- Example 1 (bank amc_practice_amc10_algebra_template:c1-490, d1; choices dropped): 3x^2 - 7x - 2, 1/r + 1/s ---
a, b, c = 3, -7, -2
S, P = F(-b, a), F(c, a)
assert S == F(7, 3) and P == F(-2, 3)
assert S / P == F(7, 3) * F(3, -2) == F(7, -2) == F(-7, 2)
x, y = roots(a, b, c)
assert close(1 / x + 1 / y, -3.5) and close(x + y, 7 / 3) and close(x * y, -2 / 3)
# 1/r + 1/s = (s + r)/(rs) on many quadratics
for r, s in product([F(k, 2) for k in range(-9, 10) if k], repeat=2):
    assert 1 / r + 1 / s == (r + s) / (r * s)

# --- Example 2 (bank amc_practice_amc10_mixed_template:c1-105, d2; choices CHANGED to -1, 7, 8, 15, 35) ---
# x^2 - b x + c: roots r != s, positive integers; b^2 - 2c = 50; b + c = ?
sols = set()
for r in range(1, 60):
    for s in range(1, 60):
        if r != s:
            bb, cc = r + s, r * s                # -(-b)/1 = b, c/1 = c
            assert poly_mul([1, -r], [1, -s]) == [1, -bb, cc]
            if bb * bb - 2 * cc == 50:
                sols.add((bb, cc))
assert sols == {(8, 7)}
assert (8 + 7) == 15
# identity: b^2 - 2c = (r + s)^2 - 2rs = r^2 + s^2
for r, s in product(range(-9, 10), repeat=2):
    assert (r + s) ** 2 == r * r + 2 * r * s + s * s
    assert (r + s) ** 2 - 2 * r * s == r * r + s * s
squares = [k * k for k in range(1, 8)]
assert squares == [1, 4, 9, 16, 25, 36, 49]
assert sorted((p, q) for p in squares for q in squares if p + q == 50 and p <= q) == [(1, 49), (25, 25)]
assert 1 + 49 == 50 and 25 + 25 == 50
assert 8 * 8 - 2 * 7 == 64 - 14 == 50                       # check line
assert poly_mul([1, -1], [1, -7]) == [1, -8, 7]
choices2 = [-1, 7, 8, 15, 35]
assert choices2[3] == 15
# wrong-choice stories
assert (5 + 5) + 5 * 5 == 35 and (10 ** 2 - 2 * 25) == 50   # 35: the (5, 5) pair, not different roots
assert 8 == 8 and 7 == 7                                     # 8: stop at b; 7: stop at c
assert (-8) + 7 == -1 and (-8) ** 2 - 2 * 7 == 50            # -1: sign slip r + s = -b gives b = -8 (b^2 unchanged)

# --- Example 3 (bank amc_practice_amc10_algebra_template:c1-515, d3 (score 4.6); choices CHANGED: 1 -> -2) ---
# x^2 + p x + q has roots r, s (p != 0); x^2 + q x + p has roots r + s and rs. p + q = ?
# Vieta: r + s = -p, rs = q; second: (r + s) + rs = -q, (r + s) rs = p  ->  -p + q = -q,  -pq = p
alls = [(p, q) for p in [F(k, 4) for k in range(-40, 41)] for q in [F(k, 4) for k in range(-40, 41)]
        if -p + q == -q and -p * q == p]
assert sorted(alls) == [(F(-2), F(-1)), (F(0), F(0))]
p, q = -2, -1
assert p != 0 and p == 2 * q and p + q == -3
# narrated algebra: -p + q = -q -> 2q = p; -pq = p, divide by p: -q = 1 -> q = -1
assert -p + q == -q and 2 * q == p and -p * q == p and F(-p * q, p) == -q == 1
# check with real roots
x, y = roots(1, -2, -1)                       # x^2 - 2x - 1: roots 1 +- root 2
assert close(x + y, 2) and close(x * y, -1)
assert poly_mul([1, -2], [1, 1]) == [1, -1, -2]   # x^2 - x - 2 = (x - 2)(x + 1): roots 2, -1
assert {2, -1} == {2, -1} and 2 == -p and -1 == q  # r + s = 2, rs = -1 match the second equation's roots
choices3 = [-3, -2, -1, 0, 3]
assert choices3[0] == -3
# wrong-choice stories
# 3: drop the minus in the product equation: pq = p -> q = 1, p = 2q = 2 -> 3
assert 2 * 1 == 2 and 2 + 1 == 3
# -2 / -1: p alone / q alone
# 0: the p = 0 branch (ruled out by p != 0): p = 0 -> q = 0
assert (0, 0) in [(int(a_), int(b_)) for a_, b_ in alls]

# --- Traps ---
# T1 sign: x^2 - 5x + 6, sum +5 not -5; product +6 (no minus): c/a
assert F(5, 1) == 2 + 3 and -5 != 2 + 3 and F(6, 1) == 2 * 3
# T2 forget /a: 2x^2 - 6x + 4 = 2(x - 1)(x - 2): roots 1, 2. sum 3, product 2 (not 6 and 4)
assert [2 * k for k in poly_mul([1, -1], [1, -2])] == [2, -6, 4]
assert F(6, 2) == 3 == 1 + 2 and F(4, 2) == 2 == 1 * 2
# --- Pro tips ---
# Tip (cubic): (x-1)(x-2)(x-3) = x^3 - 6x^2 + 11x - 6; sum 6, pair products 2 + 3 + 6 = 11, product 6
cub = poly_mul(poly_mul([1, -1], [1, -2]), [1, -3])
assert cub == [1, -6, 11, -6]
assert 1 + 2 + 3 == 6 == -cub[1] and 1 * 2 + 1 * 3 + 2 * 3 == 2 + 3 + 6 == 11 == cub[2] and 1 * 2 * 3 == 6 == -cub[3]
# general monic cubic rule: sum = -b, pair sum = c, product = -d
for r, s, t in product(range(-4, 5), repeat=3):
    _, B, Cc, D = poly_mul(poly_mul([1, -r], [1, -s]), [1, -t])
    assert r + s + t == -B and r * s + r * t + s * t == Cc and r * s * t == -D

# --- Short: only long-video numbers (box expansion letters; Ex 1: 7/3, -2/3, -7/2) ---
assert F(7, 3) / F(-2, 3) == F(-7, 2)

print("all checks pass")
