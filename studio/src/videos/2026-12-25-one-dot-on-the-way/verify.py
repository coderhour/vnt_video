"""Checks for 2026-12-25-one-dot-on-the-way (amc_practice_amc10_mixed_template:c1-452).
Points P, 1 <= x, y <= 30, whose segment from (0,0) holds exactly one lattice point strictly inside. Answer 143 (C)."""
import json
from math import gcd
from pathlib import Path

HERE = Path(__file__).resolve().parent


def between(x, y):
    """Lattice points strictly between (0,0) and (x,y), found by scanning columns, no gcd."""
    return [(a, a * y // x) for a in range(1, x) if a * y % x == 0]


G = [(x, y) for x in range(1, 31) for y in range(1, 31)]
inside = {p: between(*p) for p in G}
one = [p for p in G if len(inside[p]) == 1]
choices = [72, 139, 143, 144, 225]
assert len(one) == 143 and choices.index(143) == 2

# examples
assert inside[6, 4] == [(3, 2)] and inside[3, 2] == []
assert inside[8, 12] == [(2, 3), (4, 6), (6, 9)]

# all dots are repeats of the first step; P is a whole number of steps = gcd
for (x, y), d in inside.items():
    a, b = d[0] if d else (x, y)
    n = len(d) + 1
    assert d == [(k * a, k * b) for k in range(1, n)] and (x, y) == (n * a, n * b) and n == gcd(x, y)

# P = 2M, M clear in the 15 x 15 grid; clear <=> no shared factor
clear = {(x, y) for x in range(1, 16) for y in range(1, 16) if not between(x, y)}
assert {(2 * a, 2 * b) for a, b in clear} == set(one)
assert clear == {(x, y) for x in range(1, 16) for y in range(1, 16) if gcd(x, y) == 1}
assert between(4, 6) == [(2, 3)]

# Solution 1: mirror + rows
assert {(b, a) for a, b in clear} == clear
assert [p for p in clear if p[0] == p[1]] == [(1, 1)]
row = {y: [x for x in range(1, y) if (x, y) in clear] for y in range(2, 16)}
assert row[6] == [1, 5] and row[7] == [1, 2, 3, 4, 5, 6] and row[15] == [1, 2, 4, 7, 8, 11, 13, 14]
c = {y: len(v) for y, v in row.items()}
assert [c[y] for y in range(2, 11)] == [1, 2, 2, 4, 2, 6, 4, 6, 4]
assert [c[y] for y in range(11, 16)] == [10, 4, 12, 6, 8]
T = lambda n: sum(c[y] for y in range(2, n + 1))
assert T(10) == 31 and T(15) - T(10) == 40 and T(15) == 71 and 2 * 71 + 1 == 143

# Solution 2: sort the 225 dots by greatest common factor
by = {g: sum(gcd(x, y) == g for x in range(1, 16) for y in range(1, 16)) for g in range(1, 16)}
assert [by[g] for g in range(2, 16)] == [35, 19, 7, 7, 3, 3] + [1] * 8
assert [15 // g for g in range(2, 16)] == [7, 5, 3, 3, 2, 2] + [1] * 8
assert T(7) == 17 and 2 * T(7) + 1 == 35 and T(5) == 9 and 2 * T(5) + 1 == 19
assert 2 * T(3) + 1 == 7 and 2 * T(2) + 1 == 3
assert 35 + 19 + 7 + 7 + 3 + 3 + 8 == 82 and 225 - 82 == 143

# traps
mid = [p for p in G if (p[0] / 2, p[1] / 2) in inside[p]]
assert len(mid) == 15 * 15 == 225 and (8, 12) in mid
assert 2 * (71 + 1) == 144 and 71 + 1 == 72 and 2 * (71 - 2) + 1 == 139

# variant: exactly two dots
two = [p for p in G if len(inside[p]) == 2]
assert len(two) == 63 == 2 * 31 + 1 and all(x % 3 == y % 3 == 0 for x, y in two)

# files
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines) and set(nar["captions"]) <= set(lines)
print("all checks pass;", len(lines), "lines")
