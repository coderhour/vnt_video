"""Verify 2026-12-28-five-digit-sum-20-by-11 (amc_practice_amc10_mixed_template:c1-175).
Q: How many five-digit numbers have digit sum 20 and are divisible by 11?
Choices 405, 450, 486, 495, 540; correct_index 2 (486). Variant: digit sum 8 instead of 20 -> 50."""
import json
from itertools import product
from pathlib import Path

choices = [405, 450, 486, 495, 540]
def digits(n): return list(map(int, str(n)))
def odd_even(n): return sum(digits(n)[0::2]), sum(digits(n)[1::2])
five = range(10000, 100000)
hits = [n for n in five if n % 11 == 0 and sum(digits(n)) == 20]
assert len(hits) == 486 == choices[2]

# --- Intro: 90,000 five-digit numbers, only a few hundred pass
assert len(five) == 90000

# --- The eleven rule (places from the left) and its reason
assert all((n % 11 == 0) == ((odd_even(n)[0] - odd_even(n)[1]) % 11 == 0) for n in five)
assert 10 == 11 - 1 and 100 == 99 + 1 and 99 % 11 == 0

# --- The split: only 10 and 10
assert [(o, 20 - o) for o in range(21) if (2 * o - 20) % 11 == 0] == [(10, 10)]
assert all(abs(2 * o - 20) != 11 and abs(2 * o - 20) <= 20 for o in range(21))
assert {odd_even(n) for n in hits} == {(10, 10)}
assert 14267 in hits and odd_even(14267) == (10, 10)

# --- Solution 1: the table for the odd places, then the even places
def pairs(s): return [(a, s - a) for a in range(10) if 0 <= s - a <= 9]
rows = {a: pairs(10 - a) for a in range(1, 10)}
assert [len(r) for r in rows.values()] == [10, 9, 8, 7, 6, 5, 4, 3, 2]
assert (rows[1][0], rows[1][-1], rows[2][0], rows[2][-1]) == ((0, 9), (9, 0), (0, 8), (8, 0))
assert sum(map(len, rows.values())) == 54
even = pairs(10)
assert len(even) == 9 and even[:2] == [(1, 9), (2, 8)] and even[-1] == (9, 1)
assert 54 * 9 == 486

# --- Solution 2: one dot to the first digit, then 9 dots and 2 dividers in 11 spots
groups = [g for g in product(range(10), repeat=3) if sum(g) == 9]
assert 10 - 1 == 9 and 9 + 2 == 11 and 11 * 10 // 2 == 55 == len(groups)
assert [g for g in groups if max(g[0] + 1, g[1], g[2]) > 9] == [(9, 0, 0)]   # the only bad one: first digit 10
assert 55 - 1 == 54

# --- Traps
no_zero_start = [len([p for p in r if p[0] != 0]) for r in rows.values()]
assert no_zero_start == [9, 8, 7, 6, 5, 4, 3, 2, 1] and sum(no_zero_start) == 45 and 45 * 9 == 405   # A
assert len(rows[7]) == 4 and 54 - 4 == 50 and 50 * 9 == 450                                          # B
assert 55 * 9 == 495                                                                                # D
assert len([(a, 10 - a) for a in range(10)]) == 10 and 54 * 10 == 540                                 # E: 0 with 10 counted

# --- Variant: digit sum 8
var = [n for n in five if n % 11 == 0 and sum(digits(n)) == 8]
assert len(var) == 50 and {odd_even(n) for n in var} == {(4, 4)}
assert [len(pairs(4 - a)) for a in range(1, 5)] == [4, 3, 2, 1] and 4 + 3 + 2 + 1 == 10
assert pairs(4)[0] == (0, 4) and pairs(4)[-1] == (4, 0) and len(pairs(4)) == 5 and 10 * 5 == 50

# --- Script shape
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
print(f"all checks pass: 486, variant 50, {len(lines)} lines")
