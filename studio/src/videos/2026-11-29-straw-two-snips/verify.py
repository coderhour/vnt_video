"""Verify amc_practice_amc8_geometry_template:c1-579 (12 cm straw, cut at 2 of the marks 1..11, triangle?) and every spoken number."""
from fractions import Fraction as F
from itertools import combinations, permutations
import random

CHOICES = [F(1, 11), F(2, 11), F(1, 5), F(1, 4), F(1, 3)]
CORRECT_INDEX = 1


def tri(p):
    a, b, c = sorted(p)
    return a + b > c  # strict: a flat triangle does not count


def pieces(L, x, y):
    return (x, y - x, L - y)


def good_pairs(L):
    return [(x, y) for x, y in combinations(range(1, L), 2) if tri(pieces(L, x, y))]


# --- main question
L = 12
pairs = list(combinations(range(1, L), 2))
good = good_pairs(L)
assert len(pairs) == 55 == 11 * 10 // 2 and 11 * 10 == 110
assert len(good) == 10
p = F(len(good), len(pairs))
assert p == CHOICES[CORRECT_INDEX] == F(2, 11)
assert F(10, 55) == F(2, 11) and 10 // 5 == 2 and 55 // 5 == 11

# rule: triangle <=> every piece shorter than half of 12 <=> every piece <= 5
for x, y in pairs:
    pc = pieces(L, x, y)
    assert tri(pc) == (max(pc) < L / 2) == (max(pc) <= 5)
# a piece of exactly 6: other two add to 6 -> flat
for x, y in pairs:
    pc = pieces(L, x, y)
    if 6 in pc:
        assert sum(pc) - 6 == 6 and not tri(pc)

# the walk: left cut <= 5; right cut >= 7 (12 - y <= 5); left cut 1 -> others add to 11 -> one is >= 6
assert all(x <= 5 and y >= 7 for x, y in good)
assert 12 - 1 == 11 and all(max(pieces(L, 1, y)[1:]) >= 6 for y in range(2, 12))
by_left = {x: [y for (a, y) in good if a == x] for x in range(1, 6)}
assert by_left == {1: [], 2: [7], 3: [7, 8], 4: [7, 8, 9], 5: [7, 8, 9, 10]}, by_left
assert pieces(L, 2, 7) == (2, 5, 5)
assert 1 + 2 + 3 + 4 == 10

# solution 2: shapes = multisets of whole numbers 1..5 adding to 12
shapes = sorted({tuple(sorted(pieces(L, x, y))) for x, y in good})
assert shapes == [(2, 5, 5), (3, 4, 5), (4, 4, 4)], shapes
assert 5 + 5 + 5 == 15 and 15 - 3 == 12
orders = {s: len(set(permutations(s))) for s in shapes}
assert orders == {(2, 5, 5): 3, (3, 4, 5): 6, (4, 4, 4): 1}
assert 3 + 6 + 1 == 10
# each order of a shape is exactly one cut pair
assert sorted(good) == sorted((a, a + b) for s in shapes for (a, b, c) in set(permutations(s)))

# traps (none in the bank's choice_notes: all worded "what you'd get if" or as exact facts)
# 1/4: the famous continuous answer; check the discrete count tends to 1/4 for fine marks
n = 2000
cnt = sum(1 for x in range(1, n) for y in range(x + 1, n) if tri(pieces(n, x, y)))
assert abs(cnt / ((n - 1) * (n - 2) / 2) - 0.25) < 0.002
random.seed(1)
hits = 0
for _ in range(200000):
    u, v = sorted((random.random(), random.random()))
    hits += tri((u, v - u, 1 - v))
assert abs(hits / 200000 - 0.25) < 0.005
# 55 pairs can't split into quarters or thirds: no k with k/55 = 1/4 or 1/3
assert 55 % 4 != 0 and 55 % 3 != 0
assert all(F(k, 55) not in (F(1, 4), F(1, 3)) for k in range(56))
# 1/11: good pairs once (10) over ordered total 11 x 10 = 110
assert F(10, 110) == F(1, 11) == CHOICES[0]
# 1/5 would need 11 good pairs
assert F(11, 55) == F(1, 5) == CHOICES[2] and 11 - 10 == 1
# every wrong choice differs from the true answer
assert all(c != p for i, c in enumerate(CHOICES) if i != CORRECT_INDEX)

# --- variant: 10 cm straw, marks 1..9
V = 10
vpairs = list(combinations(range(1, V), 2))
vgood = good_pairs(V)
assert len(vpairs) == 36 == 9 * 8 // 2
assert all(max(pieces(V, x, y)) <= 4 for x, y in vgood) and V / 2 == 5
vshapes = sorted({tuple(sorted(pieces(V, x, y))) for x, y in vgood})
assert vshapes == [(2, 4, 4), (3, 3, 4)] and 4 + 4 + 4 == 12 and 12 - 2 == 10
assert all(len(set(permutations(s))) == 3 for s in vshapes) and 3 + 3 == 6
assert len(vgood) == 6 and F(6, 36) == F(1, 6)

# figure: intro example cut at marks 4 and 9 (pieces 4, 5, 3), drawn to scale (the marks are the content)
assert pieces(L, 4, 9) == (4, 5, 3)

print("all checks pass: answer 2/11 (choice B), variant 1/6")
