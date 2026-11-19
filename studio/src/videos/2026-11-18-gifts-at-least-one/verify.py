"""Verify c1-399: five kids, shuffled gifts, at least one gets their own back.
Every number said in narration.json is checked here."""
from itertools import permutations, combinations
from math import comb

KIDS = ["Ava", "Ben", "Cara", "Dev", "Eli"]
CHOICES = [44, 60, 76, 96, 120]
CORRECT_INDEX = 2


def perms(n):
    return list(permutations(range(n)))


def lucky(p):
    return sum(1 for i, g in enumerate(p) if i == g)


def nobody(n):  # shuffles of n kids with nobody lucky
    return sum(1 for p in perms(n) if lucky(p) == 0)


# --- brute force -------------------------------------------------------------
P5 = perms(5)
total = len(P5)
at_least_one = sum(1 for p in P5 if lucky(p) >= 1)
assert total == 5 * 4 * 3 * 2 * 1 == 120
assert at_least_one == 76
assert CHOICES[CORRECT_INDEX] == at_least_one

# --- tools: nobody-lucky shuffles of 1..4 kids --------------------------------
assert nobody(1) == 0            # a lone kid must get their own gift
assert nobody(2) == 1            # they swap
assert nobody(3) == 2            # pass around the circle, either direction
three = [p for p in perms(3) if lucky(p) == 0]
assert sorted(three) == [(1, 2, 0), (2, 0, 1)]   # both are 3-loops
assert nobody(4) == 9
# "Say Ben gets Ava's gift": gift 0 goes to kid 1. Ava (kid 0) takes gift 1, 2 or 3,
# and each time the rest is forced (exactly one way).
D4 = [p for p in perms(4) if lucky(p) == 0]
ben_has_ava = [p for p in D4 if p[1] == 0]
assert len(ben_has_ava) == 3
for g in (1, 2, 3):
    assert sum(1 for p in ben_has_ava if p[0] == g) == 1
# the three forced rows the brief shows (gift index under kids A B C D)
assert sorted(ben_has_ava) == sorted([(1, 0, 3, 2), (2, 0, 3, 1), (3, 0, 1, 2)])
# three choices for who gets Ava's gift, three ways each
for k in (1, 2, 3):
    assert sum(1 for p in D4 if p[k] == 0) == 3

# --- Solution 1: sort by exactly how many are lucky ---------------------------
exact = {k: sum(1 for p in P5 if lucky(p) == k) for k in range(6)}
assert exact[1] == 5 * 9 == 45
assert comb(5, 2) == 10 and len(list(combinations(KIDS, 2))) == 10
assert exact[2] == 10 * 2 == 20
assert comb(5, 3) == comb(5, 2) == 10  # each group of three leaves out a pair
assert exact[3] == 10 * 1 == 10
assert exact[4] == 0
assert exact[5] == 1
assert exact[0] == 44
assert 45 + 20 + 10 + 0 + 1 == 76

# --- Solution 2: add the lucky groups, fix the overlaps ----------------------
assert sum(1 for p in P5 if p[0] == 0) == 4 * 3 * 2 * 1 == 24
assert 5 * 24 == 120
assert 10 * 6 == 60 and 10 * 2 == 20 and 5 * 1 == 5
for size, (groups, ways) in {1: (5, 24), 2: (10, 6), 3: (10, 2), 4: (5, 1), 5: (1, 1)}.items():
    assert comb(5, size) == groups
    for grp in combinations(range(5), size):
        assert sum(1 for p in P5 if all(p[i] == i for i in grp)) == ways
assert 120 - 60 + 20 - 5 + 1 == 76
# a way with exactly k lucky kids: added k times in singles, taken away C(k,2) times in pairs
assert 2 - comb(2, 2) == 1
assert 3 - comb(3, 2) == 0           # "added three times and taken away three times"
# the full add/subtract counts every lucky-way exactly once
for p in P5:
    k = lucky(p)
    w = sum((-1) ** (s + 1) * comb(k, s) for s in range(1, 6))
    assert w == (1 if k >= 1 else 0)
assert 120 - 76 == 44 and 76 + 44 == 120

# --- traps -------------------------------------------------------------------
# A: nobody lucky
assert 120 - 76 == 44 == exact[0] == CHOICES[0]
# B: stop after subtracting the pairs: weight k - C(k,2) per way
stop_pairs = sum(lucky(p) - comb(lucky(p), 2) for p in P5)
assert stop_pairs == 120 - 60 == 60 == CHOICES[1]
# with that stop, the three-lucky ways get counted 0 times (wiped out), more-lucky ways go negative
assert 3 - comb(3, 2) == 0 and 5 - comb(5, 2) < 0
# D: take away only Ava's 24 lucky ways = ways Ava misses her own gift
assert 120 - 24 == 96 == sum(1 for p in P5 if p[0] != 0) == CHOICES[3]
# E: every way
assert total == 120 == CHOICES[4]

# --- variant: six kids, at least one lucky ----------------------------------
P6 = perms(6)
assert len(P6) == 720
v = sum(1 for p in P6 if lucky(p) >= 1)
assert v == 455
ex6 = {k: sum(1 for p in P6 if lucky(p) == k) for k in range(7)}
assert ex6[1] == 6 * 44 == 264
assert comb(6, 2) == 5 + 10 == 15         # five pairs include Fay, ten don't
assert ex6[2] == 15 * 9 == 135
assert comb(6, 3) == 10 + 10 == 20        # ten include Fay (pairs of the other 5), ten don't
assert ex6[3] == 20 * 2 == 40
assert comb(6, 4) == comb(6, 2) == 15     # each group of four leaves out a pair
assert ex6[4] == 15 * 1 == 15
assert ex6[5] == 0
assert ex6[6] == 1
assert 264 + 135 + 40 + 15 + 0 + 1 == 455
# overlaps check for the variant
assert 6 * 120 - 15 * 24 + 20 * 6 - 15 * 2 + 6 * 1 - 1 == 455

print("all checks pass: answer 76 (choice C), variant 455")
