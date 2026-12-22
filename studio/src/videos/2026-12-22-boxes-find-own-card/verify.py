"""Checks for 2026-12-22-boxes-find-own-card (amc_practice_amc10_counting_template:c5-071).
Every number said or shown in the video is asserted here."""
from fractions import Fraction as F
from itertools import permutations, combinations
from math import comb


def good_count(box):
    """box[k] = card in box k (0-indexed). Literal rule: open box k, read card c, open box c, is card k there?"""
    return sum(1 for k in range(len(box)) if box[box[k]] == k)


def expected_good(n):
    perms = list(permutations(range(n)))
    return F(sum(good_count(p) for p in perms), len(perms))


# --- main question: 8 boxes, brute force over all 40320 arrangements
E8 = expected_good(8)
assert E8 == 2, E8
choices = [1, 2, 3, 4, 8]
correct_index = 1
assert choices[correct_index] == E8

# --- Solution 1: one box, two ways
own = F(1, 8)                       # box 1 holds card 1
other = F(7, 8) * F(1, 7)           # box 1 holds card j != 1, then box j holds card 1
assert other == F(1, 8)
p_good = own + other
assert p_good == F(2, 8) == F(1, 4)
# literal check of the per-box chance for box 1
perms8 = list(permutations(range(8)))
assert F(sum(1 for p in perms8 if p[p[0]] == 0), len(perms8)) == F(1, 4)
# conditional check: given box 1 holds card 5, box 5 holds card 1 with chance 1/7
cond = [p for p in perms8 if p[0] == 4]
assert F(sum(1 for p in cond if p[4] == 0), len(cond)) == F(1, 7)
assert 8 * p_good == 2
# the boxes are NOT independent (why "even though they depend" is said): box 1 good and box 2 good
p12 = F(sum(1 for p in perms8 if p[p[0]] == 0 and p[p[1]] == 1), len(perms8))
assert p12 != F(1, 4) * F(1, 4)

# --- Solution 2: home boxes + swapped pairs
home = F(sum(sum(1 for k in range(8) if p[k] == k) for p in perms8), len(perms8))
assert home == 1 == 8 * F(1, 8)
assert comb(8, 2) == 28
p_pair = F(1, 8) * F(1, 7)
assert p_pair == F(1, 56)
pairs = F(sum(sum(1 for i, j in combinations(range(8), 2) if p[i] == j and p[j] == i) for p in perms8), len(perms8))
assert pairs == 28 * F(1, 56) == F(1, 2)
assert home + 2 * pairs == 2
# a good box is exactly a home box or a box in a swapped pair
for p in perms8[::97]:
    g = {k for k in range(8) if p[p[k]] == k}
    h = {k for k in range(8) if p[k] == k}
    s = {k for k in range(8) if p[k] != k and p[p[k]] == k}
    assert g == h | s and not (h & s)

# --- small check: 3 boxes, list all 6 arrangements
perms3 = list(permutations(range(3)))
counts3 = sorted(good_count(p) for p in perms3)
assert counts3 == [0, 0, 3, 3, 3, 3], counts3   # two 3-loops: 0; identity: 3; three swaps: 1 + 2 = 3
assert sum(counts3) == 12 and F(12, 6) == 2

# --- the surprise hook: same average for every n >= 2 (n * (1/n + 1/n) = 2)
for n in range(2, 9):
    assert expected_good(n) == 2, n
    assert n * (F(1, n) + F(n - 1, n) * F(1, n - 1)) == 2
assert expected_good(1) == 1   # hook says "eight boxes or eight million", never one box

# --- example placement shown on screen (box -> card), 1-indexed
ex = {1: 4, 2: 2, 3: 6, 4: 5, 5: 8, 6: 3, 7: 1, 8: 7}
assert sorted(ex.values()) == list(range(1, 9))
assert [k for k in ex if ex[ex[k]] == k] == [2, 3, 6]
c, opens = ex[1], 1
while c != 1:
    c = ex[c]; opens += 1
assert opens == 5            # trap E: box 1 gets home, but on the 5th open

# --- traps
assert F(1, 1) == home                        # A: only own-card boxes
assert home + 2 == 3                          # C: own-card boxes counted twice (what you'd get if)
assert 8 * F(1, 2) == 4                       # D: treating good / not good as 50-50
# E: following the arrows always gets back to card k eventually -> all 8, but "good" needs exactly 2 opens
for p in perms8[::101]:
    for k in range(8):
        c, steps = p[k], 1
        while c != k:
            c = p[c]; steps += 1
        assert steps <= 8
assert home + pairs == F(3, 2)                # counting a swapped pair as one good box (not a choice)

# --- variant: 9 boxes, "lucky" = card k turns up within the first three openings starting at box k
def lucky_count(box):
    cnt = 0
    for k in range(len(box)):
        c = box[k]
        found = c == k
        for _ in range(2):
            if found:
                break
            c = box[c]
            found = c == k
        cnt += found
    return cnt

# 9! = 362880 arrangements, brute force
tot9 = 0
n9 = 0
for p in permutations(range(9)):
    tot9 += lucky_count(p); n9 += 1
EV = F(tot9, n9)
assert EV == 3, EV
w1 = F(1, 9)
w2 = F(8, 9) * F(1, 8)
w3 = F(8, 9) * F(7, 8) * F(1, 7)
assert w1 == w2 == w3 == F(1, 9)
assert 9 * (w1 + w2 + w3) == 3
assert w1 + w2 + w3 == F(1, 3)

print("all checks pass: answer 2 (choice B); variant 3")
