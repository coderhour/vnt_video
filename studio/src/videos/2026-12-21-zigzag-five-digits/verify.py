"""verify.py for 2026-12-21-zigzag-five-digits (amc_practice_amc8_counting_template:c1-710).

Digits 1-5 once each, pattern up, down, up, down (a1<a2>a3<a4>a5). Answer 16 (choice index 3).
Variant: digits 1-4 once each, up, down, up (a1<a2>a3<a4). Answer 5.
Every number the narration states is checked below.
"""
from itertools import permutations as P
from math import comb, factorial

CHOICES = [8, 10, 14, 16, 32]
CORRECT_INDEX = 3


def up_down(p):
    return all((p[i] < p[i + 1]) if i % 2 == 0 else (p[i] > p[i + 1]) for i in range(len(p) - 1))


def down_up(p):
    return all((p[i] > p[i + 1]) if i % 2 == 0 else (p[i] < p[i + 1]) for i in range(len(p) - 1))


U = [p for p in P(range(1, 6)) if up_down(p)]
assert len(U) == 16 == CHOICES[CORRECT_INDEX]

# example in the prompt / asked scene
assert up_down((1, 4, 2, 5, 3))

# Solution 1: five is never in a valley (spots 1, 3, 5), only second or fourth
assert all(p.index(5) in (1, 3) for p in U)
case2 = [p for p in U if p[1] == 5]
case4 = [p for p in U if p[3] == 5]
assert len(case2) == 8 and len(case4) == 8
# case one: first digit any of 4; spot four gets the biggest of the remaining three; other two either order
assert len({p[0] for p in case2}) == 4
for p in case2:
    assert p[3] == max(p[2:]), p
assert all(sum(1 for p in case2 if p[0] == f) == 2 for f in (1, 2, 3, 4))
assert 4 * 2 == 8
# worked example: first digit 1 -> 15243 and 15342
assert sorted(p for p in case2 if p[0] == 1) == [(1, 5, 2, 4, 3), (1, 5, 3, 4, 2)]
# reading backwards maps case one onto case two, both ways
assert sorted(tuple(reversed(p)) for p in case2) == sorted(case4)
assert tuple(reversed((1, 5, 2, 4, 3))) == (3, 4, 2, 5, 1) and up_down((3, 4, 2, 5, 1))
assert 8 + 8 == 16

# Solution 2: pick the peaks
peaks = {}
for p in U:
    peaks.setdefault(frozenset((p[1], p[3])), []).append(p)
assert set(peaks) == {frozenset({5, 4}), frozenset({5, 3})}
# one and two can't be peaks (a peak needs two smaller neighbours; only one digit is smaller than two)
assert not any(1 in (p[1], p[3]) or 2 in (p[1], p[3]) for p in U)
assert len(peaks[frozenset({5, 4})]) == 12 == 2 * factorial(3) and factorial(3) == 3 * 2 * 1 == 6
# with peaks 5 and 4, every arrangement of 1,2,3 in the valleys works
for left5 in (True, False):
    for v in P((1, 2, 3)):
        a, b = (5, 4) if left5 else (4, 5)
        assert up_down((v[0], a, v[1], b, v[2]))
five_three = sorted(peaks[frozenset({5, 3})])
assert five_three == sorted([(4, 5, 1, 3, 2), (4, 5, 2, 3, 1), (2, 3, 1, 5, 4), (1, 3, 2, 5, 4)])
assert len(five_three) == 4
# four sits at an end, next to five
for p in five_three:
    i = p.index(4)
    assert i in (0, 4) and p[1 if i == 0 else 3] == 5
assert 12 + 4 == 16

# Traps (as spoken)
# 8: only five-second numbers
assert len(case2) == 8 == CHOICES[0]
# 32: also counting down-first numbers like 41523; there are sixteen of those
D = [p for p in P(range(1, 6)) if down_up(p)]
assert len(D) == 16 and down_up((4, 1, 5, 2, 3)) and not up_down((4, 1, 5, 2, 3))
assert 16 + 16 == 32 == CHOICES[4]
# 14: peaks five and three counted on one side only: 12 + 2; 23154 is one of the flipped ones
assert 12 + 2 == 14 == CHOICES[2]
assert up_down((2, 3, 1, 5, 4)) and (2, 3, 1, 5, 4)[3] == 5
# 10: choosing two peak digits, ten pairs, one number per pair
assert comb(5, 2) == 10 == CHOICES[1]
assert len(peaks.get(frozenset({1, 2}), [])) == 0

# Variant: digits 1-4, up, down, up
V = [p for p in P(range(1, 5)) if up_down(p)]
assert len(V) == 5
assert up_down((1, 3, 2, 4))
assert all(p.index(4) in (1, 3) for p in V)
v2 = [p for p in V if p[1] == 4]
v4 = [p for p in V if p[3] == 4]
assert len(v2) == 3 and len({p[0] for p in v2}) == 3
assert all(p[2] < p[3] for p in v2)  # remaining two go up: one order
assert len(v4) == 2 and all(p[1] == max(p[:3]) for p in v4)
assert 3 + 2 == 5

print("U =", ["".join(map(str, p)) for p in U])
print("variant =", ["".join(map(str, p)) for p in V])
print("all checks pass: answer 16 (index 3), variant 5")
