"""verify.py for 2026-12-28-twelve-corners-squares-total (amc_practice_amc10_mock_test_template:c1-812).

Regular 12-gon on a circle of radius 1: sum of the squares of ALL sides and diagonals. Exact brute force,
then every number the narration says, every wrong choice's story, the octagon variant and the figure coordinates.
"""
import itertools
import json
import math
from collections import defaultdict
from pathlib import Path
import sympy as sp

CHOICES = [66, 72, 132, 144, 288]
CORRECT_INDEX = 3
r3 = sp.sqrt(3)


def verts(n, R):
    return [(R * sp.cos(2 * sp.pi * k / n), R * sp.sin(2 * sp.pi * k / n)) for k in range(n)]


def d2(p, q):
    return sp.simplify(sp.expand((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2))


def eq(a, b):
    return sp.simplify(a - b) == 0


# brute force, n = 12, R = 1
V = verts(12, 1)
pairs = list(itertools.combinations(range(12), 2))
total = sp.simplify(sum(d2(V[i], V[j]) for i, j in pairs))
assert total == 144 and [i for i, c in enumerate(CHOICES) if c == total] == [CORRECT_INDEX]

# solution 1: sort by jump
sq = defaultdict(list)
for i, j in pairs:
    k = min(j - i, 12 - (j - i))
    sq[k].append(d2(V[i], V[j]))
assert {k: len(v) for k, v in sq.items()} == {1: 12, 2: 12, 3: 12, 4: 12, 5: 12, 6: 6}
assert 12 * 2 // 2 == 12 and 12 // 2 == 6 and 5 * 12 + 6 == len(pairs) == 66
for v in sq.values():
    assert all(eq(x, v[0]) for x in v)
J = {k: v[0] for k, v in sq.items()}
assert (J[2], J[3], J[4], J[6]) == (1, 2, 3, 4)
assert eq(J[1], 2 - r3) and eq(J[5], 2 + r3)          # the "messy" ones
assert all(d2(V[k], V[(k + 2) % 12]) == 1 for k in range(0, 12, 2))  # hexagon side = radius
assert 2 * J[3] == 4 and J[4] + J[2] == 4 and 4 - 1 == 3
assert d2(V[0], V[4]) + d2(V[4], V[6]) == d2(V[0], V[6]) == 4
assert eq(d2(V[0], V[1]) + d2(V[1], V[6]), 4) and eq(J[1] + J[5], 4)
assert [12 * J[2], 12 * J[3], 12 * J[4]] == [12, 24, 36]
assert 12 * 4 == 48 and 6 * 4 == 24 and 12 + 24 + 36 + 48 + 24 == 144

# solution 2: pair opposite corners
for p in range(12):
    for q in range(12):
        if q not in (p, (p + 6) % 12):
            assert eq(d2(V[p], V[q]) + d2(V[p], V[(q + 6) % 12]), 4)
    assert eq(sum(d2(V[p], V[q]) for q in range(12)), 24)
assert 5 * 4 == 20 and 20 + 4 == 24 and 12 * 24 == 288 and 288 // 2 == 144

# wrong choices
assert CHOICES[0] == len(pairs)                       # A: counts the segments
assert CHOICES[1] == 288 // 2 // 2                    # B: halved twice
assert CHOICES[2] == 66 * 2 == 12 * (11 * 2) // 2     # C: 2 for every square
assert 4 // 2 == 2 and 6 * (4 - 2) == 12 and 132 + 12 == 144
assert CHOICES[4] == 12 * 24                          # E: never halved

# variant: octagon, R = 2
W = verts(8, 2)
vt = sp.simplify(sum(d2(W[i], W[j]) for i, j in itertools.combinations(range(8), 2)))
assert vt == 256
assert d2(W[0], W[4]) == 16 == 4 ** 2
assert all(eq(d2(W[0], W[q]) + d2(W[0], W[q + 4]), 16) for q in (1, 2, 3))
assert 16 + 3 * 16 == 64 and 8 * 64 == 512 and 512 // 2 == 256

# script limits
scenes = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())["scenes"]
assert sum(len(s["lines"]) for s in scenes) <= 58

# figure coordinates (px, y down)
for name, n, R in (("V", 12, 210), ("W", 8, 200)):
    print(name, [(round(480 + R * math.cos(2 * math.pi * k / n), 1), round(470 - R * math.sin(2 * math.pi * k / n), 1)) for k in range(n)])
print("total", total, "variant", vt, "all checks pass")
