"""Checks for 2026-11-30-cube-corner-products (amc_practice_amc10_mock_test_template:c2-093).

Numbers 1..8 on the cube's corners; each edge scores the product of its ends; smallest total of the 12 scores.
Answer 190 (choice B, index 1). Variant: numbers 2..9 -> 310.
"""
from itertools import permutations, combinations, product
from collections import Counter

V = list(product([0, 1], repeat=3))           # corner (x, y, z)
E = [(a, b) for i, a in enumerate(V) for b in V[i + 1:] if sum(p != q for p, q in zip(a, b)) == 1]
assert len(E) == 12
opp = lambda v: tuple(1 - c for c in v)
purple = [v for v in V if sum(v) % 2 == 0]   # checkerboard color 1 (holds the small numbers)
orange = [v for v in V if sum(v) % 2 == 1]

# checkerboard facts used in the video
for a, b in E:
    assert (sum(a) + sum(b)) % 2 == 1          # every edge joins purple to orange
for v in V:
    nb = [b for a, b in E if a == v] + [a for a, b in E if b == v]
    other = purple if v in orange else orange
    assert sorted(nb) == sorted(w for w in other if w != opp(v))  # touches all of the other color except its opposite
    assert (sum(opp(v)) % 2) != (sum(v) % 2)    # opposite corner has the other color
for p1 in purple:
    for p2 in purple:
        assert (p1, p2) not in E                # no two purple corners share an edge

def edge_sum(lab):
    return sum(lab[a] * lab[b] for a, b in E)

def brute(nums):
    c = Counter()
    for p in permutations(nums):
        c[edge_sum(dict(zip(V, p)))] += 1
    return c

# ---- main question ----
c = brute(range(1, 9))
assert min(c) == 190
choices = [184, 190, 196, 200, 204]
assert choices.index(min(c)) == 1              # bank correct_index = 1
assert c[184] == 0                             # 184 is impossible (below the minimum)
assert c[196] > 0 and c[200] > 0 and c[204] > 0  # real sums, just not the smallest

# the layout drawn in the video: 1,2,3,4 on purple; opposite pairs 1-5, 2-6, 3-7, 4-8
lab = {(0, 0, 0): 1, (1, 1, 0): 2, (1, 0, 1): 3, (0, 1, 1): 4}
partner = {1: 5, 2: 6, 3: 7, 4: 8}
for v, n in list(lab.items()):
    lab[opp(v)] = partner[n]
assert sorted(lab.values()) == list(range(1, 9))
assert all(sum(v) % 2 == 0 for v in V if lab[v] <= 4)
assert edge_sum(lab) == 190
def nbrs(n):
    v = [w for w in V if lab[w] == n][0]
    return sorted([lab[b] for a, b in E if a == v] + [lab[a] for a, b in E if b == v])
assert nbrs(8) == [1, 2, 3] and nbrs(7) == [1, 2, 4] and nbrs(6) == [1, 3, 4] and nbrs(5) == [2, 3, 4]
assert 8 * 6 == 48 and 7 * 7 == 49 and 6 * 8 == 48 and 5 * 9 == 45 and 48 + 49 + 48 + 45 == 190
assert 8 * 7 == 56 and 8 * 4 == 32

# Solution 2: edge sum = purple total * orange total - opposite-corner products, for EVERY labelling
for p in permutations(range(1, 9)):
    L = dict(zip(V, p))
    Bt = sum(L[v] for v in purple)
    assert edge_sum(L) == Bt * (36 - Bt) - sum(L[v] * L[opp(v)] for v in purple)
assert 4 * 4 == 16 and 16 - 4 == 12
assert 1 + 2 + 3 + 4 == 10 and 5 + 6 + 7 + 8 == 26 and 10 * 26 == 260
assert 1 * 5 + 2 * 6 + 3 * 7 + 4 * 8 == 70 and 5 + 12 + 21 + 32 == 70 and 260 - 70 == 190
# product of the two totals is smallest when they're far apart (purple total ranges 10..26)
assert min(range(10, 27), key=lambda b: b * (36 - b)) in (10, 26)
assert all(b * (36 - b) > 260 for b in range(11, 26))
# big-with-big gives the largest opposite sum for the {1,2,3,4} split
assert max(sum(a * b for a, b in zip([1, 2, 3, 4], q)) for q in permutations([5, 6, 7, 8])) == 70
# next split {1,2,3,5} | {4,6,7,8}
assert 11 * 25 == 275 and 1 * 4 + 2 * 6 + 3 * 7 + 5 * 8 == 77 and 275 - 77 == 198
# every split, at its best, -> the {1,2,3,4} split gives 190, every other split 198 or more
best = {}
for A in combinations(range(1, 9), 4):
    W = [n for n in range(1, 9) if n not in A]
    s = sum(A) * sum(W) - max(sum(a * b for a, b in zip(A, q)) for q in permutations(W))
    best[frozenset(A)] = s
others = [s for A, s in best.items() if A not in (frozenset({1, 2, 3, 4}), frozenset({5, 6, 7, 8}))]
assert best[frozenset({1, 2, 3, 4})] == 190 and min(others) == 198

# Traps (bank choice_notes): what you'd get if ...
assert 1 * 8 + 2 * 7 + 3 * 6 + 4 * 5 == 60 and 8 + 14 + 18 + 20 == 60 and 260 - 60 == 200  # D: 8 opposite 1
assert 5 + 12 + 27 + 32 == 76 and 260 - 76 == 184   # A: 3x7 slipped to 27
assert 5 + 6 + 21 + 32 == 64 and 260 - 64 == 196    # C: 2x6 slipped to 6
assert 5 + 12 + 7 + 32 == 56 and 260 - 56 == 204    # E: 3x7 slipped to 7

# ---- variant: numbers 2..9 ----
cv = brute(range(2, 10))
assert min(cv) == 310
assert 2 + 3 + 4 + 5 == 14 and 6 + 7 + 8 + 9 == 30 and 14 + 30 == 44 and 14 * 30 == 420
assert 2 * 6 + 3 * 7 + 4 * 8 + 5 * 9 == 110 and 12 + 21 + 32 + 45 == 110 and 420 - 110 == 310

print("all checks pass: answer 190, variant 310")
