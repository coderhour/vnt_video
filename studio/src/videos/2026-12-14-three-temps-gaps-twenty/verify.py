"""verify.py for amc_practice_amc8_arithmetic_template:c1-786 (run: python3 verify.py)."""
from itertools import combinations, combinations_with_replacement

S = [-6, -4, -1, 0, 3, 4, 6]
CHOICES = [2, 4, 6, 8, 12]
CORRECT_INDEX = 3


def f(a, b, c):
    return abs(a - b) + abs(b - c) + abs(c - a)


triples = list(combinations(S, 3))
assert len(triples) == 35
good = [t for t in triples if f(*t) == 20]
assert len(good) == CHOICES[CORRECT_INDEX] == 8, good

# Rule stated in narration: sum = twice the gap from smallest to largest (every triple)
for t in triples:
    assert f(*t) == 2 * (max(t) - min(t))
# Sorted s < m < L: (m - s) + (L - m) + (L - s); middle cancels
for s, m, L in triples:
    assert (m - s) + (L - m) + (L - s) == 2 * L - 2 * s

# Ends must be 10 apart: exactly two end pairs, 4 middles each
pairs = [(x, y) for x, y in combinations(S, 2) if y - x == 10]
assert pairs == [(-6, 4), (-4, 6)]
mid = {p: [z for z in S if p[0] < z < p[1]] for p in pairs}
assert mid[(-6, 4)] == [-4, -1, 0, 3] and mid[(-4, 6)] == [-1, 0, 3, 4]
assert len(mid[(-6, 4)]) + len(mid[(-4, 6)]) == 4 + 4 == 8
assert 4 - (-6) == 10 and 6 - (-4) == 10
# biggest possible gap: -6 to 6 is 12 -> sum 24, so 20 is reachable only with gap 10
assert max(f(*t) for t in triples) == 24
# lists of other candidates: -1 + 10 = 9, 0 + 10 = 10, 3 + 10 = 13 not in list
assert all((x + 10) not in S for x in [-1, 0, 3, 4, 6])  # spoken: negative one, zero, three, four and six

# Example in "asked": three, negative one, six -> gaps 4, 7, 3 -> 14 (not 20)
assert (abs(3 - (-1)), abs(-1 - 6), abs(6 - 3)) == (4, 7, 3) and f(3, -1, 6) == 14 and 4 + 7 + 3 == 14
# Walk picture example (sol1): -6 -> 0 -> 4 -> back to -6: 6 + 4 + 10 = 20
assert abs(0 - (-6)) == 6 and abs(4 - 0) == 4 and abs(-6 - 4) == 10 and 6 + 4 + 10 == 20
assert f(-6, 0, 4) == 20

# Solution 2: count by the middle number
by_mid = {m: sum(1 for t in good if sorted(t)[1] == m) for m in S}
assert by_mid == {-6: 0, -4: 1, -1: 2, 0: 2, 3: 2, 4: 1, 6: 0}
assert 1 + 2 + 2 + 2 + 1 == 8

# Traps (as spoken)
# 2: counted the end pairs only, forgot to choose the middle
assert len(pairs) == 2 == CHOICES[0]
# 4: only one end pair (bank note)
assert len(mid[(-6, 4)]) == 4 == CHOICES[1]
# 6: thought negative four and four were "used up" as ends of the other pair -> 3 + 3
t6 = len([z for z in mid[(-6, 4)] if z != -4]) + len([z for z in mid[(-4, 6)] if z != 4])
assert t6 == 3 + 3 == 6 == CHOICES[2]
# 12: let a number repeat (like negative six, negative six, four) -> 8 + 4
rep = [t for t in combinations_with_replacement(S, 3) if f(*t) == 20 and len(set(t)) < 3]
assert sorted(rep) == sorted([(-6, -6, 4), (-6, 4, 4), (-4, -4, 6), (-4, 6, 6)])
assert 8 + len(rep) == 12 == CHOICES[4]
# check that repeat example: 0 + 10 + 10 = 20
assert abs(-6 - (-6)) == 0 and f(-6, -6, 4) == 0 + 10 + 10 == 20

# Variant: list -5, -2, -1, 1, 4, 5, 7; three different numbers, gaps add to 18
V = [-5, -2, -1, 1, 4, 5, 7]
vgood = [t for t in combinations(V, 3) if f(*t) == 18]
assert len(vgood) == 7
vpairs = [(x, y) for x, y in combinations(V, 2) if y - x == 9]
assert vpairs == [(-5, 4), (-2, 7)]
assert [z for z in V if -5 < z < 4] == [-2, -1, 1]
assert [z for z in V if -2 < z < 7] == [-1, 1, 4, 5]
assert 18 // 2 == 9 and 4 - (-5) == 9 and 7 - (-2) == 9 and 3 + 4 == 7

print("all checks pass: answer", CHOICES[CORRECT_INDEX], "(choice D), variant 7")
