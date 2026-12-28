"""Verification for amc_practice_amc10_mock_test_template:c1-666 (f(1)=1, f(2n)=3f(n), f(2n+1)=3f(n)+1; how many n with f(n) <= 100?)."""
import json
from pathlib import Path


def f(n):
    return 1 if n == 1 else 3 * f(n // 2) + n % 2


def base3(x):
    return (base3(x // 3) if x >= 3 else "") + str(x % 3)


def count(limit):  # f(n) >= n, so n <= limit is a complete search
    return sum(f(n) <= limit for n in range(1, limit + 1))


N = range(1, 5000)
assert all(f(n) >= n and f(n) < f(n + 1) and base3(f(n)) == bin(n)[2:] for n in N)

# answer
CHOICES = [15, 22, 23, 31, 64]
assert count(100) == 23 == CHOICES[2]

# table and "why" (110 -> 1100 -> 1101)
assert [f(n) for n in range(1, 9)] == [1, 3, 4, 9, 10, 12, 13, 27]
assert int("110", 2) == 6 and int("110", 3) == 12 == 9 + 3 == f(6)
assert [2**k for k in range(4)] == [1, 2, 4, 8] and [3**k for k in range(4)] == [1, 3, 9, 27]
assert f(12) == 36 == int("1100", 3) and f(13) == 37 == int("1101", 3)

# solution 1: count by length and first digits
vals = [f(n) for n in range(1, 64)]  # every 0-1 base-three number of up to 6 digits
short = [v for v in vals if len(base3(v)) <= 4]
assert len(short) == 2**4 - 1 == 16 - 1 == 15 and max(short) == 40 == 27 + 9 + 3 + 1
five = [v for v in vals if len(base3(v)) == 5]
assert min(five) == 3**4 == 81 and 3**5 == 243
s11 = [v for v in five if base3(v).startswith("11")]
s10 = [v for v in five if base3(v).startswith("10")]
assert min(s11) == 81 + 27 == 108 > 100
assert len(s10) == 2 * 2 * 2 == 8 and max(s10) == int("10111", 3) == 94 <= 100
assert 15 + 8 == 23

# solution 2: biggest value that fits, read in base two
assert f(4) == 9 and 27 > 9 + 3 + 1 == 13 and 8 > 4 + 2 + 1
assert base3(100) == "10201" and 81 + 2 * 9 + 1 == 100 and 100 not in vals
assert max(v for v in vals if v <= 100) == 94 == 81 + 9 + 3 + 1
assert min(v for v in vals if v > 94) == 108 == int("11000", 3)
assert int("10111", 2) == 16 + 4 + 2 + 1 == 23 and f(23) == 94 and f(24) == 108

# traps
assert len(short) == 15                                                 # A: stops at four digits
assert [v for v in vals if 40 < v <= 100] == s10 and min(s10) == 81     # A misses 81..94, eight numbers
assert len([v for v in vals if v <= 100 and v != 81]) == 22             # B: leaves out 81
assert len(short + five) == 2**5 - 1 == 31 and max(five) == int("11111", 3) == 121 > 100  # D
assert 2**6 == 64 and min(v for v in vals if len(base3(v)) == 6) == 243  # E: six slots

# variant: f(n) <= 300
assert count(300) == 47 and count(300) not in CHOICES
assert base3(300) == "102010" and 243 + 2 * 27 + 3 == 300
assert max(v for v in vals if v <= 300) == int("101111", 3) == 243 + 27 + 9 + 3 + 1 == 283
assert min(v for v in vals if v > 283) == int("110000", 3) == 324
assert int("101111", 2) == 32 + 8 + 4 + 2 + 1 == 47 and f(47) == 283 and f(48) == 324

# script contract
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)

print("all checks pass: answer 23 (C); variant answer 47;", len(lines), "lines")
