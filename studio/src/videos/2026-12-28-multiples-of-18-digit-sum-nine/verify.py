#!/usr/bin/env python3
"""Verify 2026-12-28-multiples-of-18-digit-sum-nine (amc_practice_amc10_mock_test_template:c1-413).
Q: positive integers < 1,000,000 with digit sum 9 and divisible by 18. Choices 715, 1001, 1176, 1206, 1211; answer 1211.
Variant: positive integers < 100,000 with digit sum 9 and divisible by 45 -> 255."""
import json
from itertools import accumulate, permutations
from math import comb, gcd
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
def ds(n): return sum(map(int, str(n)))
choices = [715, 1001, 1176, 1206, 1211]

nine = [n for n in range(1, 10**6) if ds(n) == 9]
good = [n for n in nine if n % 18 == 0]
assert len(good) == 1211 == choices[4]

# intro, asked, thumb examples
assert all(n in good for n in (18, 108, 1008)) and min(good) == 18
assert 1 + 0 + 8 == 9 and 108 == 6 * 18

# Solution 1: the rule and the split
assert 18 == 2 * 9 and gcd(2, 9) == 1
assert all((n % 18 == 0) == (n % 2 == 0 and n % 9 == 0) for n in range(1, 2000))
assert all(n % 9 == 0 for n in nine) and good == [n for n in nine if n % 2 == 0]
assert int("000018") == 18 and len(str(10**6 - 1)) == 6
assert [9 - e for e in (0, 2, 4, 6, 8)] == [9, 7, 5, 3, 1]
by_last = {e: sum(n % 10 == e for n in nine) for e in range(10)}
assert [by_last[e] for e in (0, 2, 4, 6, 8)] == [715, 330, 126, 35, 5]

# running-total table, totals 0..9, checked against brute force
rows = [[1] * 10]
for _ in range(5): rows.append(list(accumulate(rows[-1])))
for k, row in enumerate(rows, 1):
    seen = [0] * 10
    for n in range(10**k):
        if ds(n) <= 9: seen[ds(n)] += 1
    assert row == seen
assert [(a, 3 - a) for a in range(4)] == [(0, 3), (1, 2), (2, 1), (3, 0)] and rows[1][3] == 4
assert rows[1] == list(range(1, 11))
assert rows[2] == [1, 3, 6, 10, 15, 21, 28, 36, 45, 55]
assert rows[3] == [1, 4, 10, 20, 35, 56, 84, 120, 165, 220]
assert rows[4] == [1, 5, 15, 35, 70, 126, 210, 330, 495, 715]
assert [rows[4][t] for t in (9, 7, 5, 3, 1)] == [715, 330, 126, 35, 5]
assert 715 + 330 + 126 + 35 + 5 == 1211

# Solution 2: dots and four dividers
assert 9 + 4 == 13 and len(list(permutations(range(4)))) == 24
assert 13 * 12 * 11 * 10 == 17160 and 17160 / 24 == 715 == comb(13, 4)
assert [t + 4 for t in (7, 5, 3, 1)] == [11, 9, 7, 5]
assert [comb(s, 4) for s in (11, 9, 7, 5)] == [330, 126, 35, 5]

# Traps
assert by_last[0] == choices[0]                           # last digit 0 only
assert 1211 - by_last[6] == 1176 == choices[2] and by_last[6] == 35
assert 1211 - by_last[8] == 1206 == choices[3] and by_last[8] == 5
assert [n for n in good if n % 10 == 8] == [18, 108, 1008, 10008, 100008]
assert len(nine) == 2002 == rows[5][9] and 2002 // 2 == 1001 == choices[1]
assert all(by_last[e] > by_last[e + 1] for e in range(9))  # smaller last digit, more numbers
assert 2002 - 1211 == 791 == sum(by_last[e] for e in (1, 3, 5, 7, 9))

# Variant
var = [n for n in range(1, 10**5) if ds(n) == 9 and n % 45 == 0]
assert 45 == 5 * 9 and gcd(5, 9) == 1
assert [sum(n % 10 == e for n in var) for e in (0, 5)] == [220, 35] == [rows[3][9], rows[3][4]]
assert len(var) == len([n for n in range(1, 10**5) if ds(n) == 9 and n % 10 in (0, 5)]) == 220 + 35 == 255
assert 255 not in choices

# Bank question matches, when the vnt repo is next door
bank = ROOT.parent / "vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json"
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get("id") == "c1-413": return x
            x = x.values()
        elif not isinstance(x, list): return None
        return next((r for r in map(find, x) if r), None)
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == 4 and [int(c.strip("\\()")) for c in q["choices"]] == choices

# Script limits
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
print("answer", len(good), "variant", len(var), "lines", len(lines), "all checks pass")
