"""Checks for 2026-12-25-circle-enters-grid-squares (amc_practice_amc10_geometry_template:c5-054).
Unit squares whose interior meets the circle x^2 + y^2 = N. Run: python3 verify.py"""
import json
from math import isqrt
from pathlib import Path


def entered(N):
    """Exact brute force: the open square meets the circle iff N is strictly between
    the smallest and largest x^2 + y^2 over the open square."""
    r = isqrt(N) + 2
    lo = lambda a: 0 if a in (0, -1) else min(a * a, (a + 1) ** 2)
    hi = lambda a: max(a * a, (a + 1) ** 2)
    return {(a, b) for a in range(-r, r) for b in range(-r, r) if lo(a) + lo(b) < N < hi(a) + hi(b)}


def corners(N):
    r = isqrt(N)
    return {(x, y) for x in range(-r, r + 1) for y in range(-r, r + 1) if x * x + y * y == N}


# main question
E = entered(65)
assert len(E) == 52 and [36, 48, 52, 60, 68].index(len(E)) == 2                 # C
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    assert 'c5-054' in bank.read_text()

# solution 1: one quarter, column by column (column k is k <= x <= k + 1)
quarter = [q for q in E if min(q) >= 0]
assert len(quarter) == 13 and 13 * 4 == 52
assert [sum(a == k for a, _ in quarter) for k in range(9)] == [1, 1, 1, 1, 1, 2, 2, 3, 1]
assert [65 - x * x for x in range(9)] == [65, 64, 61, 56, 49, 40, 29, 16, 1]
assert sorted(quarter) == [(0, 8), (1, 7), (2, 7), (3, 7), (4, 6), (5, 5), (5, 6), (6, 4), (6, 5), (7, 1), (7, 2), (7, 3), (8, 0)]

# solution 2: crossings minus corners
assert isqrt(65) == 8 and 2 * 8 + 1 == 17 and 17 * 2 == 34 and 34 * 2 == 68
C = corners(65)
assert len(C) == 16 and {tuple(sorted(map(abs, c))) for c in C} == {(1, 8), (4, 7)}
assert {c for c in C if min(c) > 0} == {(1, 8), (4, 7), (7, 4), (8, 1)}
assert 68 - 16 == 52

# wrong choices
assert 68 - 2 * 16 == 36               # A: two off per corner
assert 32 * 2 - 16 == 48               # B: forgets the lines x = 0 and y = 0
assert 68 - 8 == 60                    # D: only (±1, ±8), (±4, ±7)

# variant: x^2 + y^2 = 50
V, W = entered(50), corners(50)
assert isqrt(50) == 7 and 15 * 2 * 2 == 60
assert {c for c in W if min(c) > 0} == {(1, 7), (7, 1), (5, 5)} and len(W) == 8 + 4
assert len(V) == 60 - 12 == 48

n = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines)
print('all checks pass,', len(lines), 'lines')
