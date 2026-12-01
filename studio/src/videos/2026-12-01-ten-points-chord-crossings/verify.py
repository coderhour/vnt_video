"""Verify amc_practice_amc10_counting_template:c2-052 (answer D = 10/3) and the variant (10)."""
from fractions import Fraction as F
from itertools import combinations
from math import comb


def pairings(pts):
    if not pts:
        yield []
        return
    a, rest = pts[0], pts[1:]
    for i, b in enumerate(rest):
        for p in pairings(rest[:i] + rest[i + 1:]):
            yield [(a, b)] + p


def cross(c1, c2):
    a, b = sorted(c1)
    c, d = sorted(c2)
    return (a < c < b) != (a < d < b)  # endpoints alternate around the circle


def crossings(p):
    return sum(cross(x, y) for x, y in combinations(p, 2))


# --- main question: 10 points on a circle, labelled 1..10 clockwise
P = list(pairings(list(range(1, 11))))
assert len(P) == 945 == 9 * 7 * 5 * 3 * 1
total = sum(crossings(p) for p in P)
assert total == 3150 == comb(10, 4) * 15
E = F(total, len(P))
assert E == F(10, 3)
choices = [F(5, 3), F(2), F(5, 2), F(10, 3), F(5)]
assert choices.index(E) == 3  # correct_index 3 = D

# four points: 3 ways to join, exactly 1 crosses
four = list(pairings([1, 2, 3, 4]))
assert len(four) == 3 and sum(crossings(p) for p in four) == 1

# solution 2: given that two chords use four points, all 3 joins of those four are equally likely
# (swap partners, the rest stays), so each pair of chords crosses with chance 1/3
for quad in combinations(range(1, 11), 4):
    counts = {}
    for p in P:
        ch = [c for c in p if c[0] in quad and c[1] in quad]
        if len(ch) == 2:
            key = tuple(sorted(ch))
            counts[key] = counts.get(key, 0) + 1
    assert len(counts) == 3 and len(set(counts.values())) == 1, (quad, counts)
# average over all pairings of (crossing pairs / pairs of chords) = 1/3
assert F(total, 945 * comb(5, 2)) == F(1, 3)
assert comb(5, 2) * F(1, 3) == F(10, 3)

# 4 specific points joined criss-cross: other six pair in 15 ways
assert len(list(pairings([5, 6, 7, 8, 9, 10]))) == 15 == 5 * 3 * 1
assert F(3150, 945) == F(10, 3) and 3150 // 315 == 10 and 945 // 315 == 3

# sample pairing shown in the intro / asked scenes
S = [(1, 6), (2, 4), (3, 8), (5, 7), (9, 10)]
crossed = [(x, y) for x, y in combinations(S, 2) if cross(x, y)]
print("sample crossings:", crossed)
assert crossed == [((1, 6), (3, 8)), ((1, 6), (5, 7)), ((2, 4), (3, 8))]

# --- wrong choices ("what you'd get if ...")
assert 5 * F(1, 3) == F(5, 3)          # A: 5 pairs instead of 10
assert comb(4, 2) * F(1, 3) == 2       # B: four chords (6 pairs)
assert 5 * F(1, 2) == F(5, 2)          # C: both slips
assert 10 * F(1, 2) == 5               # E: 1-in-2 chance

# --- variant: 12 points, 6 chords, expected number of pairs that do NOT cross = 10
P12 = list(pairings(list(range(1, 13))))
assert len(P12) == 10395
non = sum(comb(6, 2) - crossings(p) for p in P12)
assert F(non, len(P12)) == 10 == comb(6, 2) * F(2, 3)
print("all checks pass: answer 10/3, variant 10")
