"""Verify amc_practice_amc8_counting_template:c1-617 (four kids at a round table, 8 candies,
no two neighbours both get zero) and every number the narration says."""
from itertools import product
from math import comb

SEATS = 4  # seats 0..3 around the table (top, right, bottom, left); i and i+1 mod 4 are neighbours


def shares(n, kids=SEATS):
    return [s for s in product(range(n + 1), repeat=kids) if sum(s) == n]


def ok(s):
    k = len(s)
    return not any(s[i] == 0 and s[(i + 1) % k] == 0 for i in range(k))


def count(n):
    return sum(ok(s) for s in shares(n))


choices = [119, 126, 133, 137, 165]
correct_index = 2
ANS = count(8)
assert ANS == 133 == choices[correct_index], ANS

# Solution 1: cases by who gets zero
allsh = shares(8)
zeros = lambda s: [i for i in range(4) if s[i] == 0]
none = [s for s in allsh if not zeros(s)]
one = [s for s in allsh if len(zeros(s)) == 1]
two_across = [s for s in allsh if zeros(s) in ([0, 2], [1, 3])]
assert len(none) == 35 == comb(7, 3) == 7 * 6 * 5 // 6 and 7 * 6 * 5 == 210
assert 7 == len(range(1, 8)) and 3 * 2 * 1 == 6
assert len(one) == 84 == 4 * 21 and 21 == comb(7, 2) == 7 * 6 // 2
assert all(ok(s) for s in one)  # one zero never breaks the rule
assert len(two_across) == 14 == 2 * 7
assert all(ok(s) for s in two_across)
# three zeros always includes two neighbours
assert all(not ok(s) for s in allsh if len(zeros(s)) == 3)
# two zeros side by side: not allowed
assert all(not ok(s) for s in allsh if len(zeros(s)) == 2 and zeros(s) not in ([0, 2], [1, 3]))
assert 35 + 84 + 14 == 133
# every valid share is in exactly one case
assert sorted(none + one + two_across) == sorted(s for s in allsh if ok(s))

# Solution 2: all shares minus bad
assert len(allsh) == 165 == comb(11, 3) == 11 * 10 * 9 // 6 and 11 * 10 * 9 == 990
bad2 = [s for s in allsh if len(zeros(s)) == 2 and not ok(s)]
bad3 = [s for s in allsh if len(zeros(s)) == 3]
assert len(bad2) == 28 == 4 * 7  # 4 neighbour pairs, 7 ways each
assert len(bad3) == 4  # one kid takes all eight
assert len([s for s in allsh if not ok(s)]) == 32 == 28 + 4
assert 165 - 28 - 4 == 133

# Traps (as spoken)
assert comb(11, 3) == 165                 # ignore the rule (bank note)
assert 35 + 84 == 119                     # forget two zeros across the table
assert 35 + 84 + 7 == 126                 # only one pair across the table
assert 133 + 4 == 137                     # also let one kid take all eight
assert all(not ok(s) for s in bad3)       # ...but then two zero-kids are neighbours

# Variant: same table, same rule, 6 candies
V = count(6)
assert V == 60, V
assert comb(5, 3) == 10 == 5 * 4 * 3 // 6
assert 4 * comb(5, 2) == 40 and comb(5, 2) == 10
assert 2 * 5 == 10 and len(range(1, 6)) == 5
assert 10 + 40 + 10 == 60
assert V not in choices

# Figure: no lengths; seats are just four positions on a circle (nothing to scale).
print("all checks pass: answer", ANS, "(choice C), variant", V)
