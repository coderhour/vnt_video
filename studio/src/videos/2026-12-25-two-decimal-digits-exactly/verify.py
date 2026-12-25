"""Verify amc_practice_amc10_number_theory_template:c1-935 (fractions whose decimal has exactly two digits)."""
import json
from decimal import Decimal
from fractions import Fraction as F
from math import gcd
from pathlib import Path

CHOICES, CORRECT_INDEX = [40, 81, 89, 90, 99], 3


def digits(a, b, cap=60):
    """Decimal digits of a/b by long division; None if it never stops."""
    r, n, seen = a % b, 0, set()
    while r:
        if r in seen or n > cap:
            return None
        seen.add(r)
        r, n = r * 10 % b, n + 1
    return n


def fractions(d, limit):
    return [(a, b) for b in range(2, limit + 1) for a in range(1, b) if gcd(a, b) == 1 and digits(a, b) == d]


# question, brute force
sol = fractions(2, 100)
assert len(sol) == 90 == CHOICES[CORRECT_INDEX]
assert digits(3, 4) == 2 and digits(3, 5) == 1 and F(3, 4) == F("0.75") and F(3, 5) == F("0.6") == F("0.60")

# solution 1: hundredths; one simplest form each, all bottoms <= 100
grid = [k for k in range(1, 100) if k % 10]
assert len(grid) == 99 - 9 == 90 and {F(k, 100) for k in grid} == {F(a, b) for a, b in sol}
assert all(F(k, 100).denominator <= 100 for k in range(1, 100)) and F(75, 100) == F(3, 4) and F(60, 100) == F(6, 10)
assert len({Decimal(f"0.{t}{h}") for t in range(10) for h in range(1, 10)}) == 10 * 9 == 90

# solution 2: by bottom
assert [d for d in range(1, 101) if 100 % d == 0] == [1, 2, 4, 5, 10, 20, 25, 50, 100]
tops = {}
for a, b in sol:
    tops.setdefault(b, []).append(a)
assert {b: len(t) for b, t in tops.items()} == {4: 2, 20: 8, 25: 20, 50: 20, 100: 40} and 2 + 8 + 20 + 20 + 40 == 90
assert tops[4] == [1, 3] and tops[25] == [a for a in range(1, 25) if a not in (5, 10, 15, 20)]
for b in (20, 50, 100):
    assert tops[b] == [a for a in range(1, b) if a % 10 in (1, 3, 7, 9)] and len(tops[b]) == 4 * b // 10

# traps
assert CHOICES[0] == len(tops[100])                                  # A: only bottom 100
assert CHOICES[1] == 9 * 9 == sum(k > 10 for k in grid)              # B: first digit not allowed to be 0
assert CHOICES[2] == 99 - 10                                         # C: ten crossed out instead of nine
assert CHOICES[4] == 99 and digits(7, 100) == 2 and digits(10, 100) == 1  # E: every hundredth

# variant: exactly three digits, bottom <= 100
var = fractions(3, 100)
assert len(var) == 20 and {b for _, b in var} == {8, 40} and 20 not in CHOICES
assert [d for d in range(1, 1001) if 1000 % d == 0 and 100 % d] == [8, 40, 125, 200, 250, 500, 1000]
assert [a for a, b in var if b == 8] == [1, 3, 5, 7]
assert [a for a, b in var if b == 40] == [a for a in range(1, 40) if a % 10 in (1, 3, 7, 9)] and 4 * 4 == 16

# thumbnail tiles
assert [digits(*f) for f in ((3, 4), (3, 5), (7, 20), (1, 8))] == [2, 1, 2, 3]

# script shape
scenes = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in scenes["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(scenes["captions"]) <= set(lines)
print(f"answer 90, choice D | variant 20 | {len(lines)} lines | all checks pass")
