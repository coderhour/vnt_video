"""Verify 2026-11-17-odd-digit-multiples-9 (amc_practice_amc8_number_theory_template:c1-052).

How many four-digit multiples of 9 have only odd digits?  Choices 45, 80, 81, 90, 125; correct_index 2 (81).
"""
from collections import Counter
from itertools import product
from math import comb, perm

ODD = [1, 3, 5, 7, 9]
CHOICES = [45, 80, 81, 90, 125]
CORRECT_INDEX = 2

# --- brute force ---------------------------------------------------------
hits = [n for n in range(1000, 10000) if n % 9 == 0 and all(int(c) % 2 for c in str(n))]
assert len(hits) == 81 == CHOICES[CORRECT_INDEX], len(hits)

# --- Solution 1: which sums, then an organized list ---------------------
sums = Counter(sum(map(int, str(n))) for n in hits)
assert dict(sums) == {18: 80, 36: 1}
assert all(sum(d) % 2 == 0 for d in product(ODD, repeat=4))   # four odd digits -> even sum
assert min(map(sum, product(ODD, repeat=4))) == 4 and max(map(sum, product(ODD, repeat=4))) == 36
mult9 = [s for s in range(4, 37) if s % 9 == 0]
assert mult9 == [9, 18, 27, 36]
assert [s for s in mult9 if s % 2 == 0] == [18, 36]
assert [n for n in hits if sum(map(int, str(n))) == 36] == [9999]

groups = sorted({tuple(sorted(d, reverse=True)) for d in product(ODD, repeat=4) if sum(d) == 18}, reverse=True)
expected = [(9, 7, 1, 1), (9, 5, 3, 1), (9, 3, 3, 3), (7, 7, 3, 1), (7, 5, 5, 1), (7, 5, 3, 3), (5, 5, 5, 3)]
assert groups == expected, groups
assert 9 + 9 == 18                       # two nines leave 0 for two odd digits: impossible
assert 5 * 4 == 20 and 3 * 4 == 12       # 5,5,5,5 too big; all digits <= 3 reach only 12
assert 7 + 1 + 1 == 5 + 3 + 1 == 3 + 3 + 3 == 18 - 9  # with a 9, the other three sum to 9


def orders(g):
    return len(set(__import__("itertools").permutations(g)))


ords = {g: orders(g) for g in groups}
assert ords[(9, 5, 3, 1)] == 24 == perm(4, 4)          # 4*3*2*1
assert ords[(9, 7, 1, 1)] == 12 == 4 * 3                # place the 9, then the 7
assert ords[(9, 3, 3, 3)] == 4 and ords[(5, 5, 5, 3)] == 4
pairs = [g for g in groups if ords[g] == 12]
assert pairs == [(9, 7, 1, 1), (7, 7, 3, 1), (7, 5, 5, 1), (7, 5, 3, 3)]
assert 4 * 12 == 48 and 48 + 24 + 4 + 4 == 80 == sum(ords.values())
# trap A check: groups with a nine vs without
assert sum(v for g, v in ords.items() if 9 in g) == 40 == sum(v for g, v in ords.items() if 9 not in g)

# --- Solution 2: shift trick + candies and dividers ----------------------
assert 18 - 4 == 14 and 14 // 2 == 7
shares = [e for e in product(range(8), repeat=4) if sum(e) == 7]
assert len(shares) == 120 == comb(10, 3) == 10 * 9 * 8 // (3 * 2 * 1)
over = [e for e in shares if max(e) >= 5]
assert comb(5, 3) == 10 == 5 * 4 * 3 // (3 * 2 * 1)
assert len(over) == 40 == 4 * comb(5, 3)
assert not any(sum(x >= 5 for x in e) >= 2 for e in shares)  # two kids with 5+ would need 10 > 7
assert 1 + 2 * 5 == 11
good = [e for e in shares if max(e) <= 4]
assert len(good) == 80 == 120 - 40
assert sorted(int("".join(str(2 * x + 1) for x in e)) for e in good) == sorted(n for n in hits if n != 9999)

# --- traps ----------------------------------------------------------------
assert CHOICES[1] == 81 - 1                     # B: forgot 9999
assert CHOICES[4] == 5 * 5 * 5                  # E: three free digits, last one "fixes" the sum
assert 1 + 1 + 1 + 6 == 9 and 1 + 1 + 1 + 15 == 18   # after 1,1,1 the last digit must be 6 or 15
# E really fails: count of 3-digit odd prefixes whose 4th digit can be completed to an odd digit
completable = sum(1 for p in product(ODD, repeat=3) if any((sum(p) + d) % 9 == 0 for d in ODD))
assert completable < 125
assert CHOICES[0] < 80 < 81 < CHOICES[3]         # A too few, D too many

# --- variant: three-digit multiples of 9 with only odd digits ------------
v = [n for n in range(100, 1000) if n % 9 == 0 and all(int(c) % 2 for c in str(n))]
assert len(v) == 11, v
assert all(sum(d) % 2 == 1 for d in product(ODD, repeat=3))  # three odd digits -> odd sum
assert [s for s in range(3, 28) if s % 9 == 0] == [9, 18, 27]
assert Counter(sum(map(int, str(n))) for n in v) == {9: 10, 27: 1}
assert 9 - 3 == 6 and 6 // 2 == 3 and comb(5, 2) == 10 == 5 * 4 // (2 * 1)
assert 3 + 6 + 1 == 10  # 711-type, 531-type, 333

print("answer:", len(hits), "= choice", "ABCDE"[CORRECT_INDEX])
print("sum-18 groups:", ords)
print("variant (three-digit):", len(v), v)
print("all checks pass")
