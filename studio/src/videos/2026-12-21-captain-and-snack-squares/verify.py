"""Checks for 2026-12-21-captain-and-snack-squares (amc_practice_amc10_counting_template:c1-585).
Sum of k^2 * C(10, k), k = 1..10. Run: python3 verify.py"""
from itertools import combinations, product
from math import comb

CHOICES = [5120, 23040, 25600, 28160, 56320]
CORRECT_INDEX = 3


def S(n):
    return sum(k * k * comb(n, k) for k in range(1, n + 1))


# --- direct sum --------------------------------------------------------------
assert S(10) == 28160 == CHOICES[CORRECT_INDEX]
assert S(10) < 30000  # hook: "this sum, or thirty thousand?" -> thirty thousand is bigger

# --- Solution 1: the table (Pascal row 10) ----------------------------------
row = [comb(10, k) for k in range(11)]
assert row == [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1]
terms = [k * k * comb(10, k) for k in range(1, 11)]
assert terms == [10, 180, 1080, 3360, 6300, 7560, 5880, 2880, 810, 100]
running = []
t = 0
for x in terms:
    t += x
    running.append(t)
assert running == [10, 190, 1270, 4630, 10930, 18490, 24370, 27250, 28060, 28160]

# --- Solution 2: brute force the club story ---------------------------------
# (club, captain, snack leader): captain and snack leader both in the club, may be the same kid.
kids = range(10)
count = 0
same = diff = 0
for k in range(1, 11):
    for club in combinations(kids, k):
        for cap, snack in product(club, club):
            count += 1
            if cap == snack:
                same += 1
            else:
                diff += 1
assert count == 28160
assert same == 10 * 2 ** 9 == 5120       # one kid does both jobs; other 9 kids in or out
assert diff == 10 * 9 * 2 ** 8 == 23040  # two different kids; other 8 kids in or out
assert 10 * 9 == 90 and 2 ** 8 == 256 and 2 ** 9 == 512
assert 90 * 256 + 10 * 512 == 256 * (90 + 20) == 256 * 110 == 10 * 11 * 2 ** 8 == 28160
# k^2 = k(k-1) + k: the two cases match the two parts
assert sum(k * comb(10, k) for k in range(11)) == 5120
assert sum(k * (k - 1) * comb(10, k) for k in range(11)) == 23040

# --- traps ------------------------------------------------------------------
assert CHOICES[0] == 5120      # only the "same kid" case (the k part)
assert CHOICES[1] == 23040     # only the "two different kids" case (the k(k-1) part)
assert CHOICES[2] == 10 * 10 * 2 ** 8 == 25600   # 100 job pairs, all times 2^8 (same-kid pairs leave 9 free, not 8)
assert CHOICES[4] == 90 * 2 ** 9 + 10 * 2 ** 10 == 56320  # forgot to take the job kids out of the "in or out" group
assert 90 * 512 == 46080 and 10 * 1024 == 10240
assert CHOICES[4] == 2 * 28160  # (it is exactly double)

# --- variant: sum of k^2 C(6, k) ---------------------------------------------
assert [comb(6, k) for k in range(7)] == [1, 6, 15, 20, 15, 6, 1]
vterms = [k * k * comb(6, k) for k in range(1, 7)]
assert vterms == [6, 60, 180, 240, 150, 36]
assert S(6) == 672 == sum(vterms)
assert 6 * 2 ** 5 == 192 and 6 * 5 * 2 ** 4 == 480 and 192 + 480 == 672
vc = sum(1 for k in range(1, 7) for club in combinations(range(6), k) for _ in product(club, club))
assert vc == 672

# general rule n(n+1)2^(n-2)
for n in range(2, 15):
    assert S(n) == n * (n + 1) * 2 ** (n - 2)
print("all checks pass: 28160 (choice D), variant 672")
