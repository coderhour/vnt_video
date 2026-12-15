"""Checks for 2026-12-15-six-card-stop-game (amc_practice_amc10_counting_template:c3-009).

Six cards 1..6 shuffled; turn up to 3 cards, stop on card 1 or 2 by keeping it, card 3 is forced.
Best expected score = 197/40 (choice D). Variant: five cards 1..5, same game -> 17/4.
"""
from fractions import Fraction as F
from itertools import permutations


def best(deck, turns):
    """Optimal expected score (exact) by working backwards."""
    tot = F(0)
    for c in deck:
        rest = [d for d in deck if d != c]
        tot += F(c) if turns == 1 else max(F(c), best(rest, turns - 1))
    return tot / len(deck)


def play(deck, keep1, keep2):
    """Exact expected score of a fixed plan, over every ordered deal of the first three cards."""
    deals = list(permutations(deck, 3))
    return sum(F(a) if keep1(a) else (F(b) if keep2(a, b) else F(c)) for a, b, c in deals) / len(deals), len(deals)


CHOICES = [F(19, 4), F(97, 20), F(49, 10), F(197, 40), F(201, 40)]
CORRECT_INDEX = 3
D6 = [1, 2, 3, 4, 5, 6]

# ---- main answer (brute force over plans AND backwards induction agree)
ans = best(D6, 3)
assert ans == F(197, 40) == CHOICES[CORRECT_INDEX]
plan, n = play(D6, lambda a: a >= 5, lambda a, b: b >= 4)
assert n == 120 and plan == ans
# no threshold plan beats it (and the backwards value is the true max over all plans)
for t1 in range(1, 8):
    for t2 in range(1, 8):
        assert play(D6, lambda a: a >= t1, lambda a, b: b >= t2)[0] <= ans

# ---- Solution 1, second-card rule: keep y iff y >= average of the 4 cards left = (21-x-y)/4
assert sum(D6) == 21
for y in D6:
    sums = [21 - x - y for x in D6 if x != y]
    if y >= 4:   # keeping never loses: best case leftovers average at most y
        assert max(sums) / F(4) <= y
    else:        # tossing never loses
        assert min(sums) / F(4) >= y
# y = 4: best case leftovers 2,3,5,6 -> 16 -> average 4 ; y = 3: worst case 1,2,4,5 -> 12 -> average 3
assert max(21 - x - 4 for x in D6 if x != 4) == 16 == 2 + 3 + 5 + 6
assert min(21 - x - 3 for x in D6 if x != 3) == 12 == 1 + 2 + 4 + 5

# ---- Solution 1, first card: value of tossing x (with the second-card rule)
def after_toss(x):
    rest = [d for d in D6 if d != x]
    return sum(F(y) if y >= 4 else F(21 - x - y, 4) for y in rest) / 5

for x in D6:
    rest = [d for d in D6 if d != x]
    assert after_toss(x) == best(rest, 2)
V = {x: after_toss(x) for x in D6}
assert V[4] == F(89, 20) and (F(6) + 5 + F(16, 4) + F(15, 4) + F(14, 4)) / 5 == F(89, 20)
assert F(16, 4) == 4 and V[4] > 4 == F(80, 20)                     # toss the four
assert V[5] == F(82, 20) < 5                                       # keep the five
assert V[6] < 6
assert (V[1], V[2], V[3]) == (F(95, 20), F(94, 20), F(93, 20))     # toss 1, 2, 3
assert all(V[x] > x for x in (1, 2, 3))
tops = 120 + 100 + 89 + 95 + 94 + 93
assert tops == 591 and (F(6) + 5 + V[4] + V[1] + V[2] + V[3]) / 6 == F(591, 120) == F(197, 40)
assert 591 % 3 == 0 and 120 % 3 == 0 and 591 // 3 == 197 and 120 // 3 == 40

# ---- Solution 2: points over all 120 deals (6*5*4), each first card starts 20, each (x,y) starts 4
assert 6 * 5 * 4 == 120
def row_points_toss(x):
    return sum(4 * y if y >= 4 else 21 - x - y for y in D6 if y != x)
assert 20 * 6 == 120 and 20 * 5 == 100 and 20 * 4 == 80
assert [4 * 6, 4 * 5, 21 - 4 - 1, 21 - 4 - 2, 21 - 4 - 3] == [24, 20, 16, 15, 14]
assert row_points_toss(4) == 89 > 80
assert [row_points_toss(x) for x in (1, 2, 3)] == [95, 94, 93]
assert row_points_toss(5) == 82 < 100
# the deal-by-deal total really is 591
total = sum(a if a >= 5 else (b if b >= 4 else c) for a, b, c in permutations(D6, 3))
assert total == 591

# ---- Traps
# B: keep the four on the first card -> 80 instead of 89 points
assert play(D6, lambda a: a >= 4, lambda a, b: b >= 4)[0] == F(591 - 9, 120) == F(582, 120) == F(97, 20) == CHOICES[1]
# C: also toss a four on the second card -> 3 points lost (x=2: 16 vs 15, x=3: 16 vs 14, x=1: tie)
assert play(D6, lambda a: a >= 5, lambda a, b: b >= 5)[0] == F(588, 120) == F(49, 10) == CHOICES[2]
assert (16 - 15) + (16 - 14) + (16 - 16) == 3
# A: "what you'd get if" every later card is treated as a fresh-deck average of 7/2
def fresh_model():
    tot = F(0)
    for x in D6:
        vx = sum(max(F(y), F(7, 2)) for y in D6 if y != x) / 5
        tot += max(F(x), vx)
    return tot / 6
assert fresh_model() == F(19, 4) == CHOICES[0]
# E: above the best possible
assert CHOICES[4] > ans
assert sorted(CHOICES) == CHOICES

# ---- Variant: five cards 1..5, same game -> 17/4, and here you KEEP a first-card four
D5 = [1, 2, 3, 4, 5]
var = best(D5, 3)
assert var == F(17, 4)
assert 5 * 4 * 3 == 60 and sum(D5) == 15
def row5_toss(x):  # 12 deals per first card, 3 per (x, y); keep y iff 3y >= points of the 3 leftovers
    return sum(max(3 * y, 15 - x - y) for y in D5 if y != x)
rows = {x: row5_toss(x) for x in D5}
assert (rows[1], rows[2], rows[3]) == (50, 49, 48)
assert rows[3] > 12 * 3                       # toss a three (48 > 36)
assert rows[4] == 43 < 48 == 12 * 4           # KEEP a four
assert rows[5] < 60
assert 50 + 49 + 48 + 48 + 60 == 255 and F(255, 60) == F(17, 4) == var
assert sum(a if a >= 4 else (b if (b >= 4 or (b == 3 and a == 4)) else c) for a, b, c in permutations(D5, 3)) == 255
print("all checks pass: answer 197/40 (D), variant 17/4")
