"""amc_practice_amc8_mock_test_template:c2-359: three dice, P(product is a perfect square) = 19/108, plus every spoken number."""
from collections import Counter
from fractions import Fraction as F
from itertools import combinations, product
from math import isqrt, prod

sq = lambda n: isqrt(n) ** 2 == n
D = range(1, 7)
rolls = list(product(D, repeat=3))
good = [r for r in rolls if sq(prod(r))]
choices = [F(1, 27), F(4, 27), F(1, 6), F(19, 108), F(2, 9)]
correct_index = 3
assert len(rolls) == 6 * 6 * 6 == 216 and len(good) == 38
assert F(38, 216) == F(19, 108) == choices[correct_index]

# solution 1: sort by the number of square faces
S = [f for f in D if sq(f)]; N = [f for f in D if not sq(f)]
assert S == [1, 4] and N == [2, 3, 5, 6]
assert all(sq(n) == sq(n * s) for n in range(1, 500) for s in S)       # a square face changes nothing
by = Counter(sum(f in S for f in r) for r in good)
assert by == {3: 8, 1: 24, 0: 6} and 2 * 2 * 2 == 8 and by[2] == 0
assert [a * b for a, b in combinations(N, 2)] == [6, 10, 12, 15, 18, 30] and not any(sq(a * b) for a, b in combinations(N, 2))
assert all(sq(a * a) for a in N) and 3 * 2 * 4 == 24
assert not any(sq(prod(r)) for r in product(N, repeat=3) if len(set(r)) < 3)   # two match: the third spoils it
assert {c: prod(c) for c in combinations(N, 3)} == {(2, 3, 5): 30, (2, 3, 6): 36, (2, 5, 6): 60, (3, 5, 6): 90}
assert {tuple(sorted(r)) for r in good if not set(r) & set(S)} == {(2, 3, 6)} and 3 * 2 * 1 == 6 and 6 * 6 == 36
assert 8 + 24 + 6 == 38 and F(38 // 2, 216 // 2) == F(19, 108)

# solution 2: first two dice, then which last rolls finish
fin = {(a, b): [c for c in D if sq(a * b * c)] for a, b in product(D, repeat=2)}
assert len(fin) == 36
two = [k for k in fin if len(fin[k]) == 2]
assert sorted(two) == sorted([(a, a) for a in D] + [(1, 4), (4, 1)]) and len(two) == 6 + 2 == 8
assert all(sq(a * b) and fin[a, b] == [1, 4] for a, b in two)
copy = [(a, b) for a, b in fin if (a in S) != (b in S)]
assert len(copy) == 2 * 4 * 2 == 16 and all(fin[a, b] == [b if a in S else a] for a, b in copy)
miss = [(a, b) for a, b in fin if a != b and {a, b} <= {2, 3, 6}]
assert len(miss) == 6 and all(fin[a, b] == list({2, 3, 6} - {a, b}) for a, b in miss)
none = [k for k in fin if not fin[k]]
assert sorted(none) == sorted([(5, x) for x in (2, 3, 6)] + [(x, 5) for x in (2, 3, 6)]) and len(none) == 6
assert {a * b for a, b in none} == {10, 15, 30}
assert len(two) + len(copy) + len(miss) + len(none) == 36 and 8 * 2 == 16 and 16 + 16 + 6 == 38

# traps, as spoken
assert F(8, 216) == choices[0]                                    # A: only three square faces
assert 8 + 24 == 32 and F(32, 216) == choices[1]                  # B: 2, 3, 6 forgotten
assert F(36 * 1, 216) == choices[2]                               # C: every first pair has exactly one finisher
assert F(sum(sq(a * b) for a, b in fin), 36) == F(8, 36) == choices[4]   # E: only two dice

# variant: every 5 becomes a 9
V = [1, 2, 3, 4, 6, 9]
vg = [r for r in product(V, repeat=3) if sq(prod(r))]
vb = Counter(sum(sq(f) for f in r) for r in vg)
assert [f for f in V if sq(f)] == [1, 4, 9] and vb == {3: 27, 1: 27, 0: 6} and 3 * 3 * 3 == 27
assert {tuple(sorted(r)) for r in vg if not any(map(sq, r))} == {(2, 3, 6)}
assert len(vg) == 27 + 27 + 6 == 60 and (60 // 12, 216 // 12) == (5, 18) and F(60, 216) == F(5, 18) not in choices
assert 3 * 3 == 9 and F(5, 18) != F(19, 108)
print("OK: 38/216 = 19/108 (D), variant 60/216 = 5/18")
