"""Checks for 2026-12-15-geometric-sum-273 (amc_practice_amc10_algebra_template:c4-102).

Question: how many increasing geometric sequences a, b, c of positive integers have a + b + c = 273?
Choices 4, 5, 7, 8, 9; bank correct_index 3 -> 8.
"""
from fractions import Fraction
from math import gcd, isqrt


def brute(S):
    """Every increasing integer triple a < b < c with b^2 = a c and a + b + c = S."""
    out = []
    for a in range(1, S):
        for b in range(a + 1, S):
            c = S - a - b
            if c > b and b * b == a * c:
                out.append((a, b, c))
    return out


def by_formula(S):
    """Ratio p/q in lowest terms, p > q >= 1: terms k q^2, k p q, k p^2 and k (p^2 + p q + q^2) = S."""
    out = []
    for q in range(1, S):
        if 3 * q * q > S:
            break
        for p in range(q + 1, S):
            d = p * p + p * q + q * q
            if d > S:
                break
            if gcd(p, q) == 1 and S % d == 0:
                k = S // d
                out.append(((k * q * q, k * p * q, k * p * p), (p, q), d, k))
    return out


S = 273
B = brute(S)
F = by_formula(S)
assert sorted(B) == sorted(t for t, *_ in F)
assert len(B) == 8
choices = [4, 5, 7, 8, 9]
assert choices.index(len(B)) == 3  # bank correct_index

# 273 = 3 * 7 * 13 and its divisors
divs = [d for d in range(1, S + 1) if S % d == 0]
assert divs == [1, 3, 7, 13, 21, 39, 91, 273]
assert len(divs) == 8  # coincidence with the answer: 1 gives nothing, 3 only the constant, 91 and 273 two each

# the exact table shown on screen
expected = {
    (2, 1): (7, 39, (39, 78, 156)),
    (3, 1): (13, 21, (21, 63, 189)),
    (4, 1): (21, 13, (13, 52, 208)),
    (5, 2): (39, 7, (28, 70, 175)),
    (9, 1): (91, 3, (3, 27, 243)),
    (6, 5): (91, 3, (75, 90, 108)),
    (16, 1): (273, 1, (1, 16, 256)),
    (11, 8): (273, 1, (64, 88, 121)),
}
got = {pq: (d, k, t) for t, pq, d, k in F}
assert got == expected, got
for (p, q), (d, k, t) in expected.items():
    a, b, c = t
    assert a + b + c == 273 and a < b < c
    assert Fraction(b, a) == Fraction(c, b) == Fraction(p, q)
    assert d == p * p + p * q + q * q and k * d == 273

# Solution 1: whole-number ratios r: a (1 + r + r^2) = 273
whole = [r for r in range(2, 17) if S % (1 + r + r * r) == 0]
assert whole == [2, 3, 4, 9, 16]
assert [1 + r + r * r for r in range(2, 17)] == [7, 13, 21, 31, 43, 57, 73, 91, 111, 133, 157, 183, 211, 241, 273]
# the on-screen list 1 + r + r^2 for r = 2..16, ticks only at 7, 13, 21, 91, 273

# why a is a multiple of q^2: b = a p / q integer and gcd(p,q)=1 -> q | a; c = a p^2 / q^2 -> q^2 | a
for (a, b, c) in B:
    r = Fraction(b, a)
    assert a % (r.denominator ** 2) == 0

# search bound for 273: p > q, so p^2 + p q + q^2 > 3 q^2 -> q <= 9
assert max(q for (p, q) in expected) <= 9 and 3 * 10 * 10 > 273

# every divisor d of 273 and its coprime (p, q) with p >= q >= 1 (q = p allowed only for (1,1))
def reps(d):
    return [(p, q) for q in range(1, isqrt(d) + 1) for p in range(q, isqrt(d) + 1)
            if p * p + p * q + q * q == d and gcd(p, q) == 1]
table = {d: reps(d) for d in divs}
assert table == {1: [], 3: [(1, 1)], 7: [(2, 1)], 13: [(3, 1)], 21: [(4, 1)], 39: [(5, 2)],
                 91: [(9, 1), (6, 5)], 273: [(16, 1), (11, 8)]}, table

# example of a fractional ratio used on screen: 28, 70, 175 (x 5/2)
assert Fraction(70, 28) == Fraction(175, 70) == Fraction(5, 2) and 28 + 70 + 175 == 273
# non-lowest-terms ratios repeat: 4/2 gives the same sequence as 2/1
assert Fraction(4, 2) == 2

# Traps
assert len(whole) == 5                      # choice 5: whole-number ratios only
assert len(whole) - 1 == 4                  # choice 4: whole ratios, but missing ratio 16 (1, 16, 256)
assert 8 - 1 == 7                           # choice 7: only one ratio found for 91 (or for 273)
assert 91 + 91 + 91 == 273                 # the constant sequence (ratio 1)
assert 8 + 1 == 9                           # choice 9: counting the constant 91, 91, 91 (ratio 1, not increasing)

# Variant: a + b + c = 133 = 7 * 19 -> 4
V = brute(133)
assert sorted(V) == sorted(t for t, *_ in by_formula(133))
assert sorted(V) == [(1, 11, 121), (16, 36, 81), (19, 38, 76), (28, 42, 63)], V
assert {pq: (d, k) for _, pq, d, k in by_formula(133)} == {
    (2, 1): (7, 19), (3, 2): (19, 7), (11, 1): (133, 1), (9, 4): (133, 1)}
assert [d for d in range(1, 134) if 133 % d == 0] == [1, 7, 19, 133]

print("all checks pass: 273 -> 8 sequences; variant 133 -> 4")
