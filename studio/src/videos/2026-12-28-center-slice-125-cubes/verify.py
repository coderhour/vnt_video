"""Verification for 2026-12-28-center-slice-125-cubes (amc_practice_amc10_mock_test_template:c1-940).

5x5x5 cube of unit cubes, plane through the center perpendicular to a space diagonal: how many unit cubes does it
pass through the inside of?  Answer 55 (choice C, index 2).  Variant: 4x4x4 -> 24.
Run: python3 verify.py  (asserts; prints figure coordinates for the builder)
"""
import json
from fractions import Fraction as F
from itertools import combinations, permutations, product
from pathlib import Path

CHOICES = [19, 37, 55, 61, 73]
CORRECT_INDEX = 2


def side(p, n):
    """Squared distance to A minus squared distance to G: 0 on the cut, negative on A's side (no score formula used)."""
    return sum(F(c) ** 2 for c in p) - sum((F(c) - n) ** 2 for c in p)


def corners(c):
    return [tuple(c[i] + s[i] for i in range(3)) for s in product((0, 1), repeat=3)]


def cut_cubes(n):
    """A plane meets the inside of a cube iff the cube has corners strictly on both sides."""
    return [c for c in product(range(n), repeat=3)
            if min(side(p, n) for p in corners(c)) < 0 < max(side(p, n) for p in corners(c))]


def by_low(n):
    return {s: [c for c in product(range(n), repeat=3) if sum(c) == s] for s in range(3 * n - 2)}


def orders(t):
    return len(set(permutations(t)))


# ---- Main question ----
cut = cut_cubes(5)
assert 5 ** 3 == 125 and len(cut) == 55 == CHOICES[CORRECT_INDEX]
assert F(125, 2) == F('62.5') > 55                                     # fewer than half

# Hexagon: the cut meets the edges only at the middles of the six edges that touch neither A nor G
A, G = (0, 0, 0), (5, 5, 5)
edges = [(p, q) for p, q in combinations(product((0, 5), repeat=3), 2) if sum(a != b for a, b in zip(p, q)) == 1]
crossed = [e for e in edges if side(e[0], 5) * side(e[1], 5) <= 0]
assert len(edges) == 12 and len(crossed) == 6
assert sorted(crossed) == sorted(e for e in edges if A not in e and G not in e)
mids = [tuple(F(a + b, 2) for a, b in zip(*e)) for e in crossed]
h = F(5, 2)
for m in mids:
    assert side(m, 5) == 0 and sorted(m) == [0, h, 5] == sorted(5 - c for c in m) and sum(m) == F(15, 2)
assert side((h, h, h), 5) == 0                                         # passes through the center

# Solution 1: side face y = 0, cut edge from (5,0,2.5) to (2.5,0,5): 2.5 up, 2.5 in. Each unit up = one unit in.
assert side((5, 0, h), 5) == side((h, 0, 5), 5) == 0
for z in range(6):                                                     # top view: at height z the cut is x + y = 7.5 - z
    for x in range(6):
        assert side((x, F(15, 2) - z - x, z), 5) == 0
ROWS = [(5, 6, 7), (4, 5, 6), (3, 4, 5), (2, 3, 4), (1, 2, 3)]         # i + j of the shaded rows, layer k
row = lambda s: sum(i + j == s for i, j in product(range(5), repeat=2))
for k, r in enumerate(ROWS):
    assert sorted(c for c in cut if c[2] == k) == sorted((i, j, k) for i, j in product(range(5), repeat=2) if i + j in r)
assert [[row(s) for s in r] for r in ROWS] == [[4, 3, 2], [5, 4, 3], [4, 5, 4], [3, 4, 5], [2, 3, 4]]
layers = [sum(c[2] == k for c in cut) for k in range(5)]
assert layers == [9, 12, 13, 12, 9] and sum(layers) == 55
assert {tuple(4 - x for x in c) for c in cut} == set(cut)              # same picture seen from G

# Solution 2: scores. Score 7.5 is the cut; low score 5, 6, 7.
low = by_low(5)
for p in product(range(6), repeat=3):
    assert (side(p, 5) < 0) == (sum(p) < 7.5) and side(p, 5) != 0      # no grid corner lies on the cut
assert [sum(p) for p in (A, G)] == [0, 15]
assert sorted(map(sum, corners((2, 2, 1))))[::7] == [5, 8] and (2, 2, 1) in cut
assert 4 + 3 == 7 < 7.5 < 8
assert sorted(cut) == sorted(low[5] + low[6] + low[7])
assert [len(low[s]) for s in (5, 6, 7)] == [18, 19, 18]
kinds = lambda cs: {tuple(sorted(c, reverse=True)) for c in cs}
assert kinds(low[5]) == {(4, 1, 0), (3, 2, 0), (3, 1, 1), (2, 2, 1)}
assert kinds(low[6]) == {(4, 2, 0), (3, 2, 1), (4, 1, 1), (3, 3, 0), (2, 2, 2)}
assert [orders(t) for t in ((4, 1, 0), (3, 2, 0), (4, 2, 0), (3, 2, 1))] == [6] * 4
assert [orders(t) for t in ((3, 1, 1), (2, 2, 1), (4, 1, 1), (3, 3, 0))] == [3] * 4
assert orders((2, 2, 2)) == 1 and 12 + 6 == 18 and 12 + 6 + 1 == 19
assert sorted(tuple(4 - x for x in c) for c in low[7]) == sorted(low[5])

# Traps
assert CHOICES == [len(low[6]), 19 + 18, 18 + 19 + 18, 18 + 5 * 5 + 18, 55 + 18]

# ---- Variant: 4x4x4 ----
cut4, low4 = cut_cubes(4), by_low(4)
assert 4 ** 3 == 64 and len(cut4) == 24
assert sum((4, 4, 4)) == 12 and side((2, 2, 2), 4) == 0 and side((4, 2, 0), 4) == 0
assert sorted(cut4) == sorted(low4[4] + low4[5]) and len(low4[4]) == len(low4[5]) == 12
assert kinds(low4[4]) == {(3, 1, 0), (2, 2, 0), (2, 1, 1)}
assert [orders(t) for t in ((3, 1, 0), (2, 2, 0), (2, 1, 1))] == [6, 3, 3]
assert sorted(tuple(3 - x for x in c) for c in low4[5]) == sorted(low4[4])
for c in low4[3] + low4[6]:                                            # these only touch, at one corner
    assert [side(p, 4) for p in corners(c)].count(0) == 1 and c not in cut4
assert [sum(c[2] == k for c in cut4) for k in range(4)] == [5, 7, 7, 5]

# ---- Script limits ----
n = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines)

# ---- Figure (parent's oblique view; same outline for both cubes) ----
def P(x, y, z, size=5):
    u = 4 / size
    return round(500 + u * (78 * x - 62 * y), 1), round(840 - u * (32 * x + 38 * y + 98 * z), 1)


hexagon = [(5, 2.5, 0), (2.5, 5, 0), (0, 5, 2.5), (0, 2.5, 5), (2.5, 0, 5), (5, 0, 2.5)]
assert {tuple(map(F, map(str, p))) for p in hexagon} == set(mids)
assert all(sum(a != b for a, b in zip(p, q)) >= 2 and any(a == b and a in (0, 5) for a, b in zip(p, q))
           for p, q in zip(hexagon, hexagon[1:] + hexagon[:1]))        # consecutive points share a face
q = [P(*p) for p in hexagon]
area = abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(q, q[1:] + q[:1]))) / 2
assert area > 30000 and len(set(q)) == 6
assert len({P(*c) for c in product((0, 5), repeat=3)}) == 8

if __name__ == '__main__':
    print('answer 55 (C); layers', layers, '| variant 24')
    print('lines', len(lines), '| hexagon area px', round(area))
    for c in list(product((0, 5), repeat=3)) + hexagon + [(2.5, 2.5, 2.5)]:
        print('  ', c, P(*c))
    print('all checks passed')
