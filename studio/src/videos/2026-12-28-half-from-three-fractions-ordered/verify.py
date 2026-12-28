"""Checks every number in narration.json / brief.md (amc_practice_amc10_mock_test_template:c4-112). Runs from any directory."""
import json
import math
from fractions import Fraction as F
from itertools import permutations
from pathlib import Path

HERE = Path(__file__).resolve().parent


def triples(total):
    """Sorted (a, b, c) with 1/a + 1/b + 1/c = total. Exact bounds: 1/a >= total/3 and 1/b >= rest/2, so nothing is cut off."""
    out = []
    for a in range(1, int(3 / total) + 1):
        r = total - F(1, a)
        if r <= 0:
            continue
        for b in range(a, int(2 / r) + 1):
            s = r - F(1, b)
            if s > 0 and s.numerator == 1 and s.denominator >= b:
                out.append((a, b, s.denominator))
    return out


orders = lambda t: len(set(permutations(t)))
want = [(3, 7, 42), (3, 8, 24), (3, 9, 18), (3, 10, 15), (3, 12, 12), (4, 5, 20), (4, 6, 12), (4, 8, 8), (5, 5, 10), (6, 6, 6)]
got = triples(F(1, 2))
assert got == want and len(got) == 10

# Independent count, no sorting: every number is at most 42, so loop over all ordered (a, b) and solve for c
brute = [(a, b, r.denominator) for a in range(1, 200) for b in range(1, 200)
         for r in [F(1, 2) - F(1, a) - F(1, b)] if r > 0 and r.numerator == 1]
assert len(brute) == len(set(brute)) == 46 and max(map(max, brute)) == 42
assert {tuple(sorted(t)) for t in brute} == set(want)
CHOICES = [10, 30, 43, 45, 46]
assert CHOICES[4] == sum(map(orders, want)) == 46  # correct_index 4 -> E

# Intro / asked
assert F(1, 3) + F(1, 7) + F(1, 42) == F(1, 2) and (7, 3, 42) in brute and (3, 7, 42) in brute

# Solution 1: bounds and every leftover
assert F(3, 7) < F(1, 2) and F(1, 2) - F(1, 2) == 0
left = lambda a, b: F(1, 2) - F(1, a) - F(1, b)
assert F(1, 2) - F(1, 3) == F(1, 6) and left(3, 6) == 0 and F(2, 13) < F(1, 6)
assert [left(3, b) for b in range(7, 13)] == [F(1, 42), F(1, 24), F(1, 18), F(1, 15), F(5, 66), F(1, 12)]
assert F(1, 2) - F(1, 4) == F(1, 4) and left(4, 4) == 0 and F(2, 9) < F(1, 4)
assert [left(4, b) for b in range(5, 9)] == [F(1, 20), F(1, 12), F(3, 28), F(1, 8)]
assert F(1, 2) - F(1, 5) == F(3, 10) and F(2, 7) < F(3, 10) and left(5, 5) == F(1, 10) and left(5, 6) == F(2, 15)
assert F(1, 2) - F(1, 6) == F(1, 3) == F(2, 6)
assert [sum(t[0] == a for t in want) for a in (3, 4, 5, 6)] == [5, 3, 1, 1]

# Orders
assert orders((3, 7, 42)) == 3 * 2 * 1 == 6 and orders((3, 12, 12)) == 3 and orders((6, 6, 6)) == 1
assert [t for t in want if len(set(t)) == 2] == [(3, 12, 12), (4, 8, 8), (5, 5, 10)]
assert sum(len(set(t)) == 3 for t in want) == 6 and 6 * 6 == 36 and 3 * 3 == 9 and 36 + 9 + 1 == 46

# Solution 2: (b - k)(c - k) = k^2
pairs = lambda m: [(d, m // d) for d in range(1, m + 1) if m % d == 0 and d * d <= m]
assert pairs(36) == [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)] and pairs(16) == [(1, 16), (2, 8), (4, 4)]
assert [(3, x + 6, y + 6) for x, y in pairs(36)] == want[:5] and [(4, x + 4, y + 4) for x, y in pairs(16)] == want[5:8]
for b in range(1, 50):
    for c in range(1, 50):
        assert b * c - 6 * b - 6 * c + 36 == (b - 6) * (c - 6)

# Traps
assert CHOICES[0] == len(want) and CHOICES[1] == 3 * len(want)
assert CHOICES[2] == 46 - orders((3, 12, 12)) and CHOICES[3] == 46 - orders((6, 6, 6))

# Variant: the fractions add to 1
var = triples(F(1))
assert var == [(2, 3, 6), (2, 4, 4), (3, 3, 3)] and [orders(t) for t in var] == [6, 3, 1] and 6 + 3 + 1 == 10
vb = [(a, b) for a in range(1, 100) for b in range(1, 100) for r in [1 - F(1, a) - F(1, b)] if r > 0 and r.numerator == 1]
assert len(vb) == 10
assert F(3, 4) < 1 and F(1, 2) / 2 == F(1, 4) and 1 - F(1, 3) == F(2, 3) == 2 * F(1, 3)

# Half-pizza figure: true angles close exactly half a turn, and it fits the stage (brief.md)
for t in want:
    assert sum(F(360, n) for n in t) == 180
for t in var:
    assert sum(F(360, n) for n in t) == 360
cx, cy, r, out = 1500, 700, 250, 1.35 * 250  # labels of slices with n >= 12 sit outside, at distance out, box 60 x 120
assert cx - r > 1240 and cx + out + 30 <= 1880 and cy + 60 < 860 and cy - out - 60 > 280
for t in want:
    ang, spots = 180.0, []
    for n_ in t:
        mid, ang = ang - 180 / n_, ang - 360 / n_
        if n_ >= 12:
            x, y = out * math.cos(math.radians(mid)), out * math.sin(math.radians(mid))
            assert math.hypot(max(abs(x) - 30, 0), max(abs(y) - 60, 0)) > r, (t, n_)  # label clear of the pizza
            spots.append((x, y))
    for (x1, y1), (x2, y2) in zip(spots, spots[1:]):
        assert abs(x1 - x2) > 60 or abs(y1 - y2) > 120, t
assert [360 // n for n in (5, 5, 10)] == [72, 72, 36]  # thumb

# Script and meta
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines) and len(set(lines)) == len(lines)
assert max(len(n["captions"].get(l, "")) for l in lines) <= 95
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert meta["title"] == n["title"] and len(meta["title"]) <= 60

if __name__ == "__main__":
    print("answer E = 46, variant 10,", len(lines), "lines: all checks pass")
