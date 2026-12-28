"""Checks for 2026-12-28-gcd-sum-to-sixty (amc_practice_amc10_number_theory_template:c4-008).
gcd(1,60) + gcd(2,60) + ... + gcd(60,60). Answer 360 (choice C). Variant n = 36: 168."""
import json
from math import gcd
from pathlib import Path


def S(n):
    return sum(gcd(k, n) for k in range(1, n + 1))


total = S(60)
A, B, C, D, E = choices = [300, 336, 360, 420, 480]
assert total == C == 360 and choices.index(total) == 2  # bank correct_index

# Hook: twelve little GCDs are enough
assert 4 + 3 + 5 == 12 and S(4) * S(3) * S(5) == total

# Asked / split
assert gcd(42, 60) == 6 and 4 * 3 * 5 == 60 == 2**2 * 3 * 5
for k in range(1, 61):
    assert gcd(k, 60) == gcd(k, 4) * gcd(k, 3) * gcd(k, 5)
assert (gcd(42, 4), gcd(42, 3), gcd(42, 5)) == (2, 3, 1)
assert all(gcd(k, m) == gcd(k + m, m) for m in (3, 4, 5) for k in range(1, 100))
assert gcd(5, 4) == gcd(1, 4) == 1

# 12 = 4 x 3 grid: rows remainder 1,2,3,0 by 4; columns remainder 1,2,0 by 3
cells = {(k % 4, k % 3): k for k in range(1, 13)}
assert len(cells) == 12
grid = [[cells[r, c] for c in (1, 2, 0)] for r in (1, 2, 3, 0)]
assert grid == [[1, 5, 9], [10, 2, 6], [7, 11, 3], [4, 8, 12]]
rows, cols = [gcd(r, 4) for r in (1, 2, 3, 4)], [gcd(c, 3) for c in (1, 2, 3)]
assert rows == [1, 2, 1, 4] and sum(rows) == 8 and cols == [1, 1, 3] and sum(cols) == 5
assert all(gcd(grid[i][j], 12) == rows[i] * cols[j] for i in range(4) for j in range(3))
assert [gcd(k, 12) for k in range(1, 13)] == [1, 2, 3, 4, 1, 6, 1, 4, 3, 2, 1, 12] and S(12) == 40 == 8 * 5

# 60 = five stacked grids, one number per box; the five sheets listed in brief.md
assert len({(k % 4, k % 3, k % 5) for k in range(1, 61)}) == 60
box = {(k % 4, k % 3, k % 5): k for k in range(1, 61)}
sheets = {s: [[box[r, c, s] for c in (1, 2, 0)] for r in (1, 2, 3, 0)] for s in (1, 2, 3, 4, 0)}
assert sheets == {
    1: [[1, 41, 21], [46, 26, 6], [31, 11, 51], [16, 56, 36]],
    2: [[37, 17, 57], [22, 2, 42], [7, 47, 27], [52, 32, 12]],
    3: [[13, 53, 33], [58, 38, 18], [43, 23, 3], [28, 8, 48]],
    4: [[49, 29, 9], [34, 14, 54], [19, 59, 39], [4, 44, 24]],
    0: [[25, 5, 45], [10, 50, 30], [55, 35, 15], [40, 20, 60]]}
sheet_sums = [sum(gcd(k, 60) for row in sheets[s] for k in row) for s in (1, 2, 3, 4, 0)]
assert sheet_sums == [40, 40, 40, 40, 200] and sum(sheet_sums) == 360
assert [gcd(c, 5) for c in range(1, 6)] == [1, 1, 1, 1, 5] and S(5) == 9
assert 8 * 5 == 40 and 40 * 9 == 360

# Solution 2: groups by GCD
groups = {d: [k for k in range(1, 61) if gcd(k, 60) == d] for d in range(1, 61) if 60 % d == 0}
assert len(groups) == 12 and list(groups)[:6] == [1, 2, 3, 4, 5, 6]
assert groups[6] == [6, 18, 42, 54] == [6 * m for m in range(1, 11) if gcd(m, 10) == 1]
assert [m for m in range(1, 11) if gcd(m, 10) == 1] == [1, 3, 7, 9]
assert {d: len(g) for d, g in groups.items()} == {1: 16, 2: 8, 3: 8, 4: 8, 5: 4, 6: 4, 10: 2, 12: 4, 15: 2, 20: 2, 30: 1, 60: 1}
sums = [d * len(g) for d, g in groups.items()]
assert sums == [16, 16, 24, 32, 20, 24, 20, 48, 30, 40, 30, 60]
assert sum(sums[:6]) == 132 and sum(sums[6:]) == 228 and 132 + 228 == 360

# Traps
assert [c % 9 == 0 for c in choices] == [False, False, True, False, False]
assert A == sum(gcd(k, 60) for k in range(1, 60)) == total - 60  # stopped at 59
assert B == total - sum(gcd(k, 60) for k in groups[6]) == total - 24  # missed the GCD-6 group
assert D == total + 60  # last 60 twice
assert (1 + 1 + (1 + 3), 1 + 1 + 1 + 1 + (1 + 5)) == (6, 10) and E == 8 * 6 * 10
assert (S(3), S(5)) == (5, 9)

# Variant: 36 = 4 x 9
v = S(36)
assert v == 168 == 8 * 21 == S(4) * S(9) and v not in choices
assert [b for b in range(1, 10) if gcd(b, 9) == 1] == [1, 2, 4, 5, 7, 8]
assert [b for b in range(1, 10) if gcd(b, 9) == 3] == [3, 6] and S(9) == 6 + 6 + 9 == 21
assert len({(k % 4, k % 9) for k in range(1, 37)}) == 36
assert len({(k % 6, k % 6) for k in range(1, 37)}) == 6  # six by six: only 6 of 36 boxes used
assert S(6) ** 2 != v  # so 6 x 6 really fails

# Script contract
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
text = " ".join(lines).lower()
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert all(len(c) <= 95 for c in n["captions"].values())
assert "seven hundred" not in text and "sixteen" not in text and "two hundred twenty-eight" in text

print("all checks pass: answer", total, "variant", v)
