"""Verify c1-374 (three meshing gears 10, 14, 21; A turns every 2 s) and every number the narration states."""
from fractions import Fraction as F
from math import lcm

CHOICES = [21, 30, 42, 60, 420]
CORRECT_INDEX = 2


def first_home(teeth, a_period):
    """Brute force: step one tooth at a time (same tooth count passes every contact point)."""
    t = 0
    while True:
        t += 1
        if all(t % n == 0 for n in teeth):
            return t, F(t, teeth[0]) * a_period  # teeth passed, seconds


def all_home_at(seconds, teeth, a_period):
    teeth_passed = F(seconds, a_period) * teeth[0]
    return all((teeth_passed / n).denominator == 1 for n in teeth)


# Main problem
T, secs = first_home([10, 14, 21], 2)
assert T == 210 == lcm(10, 14, 21) == 2 * 3 * 5 * 7
assert secs == 42 == CHOICES[CORRECT_INDEX]
assert T // 10 == 21 and T // 14 == 15 and T // 21 == 10
# Speed claim (hook): C's turns per second = (5 teeth/s)/21, independent of B's tooth count
for b in (7, 14, 30):
    a_teeth_per_s = F(10, 2)
    b_rate = a_teeth_per_s / b
    c_rate = b_rate * b / 21
    assert c_rate == F(5, 21)
assert F(10, 2) == 5  # five teeth each second
# primes
assert 10 == 2 * 5 and 14 == 2 * 7 and 21 == 3 * 7
# Solution 2: turns of A
assert min(n for n in range(1, 100) if (10 * n) % 14 == 0) == 7 and 70 == 5 * 14
assert min(n for n in range(1, 100) if (10 * n) % 21 == 0) == 21 and 210 == 10 * 21
assert 21 % 7 == 0 and 21 * 2 == 42
# only 42 among choices works, and the first time
for i, c in enumerate(CHOICES):
    assert all_home_at(c, [10, 14, 21], 2) == (c in (42, 420)), c
assert all(not all_home_at(s, [10, 14, 21], 2) for s in range(1, 42))
# Traps as spoken
assert T // 10 == 21                      # 21 = turns of A, not seconds
assert 210 * 2 == 420                     # bank note: teeth x 2 s
assert 420 == 10 * 42                     # "ten times too long"
assert 30 // 2 == 15 and 15 * 10 == 150 and 150 % 14 != 0 and F(150, 14) == 10 + F(5, 7)
assert 60 // 2 == 30 and 30 * 10 == 300 and 300 % 14 != 0 and 300 % 21 != 0
assert 60 % 42 != 0

# Variant: 6, 15, 10 teeth, A turns every 4 s
VT, vsecs = first_home([6, 15, 10], 4)
assert VT == 30 == 2 * 3 * 5 and 6 == 2 * 3 and 15 == 3 * 5 and 10 == 2 * 5
assert VT // 6 == 5 and VT // 15 == 2 and VT // 10 == 3
assert vsecs == 20 == 5 * 4
print("OK: answer 42 (index 2), variant 20")
