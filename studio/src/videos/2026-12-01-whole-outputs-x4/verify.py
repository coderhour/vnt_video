"""Checks for 2026-12-01-whole-outputs-x4 (amc_practice_amc10_mock_test_template:c2-063)."""
from fractions import Fraction as F
from itertools import product
from math import factorial


def lagrange_top(xs, ys):
    """Top (x^(n-1)) coefficient of the unique degree <= n-1 polynomial through the points."""
    tot = F(0)
    for i, xi in enumerate(xs):
        den = 1
        for j, xj in enumerate(xs):
            if j != i:
                den *= xi - xj
        tot += F(ys[i], den)
    return tot


def diff_table(vals):
    rows = [list(vals)]
    while len(rows[-1]) > 1:
        r = rows[-1]
        rows.append([r[k + 1] - r[k] for k in range(len(r) - 1)])
    return rows


def poly_eval(coeffs, x):  # coeffs low -> high
    return sum(F(c) * x**k for k, c in enumerate(coeffs))


# 1. Brute force: integer values in -4..4 at x=0..4 -> smallest positive x^4 coefficient
xs = [0, 1, 2, 3, 4]
tops = {lagrange_top(xs, ys) for ys in product(range(-4, 5), repeat=5)}
best = min(t for t in tops if t > 0)
assert best == F(1, 24), best
# every possible top coefficient is a multiple of 1/24
assert all((t * 24).denominator == 1 for t in tops)
# bank: choices, correct_index 1 -> 1/24
choices = [F(1, 48), F(1, 24), F(1, 12), F(1, 6), F(1, 4)]
assert choices[1] == best

# 2. Difference table of x^4 (solution 1 screen)
t4 = diff_table([x**4 for x in xs])
assert t4 == [[0, 1, 16, 81, 256], [1, 15, 65, 175], [14, 50, 110], [36, 60], [24]], t4
assert t4[-1][0] == factorial(4) == 4 * 3 * 2 * 1
# x^3 dies by row four
t3 = diff_table([x**3 for x in xs])
assert t3 == [[0, 1, 8, 27, 64], [1, 7, 19, 37], [6, 12, 18], [6, 6], [0]], t3
for k in range(4):
    assert diff_table([x**k for x in xs])[-1] == [0]
# the fourth row is P0 - 4P1 + 6P2 - 4P3 + P4 and equals 24*c for random polynomials
import random
random.seed(1)
for _ in range(200):
    co = [F(random.randint(-50, 50), random.randint(1, 30)) for _ in range(5)]
    vals = [poly_eval(co, x) for x in xs]
    last = diff_table(vals)[-1][0]
    assert last == 24 * co[4]
    assert last == vals[0] - 4 * vals[1] + 6 * vals[2] - 4 * vals[3] + vals[4]

# 3. Reaching it: outputs 0,0,0,0,1 -> x(x-1)(x-2)(x-3)/24
assert diff_table([0, 0, 0, 0, 1]) == [[0, 0, 0, 0, 1], [0, 0, 0, 1], [0, 0, 1], [0, 1], [1]]
q = lambda x: F(x * (x - 1) * (x - 2) * (x - 3), 24)
assert [q(x) for x in xs] == [0, 0, 0, 0, 1]
assert lagrange_top(xs, [0, 0, 0, 0, 1]) == F(1, 24)

# 4. Solution 2: spike denominators
dens = []
for i in xs:
    d = 1
    for j in xs:
        if j != i:
            d *= i - j
    dens.append(d)
assert dens == [24, -6, 4, -6, 24], dens
# spike at 2: 2*1*(-1)*(-2) = 4
assert 2 * 1 * (-1) * (-2) == 4
# 1/24 - 1/6 + 1/4 - 1/6 + 1/24 weights -> 1,-4,6,-4,1 over 24
assert [F(24, d) for d in dens] == [1, -4, 6, -4, 1]

# 5. Traps
assert F(1, 4 * 3) == choices[2]          # C: divide by 4*3
assert F(1, 4) == choices[4]              # E: divide by the degree
assert F(1, factorial(3)) == choices[3]   # D: 3! (cubic)
assert 24 * choices[0] == F(1, 2)         # A: fourth row would be 1/2, not whole
assert F(1, 48) not in tops
# whole outputs don't force whole coefficients: x(x-1)/2
assert all(F(x * (x - 1), 2).denominator == 1 for x in range(-10, 11))

# 6. Variant: degree <= 3, integer values at 0..3 -> smallest positive x^3 coeff = 1/6
xv = [0, 1, 2, 3]
topsv = {lagrange_top(xv, ys) for ys in product(range(-4, 5), repeat=4)}
assert min(t for t in topsv if t > 0) == F(1, 6)
assert diff_table([x**3 for x in xv]) == [[0, 1, 8, 27], [1, 7, 19], [6, 12], [6]]
assert [F(x * (x - 1) * (x - 2), 6) for x in xv] == [0, 0, 0, 1]

# 7. Intro figure: scoreboard values 1,3,2,4,3 -> check curve range for plotting
ys = [1, 3, 2, 4, 3]
c4 = lagrange_top(xs, ys)
assert c4 == F(1 - 12 + 12 - 16 + 3, 24) == F(-12, 24)
# Newton form to evaluate the curve
def interp(xs, ys, x):
    tot = F(0)
    for i, xi in enumerate(xs):
        term = F(ys[i])
        for j, xj in enumerate(xs):
            if j != i:
                term *= F(x - xj) / (xi - xj)
        tot += term
    return tot
samples = [interp(xs, ys, F(k, 20)) for k in range(0, 81)]
lo, hi = min(samples), max(samples)
assert -1 <= lo and hi <= 5, (float(lo), float(hi))
print("intro curve range", float(lo), float(hi))
print("all checks pass: answer 1/24 (B); variant 1/6")
