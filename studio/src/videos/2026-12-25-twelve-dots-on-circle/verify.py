"""Checks for 2026-12-25-twelve-dots-on-circle (amc_practice_amc10_mock_test_template:c1-222).
Chords of x^2 + y^2 = 25 between lattice points with whole-number length: 14 (choice D)."""
import json
from collections import Counter
from itertools import combinations
from math import isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def dots(n):
    r = isqrt(n)
    return [(x, y) for x in range(-r, r + 1) for y in range(-r, r + 1) if x * x + y * y == n]


def d2(a, b):
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2


def whole(s):
    return isqrt(s) ** 2 == s


def from_dot(n, p):
    return sorted(d2(p, q) for q in dots(n) if q != p)


P = dots(25)
W = [(a, b) for a, b in combinations(P, 2) if whole(d2(a, b))]
assert len(P) == 12 and len(W) == 14
assert Counter(isqrt(d2(a, b)) for a, b in W) == {6: 4, 8: 4, 10: 6}

# Solution 1: one dot of each kind, then ends / 2
assert from_dot(25, (5, 0)) == sorted([100, 50, 50] + [10, 20, 80, 90] * 2)
assert from_dot(25, (4, 3)) == sorted([36, 64, 100, 2, 10, 20, 50, 50, 80, 90, 98])
AXIS = [p for p in P if 0 in p]
assert len(AXIS) == 4 and all(from_dot(25, p) == from_dot(25, (5, 0)) for p in AXIS)
assert all(from_dot(25, p) == from_dot(25, (4, 3)) for p in P if p not in AXIS)
assert 4 * 1 + 8 * 3 == 28 and 28 // 2 == 14
assert 49 < 50 < 64

# Solution 2: along grid lines / slanted
grid = [(a, b) for a, b in combinations(P, 2) if a[0] == b[0] or a[1] == b[1]]
assert len(grid) == 10 and all(c in W for c in grid)
assert sorted(x for x, c in Counter(p[0] for p in P).items() if c == 2) == [-4, -3, 0, 3, 4]
assert sorted(y for y, c in Counter(p[1] for p in P).items() if c == 2) == [-4, -3, 0, 3, 4]
triples = [(a, b, isqrt(a * a + b * b)) for a in range(1, 11) for b in range(a, 11)
           if whole(a * a + b * b) and a * a + b * b <= 100]
assert triples == [(3, 4, 5), (6, 8, 10)]
assert {abs(x + y) for x, y in P} == {1, 5, 7}
slant = [c for c in W if c not in grid]
assert len(slant) == 4 and all(a == (-b[0], -b[1]) for a, b in slant)

# Traps: A diameters only, B no diameters, C grid lines only (also: eights missed), E both ends
assert (6, 14 - 6, len(grid), 6 + 4, 2 * 14) == (6, 8, 10, 10, 28)

# Variant: x^2 + y^2 = 10
V = dots(10)
assert len(V) == 8 and all(from_dot(10, p) == [4, 8, 20, 20, 32, 36, 40] for p in V)
assert sum(whole(d2(a, b)) for a, b in combinations(V, 2)) == 8 == 8 * 2 // 2

# Script and packaging
N = json.loads((HERE / "narration.json").read_text())
lines = [l for s in N["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(N["captions"]) <= set(lines)
assert all(len(N["captions"].get(l, l)) <= 105 for l in lines)
M = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(M["title"]) <= 60 and M["title"] == N["title"] and "\n0:00 The question\n" in M["description"]

# The bank question itself (skipped if the vnt repo is not on this machine)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-222" and "prompt" in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((f for f in map(find, o) if f), None)
    q = find(json.loads(bank.read_text()))
    assert "x^2 + y^2 = 25" in q["prompt"] and "14" in q["choices"][q["correct_index"]]

print(f"ok: 14 chords (D), variant 8, {len(lines)} lines, title {len(M['title'])} chars")
