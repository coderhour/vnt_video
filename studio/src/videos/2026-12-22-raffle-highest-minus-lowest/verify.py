"""Verify amc_practice_amc10_counting_template:c5-090.
Four different numbers chosen at random from 1..30. Expected largest minus smallest = 93/5 (choice D).
"""
from fractions import Fraction as F
from itertools import combinations, permutations
from math import comb

def exp_range(n, k):
    tot = cnt = 0
    for s in combinations(range(1, n + 1), k):
        tot += s[-1] - s[0]; cnt += 1
    return F(tot, cnt)

# --- main question: brute force over all C(30,4) = 27405 choices
N, K = 30, 4
assert comb(N, K) == 27405
ans = exp_range(N, K)
assert ans == F(93, 5), ans
choices = [F(62, 5), F(87, 5), F(88, 5), F(93, 5), F(124, 5)]
assert choices.index(ans) == 3  # correct_index 3 -> D

# --- Solution 1: five gaps. 26 unchosen numbers in 5 gaps; every gap averages 26/5.
gap_tot = [0] * 5; cnt = 0
for s in combinations(range(1, N + 1), K):
    a, b, c, d = s
    g = [a - 1, b - a - 1, c - b - 1, d - c - 1, N - d]
    assert sum(g) == 26
    assert d - a == g[1] + g[2] + g[3] + 3          # three middle gaps + three steps
    for i in range(5): gap_tot[i] += g[i]
    cnt += 1
for i in range(5): assert F(gap_tot[i], cnt) == F(26, 5)
assert 3 * F(26, 5) == F(78, 5) and F(78, 5) + 3 == F(93, 5)
# one gap list <-> one choice: number of gap lists (5 non-negative numbers summing to 26) = C(30,4)
assert comb(26 + 4, 4) == comb(30, 4)
# shuffling a gap list gives another valid choice (sum still 26) -> no gap is special (checked above numerically)

# --- Solution 2: one unchosen number's view (cards model).
# Shuffle 30 cards, 4 red; red positions = the chosen numbers. A given blue card's place among
# itself + the 4 reds is uniform over 5 spots, so it is strictly inside with chance 3/5.
# Check on the real problem: total over choices of (#unchosen numbers strictly between min and max)
inside_tot = 0
for s in combinations(range(1, N + 1), K):
    inside_tot += (s[-1] - s[0] + 1) - K
assert F(inside_tot, comb(N, K)) == 26 * F(3, 5) == F(78, 5)
# small exact check of the "uniform among 5 spots" claim with distinguishable cards: 4 reds + 1 blue
pos = [0] * 5
for p in permutations(range(5)):   # p[0] = blue card's position among 5 cards
    rank = p[0]
    pos[rank] += 1
assert len(set(pos)) == 1
# and check with actual cards: n=8, 4 reds, labelled blue card 'x'; P(x between min and max red) = 3/5
n = 8; hit = tot = 0
for reds in combinations(range(n), 4):
    rest = [i for i in range(n) if i not in reds]
    for x in rest:   # blue card x placed at each remaining position equally (by symmetry of labels)
        tot += 1; hit += reds[0] < x < reds[-1]
assert F(hit, tot) == F(3, 5)

# --- Expected smallest / largest (for traps)
emin = F(sum(s[0] for s in combinations(range(1, N + 1), K)), comb(N, K))
emax = F(sum(s[-1] for s in combinations(range(1, N + 1), K)), comb(N, K))
assert emin == F(31, 5) and emax == F(124, 5) and emax - emin == F(93, 5)
assert emin == 1 + F(26, 5)

# --- Traps
# A 62/5: two steps of 31/5 instead of three (fencepost: 4 numbers -> 3 steps between smallest and largest)
assert 2 * F(31, 5) == F(62, 5) and 3 * F(31, 5) == F(93, 5) and 4 * F(31, 5) == F(124, 5)
# B 87/5: treating 1..30 as a stick of length 29 cut into 5 equal pieces, taking 3 pieces
assert 3 * F(29, 5) == F(87, 5)
# C 88/5: counting the numbers strictly between smallest and largest (2 chosen + 3 middle gaps)
inside_all = F(sum(s[-1] - s[0] - 1 for s in combinations(range(1, N + 1), K)), comb(N, K))
assert inside_all == F(88, 5) == 2 + F(78, 5)
# E 124/5: the expected largest, smallest not subtracted
assert emax == F(124, 5)
# decimals for screen
assert float(F(93, 5)) == 18.6 and float(F(26, 5)) == 5.2

# --- Small case for screen: 4 from 1..5 (5 choices): ranges 4,4,4,3,3 -> 18/5
r5 = sorted(s[-1] - s[0] for s in combinations(range(1, 6), 4))
assert r5 == [3, 3, 4, 4, 4] and exp_range(5, 4) == F(18, 5)
assert 3 * F(1, 5) + 3 == F(18, 5)   # 1 unchosen number, 5 gaps -> 1/5 each

# --- General formula check
for n in range(4, 16):
    for k in range(2, min(n, 6) + 1):
        assert exp_range(n, k) == F((k - 1) * (n + 1), k + 1)

# --- Variant: three numbers from 1..20 -> 17 unchosen, 4 gaps of 17/4, two middle gaps + 2 steps = 21/2
v = exp_range(20, 3)
assert v == F(21, 2), v
assert 2 * F(17, 4) + 2 == F(21, 2)
assert F(17, 2) == 2 * F(17, 4)
# --- on-screen examples
def gaps(pick, n=30):
    a = sorted(pick); g = [a[0] - 1] + [a[i + 1] - a[i] - 1 for i in range(len(a) - 1)] + [n - a[-1]]
    return g
def pick_from(g):
    out = []; x = 0
    for gi in g[:-1]:
        x += gi + 1; out.append(x)
    return out
assert gaps([4, 9, 17, 26]) == [3, 4, 7, 8, 4] and 26 - 4 == 22 == 4 + 7 + 8 + 3
assert pick_from([8, 4, 3, 4, 7]) == [9, 14, 18, 23]           # shuffled list -> another pick
assert pick_from([4, 3, 7, 8, 4]) == [5, 9, 17, 26]            # first two gaps swapped
assert len(range(5, 26)) == 21                                  # strictly between 4 and 26
assert F(29, 5) * 5 == 29
print("all checks pass:", ans, "variant:", v)
