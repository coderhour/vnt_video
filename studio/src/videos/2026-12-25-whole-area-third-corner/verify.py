"""Checks every number in narration.json / brief.md for amc_practice_amc10_geometry_template:c1-958."""
import json
from fractions import Fraction as F
from math import isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
GRID = [(x, y) for x in range(10) for y in range(10)]


def area(B, C, A=(0, 0)):
    """Triangle area as box-free cross product (exact)."""
    return F(abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])), 2)


def area_strips(B, C):
    """Independent area: signed trapezoids under the three edges."""
    pts = [(0, 0), B, C]
    return abs(sum(F((q[0] - p[0]) * (p[1] + q[1]), 2) for p, q in zip(pts, pts[1:] + pts[:1])))


def count(B):
    whole = [c for c in GRID if area(B, c).denominator == 1]
    flat = [c for c in GRID if area(B, c) == 0]
    assert all(area(B, c) == area_strips(B, c) for c in GRID)
    assert set(flat) <= set(whole)
    return whole, flat, len(whole) - len(flat)


# Main question
B = (3, 5)
whole, flat, ans = count(B)
assert len(GRID) == 100 and len(whole) == 50 and flat == [(0, 0), (3, 5)] and ans == 48
choices = [45, 48, 49, 50, 52]
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-958" and "prompt" in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert [int(c.strip("\\()")) for c in q["choices"]] == choices and choices[q["correct_index"]] == ans

# Hook: (4, 2) has area 7 and three irrational sides
P = [(0, 0), B, (4, 2)]
sq = [(P[i][0] - P[j][0]) ** 2 + (P[i][1] - P[j][1]) ** 2 for i, j in ((0, 1), (1, 2), (0, 2))]
assert sq == [34, 10, 20] and all(isqrt(s) ** 2 != s for s in sq) and area(B, (4, 2)) == 7

# Solution 1: single steps, the walks, every step flips, right-first / up-first never crosses AB
assert area(B, (1, 0)) == F(5, 2) and area(B, (0, 1)) == F(3, 2)
assert [area(B, c) for c in [(1, 0), (2, 0), (3, 0), (4, 0), (4, 1), (4, 2)]] == [F(5, 2), 5, F(15, 2), 10, F(17, 2), 7]
assert [area(B, c) for c in [(0, 1), (0, 2), (0, 3), (1, 3)]] == [F(3, 2), 3, F(9, 2), 2]
for x, y in GRID:
    side = 5 * x - 3 * y
    right_first = [(i, 0) for i in range(x + 1)] + [(x, j) for j in range(1, y + 1)]
    up_first = [(0, j) for j in range(y + 1)] + [(i, y) for i in range(1, x + 1)]
    path = right_first if side >= 0 else up_first
    assert all((5 * i - 3 * j) * (1 if side >= 0 else -1) >= 0 for i, j in path)
    for (i, j), (k, l) in zip(path, path[1:]):
        assert abs(area(B, (k, l)) - area(B, (i, j))) == (F(5, 2) if k != i else F(3, 2))
        assert (area(B, (k, l)).denominator == 1) != (area(B, (i, j)).denominator == 1)
assert set(whole) == {(x, y) for x, y in GRID if (x + y) % 2 == 0}
assert all(sum(1 for c in whole if c[1] == r) == 5 for r in range(10))
assert [(x, F(5 * x, 3)) for x in range(10) if F(5 * x, 3).denominator == 1] == [(0, 0), (3, 5), (6, 10), (9, 15)]

# Solution 2: double area = gap between 5x and 3y; 25 even-even + 25 odd-odd
assert all(2 * area(B, (x, y)) == abs(5 * x - 3 * y) for x, y in GRID)
assert 5 * 4 == 20 and 3 * 2 == 6 and F(20 - 6, 2) == 7
assert sum(x % 2 == 0 and y % 2 == 0 for x, y in whole) == 25 == sum(x % 2 == 1 and y % 2 == 1 for x, y in whole)

# Traps
assert 50 - 1 == 49 and 50 + 2 == 52
no_col0 = [c for c in GRID if c[0] > 0]
assert len(no_col0) == 90 and sum(c in whole for c in no_col0) == 45
assert [c for c in flat if c in no_col0] == [B]

# Variant: B = (4, 3)
V = (4, 3)
vw, vf, va = count(V)
assert area(V, (1, 0)) == F(3, 2) and area(V, (0, 1)) == 2
assert set(vw) == {c for c in GRID if c[0] % 2 == 0} and len(vw) == 50
assert vf == [(0, 0), (4, 3), (8, 6)] and va == 47

# Script shape
f = HERE / "narration.json"
if f.exists():
    sc = json.loads(f.read_text())["scenes"]
    lines = [l for s in sc for l in s["lines"]]
    assert len(lines) <= 60, len(lines)
    assert max(map(len, lines)) <= 104, max(lines, key=len)
    print(len(lines), "lines; longest", max(map(len, lines)))
print("ok:", ans, "variant", va)
