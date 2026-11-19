"""Verify 2026-11-16-friends-sit-together (amc_practice_amc8_counting_template:c1-223).

Four friends sit in a row of seven chairs. Each friend must sit next to at least one
of the other friends. How many seatings? Choices 120, 216, 240, 288, 840; correct_index 2 (240).
"""
from itertools import combinations, permutations
from math import comb, factorial

CHOICES = [120, 216, 240, 288, 840]
CORRECT_INDEX = 2


def ok(chairs):
    s = set(chairs)
    return all(c - 1 in s or c + 1 in s for c in s)


def good_sets(n, k=4):
    return [c for c in combinations(range(1, n + 1), k) if ok(c)]


def brute(n, k=4):
    """Seat k distinct friends in n chairs, every order, count valid seatings."""
    return sum(ok([i + 1 for i, p in enumerate(row) if p is not None])
               for row in set(permutations(list(range(k)) + [None] * (n - k))))


def blocks(chairs):
    out, run = [], 1
    for a, b in zip(chairs, chairs[1:]):
        if b == a + 1:
            run += 1
        else:
            out.append(run); run = 1
    return out + [run]


# ---- the question ---------------------------------------------------------------
N = 7
sets7 = good_sets(N)
ans = brute(N)
print("valid chair sets:", sets7)
assert ans == CHOICES[CORRECT_INDEX] == 240

# Solution 1: shapes. One block of four starts at 1..4; two pairs with a gap.
four = [c for c in sets7 if blocks(c) == [4]]
pairs = [c for c in sets7 if blocks(c) == [2, 2]]
assert four == [(1, 2, 3, 4), (2, 3, 4, 5), (3, 4, 5, 6), (4, 5, 6, 7)]
assert len(four) == N - 4 + 1 == 4
# no other shape survives (3+1, 2+1+1, 1+1+1+1 all have a lonely friend)
assert all(blocks(c) in ([4], [2, 2]) for c in sets7)
# the list by the left pair: (1,2) -> 3 ways, (2,3) -> 2, (3,4) -> 1
by_left = {}
for c in pairs:
    by_left.setdefault(c[:2], []).append(c[2:])
assert {k: len(v) for k, v in by_left.items()} == {(1, 2): 3, (2, 3): 2, (3, 4): 1}
assert len(pairs) == 3 + 2 + 1 == 6
assert len(sets7) == 4 + 6 == 10
assert factorial(4) == 4 * 3 * 2 * 1 == 24
assert 10 * 24 == 240

# Solution 2: the first two friends touch, and so do the last two (always).
assert all(c[1] == c[0] + 1 and c[3] == c[2] + 1 for c in sets7)
# conversely, any two non-overlapping dominoes give a valid set -> 2 dominoes + 3 empties = 5 pieces
dominoes = set()
for p in range(1, N):
    for q in range(p + 2, N):
        dominoes.add((p, p + 1, q, q + 1))
assert sorted(dominoes) == sets7
assert comb(5, 2) == 5 * 4 // 2 == 10 == len(sets7)

# Which is bigger (hook): no-rule total vs lonely seatings
total = 7 * 6 * 5 * 4
brute_all = len(set(permutations(list(range(4)) + [None] * 3)))
assert total == comb(7, 4) * 24 == 840 == brute_all
assert total - 240 == 600 and 600 > 240

# ---- traps ----------------------------------------------------------------------
# E 840: no rule, 7*6*5*4
assert 7 * 6 * 5 * 4 == CHOICES[4]
# B 216: four-in-a-row counted as 7-4 = 3 starts -> 3 + 6 = 9 sets
assert (7 - 4 + 6) * 24 == CHOICES[1]
# D 288: what you'd get if you dropped four-in-a-row AND doubled the six two-pair layouts
# "to swap the pairs" (the 24 already swaps them): 6 * 2 * 24
assert len(pairs) * 2 * 24 == CHOICES[3]
# (for contrast, the "three together, one alone" sets are 12 and all break the rule)
three_one = [c for c in combinations(range(1, 8), 4) if sorted(blocks(c)) == [1, 3]]
assert len(three_one) == 12 and all(not ok(c) for c in three_one)
# A 120: the five pieces (2 dominoes + 3 empty chairs) lined up as if all different
assert 5 * 4 * 3 * 2 * 1 == CHOICES[0]
# and that 120 is really 10 layouts * 2 (domino orders) * 6 (empty-chair orders), not seatings
assert 10 * 2 * 6 == 120
# every wrong choice is wrong
assert all(c != ans for i, c in enumerate(CHOICES) if i != CORRECT_INDEX)

# ---- variant: four friends, EIGHT chairs ---------------------------------------
sets8 = good_sets(8)
v = brute(8)
four8 = [c for c in sets8 if blocks(c) == [4]]
pairs8 = [c for c in sets8 if blocks(c) == [2, 2]]
assert len(four8) == 8 - 4 + 1 == 5
by_left8 = {}
for c in pairs8:
    by_left8.setdefault(c[:2], []).append(c)
assert [len(by_left8[k]) for k in sorted(by_left8)] == [4, 3, 2, 1]
assert len(pairs8) == 10 and len(sets8) == 15
assert comb(6, 2) == 6 * 5 // 2 == 15
assert v == 15 * 24 == 360
print("variant chair sets:", len(sets8), "seatings:", v)

print("all checks pass: answer", ans, "= choice", "ABCDE"[CORRECT_INDEX], "; variant", v)
