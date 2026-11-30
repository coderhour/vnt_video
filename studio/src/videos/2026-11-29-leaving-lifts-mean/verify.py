"""Verify amc_practice_amc8_mock_test_template:c2-665 (mean 20; +50 -> mean +2; remove x -> mean +1)."""
from fractions import Fraction as F

CHOICES = [6, 7, 14, 19, 21]
CORRECT_INDEX = 1

# --- brute force: every list length n, every candidate x ---
sols = []
for n in range(2, 1000):
    total = 20 * n
    if F(total + 50, n + 1) != 22:
        continue
    for x in range(-1000, 1001):
        if F(total - x, n - 1) == 21:
            sols.append((n, total, x))
assert sols == [(14, 280, 7)], sols
n, total, x = sols[0]
assert CHOICES[CORRECT_INDEX] == x == 7

# a concrete list that works: 7 and thirteen 21s
lst = [7] + [21] * 13
assert len(lst) == 14 and F(sum(lst), 14) == 20
assert F(sum(lst) + 50, 15) == 22
assert F(sum(lst) - 7, 13) == 21

# --- solution 1 numbers, as spoken ---
assert 20 * n + 50 == 22 * (n + 1)          # "twenty n plus fifty equals twenty-two n plus twenty-two"
assert 50 - 22 == 28 and 22 * n - 20 * n == 2 * n and 28 == 2 * n  # "Twenty-eight equals two n"
assert n == 14 and 20 * 14 == 280
assert 13 * 21 == 273 and 20 + 1 == 21 and n - 1 == 13
assert 280 - 273 == 7

# --- solution 2 (share out), as spoken ---
assert 50 - 22 == 28 and 28 // 2 == 14 and 28 % 2 == 0   # keeps 22, hands 2 to each old number
assert 50 == 22 + 2 * 14
assert 13 * 1 == 13 and 20 - 13 == 7                     # 13 extra; x sat 13 below the mean

# --- traps, as spoken ---
# 21: the new mean
assert 20 + 1 == 21
# 19: "one below the mean"; removing 19 lifts the mean by one over thirteen, not one
assert 20 - 1 == 19
assert F(280 - 19, 13) - 20 == F(1, 13)
# 14: how many numbers in the list
assert n == 14
# 6: share the lift with all fourteen numbers: twenty minus fourteen
assert 20 - 14 == 6
assert F(280 - 6, 13) != 21
# no wrong choice works
for c in CHOICES:
    assert (F(280 - c, 13) == 21) == (c == 7)

# --- variant: mean 25, add 49 -> mean up 3; remove one -> mean up 2 ---
vs = []
for m in range(2, 1000):
    t = 25 * m
    if F(t + 49, m + 1) != 28:
        continue
    for y in range(-1000, 1001):
        if F(t - y, m - 1) == 27:
            vs.append((m, t, y))
assert vs == [(7, 175, 13)], vs
assert 49 - 28 == 21 and 21 // 3 == 7 and 7 * 25 == 175     # spoken
assert 6 * 2 == 12 and 25 - 12 == 13                         # spoken
assert 6 * 27 == 162 and 175 - 162 == 13                     # spoken check
assert 25 + 3 == 28 and 25 + 2 == 27

# --- pre-pause figure: the hidden-list card row must not count to a choice or n ---
INTRO_VISIBLE_CARDS = 5   # 4 cards, "...", 1 card
assert INTRO_VISIBLE_CARDS not in CHOICES + [n, 13]

print("OK: x = 7 (choice B), n = 14, total 280; variant = 13")
