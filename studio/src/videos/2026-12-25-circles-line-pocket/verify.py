"""Checks every number in narration.json / brief.md for 2026-12-25-circles-line-pocket. Run: python3 verify.py"""
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
PI, R3 = math.pi, math.sqrt(3)
near = lambda a, b, e=1e-9: abs(a - b) < e


def gap(r, R, n=200_000):
    """Area between the small circle's right side and the big circle's left side, from the floor y = 0 up to the touching point."""
    w = 2 * math.sqrt(r * R)            # floor points (0,0) and (w,0); centers (0,r) and (w,R)
    assert near(math.hypot(w, R - r), r + R)   # the circles really touch
    top = r + (R - r) * r / (r + R)     # height of the touching point
    tot = 0
    for i in range(n):
        y = (i + .5) * top / n
        tot += w - math.sqrt(R * R - (R - y) ** 2) - math.sqrt(r * r - (y - r) ** 2)
    return tot * top / n


# The question
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
q = next(x for x in json.loads(BANK.read_text())["questions"] if x["id"] == "c5-098")
A, B, C, D, E = 16*R3 - 22*PI/3, 16*R3 - 20*PI/3, 16*R3 - 6*PI, 16*R3 - 4*PI/3, 32*R3 - 22*PI/3
G = gap(2, 6)
assert near(G, A, 1e-4) and q["correct_index"] == 0
assert not any(near(G, v, .5) for v in (B, C, D, E))

# Coordinates (y up, floor y = 0)
O1, O2, T1, T2 = (0, 2), (4*R3, 6), (0, 0), (4*R3, 0)
P, K, TIP, FLIP = (4*R3, 2), (R3, 3), (-2*R3, 0), (4*R3, -2)
d = math.dist
assert near(d(O1, O2), 8) and near(d(O1, K), 2) and near(d(O2, K), 6)
assert near(d(O1, P), 4*R3) and near(d(P, O2), 4) and near((4*R3)**2, 48)
assert all(near(x, 8) for x in (d(O1, O2), d(O1, FLIP), d(O2, FLIP)))   # flipped copy -> equilateral


def ang(a, v, b):
    u, w = (a[0]-v[0], a[1]-v[1]), (b[0]-v[0], b[1]-v[1])
    return math.degrees(math.acos((u[0]*w[0]+u[1]*w[1]) / math.hypot(*u) / math.hypot(*w)))


assert near(ang(O1, O2, T2), 60, 1e-6) and near(ang(O2, O1, T1), 120, 1e-6)
assert near(ang(O2, O1, P), 30, 1e-6) and near(ang(P, O1, T1), 90, 1e-6)
trap = (2 + 6) / 2 * 4 * R3
assert near(trap, 16*R3) and near(36*PI/6, 6*PI) and near(6*PI + 4*PI/3, 22*PI/3)

# Hook: gap < 5, half the small circle = 2 pi > 6
assert 4.67 < G < 4.68 < 5 and 6 < 2*PI < 6.29

# Solution 2: tip, similar triangles, nine copies
assert near(d(TIP, O1), 4) and near(d(TIP, O2), 12) and near((O2[1])/(O2[0]-TIP[0]), 2/(2*R3))
assert near(ang(TIP, O1, T1), 60, 1e-6) and near(ang(TIP, O2, T2), 60, 1e-6)
small, big = .5*2*2*R3, .5*6*6*R3
assert near(small, 2*R3) and near(big, 9*small) and near(8*small, trap)


def tri(p):
    return abs((p[1][0]-p[0][0])*(p[2][1]-p[0][1]) - (p[2][0]-p[0][0])*(p[1][1]-p[0][1])) / 2


# grid points g(i, j) = TIP + i*(2 root 3, 0) + j*(0, 2), 0 <= j <= i <= 3
g = lambda i, j: (TIP[0] + 2*R3*i, 2*j)
tiles = [(g(i, j), g(i+1, j), g(i+1, j+1)) for i in range(3) for j in range(i+1)] + \
        [(g(i, j), g(i, j+1), g(i+1, j+1)) for i in range(3) for j in range(i)]
assert len(tiles) == 9 and all(near(tri(t), small) for t in tiles) and near(sum(map(tri, tiles)), big)
assert all(near(a, b) for p, r in zip(tiles[0], (TIP, T1, O1)) for a, b in zip(p, r))   # tile 0 is the removed one

# Traps
assert near(trap - 6*PI - 4*PI/6, B) and near(trap - 6*PI, C) and near(trap - 4*PI/3, D)
assert near((2 + 6)*4*R3 - 22*PI/3, E) and E > trap

# Variant: radii 1 and 3
V = 4*R3 - 11*PI/6
assert near(gap(1, 3), V, 1e-4) and near(V, A/4) and near(9*PI/6 + PI/3, 11*PI/6) and near((1+3)/2*2*R3, 4*R3)

# Files
n = json.loads((HERE / "narration.json").read_text())
m = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert n["title"] == m["title"] and len(m["title"]) <= 60 and "0:00 The question" in m["description"].split("\n")
print("all checks pass:", len(lines), "lines; gap =", round(G, 4), "variant =", round(V, 4))
