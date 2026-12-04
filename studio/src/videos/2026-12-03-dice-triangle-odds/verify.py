"""Verify amc_practice_amc8_mock_test_template:c2-407 and every number the narration says."""
from itertools import product, combinations_with_replacement as cwr, combinations
from fractions import Fraction as F

def tri(r):  # strict triangle inequality
    return 2 * max(r) < sum(r)

def run(n):
    rolls = list(product(range(1, n + 1), repeat=3))
    good = sum(map(tri, rolls))
    return rolls, good

rolls, good = run(6)
assert len(rolls) == 216 and good == 111
choices = [F(1, 4), F(17, 36), F(1, 2), F(37, 72), F(5, 9)]
assert F(good, 216) == choices[3] == F(37, 72)  # correct_index 3

# sol1-rule examples
assert tri((2, 3, 4)) and not tri((2, 3, 5))
# sol1-shapes
shapes = list(cwr(range(1, 7), 3))
same = [s for s in shapes if len(set(s)) == 1]
pair = [s for s in shapes if len(set(s)) == 2]
diff = [s for s in shapes if len(set(s)) == 3]
assert (len(same), len(pair), len(diff), len(shapes)) == (6, 30, 20, 56)
assert all(map(tri, same))
fails = {}
for p in range(1, 7):
    for q in range(1, 7):
        if q == p: continue
        ok = tri((p, p, q))
        assert ok == (q < p or q < 2 * p)  # smaller always works; bigger fails once q >= 2p
        if not ok: fails.setdefault(p, []).append(q)
assert fails == {1: [2, 3, 4, 5, 6], 2: [4, 5, 6], 3: [6]}
good_pair = [s for s in pair if tri(s)]
assert len(good_pair) == 21
good_diff = [s for s in diff if tri(s)]
assert good_diff == [(2, 3, 4), (2, 4, 5), (2, 5, 6), (3, 4, 5), (3, 4, 6), (3, 5, 6), (4, 5, 6)]
assert 6 + 21 + 7 == 34
# sol1-weights: ways to roll each shape
from itertools import permutations
ways = lambda s: len(set(permutations(s)))
assert ways((5, 5, 5)) == 1 and ways((2, 2, 3)) == 3 and tri((2, 2, 3)) and ways((2, 3, 4)) == 6
assert 6 * 1 + 21 * 3 + 7 * 6 == 6 + 63 + 42 == 111
assert sum(ways(s) for s in shapes if tri(s)) == 111
assert F(111, 216) == F(37, 72) and 111 // 3 == 37 and 216 // 3 == 72
# sol2: fails
def pairs_at_most(c): return sum(1 for a in range(1, 7) for b in range(1, 7) if a + b <= c)
assert [sum(1 for a in range(1, 7) for b in range(1, 7) if a + b == s) for s in range(2, 7)] == [1, 2, 3, 4, 5]
assert [pairs_at_most(c) for c in (6, 5, 4, 3, 2)] == [15, 10, 6, 3, 1] and 15 + 10 + 6 + 3 + 1 == 35
bad = [r for r in rolls if not tri(r)]
# exactly one die is >= sum of the other two in every failing roll (cases don't overlap)
for r in bad:
    assert sum(1 for i in range(3) if r[i] >= sum(r) - r[i]) == 1
assert len(bad) == 3 * 35 == 105 and 216 - 105 == 111
# traps (as spoken)
assert F(34, 56) == F(17, 28) and F(17, 28) not in choices
assert F(1, 2) * 216 == 108 and 111 - 108 == 3
assert F(17, 36) * 216 == 102 < 111
assert F(5, 9) * 216 == 120 > 111
assert F(1, 4) * 216 == 54
# variant: three 4-sided dice
r4, g4 = run(4)
assert len(r4) == 64
assert [sum(1 for a in range(1, 5) for b in range(1, 5) if a + b <= c) for c in (4, 3, 2)] == [6, 3, 1]
assert 3 * 10 == 30 and 64 - 30 == 34 == g4
assert F(34, 64) == F(17, 32) and F(17, 32) not in choices
print("all checks pass: answer 37/72 (choice D), variant 17/32")

# review additions (as spoken)
assert not tri((1, 3, 4)) and 1 + 3 == 4
assert [sum(1 for a in range(1, 7) for b in range(1, 7) if a + b == s) for s in range(2, 6)] == [1, 2, 3, 4] and 1 + 2 + 3 + 4 == 10
assert {(1, 2), (2, 1)} == {(a, b) for a in range(1, 7) for b in range(1, 7) if a + b == 3}
assert sorted(s for s in good_pair if s[0] == s[1] and s[2] > s[1]) == [(2, 2, 3), (3, 3, 4), (3, 3, 5), (4, 4, 5), (4, 4, 6), (5, 5, 6)]
print("review additions pass")
