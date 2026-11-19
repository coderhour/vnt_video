"""Verify 2026-11-18-same-remainder-5-7-9 (amc_practice_amc8_number_theory_template:c1-594).

How many whole numbers from 1 to 999 leave the same remainder when divided by 5, by 7 and by 9,
where that remainder is not 0?  Choices: 4, 12, 15, 16, 19; correct_index 3 (16).
"""
from math import lcm

CHOICES = [4, 12, 15, 16, 19]
CORRECT_INDEX = 3


def same_rem(n, ds):
    rs = {n % d for d in ds}
    return len(rs) == 1


def hits(N, ds, allow_zero=False):
    return [n for n in range(1, N + 1) if same_rem(n, ds) and (allow_zero or n % ds[0] != 0)]


# --- answer (brute force)
H = hits(999, (5, 7, 9))
assert len(H) == 16 and CHOICES[CORRECT_INDEX] == 16, H
by_r = {r: [n for n in H if n % 5 == r] for r in range(5)}
assert by_r[0] == []
assert by_r[1] == [1, 316, 631, 946]
assert by_r[2] == [2, 317, 632, 947]
assert by_r[3] == [3, 318, 633, 948]
assert by_r[4] == [4, 319, 634, 949]
assert 1261 > 999 and 946 + 315 == 1261

# --- sol1-left: remainders by 5 are 0..4; nonzero -> 1..4
assert sorted({n % 5 for n in range(100)}) == [0, 1, 2, 3, 4]

# --- sol1-list: leftover-one list by nines, test with sevens
nines = [1 + 9 * k for k in range(8)]
assert nines[:4] == [1, 10, 19, 28]
assert [n % 7 for n in nines] == [1, 3, 5, 0, 2, 4, 6, 1]   # first hit after 1 is 64
assert nines[-1] == 64 == 63 + 1 and 63 == 7 * 9
step63 = [1 + 63 * k for k in range(6)]
assert step63 == [1, 64, 127, 190, 253, 316]
assert all(n % 7 == 1 and n % 9 == 1 for n in step63)
assert [n % 5 for n in step63] == [1, 4, 2, 0, 3, 1]
assert 316 == 315 + 1 and 315 == 5 * 63

# --- sol2: take away the leftover -> common multiple of 5, 7, 9
assert lcm(5, 7, 9) == 315 == 5 * 7 * 9 and 9 == 3 * 3
assert [315 * k for k in range(4)] == [0, 315, 630, 945] and 1260 > 999
assert 945 + 4 == 949 <= 999
assert all(r < 5 < 7 < 9 for r in range(1, 5))
assert 4 * 4 == 16

# --- traps
assert len(range(1, 5)) == 4                                 # A: leftovers only
assert 999 // 315 == 3 and 999 / 315 > 3 and 4 * 3 == 12     # B: "three and a bit" -> 3 each
Z = hits(999, (5, 7, 9), allow_zero=True)
assert len(Z) == 19 and [n for n in Z if n % 5 == 0] == [315, 630, 945] and 16 + 3 == 19  # E
# C: both mistakes at once: allow zero AND count three per leftover (lists start at the leftover, tiny numbers 1..4 skipped) -> 5 x 3
C = [n for n in Z if n > 4]
assert len(C) == 15 == 5 * 3 and all(len([n for n in C if n % 5 == r]) == 3 for r in range(5))
assert 1 // 5 == 0 and 1 % 5 == 1                            # "1 / 5 = 0, leftover 1"

# --- variant: 1..500, divisors 3, 4, 5
V = hits(500, (3, 4, 5))
assert lcm(3, 4, 5) == 60 == 3 * 4 * 5
assert sorted({n % 3 for n in V}) == [1, 2]
assert [n for n in V if n % 3 == 1] == [1 + 60 * k for k in range(9)]
assert [1 + 60 * k for k in range(3)] == [1, 61, 121] and 1 + 60 * 9 == 541
assert 8 * 60 == 480 and 481 <= 500 < 541
assert [n for n in V if n % 3 == 2][-1] == 482
assert len(V) == 18 == 9 + 9

print("all checks pass: answer 16 (D); traps 4, 12, 15, 19; variant 18")
