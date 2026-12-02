"""Checks for 2026-12-01-quartic-two-solutions (amc_practice_amc10_algebra_template:c6-142).

x^4 + a x^2 + b = 0, integers -10 <= a, b <= 10. How many pairs give exactly two different real x?
Answer 213 (choice C, correct_index 2). Exact arithmetic only (sympy roots), no floating tolerance games.
"""
from fractions import Fraction
from math import isqrt
import sympy as sp

X = sp.symbols('x')


def n_real(a, b):
    """Number of different real solutions of x^4 + a x^2 + b = 0 (exact)."""
    return len(set(sp.real_roots(sp.Poly(X**4 + a * X**2 + b, X))))


def n_real_t(a, b):
    """Same count through t = x^2: a positive t gives 2, t = 0 gives 1, a negative t gives 0."""
    d = a * a - 4 * b
    if d < 0:
        return 0
    r = isqrt(d)
    if r * r == d:
        ts = {Fraction(-a + r, 2), Fraction(-a - r, 2)}
        return sum(2 if t > 0 else 1 if t == 0 else 0 for t in ts)
    # irrational roots: (-a +- sqrt d)/2, d > 0 not a square, never 0 (b != 0 since d would be a^2)
    cnt = 0
    for s in (1, -1):
        # sign of -a + s*sqrt(d)
        if s == 1:
            pos = (-a > 0) or (d > a * a)
        else:
            pos = (-a > 0) and (a * a > d)
        cnt += 2 if pos else 0
    return cnt


R = range(-10, 11)
pairs = [(a, b) for a in R for b in R]
brute = {(a, b): n_real(a, b) for a, b in pairs}
for p in pairs:
    assert brute[p] == n_real_t(*p), p
good = [p for p in pairs if brute[p] == 2]
assert len(good) == 213

# Case split used in Solution 1 (t = x^2)
neg_b = [p for p in good if p[1] < 0]
assert len(neg_b) == 210 == 21 * 10
assert all(brute[(a, b)] == 2 for a in R for b in R if b < 0)  # every b < 0 works, any a
assert not any(brute[(a, 0)] == 2 for a in R)                   # b = 0 never works
assert {a: brute[(a, 0)] for a in R} == {a: (3 if a < 0 else 1) for a in R}
pos_b = sorted(p for p in good if p[1] > 0)
assert pos_b == [(-6, 9), (-4, 4), (-2, 1)]                     # double positive root t = -a/2
for a, b in pos_b:
    assert a * a == 4 * b and -a / 2 > 0

# Examples shown on screen
assert brute[(0, -1)] == 2      # x^4 = 1 -> x = +-1 (a = 0 still counts)
assert brute[(-2, 1)] == 2      # (x^2 - 1)^2 -> x = +-1
assert brute[(-5, 4)] == 4      # (t-1)(t-4) -> x = +-1, +-2
assert brute[(-4, 0)] == 3      # x^2(x^2 - 4) -> x = 0, +-2
assert brute[(4, 0)] == 1       # x^2(x^2 + 4) -> x = 0
assert brute[(2, 1)] == 0       # (x^2 + 1)^2
assert brute[(3, -4)] == 2      # (t+4)(t-1) -> x = +-1

# Solution 2: g(x) = x^4 + a x^2 meets the flat line y = -b.
# a >= 0: U shape, bottom 0 at x = 0. a < 0: W shape, hump 0 at x = 0, two bottoms at height -a^2/4.
def n_graph(a, b):
    c = -b
    if a >= 0:
        return 2 if c > 0 else 1 if c == 0 else 0
    low = Fraction(-a * a, 4)
    if c > 0:
        return 2
    if c == 0:
        return 3
    if c > low:
        return 4
    if c == low:
        return 2
    return 0

for p in pairs:
    assert n_graph(*p) == brute[p], p
# W bottoms at x = +-sqrt(-a/2): for a = -4, bottoms at x = +-sqrt2, height -4
assert Fraction(-(-4) ** 2, 4) == -4

# Trap choices
assert 20 * 10 == 200            # A: dropping a = 0 from the b < 0 count
assert len(neg_b) == 210         # B: only b < 0, missing the double roots
assert 213 + 10 == 223           # D: counting b = 0, a < 0 (10 pairs) as two solutions
assert len([a for a in R if a < 0]) == 10
assert 213 + 20 == 233           # E: counting all 20 pairs b = 0, a != 0 as two solutions
assert len([a for a in R if a != 0]) == 20
assert len([a for a in R if a == 0 or True]) == 21

# Variant: -20 <= a, b <= 20, exactly two different real solutions -> 41*20 + 4 = 824
R2 = range(-20, 21)
var = [(a, b) for a in R2 for b in R2 if n_real_t(a, b) == 2]
assert len(var) == 824
assert sorted(p for p in var if p[1] > 0) == [(-8, 16), (-6, 9), (-4, 4), (-2, 1)]
assert len([p for p in var if p[1] < 0]) == 41 * 20 == 820
# spot-check the fast count against sympy on a slice
for a in range(-20, 21, 3):
    for b in range(-20, 21, 2):
        assert n_real(a, b) == n_real_t(a, b), (a, b)

print("all checks pass: 213 (C); variant 824")
