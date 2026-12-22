"""Checks for 2026-12-22-base-four-vs-binary-ones
(amc_practice_amc10_number_theory_template:c4-103). Run: python3 verify.py"""
from math import comb


def digits(n, b):
    out = []
    while n:
        out.append(n % b)
        n //= b
    return out[::-1] or [0]


def gap(n):
    return sum(digits(n, 4)) - bin(n).count("1")


# --- main question: brute force ---
count = sum(1 for n in range(1, 1024) if gap(n) == 3)
assert count == 320
choices = [40, 80, 160, 320, 1280]
assert choices.index(count) == 3  # correct_index 3 = D

# example 932 (asked / sol1)
assert digits(932, 4) == [3, 2, 2, 1, 0] and sum(digits(932, 4)) == 8
assert bin(932)[2:] == "1110100100" and bin(932).count("1") == 5
assert gap(932) == 3
# pairs from the right: 11|10|10|01|00
assert [bin(932)[2:].zfill(10)[i:i + 2] for i in range(0, 10, 2)] == ["11", "10", "10", "01", "00"]

# 1024 = 2^10 = 4^5: at most 10 binary digits = 5 base-4 digits
assert 1024 == 2 ** 10 == 4 ** 5

# per-digit gap table: d - ones(d) = 0,0,1,1
assert [d - bin(d).count("1") for d in range(4)] == [0, 0, 1, 1]
# gap = number of base-4 digits that are 2 or 3, for every n
for n in range(0, 1024):
    assert gap(n) == sum(1 for d in digits(n, 4) if d >= 2)

# solution 1 count
assert comb(5, 3) == 10 == 5 * 4 // 2
assert comb(5, 3) * 2 ** 3 * 2 ** 2 == 10 * 8 * 4 == 320
# n = 0 has gap 0, so "positive" removes nothing
assert gap(0) == 0

# solution 2: gap = number of 1s in odd bit positions
for n in range(1024):
    assert gap(n) == sum((n >> k) & 1 for k in (1, 3, 5, 7, 9))
assert comb(5, 3) * 2 ** 5 == 10 * 32 == 320

# traps (what you'd get if ...)
assert 10 * 8 == 80                 # B: other two digits only 0
assert 10 * 8 * 16 == 1280          # E: other two digits any of 0..3
assert 10 * 8 * 2 == 160            # C: only 2 options for the two small digits together
assert 10 * 4 == 40                 # A: big digits only 2 (1 option each), small 0/1
# E really overcounts: letting other digits be 2/3 changes the gap
assert sum(1 for n in range(1024) if sum(1 for d in digits(n, 4) if d >= 2) >= 3) == 10*8*4 + 5*16*2 + 32
# digit 1 = binary 01: adds one to both sides
assert sum(digits(1, 4)) == bin(1).count("1") == 1

# --- variant: n < 256, gap exactly 2 ---
v = sum(1 for n in range(1, 256) if gap(n) == 2)
assert 256 == 4 ** 4
assert comb(4, 2) == 6
assert v == 6 * 4 * 4 == 96
assert comb(4, 2) * 2 ** 4 == 96

print("all checks pass: answer 320 (D), variant 96")
