"""Verify amc_practice_amc10_mixed_template:c4-076 (12-gon, P(obtuse)), every spoken number, every trap and the 9-gon variant."""
import json
import math
from fractions import Fraction as F
from itertools import combinations
from pathlib import Path

CHOICES = [F(2, 11), F(3, 11), F(6, 11), F(8, 11), F(9, 11)]
CORRECT_INDEX = 2


def classify(n):
    """Brute force from real coordinates (longest side squared against the other two), no arc rule used."""
    pts = [(math.cos(2 * math.pi * k / n), math.sin(2 * math.pi * k / n)) for k in range(n)]
    kinds = {}
    for t in combinations(range(n), 3):
        d = sorted(math.dist(pts[a], pts[b]) ** 2 for a, b in combinations(t, 2))
        x = d[2] - d[0] - d[1]
        kinds[t] = "R" if abs(x) < 1e-9 else ("O" if x > 0 else "A")
    return kinds


def gaps(t, n):
    a, b, c = t
    return (b - a, c - b, n - c + a)


def count(kinds, k):
    return sum(v == k for v in kinds.values())


def starts(n, ahead):
    """Start point + two of the next `ahead` points."""
    return [tuple(sorted((s, (s + i) % n, (s + j) % n))) for s in range(n) for i, j in combinations(range(1, ahead + 1), 2)]


# --- main question
k = classify(12)
A, R, O = (count(k, x) for x in "ARO")
assert (A, R, O) == (40, 60, 120)
assert 12 * 11 * 10 == 1320 and 1320 // 6 == 220 == len(k)
assert F(O, 220) == CHOICES[CORRECT_INDEX] == F(6, 11) and (120 // 20, 220 // 20) == (6, 11)
assert F(O, 220) > F(1, 2)  # hook: "more likely than not?" has a definite answer (yes)

# angle rule: 30 at the center, 15 per step looked across; 6 -> 90, 7 -> 105
assert 360 // 12 == 30 and 30 // 2 == 15 and 6 * 15 == 90 and 7 * 15 == 105
for t, v in k.items():
    g = gaps(t, 12)
    assert sum(g) == 12
    assert v == ("A" if max(g) <= 5 else "R" if max(g) == 6 else "O")
    if v == "O":
        assert sum(x >= 7 for x in g) == 1 and sum(g) - max(g) <= 5
# 12 starts x (5*4/2 = 10): exactly the obtuse set, each once
b = starts(12, 5)
assert 5 * 4 // 2 == 10 and len(b) == 12 * 10 == 120 == len(set(b)) and set(b) == {t for t, v in k.items() if v == "O"}

# solution 2: right = 6 diameters x 10; acute patterns
assert 6 * 10 == 60 == R
assert all(sum(b - a == 6 for a, b in combinations(t, 2)) == (v == "R") for t, v in k.items())
pats = {}
for t, v in k.items():
    if v == "A":
        p = tuple(sorted(gaps(t, 12)))
        pats[p] = pats.get(p, 0) + 1
assert pats == {(2, 5, 5): 12, (3, 4, 5): 24, (4, 4, 4): 4}
assert 12 * 2 == 24 and 12 // 3 == 4 and 12 + 24 + 4 == 40 == A
assert 220 - 60 - 40 == 120

# wrong choices
assert F(A, 220) == CHOICES[0]                                # acute
assert F(R, 220) == CHOICES[1]                                # right
assert 220 - 60 == 160 and F(160, 220) == CHOICES[3]          # took away right, forgot acute
assert 60 + 120 == 180 and F(180, 220) == CHOICES[4]          # right counted as obtuse

# --- variant: 9-gon
v9 = classify(9)
assert 9 * 8 * 7 // 6 == 84 == len(v9)
assert F(9, 2) == F(4 * 2 + 1, 2) and count(v9, "R") == 0
for t, v in v9.items():
    g = gaps(t, 9)
    assert (v == "O") == (max(g) >= 5)
    if v == "O":
        assert sum(g) - max(g) <= 4 and sum(x >= 5 for x in g) == 1
b = starts(9, 4)
assert 4 * 3 // 2 == 6 and len(b) == 9 * 6 == 54 == len(set(b)) and set(b) == {t for t, v in v9.items() if v == "O"}
assert F(54, 84) == F(9, 14) and (54 // 6, 84 // 6) == (9, 14)
assert F(9, 14) not in CHOICES

# --- figure triangles named in brief.md
fig = {(1, 4, 9): "A", (0, 4, 7): "A", (0, 2, 6): "R", (0, 2, 5): "O",
       (0, 2, 7): "A", (0, 3, 7): "A", (0, 4, 8): "A"}
assert all(k[t] == v for t, v in fig.items())
assert gaps((0, 2, 5), 12) == (2, 3, 7) and gaps((0, 4, 7), 12) == (4, 3, 5)
assert gaps((0, 2, 7), 12) == (2, 5, 5) and gaps((0, 3, 7), 12) == (3, 4, 5) and gaps((0, 4, 8), 12) == (4, 4, 4)
assert v9[(0, 2, 4)] == "O" and gaps((0, 2, 4), 9) == (2, 2, 5)
P12 = [(560, 170), (710, 210), (820, 320), (860, 470), (820, 620), (710, 730), (560, 770), (410, 730), (300, 620), (260, 470), (300, 320), (410, 210)]
P9 = [(560, 170), (753, 240), (855, 418), (820, 620), (663, 752), (457, 752), (300, 620), (265, 418), (367, 240)]
for P in (P12, P9):
    for i, (x, y) in enumerate(P):
        a = math.radians(-90 + 360 / len(P) * i)
        assert abs(560 + 300 * math.cos(a) - x) < 1 and abs(470 + 300 * math.sin(a) - y) < 1

# --- script shape
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
print(f"ok: 120/220 = 6/11 (C); acute 40, right 60; variant 9-gon 54/84 = 9/14; {len(lines)} lines")
