"""Checks every number in narration.json / brief.md for amc10_mixed c1-669."""
import json
from fractions import Fraction as F
from math import sqrt, isclose, hypot
from pathlib import Path

HERE = Path(__file__).resolve().parent

def d2(x, p, q): return (x - p) ** 2 + (x * x - q) ** 2

def scan(p, q):  # smallest squared distance on a fine grid, and where
    return min((d2(F(i, 1000), p, q), F(i, 1000)) for i in range(-10000, 10001))

pts = [F(i, 7) for i in range(-60, 61)]  # > 4 points: proves the degree-4 identities

# main question
assert scan(6, 3) == (17, 2)
choices = [sqrt(13), sqrt(15), sqrt(17), sqrt(29), 3 * sqrt(5)]
assert [i for i, c in enumerate(choices) if isclose(c, sqrt(17))] == [2]
assert [((x - 6) ** 2, (x * x - 3) ** 2) for x in (0, 1, 2, 3)] == [(36, 9), (25, 4), (16, 1), (9, 36)]
for x in pts:
    assert (x - 6) ** 2 == x * x - 12 * x + 36
    assert (x * x - 3) ** 2 == x**4 - 6 * x * x + 9
    assert d2(x, 6, 3) == x**4 - 5 * x * x - 12 * x + 45
    assert (x * x - 4) ** 2 == x**4 - 8 * x * x + 16
    assert 3 * (x - 2) ** 2 == 3 * x * x - 12 * x + 12
    assert d2(x, 6, 3) == (x * x - 4) ** 2 + 3 * (x - 2) ** 2 + 17

# solution 2: touching line slope 2a, path slope (a^2-3)/(a-6)
for a in pts:
    for x in pts[::9]:
        assert x * x - (2 * a * x - a * a) == (x - a) ** 2
prod = lambda a: 2 * a * F(a * a - 3, a - 6)
assert F(1 - 3, 1 - 6) == F(2, 5) and prod(1) == F(4, 5)
assert F(4 - 3, 2 - 6) == F(-1, 4) and prod(2) == -1
assert 4 * 6 - 4 == 20 > 3                      # boat is below the wall
assert isclose(abs(4 * 6 - 3 - 4) / hypot(4, 1), sqrt(17))  # distance to the wall

# traps
assert d2(1, 6, 3) == 29 and d2(0, 6, 3) == 45 == 9 * 5
assert 16 - 1 == 15
assert 13 < 17 and 15 < 17
left = 6 - sqrt(3)
assert isclose(d2(sqrt(3), 6, 3), left**2) and left > sqrt(17) and round(left, 2) == 4.27 and round(sqrt(17), 2) == 4.12

# variant: boat at (3, 0)
assert scan(3, 0) == (5, 1)
assert [d2(x, 3, 0) for x in (0, 1, 2)] == [9, 5, 17]
for x in pts:
    assert d2(x, 3, 0) == (x - 3) ** 2 + x**4 == x**4 + x * x - 6 * x + 9
    assert (x * x - 1) ** 2 + 3 * (x - 1) ** 2 == x**4 + x * x - 6 * x + 4
    assert d2(x, 3, 0) == (x * x - 1) ** 2 + 3 * (x - 1) ** 2 + 5

# script shape
sc = json.loads((HERE / "narration.json").read_text())["scenes"]
lines = [l for s in sc for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 112, max(lines, key=len)
print("all checks pass;", len(lines), "lines; answer C = sqrt(17); variant sqrt(5)")
