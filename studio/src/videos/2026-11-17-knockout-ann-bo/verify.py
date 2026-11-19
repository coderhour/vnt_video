"""Verify c1-352: 8 players (incl. Ann, Bo) split at random into two groups of 4; each group plays a
knockout; the two group winners play the final; every game is 50-50.
P(Ann and Bo play each other in the final) = 1/28 (choice C).
Also checks both solutions, every trap and the variant (16 players, two groups of 8 -> 1/120)."""
from fractions import Fraction as F
from itertools import permutations, product
from math import comb
import random

choices = [F(1, 64), F(1, 56), F(1, 28), F(1, 16), F(1, 7)]
correct_index = 2


def knockout(players, bits):
    """Fixed bracket on the seat order; bits[i] picks the winner of game i (0 = left)."""
    it = iter(bits)
    rnd = list(players)
    while len(rnd) > 1:
        rnd = [rnd[i + next(it)] for i in range(0, len(rnd), 2)]
    return rnd[0]


def brute8():
    """Every seating of the 8 players (seats 0-3 = group 1, 4-7 = group 2; random seating = random
    split AND random bracket) x every outcome of the 6 group games. Ann = 0, Bo = 1."""
    total = good = ann_final = diff = 0
    for seats in permutations(range(8)):
        g1, g2 = seats[:4], seats[4:]
        if (0 in g1) != (1 in g1):
            diff += 1
        for bits in product((0, 1), repeat=6):
            w1, w2 = knockout(g1, bits[:3]), knockout(g2, bits[3:])
            total += 1
            good += {w1, w2} == {0, 1}
            ann_final += 0 in (w1, w2)
    return F(good, total), F(ann_final, total), F(diff, 40320)


ans, p_ann_final, p_diff = brute8()
print("brute force: P(final is Ann v Bo) =", ans, " P(Ann in final) =", p_ann_final, " P(diff groups) =", p_diff)
assert ans == F(1, 28) == choices[correct_index]

# Solution 1: stages
# Stage 1: Ann sits first; 7 seats left, 3 in her group, 4 in the other -> 4/7
assert p_diff == F(4, 7) == F(4, 3 + 4)
# Stage 2/3: a group winner wins 2 games -> 1/2 x 1/2 = 1/4 (check by enumerating one group)
wins = sum(knockout((0, 1, 2, 3), b) == 0 for b in product((0, 1), repeat=3))
assert F(wins, 8) == F(1, 2) * F(1, 2) == F(1, 4)
assert 4 * 1 * 1 == 4 and 7 * 4 * 4 == 112 and F(4, 112) == F(1, 28)
assert F(4, 7) * F(1, 4) * F(1, 4) == ans
# "Once every 28 tournaments on average" = 1/28

# Solution 2: every final pair equally likely (symmetry)
assert 8 * 7 == 56 and 56 // 2 == 28 == comb(8, 2)
assert F(1, comb(8, 2)) == ans
# check line: 2 of the 8 reach the final -> each player's chance 2/8 = 1/4 (= Ann's two wins)
assert p_ann_final == F(2, 8) == F(1, 4)
# every unordered pair really is equally likely (full distribution)
from collections import Counter
cnt = Counter()
for seats in permutations(range(8)):
    for bits in product((0, 1), repeat=6):
        cnt[frozenset((knockout(seats[:4], bits[:3]), knockout(seats[4:], bits[3:])))] += 1
assert len(cnt) == 28 and len(set(cnt.values())) == 1

# Traps
# A 1/64: each needs three wins (1/2 three times = 1/8), 1/8 x 1/8
assert F(1, 2) ** 3 == F(1, 8) and F(1, 8) * F(1, 8) == choices[0]
# B 1/56: ordered pairs 8 x 7 = 56, forgot to divide by 2
assert F(1, 8 * 7) == choices[1]
# D 1/16: only the two group wins, forgot the 4/7 (bank's note)
assert F(1, 4) * F(1, 4) == choices[3]
# E 1/7: Ann sure to reach the final; 4/7 x Bo's 1/4
assert F(4, 7) * F(1, 4) == choices[4]
# none of the traps equals the answer
assert len(set(choices)) == 5

# Variant: 16 players, two groups of 8, knockouts (3 rounds: 8->4->2->1), final.
assert 15 == 7 + 8                       # after Ann sits: 7 seats in her group, 8 in the other
w8 = sum(knockout(tuple(range(8)), b) == 0 for b in product((0, 1), repeat=7))
assert F(w8, 128) == F(1, 2) ** 3 == F(1, 8)
# exact: Ann/Bo seats (a, b) uniform over 16 x 15; group games independent between groups;
# P(seat s wins its group) from full enumeration of one group's 7 games
p_seat = [F(sum(knockout(tuple(range(8)), b) == s for b in product((0, 1), repeat=7)), 128) for s in range(8)]
assert all(p == F(1, 8) for p in p_seat)
var = sum(F(1, 16 * 15) * p_seat[a % 8] * p_seat[b % 8]
          for a in range(16) for b in range(16) if a != b and (a < 8) != (b < 8))
assert var == F(8, 15) * F(1, 8) * F(1, 8) == F(1, 120)
assert 15 * 8 == 120 and F(8, 15 * 8 * 8) == F(1, 120)
assert 16 * 15 // 2 == 120 == comb(16, 2)
# Monte Carlo sanity for the variant
rng = random.Random(352)
N, hit = 400_000, 0
for _ in range(N):
    seats = list(range(16)); rng.shuffle(seats)
    w1 = knockout(seats[:8], [rng.randrange(2) for _ in range(7)])
    w2 = knockout(seats[8:], [rng.randrange(2) for _ in range(7)])
    hit += {w1, w2} == {0, 1}
print("variant exact =", var, " Monte Carlo ~", round(hit / N, 5), "vs", round(1 / 120, 5))
assert abs(hit / N - 1 / 120) < 0.001

print("all checks pass: answer 1/28 (choice C); variant 1/120")
