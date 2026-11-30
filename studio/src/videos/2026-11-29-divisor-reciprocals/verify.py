#!/usr/bin/env python3
"""Verify every number in narration.json for amc_practice_amc8_number_theory_template:c1-233.

Q: the reciprocals of all positive divisors of n add to 3, n < 150. Choices 60, 90, 96, 120, 144. Answer 120 (index 3).
Variant: reciprocals add to 2; n is 24, 28, 30 or 36 -> 28.
"""
from fractions import Fraction as F
from math import prod


def divs(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def sigma(n):
    return sum(divs(n))


def recip(n):
    return sum(F(1, d) for d in divs(n))


choices = [60, 90, 96, 120, 144]
correct_index = 3

# --- answer by brute force over every n < 150 ---
hits = [n for n in range(1, 150) if recip(n) == 3]
assert hits == [120], hits
assert choices[correct_index] == 120
assert [c for c in choices if recip(c) == 3] == [120]
# next one is far above 150 (context only, not spoken)
assert next(n for n in range(121, 2000) if recip(n) == 3) == 672

# --- pre-pause: thumb/intro figure "1/1 + 1/2 + 1/3 + ... = 3" must not single out a choice ---
for c in choices:
    assert c % 2 == 0 and c % 3 == 0  # every choice has divisors 1, 2, 3: chain leaks nothing
# asked L1: reciprocal of four is one over four
assert F(1, 4) == 1 / F(4)

# --- sol1: warm-up with six ---
assert divs(6) == [1, 2, 3, 6]
assert [F(1, d) for d in divs(6)] == [1, F(1, 2), F(1, 3), F(1, 6)]
assert [6 // d for d in divs(6)] == [6, 3, 2, 1]  # tops over six = divisors in reverse order
assert sum([6, 3, 2, 1]) == 12 and recip(6) == F(12, 6) == 2
# pairs multiply to n; 1/2 = 3/6; each reciprocal = partner over n
assert 2 * 3 == 6 and F(1, 2) == F(3, 6)
for n in range(1, 300):
    assert recip(n) == F(sigma(n), n)
    for d in divs(n):
        assert F(1, d) == F(n // d, n)

# --- sol1: test sixty ---
p60 = [(1, 60), (2, 30), (3, 20), (4, 15), (5, 12), (6, 10)]
assert all(a * b == 60 for a, b in p60) and sorted(x for p in p60 for x in p) == divs(60)
assert len(divs(60)) == 12 and sigma(60) == 168  # "all twelve add up to 168"
assert 3 * 60 == 180 and 168 < 180
# --- sol1: test 120 ---
p120 = [(1, 120), (2, 60), (3, 40), (4, 30), (5, 24), (6, 20), (8, 15), (10, 12)]
assert all(a * b == 120 for a, b in p120) and sorted(x for p in p120 for x in p) == divs(120)
assert 120 == 2 * 60
assert len(divs(120)) == 16 and sigma(120) == 360 == 3 * 120

# --- sol2: one bracket per prime ---
assert 120 == 2 * 2 * 2 * 3 * 5
b2 = 1 + F(1, 2) + F(1, 4) + F(1, 8)
b3 = 1 + F(1, 3)
b5 = 1 + F(1, 5)
assert (b2, b3, b5) == (F(15, 8), F(4, 3), F(6, 5))
# expanding the brackets hits every divisor's reciprocal exactly once
terms = sorted(F(1, a * b * c) for a in (1, 2, 4, 8) for b in (1, 3) for c in (1, 5))
assert terms == sorted(F(1, d) for d in divs(120))
assert 15 * 4 * 6 == 360 and 8 * 3 * 5 == 120 and F(360, 120) == 3 == b2 * b3 * b5

# --- traps (as spoken) ---
# forget 120 itself: sum 240 = two times n
assert sigma(120) - 120 == 240 == 2 * 120
# 144: biggest choice; divisors add to 403; 3*144 = 432
assert max(choices) == 144 and sigma(144) == 403 and 3 * 144 == 432 and 403 < 432
assert recip(144) < recip(120)  # bigger number, smaller reciprocal sum
# 90: 234 vs 270
assert sigma(90) == 234 and 3 * 90 == 270 and 234 < 270
# 96: full of twos, five of them; 252 vs 288
assert 96 == 2 ** 5 * 3 and sigma(96) == 252 and 3 * 96 == 288 and 252 < 288
# sixty fell short at 168 (repeated in traps)
assert sigma(60) == 168
# every wrong choice is short of 3
assert all(recip(c) < 3 for c in choices if c != 120)

# --- variant ---
vc = [24, 28, 30, 36]
assert [c for c in vc if recip(c) == 2] == [28]
assert sigma(24) == 60 and 2 * 24 == 48 and 60 > 48
assert sigma(30) == 72 and 2 * 30 == 60 and 72 > 60
assert sigma(36) == 91 and 2 * 36 == 72 and 91 > 72
assert divs(28) == [1, 2, 4, 7, 14, 28] and sigma(28) == 56 == 2 * 28
# perfect numbers: divisors add to double; six from the warm-up is one
assert sigma(6) == 12 == 2 * 6

print("all checks pass: answer 120 (index 3), variant 28")
