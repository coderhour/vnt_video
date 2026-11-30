#!/usr/bin/env python3
"""Verify 2026-11-29-zara-whole-angles (amc_practice_amc8_mock_test_template:c2-888).
Triangle angles in ratio 2:3:k, k positive whole number. For how many k is every angle a whole number of degrees?"""
from fractions import Fraction as F

CHOICES = [12, 13, 14, 17, 18]
CORRECT_INDEX = 1


def angles(a, b, k):
    p = F(180, a + b + k)
    return p, (a * p, b * p, k * p)


def count(a, b):
    # brute force over k: k + a + b > 180 makes one part < 1 degree... but parts can't be whole below 1 anyway;
    # still brute-force far past that to be safe (angles a*p whole needs p >= 1/a... check exhaustively to 5000)
    good = []
    for k in range(1, 5000):
        p, angs = angles(a, b, k)
        if all(x.denominator == 1 for x in angs):
            good.append(k)
    return good


good = count(2, 3)
print("k values:", good)
assert len(good) == 13 == CHOICES[CORRECT_INDEX]
assert good == [1, 4, 5, 7, 10, 13, 15, 25, 31, 40, 55, 85, 175]

divs = [d for d in range(1, 181) if 180 % d == 0]
assert len(divs) == 18
pairs = [(d, 180 // d) for d in divs if d * d < 180]
assert pairs == [(1, 180), (2, 90), (3, 60), (4, 45), (5, 36), (6, 30), (9, 20), (10, 18), (12, 15)]
assert len(pairs) == 9 and 2 * len(pairs) == 18
assert 180 % 13 and 180 % 14  # the pairs stop after 12 x 15
# 5 + k >= 6: cross out 1..5
assert [d for d in divs if d < 6] == [1, 2, 3, 4, 5]
assert 18 - 5 == 13
assert sorted(d - 5 for d in divs if d >= 6) == good

# key step: 3p - 2p = p whole; converse: p whole -> all whole
for k in range(1, 5000):
    p, (x, y, z) = angles(2, 3, k)
    whole = all(t.denominator == 1 for t in (x, y, z))
    assert whole == (p.denominator == 1) == (180 % (5 + k) == 0)

# fraction example: k = 19 -> 24 parts, part 7.5, two parts 15, three parts 22.5
p, (x, y, z) = angles(2, 3, 19)
assert 5 + 19 == 24 and p == F(15, 2) and x == 15 and y == F(45, 2)
# smallest check: k = 1 -> 6 parts, part 30, angles 60, 90, 30
p, (x, y, z) = angles(2, 3, 1)
assert (p, x, y, z) == (30, 60, 90, 30)

# solution 2: 180 = 2^2 * 3^2 * 5, (2+1)(2+1)(1+1) = 18
assert 2**2 * 3**2 * 5 == 180 and 3 * 3 * 2 == 18

# traps
assert len(divs) == 18                                   # 18: every divisor
assert len([d for d in divs if d != 1]) == 17            # 17: drop only divisor 1
assert 2 - 5 == -3                                       # 5 + k = 2 -> k = -3
assert len([d for d in divs if d >= 5]) == 14            # 14: keeps divisor 5 -> k = 0
p, angs = angles(2, 3, 0)
assert p == 36 and angs == (72, 108, 0)
assert len(divs) - 5 - 1 == 12                           # 12: one divisor missed
p, angs = angles(2, 3, 175)                              # e.g. skipping 180 itself, k = 175
assert 5 + 175 == 180 and p == 1 and angs == (2, 3, 175)

# variant: ratio 4:5:k -> one part = 5p - 4p whole, 9 + k | 180, 9 + k >= 10
# (3:4:k was dropped: its count, 12, is choice A of the main question)
vgood = count(4, 5)
print("variant k values:", vgood)
assert len(vgood) == 11 and 11 not in CHOICES
assert [d for d in divs if d < 10] == [1, 2, 3, 4, 5, 6, 9]
assert 18 - 7 == 11
assert sorted(d - 9 for d in divs if d >= 10) == vgood
for k in range(1, 5000):
    p, angs = angles(4, 5, k)
    assert all(t.denominator == 1 for t in angs) == (p.denominator == 1)

print("all checks pass: answer 13 (choice B), variant 11")
