"""Verify 2026-12-01-halves-in-groups (amc_practice_amc8_mixed_template:c2-008). Run: python3 verify.py"""
from fractions import Fraction as F

# Build the list by brute force: group n = 1/n, 2/(n-1), ..., n/1
lst, where = [], []  # where[i] = (group, spot in group)
for n in range(1, 40):
    for k in range(1, n + 1):
        lst.append((k, n + 1 - k)); where.append((n, k))

def nth(target, m):
    c = 0
    for i, (a, b) in enumerate(lst):
        if F(a, b) == target:
            c += 1
            if c == m:
                return i + 1, (a, b), where[i]

choices = [59, 96, 101, 110, 142]; correct_index = 1
pos, frac, gs = nth(F(1, 2), 5)
assert pos == 96 and frac == (5, 10) and gs == (14, 5), (pos, frac, gs)
assert choices[correct_index] == pos
assert len([c for c in choices if c == pos]) == 1

# Question scene: first groups as read
assert lst[:10] == [(1,1),(1,2),(2,1),(1,3),(2,2),(3,1),(1,4),(2,3),(3,2),(4,1)]

# sol1-sum: every fraction in group n has top+bottom = n+1; top = spot in group
for (a, b), (n, k) in zip(lst, where):
    assert a + b == n + 1 and a == k
# sol1-halves: k/(2k) -> sum 3k -> group 3k-1, spot k
halves = [(k, 2*k) for k in range(1, 6)]
assert [3*k - 1 for k in range(1, 6)] == [2, 5, 8, 11, 14]
for k in range(1, 6):
    p, fr, g = nth(F(1, 2), k)
    assert fr == (k, 2*k) and g == (3*k - 1, k)
assert 5 + 10 == 15 and 15 - 1 == 14
# check line: group five is 1/5, 2/4, 3/3 (then 4/2, 5/1)
assert [lst[i] for i in range(len(lst)) if where[i][0] == 5][:3] == [(1,5),(2,4),(3,3)]
# group 14 begins 1/14, 2/13, 3/12, 4/11, 5/10
assert [lst[i] for i in range(len(lst)) if where[i][0] == 14][:5] == [(1,14),(2,13),(3,12),(4,11),(5,10)]

# sol1-count: groups 1..13 pair up: six pairs of 14 plus middle 7
assert sum(range(1, 14)) == 91 == 6*14 + 7 and 6*14 == 84 and 84 + 7 == 91
assert [(i, 14 - i) for i in range(1, 7)][-1] == (6, 8)
assert 91 + 5 == 96 == pos

# sol2: places of halves 2, 12, 31, 59, 96; jumps 10, 19, 28, 37 (grow by 9)
places = [nth(F(1, 2), k)[0] for k in range(1, 6)]
assert places == [2, 12, 31, 59, 96], places
jumps = [b - a for a, b in zip(places, places[1:])]
assert jumps == [10, 19, 28, 37]
assert 1 + 1 == 2  # one fraction in group 1, then 1/2 first in group 2
assert 2 + 3 + 4 == 9 and 9 + 1 == 10 and 2 + 10 == 12  # skip groups 2,3,4 then one step
for k in range(1, 5):  # same spot three groups later skips groups 3k-1, 3k, 3k+1 (9k), +1
    assert jumps[k-1] == (3*k-1) + 3*k + (3*k+1) + 1
    if k > 1:  # each of the 3 skipped groups is 3 longer than last time -> +9
        assert jumps[k-1] - jumps[k-2] == 9
assert 59 + 37 == 96

# traps (as spoken)
p4 = nth(F(1, 2), 4); assert p4[0] == 59 and p4[1] == (4, 8) and sum(range(1, 11)) == 55 and 55 + 4 == 59
p6 = nth(F(1, 2), 6); assert p6[0] == 142 and p6[1] == (6, 12) and sum(range(1, 17)) == 136 and 136 + 6 == 142
assert 91 + 10 == 101            # bottom 10 used as spot
assert sum(range(1, 15)) == 105 and 91 + 14 + 5 == 110 == 105 + 5   # placed in group 15
assert 14 + 1 == 15

# variant: fraction equal to 1/3 for the 4th time
vp, vf, vg = nth(F(1, 3), 4)
assert vp == 109 and vf == (4, 12) and vg == (15, 4), (vp, vf, vg)
assert 4 + 12 == 16 and sum(range(1, 15)) == 105 == 7 * 15 and 105 + 4 == 109
assert [(i, 15 - i) for i in range(1, 8)][-1] == (7, 8)

# off-scale/pre-pause: nothing on screen before the pause sums to 96 (only groups 1-4 drawn: 10 fractions)
assert sum(range(1, 5)) == 10
print("all checks pass: answer 96 (choice B, index 1), variant 109")
