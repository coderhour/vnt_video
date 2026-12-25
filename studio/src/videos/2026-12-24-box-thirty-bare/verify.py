"""Verify 2026-12-24-box-thirty-bare (amc_practice_amc8_mixed_template:c1-918).
Painted box, edges >= 3, 30 bare cubes, 40 two-face cubes: how many one-face cubes?"""
from itertools import product, permutations
from collections import Counter

CHOICES = [40, 52, 62, 68, 74]
CORRECT_INDEX = 2


def paint(a, b, c):                            # brute force, cube by cube
    n = Counter(sum(v in (0, m - 1) for v, m in ((x, a), (y, b), (z, c)))
                for x, y, z in product(range(a), range(b), range(c)))
    return n[0], n[1], n[2], n[3]


def boxes(bare, two):                          # every box with 3 <= a <= b <= c and that many bare cubes
    return [(a, b, c) for a in range(3, bare + 3) for b in range(a, bare + 3) for c in range(b, bare + 3)
            if (a - 2) * (b - 2) * (c - 2) == bare and paint(a, b, c)[0] == bare and paint(a, b, c)[2] == two]


assert boxes(30, 40) == [(4, 5, 7)]            # unique
assert paint(4, 5, 7) == (30, 62, 40, 8)
assert paint(4, 5, 7)[1] == 62 == CHOICES[CORRECT_INDEX]

# Find the box
for a, b, c in product(range(3, 8), repeat=3): # two-face cubes = 4 x (sum of the hidden block's sides)
    assert paint(a, b, c)[2] == 4 * (a + b + c - 6) and paint(a, b, c)[3] == 8
assert 40 // 4 == 10
tri = lambda n: {(a, b, n // a // b): a + b + n // a // b for a in range(1, n + 1) for b in range(a, n + 1)
                 if n % (a * b) == 0 and n // a // b >= b}
assert tri(30) == {(1, 1, 30): 32, (1, 2, 15): 18, (1, 3, 10): 14, (1, 5, 6): 12, (2, 3, 5): 10}
assert (2 + 2, 3 + 2, 5 + 2) == (4, 5, 7)

# Solution 1: face by face
assert (2 * 3, 2 * 5, 3 * 5) == (6, 10, 15) and 6 + 10 + 15 == 31 and 2 * 31 == 62
# Solution 2: take away the rest
assert 4 * 5 * 7 == 140 and 140 - 30 == 110 and 110 - 40 == 70 and 70 - 8 == 62

# Traps as spoken
assert paint(4, 5, 7)[2] == 40 == CHOICES[0]                    # A: the two-face count
assert 6 + 6 + 10 + 15 + 15 == 52 == CHOICES[1]                 # B: one ten lost, five faces
assert 3 * 6 + 2 * 10 + 2 * 15 == 68 == CHOICES[3]              # D: one six too many, seven faces
assert 4 * 6 + 2 * 10 + 2 * 15 == 74 == CHOICES[4]              # E: four sixes, eight faces

# Variant: 42 bare, 48 two-face
assert boxes(42, 48) == [(4, 5, 9)] and paint(4, 5, 9) == (42, 82, 48, 8)
assert 48 // 4 == 12 == 2 + 3 + 7
assert tri(42)[(2, 3, 7)] == 12 and sorted(tri(42).values())[:2] == [12, 14] and tri(42)[(1, 6, 7)] == 14
assert (2 * 3, 2 * 7, 3 * 7) == (6, 14, 21) and 6 + 14 + 21 == 41 and 2 * 41 == 82
assert 82 not in CHOICES

# Figure before the pause: smooth box, no numbers, off-scale (width : depth : height)
FIG = (6, 5.6, 5)
for box in ((4, 5, 7), (4, 5, 9)):
    for p in permutations(box):
        k = sum(FIG) / sum(p)
        assert max(abs(f - k * q) / (k * q) for f, q in zip(FIG, p)) > 0.2, (box, p)
print("answer 62 (C), variant 82: all checks pass")
