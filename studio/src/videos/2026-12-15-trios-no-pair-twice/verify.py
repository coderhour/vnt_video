"""verify.py for amc_practice_amc10_mock_test_template:c4-110 (run: python3 verify.py)."""
from itertools import combinations
from math import comb, floor


def max_packing(n):
    """Largest family of 3-subsets of {1..n}, pairwise sharing <= 1 element (brute force clique search)."""
    trips = list(combinations(range(1, n + 1), 3))
    best = []

    def ok(t, fam):
        return all(len(set(t) & set(f)) <= 1 for f in fam)

    def rec(start, fam):
        nonlocal best
        if len(fam) > len(best):
            best = fam[:]
        if len(fam) + (len(trips) - start) <= len(best):
            return
        for i in range(start, len(trips)):
            if ok(trips[i], fam):
                fam.append(trips[i])
                rec(i + 1, fam)
                fam.pop()
    rec(0, [])
    return len(best), best


def valid(fam):
    return all(len(set(a) & set(b)) <= 1 for a, b in combinations(fam, 2))


# --- main question ---
choices = [7, 8, 9, 10, 28]
correct_index = 1
m8, _ = max_packing(8)
print("max for 8:", m8)
assert m8 == 8 == choices[correct_index]

# solution 1: per-number bound
partners = 8 - 1
assert partners == 7
per = partners // 2
assert per == 3 and 3 * 2 == 6 and 4 * 2 == 8 > partners   # 3 trios use 6 partners, a 4th needs 8
assert 8 * per == 24 and 24 // 3 == 8

# construction: around a circle, {i, i+1, i+3}
circ = [tuple(sorted(((i + d) % 8) + 1 for d in (0, 1, 3))) for i in range(8)]
print("circle trios:", circ)
assert (1, 2, 4) in circ and (2, 3, 5) in circ and (3, 4, 6) in circ
assert len(set(circ)) == 8 and valid(circ)
used = {p for t in circ for p in combinations(t, 2)}
unused = set(combinations(range(1, 9), 2)) - used
print("unused pairs:", sorted(unused))
assert sorted(unused) == [(1, 5), (2, 6), (3, 7), (4, 8)]   # the 4 straight-across pairs
assert len(used) == 24
for t in circ:   # each number in exactly 3 trios
    pass
assert all(sum(x in t for t in circ) == 3 for x in range(1, 9))

# solution 2: pair count
pairs = comb(8, 2)
assert pairs == 28 == 8 * 7 // 2
assert floor(pairs / 3) == 9          # 28/3 = 9 1/3
assert 9 * 3 == 27 and 27 > 8 * 3     # pigeonhole: some number in >= 4 trios
assert -(-27 // 8) == 4

# traps
assert choices[4] == pairs                       # E: count pairs
assert choices[2] == pairs // 3                  # C: 28/3 rounded down
# A: Fano plane on 1..7 uses every pair of 1..7 once, so 8 can't join -> stuck at 7 (maximal, not maximum)
fano = [(1, 2, 3), (1, 4, 5), (1, 6, 7), (2, 4, 6), (2, 5, 7), (3, 4, 7), (3, 5, 6)]
assert valid(fano) and len(fano) == choices[0]
assert {p for t in fano for p in combinations(t, 2)} == set(combinations(range(1, 8), 2))
assert all(not valid(fano + [t]) for t in combinations(range(1, 9), 3))   # nothing can be added
# D (not in choice_notes, spoken as "what you'd get if you..."): let each number join four trios
assert -(-7 // 2) == 4 and floor(8 * 4 / 3) == choices[3] == 10

# --- variant: numbers 1..6 ---
m6, _ = max_packing(6)
print("max for 6:", m6)
assert m6 == 4
assert (6 - 1) // 2 == 2 and 6 * 2 == 12 and 12 // 3 == 4
var = [(1, 2, 3), (1, 4, 5), (2, 4, 6), (3, 5, 6)]
assert valid(var)
assert comb(6, 2) == 15 and 15 // 3 == 5          # pairs alone would allow five
print("all checks pass")

# figure check: the cyclic 7-trio arrangement drawn for trap A ({i, i+1, i+3} mod 7) is a Fano plane, also stuck at 7
fano_c = [tuple(sorted(((i + d) % 7) + 1 for d in (0, 1, 3))) for i in range(7)]
print("cyclic seven:", fano_c)
assert valid(fano_c) and {p for t in fano_c for p in combinations(t, 2)} == set(combinations(range(1, 8), 2))
assert all(not valid(fano_c + [t]) for t in combinations(range(1, 9), 3) if t not in fano_c)
# pre-pause example trios {1,2,4} and {1,3,5} share only 1
assert valid([(1, 2, 4), (1, 3, 5)])
print("figure checks pass")

# --- numbers added by the review fixes ---
# build: "its pairs are one, two, and three steps apart": {1,2,4} has gaps 1,2 and 1->4 = 3; turning it 8 times uses each distance 8 times
d = lambda a, b: min((a - b) % 8, (b - a) % 8)
assert sorted(d(a, b) for a, b in combinations((1, 2, 4), 2)) == [1, 2, 3]
from collections import Counter
cnt = Counter(d(a, b) for t in circ for a, b in combinations(t, 2))
assert cnt == {1: 8, 2: 8, 3: 8}                  # every distance-1/2/3 pair exactly once (8 of each), 24 pairs in all
assert 8 * 4 // 2 == 16 and len(unused) == 4      # only the 4 straight-across pairs (distance 4) are left
# sol2: "four trios need eight partners, but there are only seven"
assert 4 * 2 == 8 > 8 - 1 == 7
# variant: "six numbers make fifteen pairs; fifteen over three is five, but four is the real limit"
assert comb(6, 2) == 15 and 15 // 3 == 5 and m6 == 4 < 5
# traps: "any trio with eight needs two of one to seven, and that pair is used" (Fano uses every pair of 1..7)
assert all(p in {q for t in fano for q in combinations(t, 2)} for p in combinations(range(1, 8), 2))
print("review-fix checks pass")
