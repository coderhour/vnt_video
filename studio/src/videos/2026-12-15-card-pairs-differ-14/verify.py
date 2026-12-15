"""verify.py for 2026-12-15-card-pairs-differ-14 (amc_practice_amc10_mock_test_template:c3-025).
Brute-forces every pairing and asserts every number used in narration.json."""
from fractions import Fraction as F
from itertools import permutations, combinations
from collections import Counter


def pairings(items):
    items = list(items)
    if not items:
        yield []
        return
    a = items[0]
    for i in range(1, len(items)):
        b = items[i]
        rest = items[1:i] + items[i + 1:]
        for p in pairings(rest):
            yield [(a, b)] + p


def score(p):
    return sum(abs(a - b) for a, b in p)


def smalls(p):
    return frozenset(min(a, b) for a, b in p)


# ---- main question: cards 1..8 ----
cards = range(1, 9)
allp = list(pairings(cards))
assert len(allp) == 105 == 7 * 5 * 3 * 1
scores = Counter(score(p) for p in allp)
# hook: the score is never odd; max 16, min 4
assert all(s % 2 == 0 for s in scores)
assert max(scores) == 16 and min(scores) == 4
good = [p for p in allp if score(p) == 14]
assert len(good) == 18
ans = F(len(good), 105)
assert ans == F(6, 35)
choices = [F(2, 35), F(3, 35), F(6, 35), F(8, 35), F(2, 5)]
assert choices.index(ans) == 2  # correct_index 2

# identity: score = bigs - smalls = 36 - 2 * smalls
assert sum(cards) == 36
for p in allp:
    s = sum(smalls(p))
    assert score(p) == 36 - 2 * s
# score 14 <=> smalls sum 11; smalls always include 1; smallest smalls sum = 1+2+3+4 = 10
assert all(1 in smalls(p) for p in allp)
assert min(sum(smalls(p)) for p in allp) == 10
assert {smalls(p) for p in good} == {frozenset({1, 2, 3, 5})}
# only 4-sets of 1..8 summing to 11: {1,2,3,5}
assert [c for c in combinations(cards, 4) if sum(c) == 11] == [(1, 2, 3, 5)]
# top score 16 only with smalls {1,2,3,4}; 24 such pairings
top = [p for p in allp if score(p) == 16]
assert len(top) == 24 and {smalls(p) for p in top} == {frozenset({1, 2, 3, 4})}
# example on screen: (1,4),(2,6),(3,7),(5,8): 3+4+4+3 = 14
ex = [(1, 4), (2, 6), (3, 7), (5, 8)]
assert [b - a for a, b in ex] == [3, 4, 4, 3] and score(ex) == 14
# bigs - smalls on that example: 25 - 11 = 14
assert sum(b for a, b in ex) == 25 and sum(a for a, b in ex) == 11 and 25 + 11 == 36

# Solution 1 count: 5 picks from {6,7,8} (3), then 1,2,3 with the other three bigs (3! = 6)
S, B = [1, 2, 3, 5], [4, 6, 7, 8]
cnt = 0
for perm in permutations(B):
    p = list(zip(S, perm))
    if all(a < b for a, b in p):
        cnt += 1
        assert score(p) == 14
assert cnt == 18 == 3 * 6
# Solution 2: all 24 matchings smalls->bigs, minus the 6 that pair 5 with 4
all_match = list(permutations(B))
assert len(all_match) == 24
bad = [perm for perm in all_match if dict(zip(S, perm))[5] == 4]
assert len(bad) == 6 == 3 * 2 * 1
assert 24 - 6 == 18
# those 6 bad ones really score 16 (4 is the smaller card there)
for perm in bad:
    assert score(list(zip(S, perm))) == 16
# 4's partner must be 1, 2 or 3 in every good pairing
assert all(any(4 in q and min(q) in (1, 2, 3) for q in p) for p in good)

# traps
assert F(6, 105) == F(2, 35)       # A: forgot 5's three choices (3! only)
assert F(9, 105) == F(3, 35)       # B: 3 x 3 (counting 3 ways instead of 3! = 6)
assert F(24, 105) == F(8, 35)      # D: all 24 matchings, 5-with-4 included
assert F(24 + 18, 105) == F(2, 5)  # E: counting score 16 too
assert F(18, 105) == F(6, 35)

# ---- variant: cards 1..6, 3 pairs, differences add to 7 ----
v = list(pairings(range(1, 7)))
assert len(v) == 15 == 5 * 3 * 1
assert sum(range(1, 7)) == 21
for p in v:
    assert score(p) == 21 - 2 * sum(smalls(p))
vg = [p for p in v if score(p) == 7]
assert {smalls(p) for p in vg} == {frozenset({1, 2, 4})}
assert [c for c in combinations(range(1, 7), 3) if sum(c) == 7] == [(1, 2, 4)]
assert len(vg) == 4 == 2 * 2
assert F(len(vg), 15) == F(4, 15)
# variant top score: smalls 1,2,3 -> 21 - 12 = 9
assert max(score(p) for p in v) == 9

print("all checks pass: answer 6/35 (18/105); variant 4/15")
