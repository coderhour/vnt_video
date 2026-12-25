"""Checks for amc_practice_amc10_number_theory_template:c1-970. Integer arithmetic only."""
import json
from math import isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHOICES = [678, 684, 688, 690, 698]


def term(n):
    return n // isqrt(n)


def total(N):
    return sum(term(n) for n in range(1, N + 1))


# answer
assert total(100) == 688 == CHOICES[2]

# worked day 11, box size changes only at squares
assert (isqrt(11), term(11), 11 % 3) == (3, 3, 2)
assert [n for n in range(2, 101) if isqrt(n) != isqrt(n - 1)] == [k * k for k in range(2, 11)]


# solution 1: k terms k, k terms k+1, one term k+2
def block(k):
    return [term(n) for n in range(k * k, (k + 1) ** 2)]


for k in range(1, 200):
    assert block(k) == [k] * k + [k + 1] * k + [k + 2]
    # solution 2: k by k square, then (k+1) by (k+1) square plus one box
    assert sum(block(k)[:k]) == k * k and sum(block(k)[k:]) == (k + 1) ** 2 + 1
assert block(3) == [3, 3, 3, 4, 4, 4, 5] and 9 + 12 + 5 == 26 == 9 + 16 + 1
assert 16 + 20 + 6 == 42
sums = [sum(block(k)) for k in range(1, 10)]
assert sums == [6, 14, 26, 42, 62, 86, 114, 146, 182] and sum(sums) == 678 == total(99)
assert term(100) == 10

small, big = sum(k * k for k in range(1, 10)), sum(k * k for k in range(2, 11))
assert small == 285 == 9 * 10 * 19 // 6 and big == 384 == 285 - 1 + 100
assert small + big + 9 == 678

# wrong choices
assert total(99) == CHOICES[0]
assert total(100) - term(8) == CHOICES[1] and term(8) == 4 and isqrt(8) == 2 and isqrt(9) == 3
assert total(99) + 12 == CHOICES[3]
assert total(100) + 10 == CHOICES[4]

# variant: stop at 50
s6, b6 = sum(k * k for k in range(1, 7)), sum(k * k for k in range(2, 8))
assert (s6, b6, s6 + b6 + 6, total(48)) == (91, 139, 236, 236)
assert (term(49), term(50), total(50)) == (7, 7, 250)

# script shape
scenes = json.loads((HERE / "narration.json").read_text())["scenes"]
lines = [l for s in scenes for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert max(map(len, lines)) <= 116, max(lines, key=len)
print("ok:", total(100), "variant", total(50), "lines", len(lines))
