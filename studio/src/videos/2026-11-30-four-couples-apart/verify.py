"""Verify 2026-11-30-four-couples-apart (amc_practice_amc10_mock_test_template:c1-183).

Four couples sit in a row of 8 chairs in random order. P(no couple adjacent)?
Choices: 1/3, 12/35, 3/7, 16/35, 1/2; correct_index 1 (12/35).
"""
from fractions import Fraction as F
from itertools import permutations
from math import comb, factorial as fact

CHOICES = [F(1, 3), F(12, 35), F(3, 7), F(16, 35), F(1, 2)]
CORRECT_INDEX = 1


def brute_people(n_couples):
    """Brute force over all orders of 2n labelled people; person p is in couple p // 2."""
    n = 2 * n_couples
    good = sum(1 for p in permutations(range(n))
               if all(p[i] // 2 != p[i + 1] // 2 for i in range(n - 1)))
    return good, fact(n)


def brute_words(n_couples):
    """Distinct words with each of n letters twice; count those with no equal neighbours."""
    letters = sorted([c for c in range(n_couples) for _ in range(2)])
    words = set(permutations(letters))
    good = sum(1 for w in words if all(w[i] != w[i + 1] for i in range(len(w) - 1)))
    return good, len(words)


# ---- main question: brute force ----
good, total = brute_people(4)
assert total == 40320
assert good == 13824
p = F(good, total)
assert p == F(12, 35)
assert CHOICES.index(p) == CORRECT_INDEX

# hook: each couple sits together with probability 1/4 (7 neighbour chair-pairs of 28) ...
assert F(7, comb(8, 2)) == F(1, 4)
together_A = sum(1 for q in permutations(range(8)) if abs(q.index(0) - q.index(1)) == 1)
assert F(together_A, total) == F(1, 4)
# ... four quarters make one, yet "often" no couple sits together (12/35 > 1/3)
assert 4 * F(1, 4) == 1 and p > F(1, 3)

# ---- Solution 1: glue couples into blocks (people) ----
terms = [comb(4, k) * 2 ** k * fact(8 - k) for k in range(5)]
assert terms == [40320, 40320, 17280, 3840, 384]
assert fact(7) == 5040 and 2 * fact(7) == 10080 and 4 * 10080 == 40320
assert fact(6) == 720 and 720 * 2 * 2 == 2880 and comb(4, 2) == 6 and 6 * 2880 == 17280
assert fact(5) == 120 and 120 * 8 == 960 and 4 * 960 == 3840
assert fact(4) == 24 and 24 * 16 == 384
ie = sum((-1) ** k * t for k, t in enumerate(terms))
assert ie == 13824 == good
assert 13824 % 576 == 0 and 40320 % 576 == 0
assert (13824 // 576, 40320 // 576) == (24, 70) and F(24, 70) == F(12, 35)

# inclusion-exclusion bookkeeping: a seating with exactly j couples together is counted
# sum_{k<=m} (-1)^k C(j,k) times after stopping at step m
def net(j, m):
    return sum((-1) ** k * comb(j, k) for k in range(m + 1))
assert net(2, 1) == -1          # two couples together: subtracted twice -> add back
assert net(3, 2) == 1           # after adding pairs, a 3-couple seating still counts as good
assert 1 - 3 + 3 == 1           # subtracted 3 times, added back 3 times
assert net(4, 3) == -1          # skip the last step: all-four seatings knocked out once too often
assert all(net(j, 4) == 0 for j in range(1, 5))

# ---- Solution 2: letters A A B B C C D D ----
wgood, wtotal = brute_words(4)
assert wtotal == fact(8) // 2 ** 4 == 2520
assert wgood == 864 and wgood * 16 == good       # each word = 16 seatings
wterms = [comb(4, k) * fact(8 - k) // 2 ** (4 - k) for k in range(5)]
assert [fact(8 - k) // 2 ** (4 - k) for k in range(5)] == [2520, 630, 180, 60, 24]
assert wterms == [2520, 2520, 1080, 240, 24]
assert sum((-1) ** k * t for k, t in enumerate(wterms)) == 864
assert F(864, 2520) == F(12, 35)

# ---- traps: running total of the probability terms ----
pt = [F(t, total) for t in terms]
assert pt == [1, 1, F(3, 7), F(2, 21), F(1, 105)]
running = [sum((-1) ** k * pt[k] for k in range(m + 1)) for m in range(5)]
assert running == [1, 0, F(3, 7), F(1, 3), F(12, 35)]
# 3/7 (stop after pairs) and 1/3 (skip last step) are trap choices
assert running[2] == CHOICES[2] and running[3] == CHOICES[0]
# stopping after an add step over-counts (Bonferroni): 3/7 is an upper bound,
# so 16/35 and 1/2, both above 3/7, are too big
assert running[2] >= p
assert F(16, 35) > F(3, 7) and F(1, 2) > F(3, 7)
# zero after the singles step is impossible: good orders exist
assert running[1] == 0 and good > 0

# ---- Variant: three couples, six chairs ----
vgood, vtotal = brute_people(3)
assert (vgood, vtotal) == (240, 720) and F(vgood, vtotal) == F(1, 3)
vw_good, vw_total = brute_words(3)
assert (vw_good, vw_total) == (30, 90)
assert fact(6) // 8 == 90
assert fact(5) // 4 == 30 and 3 * 30 == 90          # one glued: 30 words, x3 = whole set again
assert fact(4) // 2 == 12 and 3 * 12 == 36          # two glued
assert fact(3) == 6                                  # all three glued
assert 90 - 90 + 36 - 6 == 30 and F(30, 90) == F(1, 3)
# people version agrees
assert 720 - 3 * 2 * 120 + 3 * 4 * 24 - 8 * 6 == 240

print("all checks passed: answer 12/35, variant 1/3")
