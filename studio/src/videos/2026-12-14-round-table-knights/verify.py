"""Verify amc_practice_amc8_mock_test_template:c2-791 (nine at a round table, knights and liars).

Each person says "At least one of my two neighbors is a liar." Largest possible number of knights?
Choices 3, 4, 5, 6, 7; correct_index 3 -> 6.
Every number the narration states is checked below (line refs = scene/line in narration.json).
"""
from itertools import product

CHOICES = [3, 4, 5, 6, 7]
CORRECT_INDEX = 3


def valid(seat):
    """seat: tuple of 'K'/'L' around a circle. Knights' claim true, liars' claim false."""
    n = len(seat)
    for i, s in enumerate(seat):
        nb = (seat[i - 1], seat[(i + 1) % n])
        claim = 'L' in nb  # at least one neighbor is a liar
        if s == 'K' and not claim:
            return False
        if s == 'L' and claim:
            return False
    return True


def seatings(n):
    return [s for s in product('KL', repeat=n) if valid(s)]


def max_knights_dp(n):
    """Max knights on an n-cycle via the two rules (liars apart, every knight touches a liar),
    checked by brute force for small n and by DP over the cycle for big n."""
    best = -1
    # state: (first two seats) fixed, walk around; track last two seats
    for a, b in product('KL', repeat=2):
        # dp[(prev, cur)] = max knights so far (seats 0..i)
        dp = {(a, b): (a == 'K') + (b == 'K')}
        for _ in range(2, n):
            nd = {}
            for (p, c), v in dp.items():
                for x in 'KL':
                    # check seat c with neighbors p, x
                    claim = 'L' in (p, x)
                    if (c == 'K') != claim:
                        continue
                    key = (c, x)
                    nd[key] = max(nd.get(key, -1), v + (x == 'K'))
            dp = nd
        for (p, c), v in dp.items():
            seat = (p, c, a, b)  # seat n-1 = c (nbrs p, a), seat 0 = a (nbrs c, b)
            ok1 = (c == 'K') == ('L' in (p, a))
            ok0 = (a == 'K') == ('L' in (c, b))
            if ok1 and ok0:
                best = max(best, v)
    return best


# ---- main question ----
S9 = seatings(9)
counts9 = sorted({s.count('K') for s in S9})
print('possible knight counts for 9:', counts9)
ans = max(counts9)
assert ans == 6 == CHOICES[CORRECT_INDEX]
assert max_knights_dp(9) == 6

# rules (sol1 L2-L4): every knight has a liar neighbor; both of a liar's neighbors are knights
for s in S9:
    for i, x in enumerate(s):
        nb = (s[i - 1], s[(i + 1) % 9])
        if x == 'K':
            assert 'L' in nb
        else:
            assert nb == ('K', 'K')

# sol1 L5-L7: 7 knights -> 2 liars, each liar 2 neighbors -> at most 4 knights touch a liar, 3 with none
assert 9 - 7 == 2 and 2 * 2 == 4 and 7 - 4 == 3
for s in product('KL', repeat=9):
    if s.count('K') == 7:
        assert not valid(s)
        touched = {j % 9 for i, x in enumerate(s) if x == 'L' for j in (i - 1, i + 1)}
        assert sum(1 for j in range(9) if s[j] == 'K' and j not in touched) >= 3
# "more knights means even fewer liars" -> 8 and 9 knights also fail
assert 8 not in counts9 and 9 not in counts9
# sol1 L8-L9: six knights, three liars, KKL three times works
best = tuple('KKL' * 3)
assert valid(best) and best.count('K') == 6 and best.count('L') == 3

# sol2: liars split knights into groups; any group of 3+ knights fails (middle knight has no liar)
def groups(s):
    n = len(s)
    i0 = s.index('L')
    r = s[i0:] + s[:i0]
    out, run = [], 0
    for x in r[1:] + ('L',):
        if x == 'K':
            run += 1
        else:
            out.append(run)
            run = 0
    return out

for s in S9:
    g = groups(s)
    assert len(g) == s.count('L') and max(g) <= 2 and sum(g) == s.count('K')
    assert s.count('K') <= 2 * s.count('L')
# K <= 2(9-K) = 18 - 2K  ->  3K <= 18  ->  K <= 6
assert max(K for K in range(10) if K <= 2 * (9 - K)) == 6
assert max(K for K in range(10) if 3 * K <= 18) == 6
# "When would you pick this one? Ninety-nine seats allow at most sixty-six knights."
assert max(K for K in range(100) if 3 * K <= 2 * 99) == 66
assert max_knights_dp(99) == 66
assert valid(tuple('KKL' * 33))

# ---- traps ----
# E 7: only keeping liars apart -> 2 liars touch at most 4 knights, other 3 would be lying (checked above)
# C 5: alternate knight, liar around the table -> valid, 5 knights, 4 liars
alt = tuple('KLKLKLKLK')
assert valid(alt) and alt.count('K') == 5 and alt.count('L') == 4
# B 4: the most LIARS
assert max(s.count('L') for s in S9) == 4
# A 3: liars in the best seating
assert best.count('L') == 3
# 3 or 4 knights can't happen: needs 5 or 6 liars, nine seats can't keep five liars apart
assert 3 not in counts9 and 4 not in counts9
max_apart = max(s.count('L') for s in product('KL', repeat=9)
                if all(not (s[i] == 'L' and s[(i + 1) % 9] == 'L') for i in range(9)))
assert max_apart == 4

# ---- variant: eleven people, same sentence ----
S11 = seatings(11)
v = max(s.count('K') for s in S11)
assert v == 7 == max_knights_dp(11)
# K <= 2(11-K) = 22 - 2K -> 3K <= 22; 7*3 = 21, 8*3 = 24
assert 7 * 3 == 21 and 8 * 3 == 24 and 21 <= 22 < 24
assert max(K for K in range(12) if 3 * K <= 22) == 7
# four liars with knight groups 2, 2, 2, 1
vs = tuple('KKL' + 'KKL' + 'KKL' + 'KL')
assert len(vs) == 11 and valid(vs) and vs.count('K') == 7 and vs.count('L') == 4
assert sorted(groups(vs)) == [1, 2, 2, 2]

# figure check: pre-pause table shows nine seats, no arrangement (no K/L coloring) -> nothing to leak
print('answer', ans, '(choice', 'ABCDE'[CORRECT_INDEX] + ')', '| variant', v, '| 99 seats', max_knights_dp(99))
print('all checks passed')
