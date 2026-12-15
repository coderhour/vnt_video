"""Verify amc_practice_amc10_mixed_template:c3-005 (five gaps add to 21) and every spoken number."""
from itertools import combinations, permutations
from math import factorial


def pairings(nums):
    nums = list(nums)
    if not nums:
        yield []
        return
    a = nums[0]
    for i in range(1, len(nums)):
        b = nums[i]
        rest = nums[1:i] + nums[i + 1:]
        for p in pairings(rest):
            yield [(a, b)] + p


def gap_sum(p):
    return sum(abs(a - b) for a, b in p)


def top(p):
    return frozenset(max(a, b) for a, b in p)


# --- main question ---
N = range(1, 11)
all_p = list(pairings(N))
assert len(all_p) == 945 == 9 * 7 * 5 * 3 * 1
good = [p for p in all_p if gap_sum(p) == 21]
ans = len(good)
choices = [144, 192, 216, 240, 288]
correct_index = 0
assert ans == choices[correct_index] == 144, ans

# asked L2: 1-2, 3-4, ... gives five gaps of one, total 5
assert gap_sum([(1, 2), (3, 4), (5, 6), (7, 8), (9, 10)]) == 5

# sol1: sum 55, top - bottom = 21, 21 + 55 = 76, top = 38
assert sum(N) == 55 and 21 + 55 == 76 and 76 // 2 == 38 and 55 - 38 == 17
assert sum(range(6, 11)) == 40 and 40 - 38 == 2
tops = {top(p) for p in good}
T1, T2 = frozenset({4, 7, 8, 9, 10}), frozenset({5, 6, 8, 9, 10})
assert tops == {T1, T2}
assert [set(c) for c in combinations(N, 5) if sum(c) == 38] == [{4, 7, 8, 9, 10}, {5, 6, 8, 9, 10}] or \
    sorted(sorted(c) for c in combinations(N, 5) if sum(c) == 38) == [[4, 7, 8, 9, 10], [5, 6, 8, 9, 10]]
assert sum(T1) == sum(T2) == 38
# bottoms
assert set(N) - T1 == {1, 2, 3, 5, 6} and set(N) - T2 == {1, 2, 3, 4, 7}
# per team counts
c1 = sum(1 for p in good if top(p) == T1)
c2 = sum(1 for p in good if top(p) == T2)
assert c1 == c2 == 72 == 3 * 24 and factorial(4) == 24 == 4 * 3 * 2 * 1
assert 72 + 72 == 144
# every pairing has top-team sum 38 iff gap sum 21
assert all((sum(top(p)) == 38) == (gap_sum(p) == 21) for p in all_p)

# sol2: bottom = 17, 1..5 = 15, +2: 5->7 or 4->6
assert sum(range(1, 6)) == 15 and 17 - 15 == 2
assert sorted({1, 2, 3, 4, 7}) == sorted(set(N) - T2) and sorted({1, 2, 3, 5, 6}) == sorted(set(N) - T1)
# greedy from biggest bottom: 3*4*3*2*1 and 4*3*3*2*1
assert 3 * 4 * 3 * 2 * 1 == 72 and 4 * 3 * 3 * 2 * 1 == 72


def greedy(topset, bottom):
    avail = set(topset)
    total = 1
    for a in sorted(bottom, reverse=True):
        k = sum(1 for b in avail if b > a)
        total *= k
        avail.remove(min(b for b in avail if b > a))  # count is independent of which
    return total


assert greedy(T2, {1, 2, 3, 4, 7}) == 72 and greedy(T1, {1, 2, 3, 5, 6}) == 72

# traps
assert 2 * 4 * 24 == 192            # B: four partners for the tight number
assert 3 * 72 == 216                # C: three teams
# C story: 7 down by 2, or 6 and 7 down by 1 each, both give {5,6,8,9,10}
assert ({6, 7, 8, 9, 10} - {7}) | {5} == set(T2) == ({6, 7, 8, 9, 10} - {6, 7}) | {5, 6}
assert 2 * factorial(5) == 240 and factorial(5) == 120  # D
assert 2 * 144 == 288               # E
# no other 2-drop works: dropping 8,9,10 by 2 repeats a number
for x in (8, 9, 10):
    assert x - 2 in {6, 7, 8, 9, 10} - {x}

# --- variant: 1..8 into 4 pairs, gaps add to 12 ---
M = range(1, 9)
vp = list(pairings(M))
assert len(vp) == 105
vgood = [p for p in vp if gap_sum(p) == 12]
assert len(vgood) == 24
assert sum(M) == 36 and (36 + 12) // 2 == 24 and sum(range(5, 9)) == 26
V1, V2 = frozenset({3, 6, 7, 8}), frozenset({4, 5, 7, 8})
assert {top(p) for p in vgood} == {V1, V2}
assert sum(1 for p in vgood if top(p) == V1) == 12 == 2 * 6
assert sum(1 for p in vgood if top(p) == V2) == 12 == 2 * 6
assert set(M) - V1 == {1, 2, 4, 5} and set(M) - V2 == {1, 2, 3, 6}
assert 12 + 12 == 24
print("OK: answer", ans, "(choice A); variant", len(vgood))
