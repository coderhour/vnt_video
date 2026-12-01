"""Verify amc_practice_amc10_algebra_template:c7-003 (three-way quiz scores) and its variant."""
from collections import Counter, defaultdict
from math import comb


def ways(n, right, wrong):
    """score -> list of (r, w) mixes (blanks = n - r - w)."""
    d = defaultdict(list)
    for r in range(n + 1):
        for w in range(n + 1 - r):
            d[right * r - wrong * w].append((r, w))
    return d


# ---- main question: 20 questions, +5 right, -2 wrong, 0 blank
D = ways(20, 5, 2)
mult = Counter(len(v) for v in D.values())
assert mult == {1: 49, 2: 49, 3: 28}, mult
assert len(D) == 126                       # choice E: every reachable score
assert sum(1 for v in D.values() if len(v) == 2) == 49   # choice D: exactly two ways
answer = mult[3]
assert answer == 28
choices = [21, 28, 36, 49, 126]
assert choices.index(answer) == 1          # bank correct_index = 1 (B)

# score 0 has exactly three ways: all blank, 2R+5W, 4R+10W
assert sorted(D[0]) == [(0, 0), (2, 5), (4, 10)]
assert 6 + 15 == 21 > 20

# ties come only from the trade (+2 right, +5 wrong): 5*dr = 2*dw
for v in D.values():
    v = sorted(v)
    for a, b in zip(v, v[1:]):
        assert (b[0] - a[0], b[1] - a[1]) == (2, 5)

# solution 1: three-way scores <-> starts (r, w) with r + w <= 6 (each gives a distinct score)
starts = [(r, w) for r in range(7) for w in range(7 - r)]
assert len(starts) == 28 == sum(range(1, 8)) == comb(8, 2)
three = {s for s, v in D.items() if len(v) == 3}
assert {5 * r - 2 * w for r, w in starts} == three
assert all(min(D[s])[0] + min(D[s])[1] <= 6 for s in three)
# a start can't have a mix one trade before it (needs r>=2, w>=5 -> r+w>=7)
assert all(not (r >= 2 and w >= 5) for r, w in starts)
# no fourth mix ever: 7*3 = 21 > 20 questions
assert max(len(v) for v in D.values()) == 3

# solution 2: the top mix of each 3-chain = dots with R>=4, W>=10, R+W<=20; rows 7,6,...,1
tops = [(R, W) for R in range(21) for W in range(21 - R) if R >= 4 and W >= 10]
assert len(tops) == 28
assert [sum(1 for R, W in tops if W == k) for k in range(10, 17)] == [7, 6, 5, 4, 3, 2, 1]
assert {5 * R - 2 * W for R, W in tops} == three
assert all(max(D[s]) in tops for s in three)

# trap story: off-by-one counts
assert sum(1 for r in range(7) for w in range(7) if r + w <= 5) == 21   # choice A (stop at 5 answered)
assert sum(1 for r in range(8) for w in range(8) if r + w <= 7) == 36   # choice C (allow 7 answered)
assert 7 + 14 == 21 > 20

# ---- variant: 14 questions, +3 right, -2 wrong: trade = 2 right + 3 wrong (5 questions)
V = ways(14, 3, 2)
vm = Counter(len(v) for v in V.values())
assert vm[3] == 15 == sum(range(1, 6)), vm
assert max(len(v) for v in V.values()) == 3                     # a fourth way needs 15 > 14
assert sorted(V[0]) == [(0, 0), (2, 3), (4, 6)]
for v in V.values():
    v = sorted(v)
    for a, b in zip(v, v[1:]):
        assert (b[0] - a[0], b[1] - a[1]) == (2, 3)
vstarts = {3 * r - 2 * w for r in range(5) for w in range(5 - r)}
assert vstarts == {s for s, v in V.items() if len(v) == 3}

print("all checks pass: answer 28 (B); variant 15")
