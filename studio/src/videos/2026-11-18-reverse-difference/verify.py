"""Verify 2026-11-18-reverse-difference (amc_practice_amc8_number_theory_template:c1-738).

N = five-digit number, R = its digits reversed (leading zeros dropped: 10000 -> 00001 = 1).
Largest whole number dividing N - R for EVERY five-digit N.  Choices: 9, 11, 99, 101, 9999; correct_index 2.
"""
from math import gcd
from functools import reduce

CHOICES = [9, 11, 99, 101, 9999]
CORRECT_INDEX = 2


def rev(n, width):
    return int(str(n).zfill(width)[::-1])


def all_diffs(width):
    lo, hi = 10 ** (width - 1), 10 ** width
    return [n - rev(n, width) for n in range(lo, hi)]


# ---- brute force: answer ----
d5 = all_diffs(5)
g5 = reduce(gcd, (abs(x) for x in d5))
assert g5 == 99, g5
assert CHOICES[CORRECT_INDEX] == g5
for i, c in enumerate(CHOICES):
    always = all(x % c == 0 for x in d5)
    assert always == (c in (9, 11, 99)), (c, always)
print("five-digit: largest divisor of every N - R =", g5, "-> choice C")

# ---- Solution 1: place value ----
for n in range(10000, 100000):
    a, b, c, d, e = map(int, str(n))
    assert n == 10000 * a + 1000 * b + 100 * c + 10 * d + e
    assert rev(n, 5) == 10000 * e + 1000 * d + 100 * c + 10 * b + a
    assert n - rev(n, 5) == 9999 * (a - e) + 990 * (b - d)
assert 10000 - 1 == 9999 and 1000 - 10 == 990
assert 99 * 101 == 9999 and 99 * 10 == 990
# test numbers
assert rev(10000, 5) == 1 and 10000 - 1 == 9999
assert rev(11001, 5) == 10011 and 11001 - 10011 == 990
assert gcd(101, 10) == 1 and gcd(9999, 990) == 99
# "nothing bigger than 99 divides both 9999 and 990"
assert max(k for k in range(1, 10000) if 9999 % k == 0 and 990 % k == 0) == 99
# 101 is prime
assert all(101 % k for k in range(2, 101))

# ---- Solution 2: divisibility rules ----
for n in range(10000, 100000):
    s = str(n)
    r = rev(n, 5)
    rs = str(r).zfill(5)
    ds = sum(map(int, s))
    assert ds == sum(map(int, rs))
    assert (n - ds) % 9 == 0 and (r - ds) % 9 == 0
    # alternating sum starting at the ones digit with +
    alt = lambda t: sum(int(ch) * (1 if i % 2 == 0 else -1) for i, ch in enumerate(reversed(t)))
    assert (n - alt(s)) % 11 == 0 and (r - alt(rs)) % 11 == 0
    assert alt(s) == alt(rs)  # five digits: same alternating sum
    assert (n - r) % 9 == 0 and (n - r) % 11 == 0
# place values are one more than a multiple of nine
assert all((10 ** k - 1) % 9 == 0 for k in range(5))
assert gcd(9, 11) == 1 and 9 * 11 == 99

# ---- Traps ----
# A 9: digit-sum rule only -> 9 divides every difference (true but not largest)
assert all(x % 9 == 0 for x in d5) and 9 < 99
# B 11: alternating-sum rule only
assert all(x % 11 == 0 for x in d5) and 11 < 99
# D 101: the bigger factor of 9999 = 99 x 101; 101 does not divide 990 (from 11001)
assert 9999 == 99 * 101 and max(99, 101) == 101 and 990 % 101 != 0
# E 9999: testing only 10000 -> 10000 - 1 = 9999; 11001 gives 990, not a multiple of 9999
assert 10000 - rev(10000, 5) == 9999 and 990 % 9999 != 0

# ---- Variant: four-digit numbers ----
d4 = all_diffs(4)
g4 = reduce(gcd, (abs(x) for x in d4))
assert g4 == 9, g4
for n in range(1000, 10000):
    a, b, c, d = map(int, str(n))
    assert n - rev(n, 4) == 999 * (a - d) + 90 * (b - c)
assert 1000 - 1 == 999 and 100 - 10 == 90
assert 999 == 9 * 111 and 90 == 9 * 10 and gcd(111, 10) == 1
assert rev(1000, 4) == 1 and 1000 - 1 == 999
assert rev(1101, 4) == 1011 and 1101 - 1011 == 90
assert gcd(999, 90) == 9
assert 999 % 11 != 0  # eleven fails for four digits
# four digits: alternating sum flips sign under reversal (e.g. 1000 -> 0001)
alt4 = lambda t: sum(int(ch) * (1 if i % 2 == 0 else -1) for i, ch in enumerate(reversed(t)))
assert all(alt4(str(n)) == -alt4(str(rev(n, 4)).zfill(4)) for n in range(1000, 10000))
print("four-digit variant: largest divisor =", g4)
print("all checks passed")

# ---- extra checks for the script's lines ----
assert 9999 - 10 * 990 == 99          # sol1-largest: divides both -> divides 9999 - 10 x 990
assert 999 - 11 * 90 == 9             # variant: divides both -> divides 999 - 11 x 90
assert rev(1000, 4) == 1 and rev(1101, 4) == 1011
# the place values take turns around multiples of eleven: 10 = 11 - 1, 100 = 99 + 1, 1000 = 1001 - 1, 10000 = 9999 + 1
assert all((10 ** k - (-1) ** k) % 11 == 0 for k in range(5))
# answer does not depend on the leading-zero reading: N not ending in 0 still gives 99
g_nz = reduce(gcd, (abs(n - rev(n, 5)) for n in range(10000, 100000) if n % 10))
assert g_nz == 99, g_nz
print("extra checks passed")
