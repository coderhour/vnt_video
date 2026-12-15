"""Checks for 2026-12-15-red-and-blue-both-out (amc_practice_amc10_counting_template:c2-031).

Bag: 3 red, 3 blue, 2 green. Draw without replacement until at least one red AND one blue are out.
Expected number of draws = 45/14 (choice C). Every number said in narration.json is asserted here.
"""
from fractions import Fraction as F
from itertools import permutations


def arrangements(bag):
    return sorted(set(permutations(bag)))


def first(seq, colors):
    return next(i + 1 for i, c in enumerate(seq) if c in colors)


def stop(seq):
    return max(first(seq, 'R'), first(seq, 'B'))


def avg(vals):
    vals = list(vals)
    return F(sum(vals), len(vals))


# ---- main question: brute force over all 560 equally likely colour orders ----
BAG = 'RRRBBBGG'
arr = arrangements(BAG)
assert len(arr) == 560
ANS = avg(stop(s) for s in arr)
assert ANS == F(45, 14)
choices = [F(9, 7), F(9, 4), F(45, 14), F(18, 5), F(9, 2)]
assert choices.index(ANS) == 2  # correct_index 2 = C

# ---- the averages used in both solutions ----
ER = avg(first(s, 'R') for s in arr)
EB = avg(first(s, 'B') for s in arr)
EMIN = avg(first(s, 'RB') for s in arr)
assert ER == F(9, 4) and EB == F(9, 4) and EMIN == F(9, 7)
assert ER + EB == F(9, 2)  # trap E
assert F(9, 2) - F(9, 7) == F(63, 14) - F(18, 14) == F(45, 14)

# later = first red + first blue - earlier, for EVERY shuffle (example: blue at 2, red at 5)
for s in arr:
    r, b = first(s, 'R'), first(s, 'B')
    assert max(r, b) == r + b - min(r, b)
assert max(2, 5) + min(2, 5) == 7 == 2 + 5

# gap rule: first of g special balls out of N is at (N+1)/(g+1)
def gap_rule(N, g):
    return F(N + 1, g + 1)
assert gap_rule(8, 3) == ER and gap_rule(8, 6) == EMIN
# gap pieces: 5 non-reds in 4 gaps -> 5/4 before the first red; 2 greens, each first among 7 with chance 1/7
assert ER - 1 == F(5, 4) == 5 * F(1, 4)
assert EMIN - 1 == F(2, 7) == 2 * F(1, 7)
# one non-red ball among itself + 3 reds is first with chance 1/4 (brute force)
four = arrangements('XRRR')
assert avg(1 if s[0] == 'X' else 0 for s in four) == F(1, 4)

# ---- solution 1: ignore the greens ----
rb = arrangements('RRRBBB')
assert len(rb) == 20
J = {k: F(sum(1 for s in rb if stop(s) == k), len(rb)) for k in range(1, 7)}
assert J[2] == F(3, 5) and J[3] == F(3, 10) and J[4] == F(1, 10)
assert J[1] == J[5] == J[6] == 0
assert F(3, 5) == F(3, 5)  # 3 of the 5 left are blue
assert F(2, 5) * F(3, 4) == F(3, 10)
assert F(2, 5) * F(1, 4) == F(1, 10)
EJ = 2 * F(3, 5) + 3 * F(3, 10) + 4 * F(1, 10)
assert EJ == F(5, 2) == avg(stop(s) for s in rb)

# each green lands in one of 7 gaps among the 6 red/blue balls, equally likely (brute force)
for k in (2, 3, 4):
    # stop at red-or-blue ball k: chance a given green is in front = k/7
    cnt = tot = 0
    for s in arr:
        if stop([c for c in s if c != 'G']) != k:
            continue
        # position in the full row of the k-th red/blue ball
        seen = 0
        for i, c in enumerate(s):
            if c != 'G':
                seen += 1
                if seen == k:
                    pos = i + 1
                    break
        cnt += pos
        tot += 1
    assert F(cnt, tot) == k + 2 * F(k, 7) == F(9, 7) * k
assert 2 + 2 * F(2, 7) == 2 + F(4, 7) == F(18, 7)
assert 3 + F(6, 7) == F(27, 7) and 4 + F(8, 7) == F(36, 7)
assert F(9, 7) * F(5, 2) == F(45, 14) == ANS
# same answer by cases
assert F(3, 5) * F(18, 7) + F(3, 10) * F(27, 7) + F(1, 10) * F(36, 7) == ANS

# ---- traps: ordering sanity (said in narration) ----
assert F(9, 4) < ANS < F(9, 2)
assert F(18, 5) != ANS and F(18, 5) > ANS

# ---- variant: 2 red, 3 blue, 1 green ----
VB = 'RRBBBG'
varr = arrangements(VB)
VANS = avg(stop(s) for s in varr)
assert VANS == F(35, 12)
assert avg(first(s, 'R') for s in varr) == gap_rule(6, 2) == F(7, 3)
assert avg(first(s, 'B') for s in varr) == gap_rule(6, 3) == F(7, 4)
assert avg(first(s, 'RB') for s in varr) == gap_rule(6, 5) == F(7, 6)
assert F(7, 3) + F(7, 4) - F(7, 6) == F(28 + 21 - 14, 12) == F(35, 12)
# variant traps for the worked answer: adding both waits gives 49/12
assert F(7, 3) + F(7, 4) == F(49, 12)

print('all checks pass: answer', ANS, '| variant', VANS)
