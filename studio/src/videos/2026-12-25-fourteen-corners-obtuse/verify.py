"""Verify amc10 geometry c2-007: obtuse triangles on the 14 corners of a regular 14-gon."""
import json
import math
from collections import Counter
from itertools import combinations
from pathlib import Path

CHOICES, CORRECT_INDEX = [70, 84, 210, 294, 364], 2


def pt(k, n):
    return math.sin(2 * math.pi * k / n), math.cos(2 * math.pi * k / n)  # corner 0 on top, clockwise


def angle(v, p, q):
    a, b = (p[0] - v[0], p[1] - v[1]), (q[0] - v[0], q[1] - v[1])
    return math.degrees(math.acos((a[0] * b[0] + a[1] * b[1]) / (math.hypot(*a) * math.hypot(*b))))


def kind(t, n):
    a, b, c = (pt(k, n) for k in t)
    m = max(angle(a, b, c), angle(b, a, c), angle(c, a, b))
    return "right" if abs(m - 90) < 1e-7 else "obtuse" if m > 90 else "acute"


def gaps(t, n):
    a, b, c = sorted(t)
    return b - a, c - b, n - c + a


def count(n):
    return Counter(kind(t, n) for t in combinations(range(n), 3))


def first_corner(n, reach):
    """Every (first corner, two of the next `reach`) as a triangle, repeats kept."""
    return [tuple(sorted((f, (f + i) % n, (f + j) % n))) for f in range(n) for i, j in combinations(range(1, reach + 1), 2)]


# brute force by real angles
c14 = count(14)
assert c14 == {"obtuse": 210, "right": 84, "acute": 70} and c14["obtuse"] == CHOICES[CORRECT_INDEX]
obtuse = {t for t in combinations(range(14), 3) if kind(t, 14) == "obtuse"}

# rule: obtuse <=> fits in less than half <=> biggest gap more than half (all sizes tried)
for n in range(5, 19):
    for t in combinations(range(n), 3):
        g = 2 * max(gaps(t, n))
        assert kind(t, n) == ("obtuse" if g > n else "right" if g == n else "acute")

# the x, y, z proof figures: B = corner 0, A = -a, C = +c steps
O = (0.0, 0.0)
def base(steps):  # equal angles of the radius triangle over `steps` steps
    return angle(pt(0, 14), O, pt(steps, 14))
for a, c, want in ((2, 3, 115.714), (3, 4, 90), (3, 5, 77.143)):
    x, y = base(a), base(c)
    corner = angle(pt(0, 14), pt(-a, 14), pt(c, 14))
    assert abs(corner - (x + y)) < 1e-6 and abs(corner - want) < 1e-3
    assert abs((a + c) * 360 / 14 + 2 * corner - 360) < 1e-6
    print("proof figure", (a, c, 14 - a - c), "x", round(x, 2), "y", round(y, 2), "corner", round(corner, 2))
assert abs(base(3) + base(5) + base(6) - 90) < 1e-6  # centre inside: x + y + z = 90
print("z", round(base(6), 2))

# solution 1: each obtuse triangle exactly once
s1 = first_corner(14, 6)
assert len(s1) == len(set(s1)) == 210 == 14 * (6 * 5 // 2) and set(s1) == obtuse
assert min(max(gaps(t, 14)) for t in obtuse) == 8

# solution 2: long side of 2..6 steps, third corner between its ends
s2 = [tuple(sorted((k, (k + i) % 14, (k + s) % 14))) for s in range(2, 7) for k in range(14) for i in range(1, s)]
assert len(s2) == len(set(s2)) == 210 and set(s2) == obtuse and [s - 1 for s in range(2, 7)] == [1, 2, 3, 4, 5]
assert all(kind((k, m, k + 7), 14) == "right" for k in range(7) for m in range(14) if m not in (k, k + 7))

# traps
s7 = first_corner(14, 7)
assert len(s7) == 294 == 14 * 21 == CHOICES[3] and len(set(s7)) == 294 and Counter(kind(t, 14) for t in s7) == {"obtuse": 210, "right": 84}
assert 7 * 12 == 84 and 14 * 13 * 12 // 6 == 364 == math.comb(14, 3) and 364 - 84 - 210 == 70

# variant: 15 corners
assert count(15)["obtuse"] == 315 == 15 * 21 and count(15)["right"] == 0
v = first_corner(15, 7)
assert len(v) == len(set(v)) == 315

# thumb triangle: gaps 2, 4, 8
assert kind((0, 2, 6), 14) == "obtuse"

# script limits
n = json.loads((Path(__file__).parent / "narration.json").read_text())
assert sum(len(s["lines"]) for s in n["scenes"]) <= 60 and len(n["title"]) <= 60
print("answer 210, variant 315, all checks pass")
