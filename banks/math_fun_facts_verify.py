#!/usr/bin/env python3
"""Recomputes every number in math_fun_facts.json (prompts, choices, notes, explanations)."""
import json
from fractions import Fraction
from math import factorial, pi
from pathlib import Path

B = {q["id"]: q for q in json.loads(Path(__file__).with_name("math_fun_facts.json").read_text())["questions"]}
ans = lambda i: B[i]["choices"][B[i]["correct_index"]]

# m-001 birthday: smallest n with P(shared) > 1/2 is 23; 253 pairs; 49.3% / 50.7%; 57 people ~99%
def shared(n):
    p = Fraction(1)
    for k in range(n):
        p *= Fraction(365 - k, 365)
    return 1 - p
assert next(n for n in range(1, 400) if shared(n) > Fraction(1, 2)) == 23 == int(ans("m-001"))
assert 23 * 22 // 2 == 253 and round(float(1 - shared(23)) * 100, 1) == 49.3 and round(float(shared(23)) * 100, 1) == 50.7
assert all(n * (n - 1) // 2 == p for n, p in ((2, 1), (5, 10), (22, 231), (57, 1596)))  # short #1 readouts
assert round(float(shared(5)) * 100, 1) == 2.7 and round(float(shared(22)) * 100, 1) == 47.6 and round(float(shared(57)) * 100, 1) == 99.0
assert round(float(shared(57)) * 100) == 99 and shared(366) == 1 and shared(365) < 1

# m-002 rope: 1/(2π) m ≈ 0.159 m ≈ 16 cm, independent of the radius; Earth equator ≈ 40,000 km (NASA radius 6378.137 km)
assert round(1 / (2 * pi), 3) == 0.159 and round(100 / (2 * pi)) == 16
assert round(2 * pi * 6378.137, -3) == 40_000
for r in (0.12, 6_378_137.0):  # basketball, Earth (m)
    assert abs((2 * pi * r + 1) / (2 * pi) - r - 1 / (2 * pi)) < 1e-6

# short #2 bonus: lifting the rope 1 m all round takes 2π m ≈ 6.3 m more rope
assert round(2 * pi * 1, 1) == 6.3

# m-003 1089: every 3-digit number whose outer digits differ by ≥ 2
diffs = set()
for n in range(100, 1000):
    a, c = n // 100, n % 10
    if abs(a - c) < 2:
        continue
    d = abs(n - int(str(n)[::-1]))
    diffs.add(d)
    assert d == 99 * abs(a - c) and d + int(str(d)[::-1]) == 1089
assert diffs == {198, 297, 396, 495, 594, 693, 792, 891} and 721 - 127 == 594 and 594 + 495 == 1089
assert int(ans("m-003")) == 1089
# short #3 worked columns: 721 / 532 / 831
for n, d in ((721, 594), (532, 297), (831, 693)):
    a_, c_ = n // 100, n % 10
    assert n - int(str(n)[::-1]) == d == 99 * (a_ - c_) and d // 100 + d % 10 == 9 and (d // 10) % 10 == 9 and d + int(str(d)[::-1]) == 1089

# m-004 penny: day n = 2^(n-1) cents; day 30 = $5,368,709.12 > 5 × $1M; day 20 = $5,242.88; each day > all before
assert 2 ** 29 == 536_870_912 and 2 ** 29 > 5 * 100_000_000 and 2 ** 19 == 524_288
assert all(2 ** (n - 1) > sum(2 ** (k - 1) for k in range(1, n)) for n in range(2, 31))

# short #4 extras: day 10 = 512¢; day 28 is the first over $1M; day 29 = $2,684,354.56; days 1–29 = 1¢ less than day 30
assert 2 ** 9 == 512 and 2 ** 26 < 10 ** 8 < 2 ** 27 and 2 ** 28 == 268_435_456
assert sum(2 ** k for k in range(29)) == 2 ** 29 - 1 == 536_870_911 and 2 ** 29 - sum(2 ** k for k in range(29)) == 1

# m-005 tennis can: π d > 3 d; π ≈ 3.14
assert pi > 3 and round(pi, 2) == 3.14

# m-006 pizza: 18" ≈ 254 in², two 12" ≈ 226 in², about 12% more, more than 2 × one 12"
big, two = pi * 9 ** 2, 2 * pi * 6 ** 2
assert round(big) == 254 and round(two) == 226 and Fraction(9 ** 2, 2 * 6 ** 2) == Fraction(9, 8) and big > two and 18 ** 2 > 2 * 12 ** 2
# short #5 extras: one 12" ≈ 113; ring of slices to √72 ≈ 8.485 (slice θ·36/2 = ring θ·(72−36)/2); bonus 17" ≈ 227 > 226
assert round(pi * 36) == 113 and round(72 ** 0.5, 3) == 8.485 and round(pi * 8.5 ** 2) == 227 and pi * 8.5 ** 2 > two and 8.5 > 72 ** 0.5
assert 12 + 12 == 24 > 18

# m-007 deck: 52! ≈ 8.07e67, 68 digits; 52 × 52 = 2704; 1 trillion has 13 digits; 1e20 / 52! negligible
assert len(str(factorial(52))) == 68 and str(factorial(52))[:3] == "806" and 52 * 52 == 2704 and len(str(10 ** 12)) == 13
assert 10 ** 20 / factorial(52) < 1e-47

# m-008 Kaprekar: every 4-digit string (not all equal) reaches 6174 in ≤ 7 steps; the worked example
def step(n):
    s = sorted(f"{n:04d}")
    return int("".join(reversed(s))) - int("".join(s))
worst = 0
for n in range(10_000):
    if len(set(f"{n:04d}")) == 1:
        continue
    k = 0
    while n != 6174:
        n, k = step(n), k + 1
    worst = max(worst, k)
assert worst == 7 and step(3524) == 3087 and step(3087) == 8352 and step(8352) == 6174 and step(6174) == 6174
assert ans("m-008") == "6174"
# m-009 0.999… = 1 (exact Fractions). A repeating block right after the point = block / (10^k − 1).
def repeating(block, pre=""):
    """0.<pre><block><block>… as an exact Fraction."""
    k, m = len(block), len(pre)
    return (Fraction(int(pre or 0)) + Fraction(int(block), 10 ** k - 1)) / 10 ** m
x = repeating("9")
assert x == Fraction(9, 9) == 1 and ans("m-009") == "Exactly 1"
assert 10 * x - x == 9 and (10 * x - x) / 9 == 1  # the tape: 10x − x = 9, so 9x = 9, x = 1
assert repeating("3") == Fraction(1, 3) and 3 * repeating("3") == 1 == repeating("9")  # 1/3 = 0.333…, × 3
assert repeating("27") == Fraction(27, 99) == Fraction(3, 11)  # the image note's follow-up
# 1/3 by long division really is 0.333… (first 60 digits), and 3 × that digit string is the 9s string
r, ds = 1, ""
for _ in range(60):
    r *= 10
    ds += str(r // 3)
    r %= 3
assert ds == "3" * 60
# n nines: 0.99…9 = 1 − 1/10^n (the "always a tiny bit short" gap is 1/10^n, smaller than any positive number for big n)
for n in range(1, 80):
    assert sum(Fraction(9, 10 ** k) for k in range(1, n + 1)) == 1 - Fraction(1, 10 ** n) < 1
assert Fraction(9, 10) / (1 - Fraction(1, 10)) == 1  # 9/10 + 9/100 + … as a geometric series
assert (x + 1) / 2 == x  # the average of 0.999… and 1 is not between them: they are the same number
# bonus: 0.4999… = 0.5
assert repeating("9", "4") == Fraction(4, 10) + Fraction(1, 10) == Fraction(1, 2)
# m-010 chaos game: from random starts in the triangle, no dot after the first jump is in the open middle triangle, and after
# k jumps none is in a hole of size level <= k. Barycentric coordinates (a, b, c), corners = unit vectors, exact Fractions:
# "in the middle hole" = every coordinate < 1/2.
import random
rng = random.Random(10)
def hole_level(p, deepest):
    """Which level's hole p lies in (1 = the big middle one), or None down to `deepest`."""
    for lv in range(1, deepest + 1):
        i = max(range(3), key=lambda j: p[j])
        if p[i] < Fraction(1, 2):
            return lv
        p = [2 * v - (j == i) for j, v in enumerate(p)]
for _ in range(300):
    cut = sorted(rng.randrange(1001) for _ in range(2))
    p = [Fraction(cut[0], 1000), Fraction(cut[1] - cut[0], 1000), Fraction(1000 - cut[1], 1000)]
    for k in range(1, 13):
        i = rng.randrange(3)
        p = [(v + (j == i)) / 2 for j, v in enumerate(p)]
        assert hole_level(p, k) is None
assert 3 * Fraction(1, 2) ** 2 == Fraction(3, 4) and [3 ** k for k in range(1, 5)] == [3, 9, 27, 81]
assert ans("m-010") == "A triangle full of holes"
# m-011 snail: simulate day by day; the traps; the 100-foot bonus
def snail(depth, up=3, down=2):
    h, day, nights = 0, 1, []
    while h + up < depth:
        h += up - down
        nights.append(h)
        day += 1
    return day, nights
assert snail(10) == (8, [1, 2, 3, 4, 5, 6, 7]) and ans("m-011") == "Day 8"
assert snail(10, down=0)[0] == 4 and 10 // (3 - 2) == 10  # trap 4 forgets the nights, trap 10 divides by 1 foot a day
assert snail(100)[0] == 98 and snail(100)[1][-1] == 97
print("all checks pass")
