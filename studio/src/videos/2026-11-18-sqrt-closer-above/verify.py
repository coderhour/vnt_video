"""Verify 2026-11-18-sqrt-closer-above (amc_practice_amc8_arithmetic_template:c1-687).

For how many whole numbers n from 1 to 400 is sqrt(n) not a whole number and closer to the
whole number just above it than to the one just below it?
Choices: 180, 189, 190, 200, 210 (correct_index 2 -> 190).
All comparisons are exact (integers / Fractions), no floating point.
"""
from fractions import Fraction as F
from math import isqrt

CHOICES = [180, 189, 190, 200, 210]
CORRECT_INDEX = 2


def is_square(n):
    return isqrt(n) ** 2 == n


def closer_above(n):
    """sqrt(n) not whole and closer to ceil than floor. sqrt(n) > k + 1/2  <=>  n > (k + 1/2)^2."""
    if is_square(n):
        return False
    k = isqrt(n)
    return F(n) > (F(k) + F(1, 2)) ** 2


def closer_below(n):
    if is_square(n):
        return False
    k = isqrt(n)
    return F(n) < (F(k) + F(1, 2)) ** 2


def tie(n):
    k = isqrt(n)
    return not is_square(n) and F(n) == (F(k) + F(1, 2)) ** 2


# --- the question: brute force ---
hits = [n for n in range(1, 401) if closer_above(n)]
ans = len(hits)
assert ans == 190 and CHOICES[CORRECT_INDEX] == ans, ans
assert not any(tie(n) for n in range(1, 2000))          # no whole number is ever a tie
print("answer:", ans, "-> choice", "ABCDE"[CORRECT_INDEX])

# --- Solution 1: blocks ---
# block 1 (between 1 and 4): 2, 3; halfway 1 1/2, squared 2 1/4; only 3 is closer to 2
assert (F(3, 2)) ** 2 == F(9, 4)
assert [n for n in (2, 3) if closer_above(n)] == [3]
assert [n for n in (2, 3) if closer_below(n)] == [2]
# block 2 (between 4 and 9): 5..8; halfway 2 1/2, squared 6 1/4; 7, 8 closer to 3
assert (F(5, 2)) ** 2 == F(25, 4)
assert [n for n in range(5, 9) if closer_above(n)] == [7, 8]
# block 3 (between 9 and 16): 16 = 9 + 3 + 3 + 1; halfway 3 1/2: 9 + 2*(3*1/2) + 1/4 = 12 1/4
assert 9 + 3 + 3 + 1 == 16 and list(range(10, 16)) == [10, 11, 12, 13, 14, 15]
assert 3 * F(1, 2) == F(3, 2) and 9 + 2 * F(3, 2) + F(1, 4) == F(49, 4) == (F(7, 2)) ** 2
assert [n for n in range(10, 16) if closer_below(n)] == [10, 11, 12]
assert [n for n in range(10, 16) if closer_above(n)] == [13, 14, 15]
# general: block after k^2 holds 2k numbers; halfway square k^2 + k + 1/4; top group = k numbers
for k in range(1, 200):
    block = list(range(k * k + 1, (k + 1) ** 2))
    assert len(block) == 2 * k
    assert (F(k) + F(1, 2)) ** 2 == k * k + k + F(1, 4)
    top = [n for n in block if closer_above(n)]
    bot = [n for n in block if closer_below(n)]
    assert top == block[k:] and bot == block[:k] and len(top) == len(bot) == k
# where to stop: 19^2 = 361, 20^2 = 400 (the last number); last block 362..399 gives 19
assert 19 ** 2 == 361 and 20 ** 2 == 400
assert len([n for n in range(362, 400) if closer_above(n)]) == 19
per_block = [len([n for n in range(k * k + 1, (k + 1) ** 2) if closer_above(n)]) for k in range(1, 20)]
assert per_block == list(range(1, 20))
# pairing: 1+19, 2+18, ...: nine pairs of 20, plus the middle 10
assert [a + b for a, b in zip(range(1, 10), range(19, 10, -1))] == [20] * 9
assert 9 * 20 == 180 and 180 + 10 == 190 == sum(range(1, 20))
print("solution 1: blocks", per_block[:3], "...", per_block[-1], "-> 9 x 20 + 10 =", 9 * 20 + 10)

# --- Solution 2: half and half ---
squares = [n for n in range(1, 401) if is_square(n)]
assert squares == [k * k for k in range(1, 21)] and len(squares) == 20
non_sq = 400 - 20
assert non_sq == 380 and non_sq // 2 == 190
assert len([n for n in range(1, 401) if closer_below(n)]) == 190   # exact even split
# halfway square always "ends in a quarter": k^2 + k + 1/4 is never whole
assert all(((F(k) + F(1, 2)) ** 2).denominator == 4 for k in range(1, 1000))
print("solution 2: (400 - 20) / 2 =", non_sq // 2)

# --- traps ---
# E 210: add 1 up to 20; block 20 (after 400) = 401..440, its top group 421..440 is past 400
assert sum(range(1, 21)) == 210
blk20 = list(range(401, 441))
assert [n for n in blk20 if closer_above(n)] == list(range(421, 441)) and len(range(421, 441)) == 20
assert 210 - 190 == 20
# D 200: half of all 400 numbers, squares not removed
assert 400 // 2 == 200
# A 180: halve 400, THEN take away the 20 squares
assert 400 // 2 - 20 == 180
# B 189: skip the first block, add 2 up to 19
assert sum(range(2, 20)) == 189
assert closer_above(3) and F(3) > F(9, 4)        # 3 is past 2 1/4, so it counts
for v in (180, 189, 200, 210):
    assert v in CHOICES and v != ans
print("traps: E", sum(range(1, 21)), "D", 400 // 2, "A", 400 // 2 - 20, "B", sum(range(2, 20)))

# --- variant: 1 to 144, closer to the whole number just BELOW ---
v_brute = len([n for n in range(1, 145) if closer_below(n)])
assert 12 ** 2 == 144
v_sq = len([n for n in range(1, 145) if is_square(n)])
assert v_sq == 12 and 144 - 12 == 132 and 132 // 2 == 66
assert 11 ** 2 == 121 and sum(range(1, 12)) == 66
assert [a + b for a, b in zip(range(1, 6), range(11, 6, -1))] == [12] * 5 and 5 * 12 + 6 == 66
assert v_brute == 66
# make sure 66 isn't one of the main question's choices (no confusion)
assert 66 not in CHOICES
print("variant (1..144, closer below):", v_brute)
print("all checks passed")
