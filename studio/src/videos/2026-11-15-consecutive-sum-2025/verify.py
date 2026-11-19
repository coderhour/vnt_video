"""Verify 2026-11-15-consecutive-sum-2025 (amc_practice_amc8_number_theory_template:c1-924).

Two or more consecutive positive integers add to 2025. Smallest possible largest number?
Choices: 45, 64, 65, 67, 1013; correct_index 1 (64).
"""
from math import isqrt

CHOICES = [45, 64, 65, 67, 1013]
CORRECT_INDEX = 1


def lists(total, allow_nonpositive=False):
    """Every run a..b (b > a) of consecutive integers summing to total, by brute force."""
    out = []
    lo = -total if allow_nonpositive else 1
    for a in range(lo, total + 1):
        s, b = 0, a - 1
        while s < total:
            b += 1
            s += b
        if s == total and b > a:
            out.append((a, b))
    return out


runs = lists(2025)
runs.sort(key=lambda r: r[1] - r[0])          # by length
print("runs of positive integers summing to 2025 (len, first, last, middle):")
for a, b in runs:
    k = b - a + 1
    print(f"  {k:3d}: {a}..{b}   middle {(a + b) / 2}")
assert len(runs) == 14                        # hook: fourteen different ways (two or more numbers)
best = min(b for a, b in runs)
assert best == 64 and CHOICES[CORRECT_INDEX] == 64
assert (11, 64) in runs and 64 - 11 + 1 == 54

# Rule used in Solution 2 and the recap: among positive runs, longer run => smaller largest number.
lasts = [b for a, b in runs]
assert lasts == sorted(lasts, reverse=True) and len(set(lasts)) == len(lasts)

# Solution 1: climb from 1.
tri = lambda n: n * (n + 1) // 2
assert tri(63) == 2016 < 2025 <= tri(64) == 2080
# Any run ending at L sums to at most 1+...+L, so L >= 64.
for L in range(1, 64):
    assert tri(L) < 2025
assert tri(64) - 2025 == 55 == tri(10)        # drop 1..10
assert sum(range(11, 65)) == 2025
# 63 numbers counted from 1: 1+...+63 = 2016 (the "nine short" line)
assert 2025 - 2016 == 9

# Solution 2: middle number / pairs.
divs = [d for d in range(1, 2026) if 2025 % d == 0]
assert divs == [1, 3, 5, 9, 15, 25, 27, 45, 75, 81, 135, 225, 405, 675, 2025]
assert 2025 == 3**4 * 5**2
# Longest possible list: k numbers sum to at least 1+...+k, so k(k+1)/2 <= 2025 -> k <= 63.
assert tri(63) <= 2025 < tri(64)
odd_ok = [d for d in divs if d <= 63]            # odd lengths: k divides 2025
even_ok = [2 * d for d in divs if 2 * d <= 63]   # even lengths: k/2 pairs, k/2 divides 2025
assert max(odd_ok) == 45 and max(even_ok) == 54
lengths = sorted(b - a + 1 for a, b in runs)
assert lengths == sorted(odd_ok[1:] + even_ok)   # (k = 1 is the one-number "list")
# 54 numbers = 27 pairs; each pair sums to 2025 / 27 = 75; first + last = 75, last - first = 53.
assert 2025 // 27 == 75 and 2025 % 27 == 0
assert (75 + 53) // 2 == 64 and (75 - 53) // 2 == 11
# Middle of the 54 list is 37.5 = 2025 / 54; 64 = 37.5 + 26.5
assert 2025 / 54 == 37.5 and 37.5 + 26.5 == 64
# 75 numbers would be centred on 27 and run -10..64 (not positive). Same top, -10..10 cancels.
assert 2025 // 75 == 27 and 27 - 37 == -10 and 27 + 37 == 64
assert sum(range(-10, 65)) == 2025 and sum(range(-10, 11)) == 0
assert (-10, 64) in lists(2025, allow_nonpositive=True)

# Traps.
assert isqrt(2025) ** 2 == 2025 and isqrt(2025) == 45                  # A: square root
assert (23, 67) in runs and sum(range(23, 68)) == 2025 and 67 - 23 + 1 == 45   # D: 45 numbers centred on 45
assert (16, 65) in runs and sum(range(16, 66)) == 2025 and 65 - 16 + 1 == 50   # C: 50 numbers
assert (1012, 1013) in runs and 1012 + 1013 == 2025                    # E: two numbers
assert 45 * 45 == 2025
# Each trap value is a choice and is not the answer.
for v in (45, 65, 67, 1013):
    assert v in CHOICES and v != 64
# 45 is not the top of any run.
assert 45 not in lasts

# Variant: consecutive positive integers add to 100; smallest largest number? -> 16 (9..16).
v = lists(100)
print("variant runs for 100:", v)
assert sorted(v) == [(9, 16), (18, 22)]
assert min(b for a, b in v) == 16
assert tri(13) == 91 < 100 <= tri(14) == 105
assert tri(14) - 100 == 5 and 5 not in {tri(n) for n in range(20)}    # 14 fails: drop 5, not a staircase
assert tri(15) - 100 == 20 and 20 not in {tri(n) for n in range(20)}  # 15 fails: drop 20
assert tri(16) - 100 == 36 == tri(8)                                   # 16 works: drop 1..8
assert sum(range(9, 17)) == 100
# Pairs check: 100 = 2^2 * 5^2, odd divisors 1, 5, 25; longest k with k(k+1)/2 <= 100 is 13.
assert [d for d in range(1, 101) if 100 % d == 0 and d % 2] == [1, 5, 25]
assert tri(13) <= 100 < tri(14)
# odd lengths dividing 100 and <= 13: 5 (middle 20 -> 18..22); even: 2d with d odd divisor... k/2 pairs, pair sum odd
assert 100 // 5 == 20 and sum(range(18, 23)) == 100
assert 100 % 4 == 0 and 100 // 4 == 25 and (25 + 7) // 2 == 16    # 8 numbers = 4 pairs of 25

print("all checks pass: answer 64 (choice B); variant answer 16")

# Brief's on-screen examples.
assert sum(range(5, 9)) == 26 and sum(range(1, 9)) == 36           # climb L2
assert sum(range(335, 341)) == 2025 and 335 + 340 == 336 + 339 == 337 + 338 == 675 and 3 * 675 == 2025
assert sum(range(221, 230)) == 2025 and sum(range(403, 408)) == 2025
# Two 1..63 staircases make 63 columns of height 64.
assert all(j + (64 - j) == 64 for j in range(1, 64)) and 63 * 64 // 2 == 2016
assert 64 * 65 // 2 == 2080 and 10 * 11 // 2 == 55
print("brief examples ok")
