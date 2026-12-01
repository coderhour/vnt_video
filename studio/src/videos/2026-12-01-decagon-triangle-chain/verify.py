"""Verify 2026-12-01-decagon-triangle-chain (amc_practice_amc10_mixed_template:c2-028).

Convex 10-gon cut into triangles by non-crossing diagonals, every triangle has >= 1 side
on the polygon. Bank answer: 320 (choice C). Variant: octagon -> 64.
"""
from math import comb
from collections import Counter


def triangulations(vs):
    """All triangulations of the convex polygon with vertex tuple vs (frozensets of triangles)."""
    if len(vs) < 3:
        return [frozenset()]
    a, b = vs[0], vs[-1]
    out = []
    for k in range(1, len(vs) - 1):
        tri = tuple(sorted((a, vs[k], b)))
        for left in triangulations(vs[: k + 1]):
            for right in triangulations(vs[k:]):
                out.append(left | right | {tri})
    return out


def edge_sides(t, n):
    a, b, c = t
    return sum(1 for x, y in ((a, b), (b, c), (a, c)) if (y - x) % n in (1, n - 1))


def good(tr, n):
    return all(edge_sides(t, n) >= 1 for t in tr)


def brute(n):
    T = triangulations(tuple(range(n)))
    return len(T), [tr for tr in T if good(tr, n)]


# --- main question -------------------------------------------------------
total, G = brute(10)
assert total == 1430                     # choice E = all triangulations
assert len(G) == 320                     # the answer
choices = [160, 288, 320, 640, 1430]
assert choices.index(len(G)) == 2        # correct_index 2 (C)

# structure: 8 triangles, exactly 2 ears (2 edge sides), 6 with exactly one edge side
for tr in G:
    assert len(tr) == 8
    c = Counter(edge_sides(t, 10) for t in tr)
    assert c == Counter({1: 6, 2: 2}), c
    # dual graph is a path: ears have 1 neighbour, middles have 2
    def nb(t):
        return sum(1 for u in tr if u != t and len(set(t) & set(u)) == 2)
    for t in tr:
        assert nb(t) == (1 if edge_sides(t, 10) == 2 else 2)
assert 8 * 180 == (10 - 2) * 180         # angle-sum line

# Solution 1: ear tip (10) x 2^6 turns / 2 ends
assert 10 * 2 ** 6 == 640 and 10 * 2 ** 6 // 2 == 320


def grow(n):
    """Simulate solution 1: start ear at tip, turn left/right; return multiset of results."""
    res = Counter()
    for tip in range(n):
        for mask in range(2 ** (n - 4)):
            lo, hi = (tip - 1) % n, (tip + 1) % n          # current diagonal (lo, hi)
            tris = [tuple(sorted(((tip - 1) % n, tip, (tip + 1) % n)))]
            for s in range(n - 4):
                if mask >> s & 1:
                    new = (hi + 1) % n; tris.append(tuple(sorted((lo, hi, new)))); hi = new
                else:
                    new = (lo - 1) % n; tris.append(tuple(sorted((lo, hi, new)))); lo = new
            last = (hi + 1) % n
            assert last == (lo - 1) % n                    # last ear forced
            tris.append(tuple(sorted((lo, hi, last))))
            res[frozenset(tris)] += 1
    return res


R = grow(10)
assert set(R) == set(G)                  # every sequence gives a good one, all are reached
assert all(v == 2 for v in R.values())   # each counted exactly twice (two ends)

# Solution 2: by the pair of ear tips
def ear_tips(tr, n):
    return sorted(t[[i for i in range(3) if all(((t[i] - t[j]) % n) in (1, n - 1) for j in range(3) if j != i)][0]]
                  for t in tr if edge_sides(t, 10 if n == 10 else n) == 2)


by_dist = Counter()
for tr in G:
    a, b = ear_tips(tr, 10)
    d = min((b - a) % 10, (a - b) % 10)
    by_dist[d] += 1
assert 1 not in by_dist                  # tips never neighbours
assert by_dist == {2: 10 * comb(6, 0), 3: 10 * comb(6, 1), 4: 10 * comb(6, 2), 5: 5 * comb(6, 3)}
assert dict(by_dist) == {2: 10, 3: 60, 4: 150, 5: 100}
assert 10 + 60 + 150 + 100 == 320
# pairs of tips at each distance in a 10-gon
pairs = Counter(min((j - i) % 10, (i - j) % 10) for i in range(10) for j in range(i + 1, 10))
assert pairs[2] == pairs[3] == pairs[4] == 10 and pairs[5] == 5

# traps
assert 10 * 2 ** 5 // 2 == 160           # A: five turns instead of six
assert 9 * 2 ** 6 // 2 == 288            # B: nine tips instead of ten
assert 10 * 2 ** 6 == 640                # D: no divide by 2

# figure examples (vertices 0..9): zigzag is good, centre-triangle one is bad
zig = [(0, 1, 9), (1, 8, 9), (1, 2, 8), (2, 7, 8), (2, 3, 7), (3, 6, 7), (3, 4, 6), (4, 5, 6)]
assert frozenset(zig) in set(G)
bad = [(0, 3, 6), (0, 1, 2), (0, 2, 3), (3, 4, 5), (3, 5, 6), (6, 7, 8), (6, 8, 9), (0, 6, 9)]
assert frozenset(bad) in set(triangulations(tuple(range(10)))) and frozenset(bad) not in set(G)
# solution 2 example: tips 0 and 4
ex2 = [(0, 1, 9), (1, 8, 9), (1, 2, 8), (2, 7, 8), (2, 3, 7), (3, 6, 7), (3, 5, 6), (3, 4, 5)]
assert frozenset(ex2) in set(G) and ear_tips(ex2, 10) == [0, 4]

# --- variant: octagon ----------------------------------------------------
tot8, G8 = brute(8)
assert tot8 == 132 and len(G8) == 64
assert 8 * 2 ** 4 // 2 == 64 and len(next(iter(G8))) == 6
assert set(grow(8)) == set(G8) and all(v == 2 for v in grow(8).values())

# general formula n * 2^(n-5) for small n
for n in range(5, 11):
    assert len(brute(n)[1]) == n * 2 ** (n - 5)
print("all checks passed: 320 (C); octagon variant 64")
