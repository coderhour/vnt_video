"""Verify amc_practice_amc10_number_theory_template:c4-135 and its variant.

Q: ordered triples (x, y, z) of positive integers with x + y + z = 20 and no
common factor > 1. Choices 132, 135, 138, 168, 171; correct_index 0 -> 132.
"""
from math import comb, gcd
from itertools import product


def triples(n):
    return [(x, y, n - x - y) for x in range(1, n) for y in range(1, n - x)]


def g(t):
    return gcd(gcd(t[0], t[1]), t[2])


def coprime_count(n):
    return sum(1 for t in triples(n) if g(t) == 1)


# --- brute force -----------------------------------------------------------
assert len(triples(20)) == 171 == comb(19, 2) == 19 * 18 // 2
assert coprime_count(20) == 132
choices = [132, 135, 138, 168, 171]
assert choices[0] == coprime_count(20)  # correct_index 0

# --- Solution 1: complement + inclusion-exclusion ---------------------------
# a shared factor divides the sum 20, so it is a multiple of 2 or of 5
for t in triples(20):
    if g(t) > 1:
        assert 20 % g(t) == 0
        assert g(t) % 2 == 0 or g(t) % 5 == 0
all_even = [t for t in triples(20) if all(v % 2 == 0 for v in t)]
all_five = [t for t in triples(20) if all(v % 5 == 0 for v in t)]
all_ten = [t for t in triples(20) if all(v % 10 == 0 for v in t)]
assert len(all_even) == len(triples(10)) == comb(9, 2) == 36   # halve: sum 10
assert len(all_five) == len(triples(4)) == comb(3, 2) == 3     # divide by 5: sum 4
assert sorted(all_five) == [(5, 5, 10), (5, 10, 5), (10, 5, 5)]
assert len(all_ten) == len(triples(2)) == 0                    # sum 2 impossible
assert 171 - 36 - 3 + 0 == 132
# multiples of 4 are already inside the all-even group (no extra subtraction)
all_four = [t for t in triples(20) if all(v % 4 == 0 for v in t)]
assert len(all_four) == 6 and set(all_four) <= set(all_even)
assert 171 - 36 - 3 - 6 == 126  # what you'd get by also subtracting multiples of 4 (not a choice)

# --- Solution 2: sort every triple into a bucket by its greatest common factor
buckets = {}
for t in triples(20):
    buckets[g(t)] = buckets.get(g(t), 0) + 1
assert buckets == {1: 132, 2: 30, 4: 6, 5: 3}
# gcd 4 -> divide by 4: sum 5, all 6 triples of sum 5 have gcd 1
assert len(triples(5)) == 6 and coprime_count(5) == 6
# gcd 2 -> divide by 2: sum 10 with gcd 1 = 36 - 6 (all even, sum 5) - 0 (mult of 5, sum 2)
assert coprime_count(10) == 36 - 6 - 0 == 30
# gcd 5 -> divide by 5: sum 4, all 3 have gcd 1
assert coprime_count(4) == 3
# gcd 10, 20 -> sums 2, 1: impossible
assert len(triples(2)) == 0 and len(triples(1)) == 0
assert 171 - 30 - 6 - 3 == 132

# --- traps -------------------------------------------------------------------
assert 171 - 36 == 135          # only all-even removed
assert 171 - 36 + 3 == 138      # multiples of 5 added back instead of removed
assert 171 - 3 == 168           # only multiples of 5 removed
assert len(triples(20)) == 171  # no condition at all

# --- hook: more triples share NO factor than share one -------------------------
assert 132 > 171 - 132 == 39

# --- Variant: x + y + z = 18 -------------------------------------------------
assert len(triples(18)) == comb(17, 2) == 136
ev = [t for t in triples(18) if all(v % 2 == 0 for v in t)]
th = [t for t in triples(18) if all(v % 3 == 0 for v in t)]
si = [t for t in triples(18) if all(v % 6 == 0 for v in t)]
assert len(ev) == comb(8, 2) == 28   # sum 9
assert len(th) == comb(5, 2) == 10   # sum 6
assert si == [(6, 6, 6)]             # sum 3: only (1,1,1)
assert 136 - 28 - 10 + 1 == 99 == coprime_count(18)
assert 136 - 28 - 10 == 98           # forgetting the add-back

print("all checks pass: answer 132, variant 99")
