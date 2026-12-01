"""Verify 2026-12-01-heavy-neighbor-boxes (amc_practice_amc10_counting_template:c3-003)."""
import itertools
from math import comb

def comps(total, n):
    return [t for t in itertools.product(range(total + 1), repeat=n) if sum(t) == total]

def pairs(n):
    return [(i, (i + 1) % n) for i in range(n)]

# ---- main question: 10 balls, 5 boxes in a circle, every neighbor pair <= 6
N, B, CAP = 10, 5, 6
allp = comps(N, B)
good = [t for t in allp if all(t[i] + t[j] <= CAP for i, j in pairs(B))]
assert len(allp) == comb(14, 4) == 1001
assert len(good) == 376
choices = [126, 206, 276, 326, 376]
assert choices.index(len(good)) == 4  # correct_index 4 (E)

# one pair heavy (boxes 1,2 = idx 0,1 hold >= 7): other three boxes hold r <= 3
heavy12 = [t for t in allp if t[0] + t[1] >= 7]
terms = [(11 - r) * comb(r + 2, 2) for r in range(4)]
assert terms == [11, 30, 54, 80] and sum(terms) == 175 == len(heavy12)
assert [comb(r + 2, 2) for r in range(4)] == [1, 3, 6, 10]
assert 5 * 175 == 875

# disjoint pairs can't both be heavy (7+7 > 10)
assert not any(t[0] + t[1] >= 7 and t[2] + t[3] >= 7 for t in allp)
# hinge: pairs (1,2),(2,3) both heavy -> 50; by balls in boxes 4,5 (s): (s+1)*(4-s)^2
hinge = [t for t in allp if t[0] + t[1] >= 7 and t[1] + t[2] >= 7]
hterms = [(s + 1) * (4 - s) ** 2 for s in range(4)]
assert hterms == [16, 18, 12, 4] and sum(hterms) == 50 == len(hinge)
# rule used: in the hinge, box1 + boxes4,5 <= 3 and box3 + boxes4,5 <= 3
assert all(t[0] + t[3] + t[4] <= 3 and t[2] + t[3] + t[4] <= 3 for t in hinge)
# any 3 of the 5 circle pairs contain two disjoint ones -> no triple overlaps
for tri in itertools.combinations(pairs(5), 3):
    assert any(not set(a) & set(b) for a, b in itertools.combinations(tri, 2))
assert 1001 - 875 + 250 == 376

# solution 2: sort bad placements by their set of heavy pairs
from collections import Counter
shape = Counter()
for t in allp:
    hv = [p for p in pairs(5) if t[p[0]] + t[p[1]] >= 7]
    if hv:
        shape[len(hv)] += 1
        if len(hv) == 2:
            assert set(hv[0]) & set(hv[1])  # always a hinge
assert shape == Counter({1: 375, 2: 250})
assert 175 - 50 - 50 == 75 and 5 * 75 == 375 and 375 + 250 == 625 and 1001 - 625 == 376

# traps
assert 1001 - 875 == 126                 # A: no add-back
assert 1001 - 875 + 5 * 16 == 206        # B: only the s=0 hinge cases
assert 1001 - 875 + 3 * 50 == 276        # C: 3 hinges
assert 1001 - 875 + 4 * 50 == 326        # D: 4 hinges

# ---- variant: 8 balls, 4 boxes in a circle, every neighbor pair <= 5
allv = comps(8, 4)
goodv = [t for t in allv if all(t[i] + t[j] <= 5 for i, j in pairs(4))]
assert len(allv) == comb(11, 3) == 165
assert len(goodv) == 37
hv12 = [t for t in allv if t[0] + t[1] >= 6]
vterms = [(9 - r) * (r + 1) for r in range(3)]
assert vterms == [9, 16, 21] and sum(vterms) == 46 == len(hv12)
assert not any(t[0] + t[1] >= 6 and t[2] + t[3] >= 6 for t in allv)
hingev = [t for t in allv if t[0] + t[1] >= 6 and t[1] + t[2] >= 6]
vh = [(3 - s) ** 2 for s in range(3)]
assert vh == [9, 4, 1] and sum(vh) == 14 == len(hingev)
for tri in itertools.combinations(pairs(4), 3):
    assert any(not set(a) & set(b) for a, b in itertools.combinations(tri, 2))
assert 4 * 46 == 184 and 4 * 14 == 56 and 165 - 184 + 56 == 37
print("all checks pass: answer 376 (E), variant 37")
