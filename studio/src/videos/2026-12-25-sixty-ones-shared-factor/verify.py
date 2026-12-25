"""Checks for 2026-12-25-sixty-ones-shared-factor
(amc_practice_amc10_number_theory_template:c2-009). Run: python3 verify.py"""
import json
from math import gcd
from pathlib import Path


def R(k):
    return int("1" * k)


def count(n):  # brute force on the real numbers, not on the rule
    return sum(gcd(R(k), R(n)) > 1 for k in range(1, n + 1))


# main question
choices = [16, 40, 44, 48, 59]
assert count(60) == 44 and choices.index(44) == 2

# the rule: gcd(R_a, R_b) = R_gcd(a, b)
assert all(gcd(R(a), R(b)) == R(gcd(a, b)) for a in range(1, 61) for b in range(1, 61))

# sol1-cut, sol1-nine and the intro guess
assert R(6) == 11 * 10101 == 110000 + 1100 + 11 and R(6) == 111 * 1001 == 111000 + 111
assert gcd(R(9), R(60)) == 111 and gcd(R(7), R(60)) == 1
assert R(9) == 111 * 1001001 and 60 // 3 == 20

# sol1-small, sol1-lengths
assert 11111 - 11100 == 11 and 111 - 110 == 1 and gcd(11111, 111) == 1
assert (60 - 8 * 7, 7 - 4, 4 - 3) == (4, 3, 1)
assert (60 - 6 * 9, 9 - 6, 6 - 3) == (6, 3, 3)  # the nine chain drawn beside it
for b in range(1, 61):  # the subtracting chain always stops at the gcd of the lengths
    x, y = 60, b
    while x != y:
        x, y = max(x, y) - min(x, y), min(x, y)
    assert x == gcd(60, b)

# sol1-count: cross off in order
assert 60 == 2 * 2 * 3 * 5
N = range(1, 61)
evens = [k for k in N if k % 2 == 0]
threes = [k for k in N if k % 3 == 0 and k % 2]
fives = [k for k in N if k % 5 == 0 and k % 2 and k % 3]
assert len(evens) == 30 and threes == [3, 9, 15, 21, 27, 33, 39, 45, 51, 57] and fives == [5, 25, 35, 55]
assert 30 + 10 + 4 == 44

# sol2: loners
lon = [k for k in N if gcd(k, 60) == 1]
assert lon[:8] == [1, 7, 11, 13, 17, 19, 23, 29] and lon[8:] == [k + 30 for k in lon[:8]]
assert len(lon) == 16 and 60 - 16 == 44

# traps: A = loners, B = no fives, D = 10, 20, 40, 50 counted twice, E = only k = 1 thrown out
assert len([k for k in N if k % 2 == 0 or k % 3 == 0]) == 40
twice = [k for k in evens if k % 5 == 0 and k % 3]
assert twice == [10, 20, 40, 50] and 44 + len(twice) == 48 == 30 + 10 + 8
assert 60 - 1 == 59

# variant: 45 ones
assert count(45) == 21 and 45 == 3 * 3 * 5
v3 = [k for k in range(1, 46) if k % 3 == 0]
v5 = [k for k in range(1, 46) if k % 5 == 0 and k % 3]
assert len(v3) == 15 and v5 == [5, 10, 20, 25, 35, 40]

# narration shape
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines) and len(n["title"]) <= 60
print("all checks pass,", len(lines), "lines")
