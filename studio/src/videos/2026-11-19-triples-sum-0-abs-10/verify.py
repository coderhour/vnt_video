"""Verify 2026-11-19-triples-sum-0-abs-10 (amc_practice_amc8_arithmetic_template:c1-785).

Ordered integer triples (a, b, c) with a + b + c = 0 and |a| + |b| + |c| = 10.
Answer 30 (choice D, index 3). Brute force, both solutions, every trap story, the variant.
"""
from itertools import permutations, product

CHOICES = [12, 18, 24, 30, 36]
CORRECT_INDEX = 3


def triples(total):
    r = range(-total, total + 1)
    return [(a, b, c) for a, b, c in product(r, r, r)
            if a + b + c == 0 and abs(a) + abs(b) + abs(c) == total]


def check(total, expected=None):
    T = triples(total)
    half = total // 2
    assert total % 2 == 0
    # Teams: positives add to half, negatives to -half (in every triple)
    for t in T:
        assert sum(x for x in t if x > 0) == half
        assert sum(x for x in t if x < 0) == -half
        assert t.count(0) <= 1            # two zeros force the third to be 0
    zero = [t for t in T if 0 in t]
    assert set(zero) == set(permutations((half, -half, 0)))
    assert len(zero) == 3 * 2 * 1 == 6
    lone_pos = [t for t in T if 0 not in t and sum(x > 0 for x in t) == 1]
    lone_neg = [t for t in T if 0 not in t and sum(x < 0 for x in t) == 1]
    assert all(half in t for t in lone_pos) and all(-half in t for t in lone_neg)
    pairs = [(x, y) for x in range(-half + 1, 0) for y in range(-half + 1, 0) if x + y == -half]
    assert len(pairs) == half - 1
    assert len(lone_pos) == len(pairs) * 3 == len(lone_neg)
    assert len(zero) + len(lone_pos) + len(lone_neg) == len(T)
    # Solution 2: dots (a, b) on a hexagon; corners = the zero triples; 6 sides x half steps
    corners = [(half, 0), (0, half), (-half, half), (-half, 0), (0, -half), (half, -half)]
    assert set(corners) == {(a, b) for a, b, c in zero}
    walk = []
    for (x0, y0), (x1, y1) in zip(corners, corners[1:] + corners[:1]):
        dx, dy = (x1 - x0) // half, (y1 - y0) // half
        side = [(x0 + k * dx, y0 + k * dy) for k in range(half + 1)]   # half + 1 dots, corners included
        for a, b in side:
            assert abs(a) + abs(b) + abs(a + b) == total
        walk += side[:-1]                                              # half new dots per side
    assert len(set(walk)) == len(walk) == 6 * half
    assert set(walk) == {(a, b) for a, b, c in T}
    if expected is not None:
        assert len(T) == expected, (len(T), expected)
    return len(T), len(zero), len(lone_pos), len(pairs)


n, z, one_case, pairs = check(10)
assert (n, z, one_case, pairs) == (30, 6, 12, 4)
assert CHOICES[CORRECT_INDEX] == n == z + one_case + one_case
print("answer:", n, "= 6 + 12 + 12; pairs for -5:", pairs, "x 3 spots =", one_case)
print("hexagon: 6 sides x 5 steps =", 6 * 5)

# Traps (the story for each wrong choice)
traps = {
    12: one_case,                       # A: only lonely 5 with two negatives
    18: z + one_case,                   # B: zero triples + one case, mirror forgotten
    24: one_case + one_case,            # C (bank): left out the triples with a zero
    36: 6 * (5 + 1),                    # E: six dots per side, corners counted twice
}
# E also = letting 0 join a team: lonely 5 with two non-positives adding to -5 (6 pairs x 3), mirrored
nonpos_pairs = [(x, y) for x in range(-5, 1) for y in range(-5, 1) if x + y == -5]
assert len(nonpos_pairs) == 6 and 2 * len(nonpos_pairs) * 3 == 36
assert 36 - z == n                      # each corner counted twice
for k, v in traps.items():
    assert k == v and k in CHOICES and k != n, (k, v)
print("traps:", traps)

# Variant: sizes add to 14 -> teams of 7
vn, vz, vcase, vpairs = check(14)
assert (vn, vz, vcase, vpairs) == (42, 6, 18, 6) and vn == 6 * 7
print("variant (14):", vn, "= 6 + 18 + 18; hexagon 6 x 7")

# Recap rule: three integers adding to 0, sizes 2n -> 6n triples (n >= 1)
for t in range(2, 31, 2):
    assert check(t)[0] == 3 * t
print("rule 6 x team total holds for size totals 2..30")
print("OK")
