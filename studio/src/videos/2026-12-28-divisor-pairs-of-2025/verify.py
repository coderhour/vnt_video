"""Verification for 2026-12-28-divisor-pairs-of-2025 (amc_practice_amc10_mock_test_template:c4-083)."""
import json
from fractions import Fraction as F
from itertools import combinations, combinations_with_replacement
from pathlib import Path


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def tau(n):
    return len(divisors(n))


def yes(a, b):
    return a % b == 0 or b % a == 0


def brute(n):
    pairs = list(combinations(divisors(n), 2))
    good = sum(yes(a, b) for a, b in pairs)
    return tau(n), good, len(pairs), F(good, len(pairs))


def up_pairs(e):
    return sum(a <= b for a in range(e + 1) for b in range(e + 1))


# --- main question: 2025 ---
N = 2025
D = divisors(N)
assert N == 3**4 * 5**2 == 81 * 25
assert brute(N) == (15, 75, 105, F(5, 7))
assert 15 * 14 // 2 == 105 and F(75, 105) == F(75 // 15, 105 // 15) == F(5, 7)
A, B, C, DD, E = choices = [F(3, 5), F(2, 3), F(5, 7), F(3, 4), F(6, 7)]
assert choices.index(F(5, 7)) == 2  # bank correct_index
assert 0.71 < 5 / 7 < 0.72  # "about seventy-one percent"
assert 105 - 75 == 30       # yes 75, no 30

# asked
assert 15 in D and 27 in D and 45 in D
assert 2025 // 15 == 135 and 2025 // 27 == 75 and 45 == 3 * 15
assert yes(15, 45) and not yes(15, 27)

# Solution 1: 3 rows (x1, x5, x25), 5 columns (divisors of 81)
cols = divisors(81)
assert cols == [1, 3, 9, 27, 81]
table = [[c * r for c in cols] for r in (1, 5, 25)]
assert table == [[1, 3, 9, 27, 81], [5, 15, 45, 135, 405], [25, 75, 225, 675, 2025]]
assert sorted(sum(table, [])) == D
counts = [[tau(x) for x in row] for row in table]
assert counts == [[1, 2, 3, 4, 5], [2, 4, 6, 8, 10], [3, 6, 9, 12, 15]]
assert [sum(r) for r in counts] == [15, 30, 45] and sum(map(sum, counts)) == 90
assert divisors(45) == [1, 3, 5, 9, 15, 45] and set(divisors(45)) <= set(D)
for m in D:  # partners below m = divisor count - 1
    assert sum(1 for d in D if d < m and m % d == 0) == tau(m) - 1
assert 90 - 15 == 75

# Solution 2
assert up_pairs(4) == 5 + 4 + 3 + 2 + 1 == 15 and up_pairs(2) == 3 + 2 + 1 == 6
assert sum(b % a == 0 for a in D for b in D) == 15 * 6 == 90

# Traps
assert F(90, 105) == E                                   # self-pairs left on top only
multi = list(combinations_with_replacement(D, 2))
assert len(multi) == 105 + 15 == 120 and sum(yes(a, b) for a, b in multi) == 90
assert F(90, 120) == DD                                  # self-pairs on top and bottom
assert F(15 * 15, 2) == F(225, 2) == 112 + F(1, 2) and 75 / F(225, 2) == B
assert F(up_pairs(4), 5 * 5) == F(15, 25) == A           # threes only, one fixed order

# --- variant: 1000 ---
assert 1000 == 2**3 * 5**3
assert brute(1000) == (16, 84, 120, F(7, 10))
assert 16 * 15 // 2 == 120 and up_pairs(3) == 4 + 3 + 2 + 1 == 10 and 10 * 10 - 16 == 84

# --- script shape ---
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)

print("all checks pass: 2025 -> 5/7; variant 1000 -> 7/10;", len(lines), "lines")
