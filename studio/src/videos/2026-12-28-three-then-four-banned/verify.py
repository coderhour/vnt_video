"""Verify amc_practice_amc10_mock_test_template:c1-025 (rows of 1..6, no number immediately followed by the next one up)."""
import json
from itertools import combinations, permutations
from math import comb, factorial
from pathlib import Path

ROWS = list(permutations(range(1, 7)))
LINKS = [(k, k + 1) for k in range(1, 6)]

def links(p):
    return [(a, b) for a, b in zip(p, p[1:]) if b == a + 1]

def good(n):
    return sum(not links(p) for p in permutations(range(1, n + 1)))

def forced(S):
    return sum(set(S) <= set(zip(p, p[1:])) for p in ROWS)

G = {n: good(n) for n in range(2, 7)}
choices = [120, 265, 309, 310, 360]
assert G[6] == 309 == choices["ABCDE".index("C")]

# Solution 1: every forced set of j links leaves 6-j tiles
for j in range(6):
    for S in combinations(LINKS, j):
        assert forced(S) == factorial(6 - j)
assert [(comb(5, j), factorial(6 - j), comb(5, j) * factorial(6 - j)) for j in range(6)] == [
    (1, 720, 720), (5, 120, 600), (10, 24, 240), (10, 6, 60), (5, 2, 10), (1, 1, 1)]
assert 720 - 600 + 240 - 60 + 10 - 1 == 309
# exactly two links: subtracted twice; exactly three: subtracted 3 times, added back 3 times, so still in
assert (comb(2, 1), comb(3, 1), comb(3, 2)) == (2, 3, 3) and 1 - 3 + 3 == 1
assert links((6, 2, 1, 3, 4, 5)) == [(3, 4), (4, 5)]
assert links((6, 2, 3, 4, 5, 1)) == [(2, 3), (3, 4), (4, 5)]  # sol1-more example row

# Solution 2: erase the six
case1 = case2 = 0
for p in ROWS:
    if links(p):
        continue
    left = links([x for x in p if x != 6])
    assert len(left) <= 1
    if left:
        i = p.index(6)
        assert (p[i - 1], p[i + 1]) == left[0]
        case2 += 1
    else:
        case1 += 1
assert (case1, case2) == (5 * 53, 4 * 11) == (265, 44) and 265 + 44 == 309
for q in permutations(range(1, 6)):
    if not links(q):
        assert sum(not links(q[:i] + (6,) + q[i:]) for i in range(6)) == 5
assert G == {2: 1, 3: 3, 4: 11, 5: 53, 6: 309}
assert 3 * 3 + 2 * 1 == 11 and 4 * 11 + 3 * 3 == 53
for n in range(4, 7):  # "the same rule works at every size"
    assert G[n] == (n - 1) * G[n - 1] + (n - 2) * G[n - 2]
assert [p for p in permutations((1, 2, 3)) if not links(p)] == [(1, 3, 2), (2, 1, 3), (3, 2, 1)]

# Wrong choices
assert 720 - 600 == 120                                                     # A
assert case1 == 265 == sum(all(x != i for i, x in enumerate(p, 1)) for p in ROWS)  # B: case one alone, and derangements
assert 720 - 600 + 240 - 60 + 10 == 310                                     # D
assert sum(len(links(p)) == 5 for p in ROWS) == 1                           # D: the one row with all five links
assert 720 // 2 == 360 == 720 - 600 + 240                                   # E

# Variant: 1->2, 3->4, 5->6 banned
V = [(1, 2), (3, 4), (5, 6)]
assert [[forced(S) for S in combinations(V, j)] for j in (1, 2, 3)] == [[120] * 3, [24] * 3, [6]]
assert sum(not set(V) & set(links(p)) for p in ROWS) == 426 == 720 - 3 * 120 + 3 * 24 - 6 == 720 - 360 + 72 - 6
assert 426 not in choices + [362]  # 362 = the parent's variant

# Rows drawn in brief.md
derange = (2, 3, 4, 5, 6, 1)
assert all(x != i for i, x in enumerate(derange, 1)) and links(derange)[0] == (2, 3)
for r in [(4, 1, 6, 3, 5, 2), (3, 6, 4, 1, 5, 2), (2, 5, 1, 4, 3)]:
    assert not links(r)
assert links((3, 4, 1, 5, 2)) == [(3, 4)]

n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
print("all checks pass: 309 (Choice C), variant 426,", len(lines), "lines")
