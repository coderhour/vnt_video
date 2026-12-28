"""Verify amc10 geometry c5-121: isosceles triangles on the corners of a regular 15-gon, the 18-gon variant,
every number the narration says and every wrong choice's story."""
import json
import re
from itertools import combinations, permutations
from math import cos, sin, pi, isclose
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHOICES = [90, 95, 100, 105, 210]
CORRECT_INDEX = 1


def dist2(n):
    P = [(cos(2 * pi * k / n), sin(2 * pi * k / n)) for k in range(n)]
    return lambda i, j: (P[i][0] - P[j][0]) ** 2 + (P[i][1] - P[j][1]) ** 2


def classify(n):
    """Brute force with real coordinates: isosceles triangles, equilateral ones, pairs per top corner."""
    d, tops, iso, equi = dist2(n), [0] * n, [], []
    for t in combinations(range(n), 3):
        k = 0
        for i in range(3):
            v, x, y = t[i], t[i - 1], t[i - 2]
            if isclose(d(v, x), d(v, y)):
                tops[v] += 1
                k += 1
        assert k in (0, 1, 3)  # exactly two equal sides = one top; equilateral = three tops
        if k:
            iso.append(t)
        if k == 3:
            equi.append(t)
    return iso, equi, tops


def gaps(t, n):
    a, b, c = sorted(t)
    return tuple(sorted((b - a, c - b, n - c + a)))


# ---- main question, solution 1 ----
iso, equi, tops = classify(15)
assert len(iso) == 95 == CHOICES[CORRECT_INDEX]
assert tops == [7] * 15 and 14 // 2 == 7 and 15 * 7 == 105 == sum(tops)
d = dist2(15)
for a, b in combinations(range(1, 15), 2):  # same distance from the top <=> mirror pair
    assert isclose(d(0, a), d(0, b)) == (a + b == 15)
assert equi == [(k, k + 5, k + 10) for k in range(5)] and 3 * 5 == 15  # five steps at a time
assert len({v for t in equi for v in t}) == 15  # every corner is in exactly one
assert 5 * 2 == 10 and 105 - 10 == 95

# ---- solution 2: gaps ----
shapes = {}
for t in combinations(range(15), 3):
    g = gaps(t, 15)
    assert sum(g) == 15 and (len(set(g)) < 3) == (t in iso)  # equal sides <=> equal gaps
    if t in iso:
        shapes[g] = shapes.get(g, 0) + 1
assert set(shapes) == {tuple(sorted((a, a, 15 - 2 * a))) for a in range(1, 8)} and len(shapes) == 7
assert 8 + 8 > 15
assert shapes.pop((5, 5, 5)) == 5
assert len(shapes) == 6 and set(shapes.values()) == {15}
assert 6 * 15 == 90 and 90 + 5 == 95

# ---- traps ----
assert sum(tops) == 105  # D: no fixing, each equilateral in it three times
assert 105 - 5 == 100  # C: equilateral taken away only once
assert len(iso) - len(equi) == 90 == 105 - 3 * 5  # A: equilateral left out
ordered = sum(isclose(d(v, x), d(v, y)) for v, x, y in permutations(range(15), 3))
assert ordered == 15 * 14 == 210 == 2 * 105  # E: each mirror pair counted twice
assert sorted([90, 100, 105, 210, 95]) == CHOICES

# ---- variant: regular 18-gon ----
iso18, equi18, tops18 = classify(18)
d18 = dist2(18)
assert all(not isclose(d18(0, 9), d18(0, u)) for u in range(1, 18) if u != 9)  # straight across: no partner
assert 17 - 1 == 16 and 16 // 2 == 8 and tops18 == [8] * 18
assert 18 * 8 == 144 == sum(tops18)
assert equi18 == [(k, k + 6, k + 12) for k in range(6)]
assert 6 * 2 == 12 and 144 - 12 == 132 == len(iso18)
assert 132 not in CHOICES

# ---- figures in brief.md: thumb triangle is isosceles, not equilateral ----
assert (0, 6, 9) in iso and (0, 6, 9) not in equi

# ---- script shape ----
n = json.loads((HERE / "narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert not re.search(r"\b(nine|four|thirty|thirty-six|sixty)\b", " ".join(lines).replace('forty-four', '').replace('thirty-two', ''))  # leftovers of the 9-gon parent
print("main:", len(iso), "variant:", len(iso18), "lines:", len(lines), "- all checks pass")
