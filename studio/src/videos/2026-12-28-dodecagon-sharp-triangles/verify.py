"""Verify amc_practice_amc10_mixed_template:c4-006 (acute triangles in a regular 12-gon), every spoken number,
every wrong choice's story and the 9-gon variant. Runs from any directory."""
import json
import math
from itertools import combinations
from pathlib import Path

CHOICES = [40, 60, 100, 120, 160]
CORRECT_INDEX = 0


def classify(n):
    """Brute force with real coordinates: {triangle: A/R/O}, plus the angle at each corner."""
    pts = [(math.cos(2 * math.pi * k / n), math.sin(2 * math.pi * k / n)) for k in range(n)]
    kinds, angles = {}, {}
    for tri in combinations(range(n), 3):
        angs = []
        for i in range(3):
            a, b, c = (pts[tri[(i + j) % 3]] for j in range(3))
            v, w = (b[0] - a[0], b[1] - a[1]), (c[0] - a[0], c[1] - a[1])
            angs.append(math.degrees(math.acos((v[0] * w[0] + v[1] * w[1]) / math.hypot(*v) / math.hypot(*w))))
        m = max(angs)
        kinds[tri] = "R" if abs(m - 90) < 1e-7 else "A" if m < 90 else "O"
        angles[tri] = angs
    return kinds, angles


def gaps(tri, n):
    a, b, c = sorted(tri)
    return (b - a, c - b, n - c + a)


def count(kinds, k):
    return sum(v == k for v in kinds.values())


def obtuse_by_starts(n, reach):
    """A start, then two of the next `reach` corners."""
    return [tuple(sorted((s, (s + p) % n, (s + q) % n))) for s in range(n) for p, q in combinations(range(1, reach + 1), 2)]


# --- main question
K, ANG = classify(12)
assert count(K, "A") == CHOICES[CORRECT_INDEX] == 40
assert (len(K), count(K, "R"), count(K, "O")) == (220, 60, 120)
assert 12 * 11 * 10 == 1320 and math.factorial(3) == 6 and 1320 // 6 == 220
# inscribed angle rule: 15 degrees per step looked across
assert 360 / 12 == 30 and 30 / 2 == 15 and 6 * 15 == 90 and 7 * 15 == 105
for t in K:
    g = gaps(t, 12)
    for ang, gap in zip(ANG[t], (g[1], g[2], g[0])):  # each corner looks across the gap between the other two
        assert abs(ang - 15 * gap) < 1e-6
    assert sum(g) == 12
    assert K[t] == ("A" if max(g) <= 5 else "R" if max(g) == 6 else "O")
    if K[t] == "O":
        assert sum(x >= 7 for x in g) == 1 and 12 - max(g) <= 5
# right: 6 diameters x 10 third corners, never two diameter sides
right = [tuple(sorted((d, d + 6, p))) for d in range(6) for p in range(12) if p not in (d, d + 6)]
assert len(right) == 6 * 10 == 60 == len(set(right)) and set(right) == {t for t in K if K[t] == "R"}
# obtuse: 12 starts x C(5,2)
ob = obtuse_by_starts(12, 5)
assert 5 * 4 // 2 == 10 and len(ob) == 12 * 10 == 120 == len(set(ob)) and set(ob) == {t for t in K if K[t] == "O"}
assert 220 - 60 - 120 == 40

# --- solution 2: gap patterns
assert 3 * 5 == 15 and 15 - 12 == 3
pats = {}
for t in K:
    if K[t] == "A":
        p = tuple(sorted(gaps(t, 12), reverse=True))
        pats[p] = pats.get(p, 0) + 1
assert pats == {(5, 5, 2): 12, (5, 4, 3): 12 * 2, (4, 4, 4): 12 // 3} and 12 + 24 + 4 == 40

# --- wrong choices
assert count(K, "R") == CHOICES[1]
assert 220 - 120 == 100 == CHOICES[2] == count(K, "A") + count(K, "R")
assert count(K, "O") == CHOICES[3]
assert 220 - 60 == 160 == CHOICES[4] == count(K, "A") + count(K, "O")

# --- variant: regular 9-gon
V, _ = classify(9)
assert 9 * 8 * 7 // 6 == 84 == len(V)
assert 9 / 2 == 4.5 and count(V, "R") == 0
vob = obtuse_by_starts(9, 4)
assert 4 * 3 // 2 == 6 and len(vob) == 9 * 6 == 54 == len(set(vob)) and set(vob) == {t for t in V if V[t] == "O"}
assert all((V[t] == "O") == (max(gaps(t, 9)) >= 5) for t in V)
assert count(V, "A") == 84 - 54 == 30

# --- figure examples in brief.md
assert K[0, 3, 7] == "A" and gaps((0, 3, 7), 12) == (3, 4, 5)
assert K[0, 2, 6] == "R" and K[0, 2, 5] == "O" and gaps((0, 2, 5), 12)[2] == 7
assert gaps((0, 2, 7), 12) == (2, 5, 5) and gaps((0, 3, 8), 12) == (3, 5, 4) and gaps((0, 4, 8), 12) == (4, 4, 4)
assert V[0, 1, 3] == "O"

# --- the script says the answers where it should
here = Path(__file__).resolve().parent
scenes = {s["id"]: s["lines"] for s in json.loads((here / "narration.json").read_text())["scenes"]}
assert sum(map(len, scenes.values())) <= 58
assert scenes["sol1-answer"][-1] == "Forty! Choice A."
assert scenes["variant-answer"][-1] == "Thirty acute triangles!"
print("ok: answer 40 (A); total 220, right 60, obtuse 120; variant 9-gon -> 30 acute")
