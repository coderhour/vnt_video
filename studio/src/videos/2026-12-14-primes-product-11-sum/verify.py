"""Verify amc_practice_amc8_number_theory_template:c1-972 and every number the narration states.

Three different primes have a product equal to 11 times their sum. Largest possible sum?
Choices 21, 24, 26, 30, 33; correct_index 2 (26).
Run: python3 studio/src/videos/2026-12-14-primes-product-11-sum/verify.py
"""
from itertools import combinations

CHOICES = [21, 24, 26, 30, 33]
CORRECT_INDEX = 2


def primes_upto(n):
    return [p for p in range(2, n + 1) if all(p % d for d in range(2, int(p ** 0.5) + 1))]


def is_prime(n):
    return n >= 2 and all(n % d for d in range(2, int(n ** 0.5) + 1))


def triples(k, limit=2000):
    """All sets of 3 different primes with product = k * sum (brute force)."""
    ps = primes_upto(limit)
    return sorted(t for t in combinations(ps, 3) if t[0] * t[1] * t[2] == k * sum(t))


# --- main question: brute force -------------------------------------------------
sols = triples(11)
assert sols == [(2, 11, 13), (3, 7, 11)], sols
assert all(11 in t for t in sols)  # eleven must be one of the primes
best = max(sum(t) for t in sols)
assert best == 26 == CHOICES[CORRECT_INDEX]
assert sorted(sum(t) for t in sols) == [21, 26]
# a bigger bound can't add sets: y = 1 + 12/(x-1) is bounded, so limit 2000 is plenty
assert all(max(t) <= 13 for t in sols)

# --- question card facts -------------------------------------------------------
assert 3 * 7 * 11 == 231 == 11 * 21  # Delia's set really works (intro: "check out perfectly")

# --- sol1: try each small prime x, solve x*y = x + y + 11 ------------------------
def y_for(x):
    # x*y = x + y + 11  ->  (x-1) y = x + 11
    return (x + 11) / (x - 1)

assert y_for(2) == 13 and 2 + 11 == 13  # "two y equals y plus thirteen"
assert y_for(3) == 7 and 3 + 11 == 14 and 14 / 2 == 7  # "three y equals y plus fourteen... two y is fourteen"
assert y_for(5) == 4 and 5 + 11 == 16 and not is_prime(4)  # "five y equals y plus sixteen... y is four"
assert y_for(7) == 3 and 7 + 11 == 18  # "with x equal to seven, y would be three"
# "any bigger x gives a y smaller than x" (for every x >= 5, y < x)
for x in range(5, 1000):
    assert y_for(x) < x
assert 2 + 11 + 13 == 26 and 3 + 7 + 11 == 21
assert 2 * 11 * 13 == 286 == 11 * 26  # check line

# --- sol2: (x-1)(y-1) = 12 ------------------------------------------------------
for x in range(2, 50):
    for y in range(2, 50):
        assert (x * y == x + y + 11) == ((x - 1) * (y - 1) == 12)
pairs12 = [(a, 12 // a) for a in range(1, 13) if 12 % a == 0 and a <= 12 // a]
assert pairs12 == [(1, 12), (2, 6), (3, 4)]
shifted = [(a + 1, b + 1) for a, b in pairs12]
assert shifted == [(2, 13), (3, 7), (4, 5)]
assert not is_prime(4)
good = [p for p in shifted if is_prime(p[0]) and is_prime(p[1]) and 11 not in p]
assert good == [(2, 13), (3, 7)]

# --- traps ----------------------------------------------------------------------
# A 21: the 3, 7, 11 set (bank choice_note); "what you'd get if you started testing at three"
assert 3 + 7 + 11 == 21
# B 24: what you'd get if you added the factor pair 1 and 12 (not 2 and 13) plus 11
assert 1 + 12 + 11 == 24
# D 30, E 33: bigger than any working set; 12 has no other factor pairs
assert max(sum(t) for t in sols) < 30 < 33
for s in (30, 33):
    assert all(sum(t) != s for t in sols)

# --- variant: product = 23 times the sum ----------------------------------------
vs = triples(23)
assert vs == [(3, 13, 23), (5, 7, 23)], vs
assert max(sum(t) for t in vs) == 39
assert 3 + 13 + 23 == 39 and 5 + 7 + 23 == 35
pairs24 = [(a, 24 // a) for a in range(1, 25) if 24 % a == 0 and a <= 24 // a]
assert pairs24 == [(1, 24), (2, 12), (3, 8), (4, 6)]
assert [(a + 1, b + 1) for a, b in pairs24] == [(2, 25), (3, 13), (4, 9), (5, 7)]
assert not is_prime(25) and not is_prime(4) and not is_prime(9)
for x in range(2, 60):
    for y in range(2, 60):
        assert (x * y == x + y + 23) == ((x - 1) * (y - 1) == 24)

# --- extra spoken facts -----------------------------------------------------------
# sol1-eleven L4: with primes 11, x, y the rule reads 11*x*y = 11*(x + y + 11)
for x, y in [(2, 13), (3, 7)]:
    assert 11 * x * y == 11 * (x + y + 11)
# sol1-list L4: "four y is sixteen"
assert 5 - 1 == 4 and 16 / 4 == 4
# sol1-list L6: y column shrinks 13, 7, 4, 3 as x goes 2, 3, 5, 7
assert [y_for(x) for x in (2, 3, 5, 7)] == [13, 7, 4, 3]
# trap A story: testing from 3 up (skipping 2) finds only the 3, 7, 11 set -> 21
assert [t for t in sols if 2 not in t] == [(3, 7, 11)]
# sol2 L1: x*y - x - y = 11 for both pairs
assert all(x * y - x - y == 11 for x, y in [(2, 13), (3, 7)])
# variant: 23 is in every set; 25, 4, 9 not prime; 3+13+23 > 5+7+23
assert all(23 in t for t in vs) and 39 > 35

print("all checks pass: answer 26 (choice C), variant 39")
