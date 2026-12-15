"""Verify amc_practice_amc8_counting_template:c1-994 (Ann and Ben, same number of reds).

Brute force over labelled marbles; every number the narration states is checked here.
Run: python3 studio/src/videos/2026-12-14-matching-red-counts/verify.py
"""
from fractions import Fraction as F
from itertools import combinations
from math import comb

CHOICES = [F(1, 3), F(9, 25), F(2, 5), F(1, 2), F(3, 5)]
CORRECT_INDEX = 2


def draws(reds, blues, a=2, b=2):
    """All equally likely (Ann pair, Ben pair) outcomes with labelled marbles."""
    bag = ["R"] * reds + ["B"] * blues
    idx = range(len(bag))
    for ann in combinations(idx, a):
        rest = [i for i in idx if i not in ann]
        for ben in combinations(rest, b):
            yield [bag[i] for i in ann], [bag[i] for i in ben], [bag[i] for i in rest if i not in ben]


def match_prob(reds, blues):
    total = good = 0
    by_case = {}
    for ann, ben, _ in draws(reds, blues):
        total += 1
        k = ann.count("R")
        by_case.setdefault(k, [0, 0])
        by_case[k][0] += 1
        if ben.count("R") == k:
            good += 1
            by_case[k][1] += 1
    return F(good, total), total, good, by_case


# ---------- main question ----------
p, total, good, cases = match_prob(3, 3)
assert p == F(2, 5) == CHOICES[CORRECT_INDEX], p
assert total == 90 and good == 36
# sol1-count: 15 Ann pairs, 6 Ben pairs, 90 ways
assert comb(6, 2) == 6 * 5 // 2 == 15 and comb(4, 2) == 4 * 3 // 2 == 6 and 15 * 6 == 90
# sol1-split: Ann's 0/1/2 red cases (per Ann-pair counts: 3, 9, 3 pairs) and Ben's matching pairs (0, 4, 0)
assert {k: v[0] // 6 for k, v in cases.items()} == {0: 3, 1: 9, 2: 3}
assert {k: v[1] for k, v in cases.items()} == {0: 0, 1: 36, 2: 0}
assert comb(3, 2) == 3 and 3 * 3 == 9 and 2 * 2 == 4 and 9 * 4 == 36
# after Ann's two blues: 3 red, 1 blue left -> Ben can't draw two blues
assert comb(1, 2) == 0
# after Ann's two reds: 1 red left -> Ben can't draw two reds
assert comb(1, 2) == 0
# 36/90: both divide by 18
assert 36 % 18 == 0 and 90 % 18 == 0 and F(36, 90) == F(2, 5)

# sol2: same counts -> leftover 2 marbles hold 3 - 2k reds; only k = 1 fits, and then every pair is mixed
for k in range(3):
    left = 3 - 2 * k
    assert (0 <= left <= 2) == (k == 1)
for ann, ben, rest in draws(3, 3):
    if ann.count("R") == ben.count("R"):
        assert ann.count("R") == ben.count("R") == rest.count("R") == 1
# partner trick: Ann 3/5, Ben (2 red 2 blue) 2/3, product 2/5
ann_mixed = F(sum(1 for a, _, _ in draws(3, 3) if a.count("R") == 1), 90)
assert ann_mixed == F(3, 5)
assert F(3, 5) * F(2, 3) == F(2, 5)
# Ben's chance of one red, given Ann's mixed pair (2 red 2 blue left): 4 of 6 pairs = 2/3
assert F(2 * 2, comb(4, 2)) == F(2, 3)

# ---------- traps (as spoken) ----------
# E: 3/5 = only Ann's chance of one red
assert CHOICES[4] == ann_mixed
# B: 9/25 = 3/5 x 3/5; and the surprise: Ben ALONE has a 3/5 chance of exactly one red
assert CHOICES[1] == F(3, 5) * F(3, 5)
ben_one = F(sum(1 for _, b, _ in draws(3, 3) if b.count("R") == 1), 90)
assert ben_one == F(3, 5), ben_one
# intro claim: Ann first, Ben second, both have the same chance of exactly one red
assert ann_mixed == ben_one
# A: list 0/1/2 reds for each kid -> 9 combos, 3 match -> 1/3 (treating them as equally likely)
combos = [(a, b) for a in range(3) for b in range(3)]
assert len(combos) == 9 and sum(a == b for a, b in combos) == 3 and F(3, 9) == CHOICES[0]
# ... and two of the matching combos (0,0) and (2,2) can't happen
assert cases[0][1] == 0 and cases[2][1] == 0
# D: "match or not, fifty fifty" -> 1/2; a mismatch is actually more likely (3/5 > 1/2)
assert CHOICES[3] == F(1, 2) and 1 - p == F(3, 5) and 1 - p > p

# ---------- variant: 3 red, 4 blue, Ann 2, Ben 2 of the 5 left ----------
vp, vtotal, vgood, vcases = match_prob(3, 4)
assert vp == F(13, 35), vp
assert comb(7, 2) == 21 and comb(5, 2) == 10
# two reds each impossible (one red left)
assert vcases[2][1] == 0
# no reds each: Ann 6 of 21 = 2/7; Ben needs both of the two blues left: 1 of 10; together 1/35
assert comb(4, 2) == 6 and F(6, 21) == F(2, 7)
assert comb(2, 2) == 1 and F(2, 7) * F(1, 10) == F(1, 35)
assert F(vcases[0][1], vtotal) == F(1, 35)
# one red each: Ann 3 x 4 = 12 of 21 = 4/7; Ben (2 red 3 blue) 6 of 10 mixed = 3/5; together 12/35
assert 3 * 4 == 12 and F(12, 21) == F(4, 7)
assert 2 * 3 == 6 and F(6, 10) == F(3, 5) and F(4, 7) * F(3, 5) == F(12, 35)
assert F(vcases[1][1], vtotal) == F(12, 35)
assert F(1, 35) + F(12, 35) == F(13, 35)
# variant answer must not be a number spoken earlier
assert F(13, 35) not in CHOICES + [F(2, 3), F(1, 35), F(12, 35), F(2, 7), F(4, 7), F(1, 10)]

print("main:", p, "(choice C)", "| variant:", vp, "| Ben alone one red:", ben_one)
print("all checks passed")
