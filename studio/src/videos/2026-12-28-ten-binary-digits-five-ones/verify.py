"""Checks for 2026-12-28-ten-binary-digits-five-ones (amc_practice_amc10_mock_test_template:c4-140).

How many 10-digit base-2 numbers (first digit 1) have exactly five 1s and are divisible by 3?
Choices: A 5, B 20, C 25 (correct, index 2), D 42, E 50.
Variant: 9 digits instead of 10, still five 1s -> 17.
"""
import json
from itertools import combinations
from math import comb
from pathlib import Path

CHOICES = [5, 20, 25, 42, 50]
CORRECT_INDEX = 2


def count(digits, ones):
    return sum(1 for n in range(2 ** (digits - 1), 2 ** digits) if bin(n).count("1") == ones and n % 3 == 0)


# --- brute force
answer = count(10, 5)
assert answer == 25 == CHOICES[CORRECT_INDEX]

# --- weights and remainders
weights = [2 ** k for k in range(10)]
assert weights[-1] == 512 and [w % 3 for w in weights] == [1, 2] * 5
green = [w for w in weights if w % 3 == 1]
purple = [w for w in weights if w % 3 == 2]
assert green == [1, 4, 16, 64, 256] and purple == [2, 8, 32, 128, 512]
assert 2 * 2 == 4 and 4 % 3 == 1
picks = [p + (512,) for p in combinations(weights[:-1], 4)]
assert sorted(map(sum, picks)) == [n for n in range(512, 1024) if bin(n).count("1") == 5]

# --- solution 1: remainder sums by number of purples (512 forces at least one)
sums = {p: 2 * p + (5 - p) for p in range(1, 6)}
assert sums == {1: 6, 2: 7, 3: 8, 4: 9, 5: 10}
assert [p for p in sums if sums[p] % 3 == 0] == [1, 4]
hits = [p for p in picks if sum(p) % 3 == 0]
case1 = [p for p in hits if len(set(p) & set(green)) == 4]
case2 = [p for p in hits if len(set(p) & set(green)) == 1]
assert len(case1) == comb(5, 4) == 5
assert len(case2) == comb(4, 3) * 5 == 4 * 5 == 20
assert len(hits) == 5 + 20 == answer
assert 512 + 32 + 8 + 2 + 1 == 555 == 3 * 185 == 0b1000101011
assert (1, 2, 8, 32, 512) in case2

# --- solution 2: scores
assert 2 == 3 - 1 and 8 == 9 - 1 and 32 == 33 - 1 and 10 == 11 - 1
scores = [(5 - p) - p for p in range(1, 6)]
assert scores == [3, 1, -1, -3, -5] and [s for s in scores if s % 3 == 0] == [3, -3]
for n in range(1, 1024):
    alt = sum((-1) ** i * int(d) for i, d in enumerate(reversed(bin(n)[2:])))
    assert (n % 3 == 0) == (alt % 3 == 0)
    if n == 555:
        assert alt == 1 - 4 == -3
assert 121 == 11 * 11 and 1 - 2 + 1 == 0

# --- traps
assert len(case1) == CHOICES[0]                                   # A: four greens only
assert len(case2) == CHOICES[1]                                   # B: four purples only
assert len(picks) == comb(9, 4) == 9 * 8 * 7 * 6 // 24 == 126 and 126 // 3 == CHOICES[3]  # D: guess a third
free = [p for p in combinations(weights, 5) if sum(p) % 3 == 0]    # E: first digit 0 allowed too
assert len(free) == 5 * 5 + 5 * 5 == CHOICES[4]
assert sum(1 for p in free if 512 not in p) == 25

# --- variant: nine digits
v = count(9, 5)
assert v == 17 and 2 ** 8 == 256 and 256 in green
vp = [p + (256,) for p in combinations(weights[:8], 4) if (sum(p) + 256) % 3 == 0]
by_green = [len(set(p) & set(green)) for p in vp]
assert 5 * 1 % 3 != 0 and 5 not in by_green  # all five greens (possible now): remainder sum 5, a miss
assert by_green.count(4) == 4 * 4 == 16 and by_green.count(1) == 1 and len(vp) == 17
assert 256 + 128 + 32 + 8 + 2 == 426 == 3 * 142
assert 256 + 16 + 4 + 1 + 2 == 279 == 3 * 93

# --- script format
scenes = json.loads((Path(__file__).parent / "narration.json").read_text())["scenes"]
lines = [x for s in scenes for x in s["lines"]]
assert len(lines) <= 58, len(lines)
assert max(map(len, lines)) <= 96, max(lines, key=len)
print("all checks pass: answer", answer, "variant", v, "lines", len(lines))
