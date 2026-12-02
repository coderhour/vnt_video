"""Verify amc_practice_amc8_mock_test_template:c2-716 (buses every 12, 18, 30 min; 6 AM-6 PM inclusive).

Run: python3 verify.py
"""
from math import gcd
from functools import reduce


def lcm(*xs):
    return reduce(lambda a, b: a * b // gcd(a, b), xs)


def exactly_two(periods, window):
    """Brute force: minutes 0..window inclusive, count minutes where exactly two buses leave."""
    return sum(1 for t in range(window + 1) if sum(t % p == 0 for p in periods) == 2)


def leaves(periods, window, k):
    return [t for t in range(window + 1) if sum(t % p == 0 for p in periods) == k]


# ---------- main question ----------
P = (12, 18, 30)
W = 12 * 60
assert W == 720
choices = [23, 28, 33, 38, 43]
correct_index = 1
ans = exactly_two(P, W)
assert ans == 28 == choices[correct_index], ans

# endpoints don't matter: 0 and 720 are all-three moments
assert 0 % 180 == 0 and 720 % 180 == 0
assert exactly_two(P, W) == sum(1 for t in range(1, W) if sum(t % p == 0 for p in P) == 2)

# sol1: LCM by prime factors
assert 12 == 2 * 2 * 3 and 18 == 2 * 3 * 3 and 30 == 2 * 3 * 5
assert lcm(*P) == 2 * 2 * 3 * 3 * 5 == 180
all3 = leaves(P, W, 3)
assert all3 == [0, 180, 360, 540, 720] and len(all3) == 5  # 6, 9, noon, 3, 6 PM
assert W // 180 == 4  # four blocks
assert lcm(12, 18) == 36 and lcm(12, 30) == 60 and lcm(18, 30) == 90
# inside one block (strictly between 0 and 180)
in12 = [t for t in range(1, 180) if t % 36 == 0]
in13 = [t for t in range(1, 180) if t % 60 == 0]
in23 = [t for t in range(1, 180) if t % 90 == 0]
assert in12 == [36, 72, 108, 144] and in13 == [60, 120] and in23 == [90]
assert not set(in12) & set(in13) and not set(in12) & set(in23) and not set(in13) & set(in23)
assert all(t % 180 != 0 for t in in12 + in13 + in23)  # third bus never joins
assert leaves(P, 180, 2) == sorted(in12 + in13 + in23)
assert 4 + 2 + 1 == 7 and 7 * 4 == 28
# every block is the same
for b in range(4):
    assert len([t for t in leaves(P, W, 2) if 180 * b < t < 180 * (b + 1)]) == 7

# sol2: whole-day pair lists
n12 = len([t for t in range(W + 1) if t % 36 == 0])
n13 = len([t for t in range(W + 1) if t % 60 == 0])
n23 = len([t for t in range(W + 1) if t % 90 == 0])
assert 720 // 36 == 20 and n12 == 21
assert 720 // 60 == 12 and n13 == 13
assert 720 // 90 == 8 and n23 == 9
assert 21 + 13 + 9 == 43
assert 3 * 5 == 15 and 43 - 15 == 28

# traps, as spoken
assert 43 == choices[4]                      # nothing taken away
assert 43 - 5 == 38 == choices[3]            # taken away once
assert 43 - 10 == 33 == choices[2]           # taken away twice
at_least_two = len(leaves(P, W, 2)) + len(leaves(P, W, 3))
assert at_least_two == 33                    # 33 = "at least two"
assert 43 - 20 == 23 == choices[0]           # taken away four times ("that's what you'd get if")
# each all-three moment is in exactly 3 pair lists
for t in all3:
    assert (t % 36 == 0) + (t % 60 == 0) + (t % 90 == 0) == 3

# ---------- variant: 9, 12, 15 min; 7 AM - 1 PM inclusive (360 min) ----------
V = (9, 12, 15)
VW = 6 * 60
v = exactly_two(V, VW)
assert v == 18, v
assert lcm(*V) == 180 and VW // 180 == 2
assert lcm(9, 12) == 36 and lcm(9, 15) == 45 and lcm(12, 15) == 60
assert len([t for t in range(1, 180) if t % 36 == 0]) == 4
assert len([t for t in range(1, 180) if t % 45 == 0]) == 3
assert len([t for t in range(1, 180) if t % 60 == 0]) == 2
assert 4 + 3 + 2 == 9 and 9 * 2 == 18
assert 360 // 36 + 1 == 11 and 360 // 45 + 1 == 9 and 360 // 60 + 1 == 7
assert 11 + 9 + 7 == 27 and len(leaves(V, VW, 3)) == 3 and 27 - 3 * 3 == 18

# ---------- off-scale / leak checks for pre-pause visuals ----------
# Pre-pause screen shows only the table (12, 18, 30), times 6 AM / 6 PM, the choice row.
# No ruler: the numbers shown (12, 18, 30, 720) are not near 28 by any simple sum shown.
assert abs((12 + 18 + 30) - 28) > 5

print("all checks pass: answer 28 (B), variant 18")
