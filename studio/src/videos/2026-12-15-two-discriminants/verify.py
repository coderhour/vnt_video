"""Checks for 2026-12-15-two-discriminants (amc_practice_amc10_algebra_template:c2-033).

How many integer pairs (b, c), -10 <= b, c <= 10, make BOTH x^2+bx+c=0 and x^2+cx+b=0
have two different real roots?  Bank answer: index 1 = 262.
Run: python3 verify.py  (asserts everything shown or said in the video).
"""
import math
from fractions import Fraction

N = 10
R = range(-N, N + 1)
CHOICES = [242, 262, 272, 302, 344]
CORRECT_INDEX = 1


def two_real_roots(p, q):
    """x^2 + p x + q = 0 has two different real roots (checked by actually solving)."""
    d = p * p - 4 * q
    if d <= 0:
        # d == 0: one repeated root; d < 0: none. Double-check with the formula.
        return False
    r1 = (-p + math.sqrt(d)) / 2
    r2 = (-p - math.sqrt(d)) / 2
    assert abs(r1 * r1 + p * r1 + q) < 1e-9 and abs(r2 * r2 + p * r2 + q) < 1e-9
    return r1 != r2


def good(b, c):
    return two_real_roots(b, c) and two_real_roots(c, b)


# ---- brute force -------------------------------------------------------------
GOOD = {(b, c) for b in R for c in R if good(b, c)}
assert len(GOOD) == 262
assert CHOICES[CORRECT_INDEX] == 262
# discriminant form used on screen: b^2 > 4c and c^2 > 4b
assert GOOD == {(b, c) for b in R for c in R if b * b > 4 * c and c * c > 4 * b}
assert len(list(R)) == 21 and 21 * 21 == 441


def sgn(x):
    return '+' if x > 0 else ('0' if x == 0 else '-')


region = {}
for b, c in GOOD:
    k = sgn(b) + sgn(c)
    region[k] = region.get(k, 0) + 1
assert region == {'--': 100, '0-': 10, '-0': 10, '-+': 59, '+-': 59, '++': 24}, region
# zero with positive or zero never works; (0,0) fails (0 > 0 is false)
assert (0, 0) not in GOOD
assert all((0, c) not in GOOD for c in range(0, N + 1))
assert 100 + 20 + 59 + 59 + 24 == 262

# ---- Solution 1: mixed signs, counted by the size k = |b| of the negative number ----
# b = -k (negative), c positive: c^2 > 4b is automatic; need k^2 > 4c, i.e. c < k^2/4.
mixed_by_k = {k: sum(1 for c in range(1, N + 1) if k * k > 4 * c) for k in range(1, N + 1)}
assert mixed_by_k == {1: 0, 2: 0, 3: 2, 4: 3, 5: 6, 6: 8, 7: 10, 8: 10, 9: 10, 10: 10}, mixed_by_k
assert sum(mixed_by_k.values()) == 59
for k in range(1, N + 1):
    assert mixed_by_k[k] == sum(1 for c in range(1, N + 1) if (-k, c) in GOOD)
# the k^2/4 values shown on screen
assert [Fraction(k * k, 4) for k in (3, 4, 5, 6, 7)] == [Fraction(9, 4), 4, Fraction(25, 4), 9, Fraction(49, 4)]
# automatic halves really are automatic
assert all(c * c > 4 * b for b in range(-N, 0) for c in range(1, N + 1))
assert all(b * b > 4 * c for b in range(-N, 0) for c in range(-N, 0))

# ---- Solution 1: both positive, via the smaller number m and the bigger number M ----
for b in range(1, N + 1):
    for c in range(1, N + 1):
        m, M = min(b, c), max(b, c)
        assert ((b, c) in GOOD) == (m * m > 4 * M)          # only the smaller one's rule matters
        if (b, c) in GOOD:
            assert m >= 5                                    # m^2 > 4M >= 4m  =>  m > 4
# m <= 4 always fails: m^2 <= 4m <= 4M
assert all(m * m <= 4 * m for m in range(1, 5))
pos_by_m = {}
for m in range(5, N + 1):
    bigs = [M for M in range(m, N + 1) if m * m > 4 * M]
    # ordered pairs: (m, m) once, (m, M) and (M, m) for M > m
    pos_by_m[m] = (bigs, 1 + 2 * (len(bigs) - 1))
assert {m: v[0] for m, v in pos_by_m.items()} == {
    5: [5, 6], 6: [6, 7, 8], 7: [7, 8, 9, 10], 8: [8, 9, 10], 9: [9, 10], 10: [10]}
assert {m: v[1] for m, v in pos_by_m.items()} == {5: 3, 6: 5, 7: 7, 8: 5, 9: 3, 10: 1}
assert sum(v[1] for v in pos_by_m.values()) == 24
# the 4M limits shown: m^2/4 = 6.25, 9, 12.25, 16, ...
assert [Fraction(m * m, 4) for m in (5, 6, 7)] == [Fraction(25, 4), 9, Fraction(49, 4)]
# hook: both negative vs both positive
assert region['--'] == 100 and region['++'] == 24

# ---- Solution 2: count the misses (complement + inclusion-exclusion) ----
# Rule 1 fails  <=>  b^2 <= 4c  <=>  (b, c) on or above the curve c = b^2/4.
fail1 = {(b, c) for b in R for c in R if b * b <= 4 * c}
fail2 = {(b, c) for b in R for c in R if c * c <= 4 * b}
col = {b: sum(1 for c in R if b * b <= 4 * c) for b in range(0, N + 1)}
assert col == {0: 11, 1: 10, 2: 10, 3: 8, 4: 7, 5: 4, 6: 2, 7: 0, 8: 0, 9: 0, 10: 0}, col
assert all(sum(1 for c in R if b * b <= 4 * c) == col[abs(b)] for b in R)
# lowest failing c per column (shown as the bottom dot of each column)
assert {b: min(c for c in R if b * b <= 4 * c) for b in range(0, 7)} == {0: 0, 1: 1, 2: 1, 3: 3, 4: 4, 5: 7, 6: 9}
assert len(fail1) == 11 + 2 * (10 + 10 + 8 + 7 + 4 + 2) == 93
assert len(fail2) == 93
both_fail = fail1 & fail2
assert both_fail == {(0, 0), (1, 1), (2, 2), (3, 3), (4, 4), (1, 2), (2, 1)}
assert len(both_fail) == 7
assert len(fail1 | fail2) == 93 + 93 - 7 == 179
assert 441 - 179 == 262
assert set((b, c) for b in R for c in R) - (fail1 | fail2) == GOOD

# ---- Traps -----------------------------------------------------------------------
# A 242: leave out pairs with a zero
assert len({p for p in GOOD if 0 not in p}) == 242 == 262 - 20
# C 272: allow a repeated root (>= instead of >)
ge = {(b, c) for b in R for c in R if b * b >= 4 * c and c * c >= 4 * b}
assert len(ge) == 272
extra = sorted(ge - GOOD)
assert extra == [(-6, 9), (-4, 4), (-2, 1), (0, 0), (1, -2), (4, -4), (4, 4), (6, 9), (9, -6), (9, 6)]
assert len(extra) == 10
# each extra pair makes a discriminant exactly zero: b^2 = 4c on 1, 4, 9 (k = 2, 4, 6) etc.
assert all(b * b == 4 * c or c * c == 4 * b for b, c in extra)
# E 344: count every mixed-sign pair (all 100 + 100)
assert 100 + 20 + 100 + 100 + 24 == 344
# D 302: 40 more than the true count; every region is counted exactly above, so no room for 40 more
assert 302 - 262 == 40
# all wrong choices really are wrong
assert all(x != len(GOOD) for i, x in enumerate(CHOICES) if i != CORRECT_INDEX)

# ---- Variant: same question with -6 <= b, c <= 6 ------------------------------------
V = 6
RV = range(-V, V + 1)
GV = {(b, c) for b in RV for c in RV if good(b, c)}
assert len(GV) == 86
rv = {}
for b, c in GV:
    k = sgn(b) + sgn(c)
    rv[k] = rv.get(k, 0) + 1
assert rv == {'--': 36, '0-': 6, '-0': 6, '-+': 17, '+-': 17, '++': 4}, rv
mixed_v = {k: sum(1 for c in range(1, V + 1) if k * k > 4 * c) for k in range(1, V + 1)}
assert mixed_v == {1: 0, 2: 0, 3: 2, 4: 3, 5: 6, 6: 6}
assert sum(mixed_v.values()) == 17
pos_v = sorted(p for p in GV if p[0] > 0 and p[1] > 0)
assert pos_v == [(5, 5), (5, 6), (6, 5), (6, 6)]
assert 36 + 12 + 17 + 17 + 4 == 86
# variant via the complement too: 169 - (fail1 + fail2 - both)
f1 = {(b, c) for b in RV for c in RV if b * b <= 4 * c}
f2 = {(b, c) for b in RV for c in RV if c * c <= 4 * b}
assert len(f1) == 7 + 2 * (6 + 6 + 4 + 3 + 0 + 0) == 45
assert len(f1 & f2) == 7 and 169 - (45 + 45 - 7) == 86

print("all checks pass: answer 262 (B), variant 86")
