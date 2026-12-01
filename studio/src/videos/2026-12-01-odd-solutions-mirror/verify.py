"""Verify amc_practice_amc10_algebra_template:c6-100.

For how many integers a, -100 <= a <= 100, does x^2 - a x + a < 0 have an odd number of
integer solutions x?  Choices: 50, 96, 98, 99, 101.  Bank correct_index = 2 (98).
"""
from fractions import Fraction as F


def f(a, x):
    return x * x - a * x + a


def coins(a):
    # roots lie within |x| <= |a| + 2, so a wide window is exhaustive
    return [x for x in range(-abs(a) - 10, abs(a) + 10) if f(a, x) < 0]


A = range(-100, 101)

# --- brute force -----------------------------------------------------------
answer = sum(1 for a in A if len(coins(a)) % 2 == 1)
assert answer == 98
choices = [50, 96, 98, 99, 101]
assert choices.index(answer) == 2

# --- Solution 1: the secret points x = 1 and x = a - 1 ----------------------
for a in A:
    assert f(a, 1) == 1
    assert f(a, a - 1) == 1
    assert (a - 1) ** 2 - a * (a - 1) + a == 1
for a in A:
    c = coins(a)
    if a >= 5:
        assert f(a, 2) == 4 - a < 0 and f(a, a - 2) == 4 - a
        assert c == list(range(2, a - 1)), a          # coins 2 .. a-2
        assert len(c) == a - 3
    elif a <= -1:
        assert f(a, 0) == a < 0 and f(a, a) == a
        assert c == list(range(a, 1)), a              # coins a .. 0
        assert len(c) == 1 - a
    else:  # 0..4
        vertex = F(a) - F(a * a, 4)                   # lowest height a - a^2/4
        assert vertex >= 0
        assert c == []
# examples on screen
assert coins(10) == [2, 3, 4, 5, 6, 7, 8] and 10 - 3 == 7
assert coins(-3) == [-3, -2, -1, 0] and 1 - (-3) == 4
# parity
for a in A:
    if a >= 5:
        assert ((a - 3) % 2 == 1) == (a % 2 == 0)
    if a <= -1:
        assert ((1 - a) % 2 == 1) == (a % 2 == 0)
evens = [a for a in A if a % 2 == 0]
assert len(evens) == 101
assert len([a for a in evens if a < 0]) == 50 and len([a for a in evens if a > 0]) == 50
assert 101 - 3 == 98

# --- Solution 2: mirror pairs x <-> a - x ----------------------------------
for a in A:
    for x in range(-120, 121):
        assert f(a, x) == f(a, a - x)
    c = set(coins(a))
    assert all((a - x) in c for x in c)
    if a % 2:      # mirror line a/2 is a half: no coin on it, all paired -> even
        assert len(c) % 2 == 0
    else:          # middle spot a/2 is whole: odd iff the middle is below zero
        mid = a // 2
        assert f(a, mid) == F(a) - F(a * a, 4)
        assert (len(c) % 2 == 1) == (f(a, mid) < 0)
        assert (f(a, mid) < 0) == (a not in (0, 2, 4))

# --- traps -------------------------------------------------------------------
assert len([a for a in evens if a < 0]) == 50                       # A: negatives only
assert 101 - 5 == 96                                                # B: removed 0..4 (1, 3 odd)
assert 101 - 2 == 99 and coins(4) == [] and f(4, 2) == 0            # D: forgot a = 4 (touches)
assert len(evens) == 101                                            # E: every even a
assert coins(0) == [] and coins(2) == []

# --- variant: 1 <= a <= 50, even and nonzero number of coins -----------------
var = [a for a in range(1, 51) if len(coins(a)) % 2 == 0 and len(coins(a)) > 0]
assert var == list(range(5, 50, 2))
assert len(var) == 23
assert coins(5) == [2, 3]

print("all checks pass: answer 98 (C); variant 23")
