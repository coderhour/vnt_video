"""Verify 2026-11-19-steps-one-three-move (amc_practice_amc8_counting_template:c1-823).

Dev climbs 7 steps; each move is 1, 2 or 3 steps; at most one 3-step move ("leap").
Choices: 21, 36, 41, 44, 47; correct_index 2 -> 41.
"""
from itertools import combinations
from math import factorial


def routes(n, moves=(1, 2, 3)):
    """All ordered lists of moves summing to n."""
    if n == 0:
        return [()]
    out = []
    for m in moves:
        if m <= n:
            out += [(m,) + r for r in routes(n - m, moves)]
    return out


CHOICES = [21, 36, 41, 44, 47]
CORRECT_INDEX = 2

# ---- brute force ----
all7 = routes(7)
good7 = [r for r in all7 if r.count(3) <= 1]
assert len(good7) == 41 == CHOICES[CORRECT_INDEX]

# ---- asked: example route and the bad example ----
assert sum((1, 2, 1, 3)) == 7 and (1, 2, 1, 3) in good7
assert (3, 3, 1) in all7 and (3, 3, 1) not in good7

# ---- Solution 1, case one: 1s and 2s ladder ----
ladder12 = {0: 1, 1: 1}
for k in range(2, 9):
    ladder12[k] = ladder12[k - 1] + ladder12[k - 2]
assert [ladder12[k] for k in range(1, 8)] == [1, 2, 3, 5, 8, 13, 21]
assert 1 + 2 == 3 and 2 + 3 == 5
for k in range(1, 8):
    assert ladder12[k] == len(routes(k, (1, 2)))
no_leap = [r for r in good7 if 3 not in r]
assert len(no_leap) == 21

# ---- Solution 1, case two: one leap, the rest climb 4 ----
rest4 = routes(4, (1, 2))
assert ladder12[4] == len(rest4) == 5
assert sorted(rest4) == sorted([(1, 1, 1, 1), (2, 2), (2, 1, 1), (1, 2, 1), (1, 1, 2)])
spots = {r: len(r) + 1 for r in rest4}  # before, between, after the moves
assert spots[(1, 1, 1, 1)] == 5
assert all(spots[r] == 4 for r in [(2, 1, 1), (1, 2, 1), (1, 1, 2)]) and 3 * 4 == 12
assert spots[(2, 2)] == 3
one_leap_count = sum(spots.values())
assert one_leap_count == 5 + 12 + 3 == 20
# slotting is a bijection onto the one-leap routes
slotted = set()
for r in rest4:
    for i in range(len(r) + 1):
        slotted.add(r[:i] + (3,) + r[i:])
assert slotted == {r for r in good7 if r.count(3) == 1} and len(slotted) == 20
assert 21 + 20 == 41

# ---- Solution 2: count all, remove the bad ones ----
lad3 = {0: 1, 1: 1, 2: 2}
for k in range(3, 9):
    lad3[k] = lad3[k - 1] + lad3[k - 2] + lad3[k - 3]
assert [lad3[k] for k in range(0, 8)] == [1, 1, 2, 4, 7, 13, 24, 44]
assert 1 + 1 + 2 == 4 and 1 + 2 + 4 == 7 and 2 + 4 + 7 == 13 and 4 + 7 + 13 == 24 and 7 + 13 + 24 == 44
assert len(all7) == 44
bad7 = [r for r in all7 if r.count(3) >= 2]
assert sorted(bad7) == sorted([(1, 3, 3), (3, 1, 3), (3, 3, 1)])  # hop first, middle, last
assert 3 * 3 == 9 > 7  # three leaps impossible
assert not any(r.count(3) >= 3 for r in all7)
assert 44 - 3 == 41

# ---- Traps (as spoken) ----
# A 21: forgot the leap routes = case one alone
assert len(no_leap) == 21 == CHOICES[0]
# B 36: forgot the spot after the last move -> len(r) spots instead of len(r)+1
forgot_end = sum(len(r) for r in rest4)
assert forgot_end == 4 + 3 * 3 + 2 == 15
assert 21 + 15 == 36 == CHOICES[1]
# D 44: ignored the at-most-one rule
assert len(all7) == 44 == CHOICES[3]
# E 47: added the three double-leap routes instead of subtracting
assert 44 + len(bad7) == 47 == CHOICES[4]
# no trap value accidentally equals the answer
assert len({21, 36, 44, 47, 41}) == 5

# ---- Variant: 8 steps, at most one leap ----
all8 = routes(8)
good8 = [r for r in all8 if r.count(3) <= 1]
VARIANT = len(good8)
assert VARIANT == 72
assert lad3[8] == 13 + 24 + 44 == 81 == len(all8)
bad8 = [r for r in all8 if r.count(3) >= 2]
with_two = [r for r in bad8 if sorted(r) == [2, 3, 3]]
with_hops = [r for r in bad8 if sorted(r) == [1, 1, 3, 3]]
assert len(with_two) == 3          # the two goes first, middle or last
assert len(with_hops) == 6         # hops take 2 of the 4 places
assert len(list(combinations(range(4), 2))) == 6
assert len(bad8) == 3 + 6 == 9     # (three leaps = 9 > 8 impossible)
assert 81 - 9 == 72
# cross-check by cases: no leap 34, one leap 38
rest5 = routes(5, (1, 2))
assert ladder12[8] == 34 and sum(len(r) + 1 for r in rest5) == 6 + 4 * 5 + 3 * 4 == 38
assert 34 + 38 == 72
assert VARIANT not in CHOICES

print("all checks pass: answer 41 (choice C), variant 72")
