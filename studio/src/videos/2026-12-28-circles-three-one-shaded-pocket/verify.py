"""Checks every number in narration.json / brief.md for 2026-12-28-circles-three-one-shaded-pocket. Run: python3 verify.py"""
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
PI, R3 = math.pi, math.sqrt(3)
near = lambda a, b, e=1e-9: abs(a - b) < e
d = math.dist


def gap(r, R, n=200_000):
    """Area between the two circles from the floor y = 0 up to the touching point, by horizontal strips (no trapezoid, no angles)."""
    w = 2 * math.sqrt(r * R)                    # centers (0, R) and (w, r)
    assert near(math.hypot(w, R - r), r + R)    # the circles really touch
    top = r + (R - r) * r / (r + R)             # height of the touching point
    tot = 0
    for i in range(n):
        y = (i + .5) * top / n
        tot += w - math.sqrt(R * R - (R - y) ** 2) - math.sqrt(r * r - (y - r) ** 2)
    return tot * top / n


# The question
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
q = next(x for x in json.loads(BANK.read_text())["questions"] if x["id"] == "c1-721")
assert q["choices"] == [r"\(4\sqrt{3} - \frac{11\pi}{6}\)", r"\(4\sqrt{3} - \frac{5\pi}{3}\)", r"\(4\sqrt{3} - \frac{3\pi}{2}\)",
                        r"\(4\sqrt{3} - \pi\)", r"\(8\sqrt{3} - \frac{11\pi}{6}\)"]
A, B, C, D, E = 4*R3 - 11*PI/6, 4*R3 - 5*PI/3, 4*R3 - 3*PI/2, 4*R3 - PI, 8*R3 - 11*PI/6
G = gap(1, 3)
assert near(G, A, 1e-4) and q["correct_index"] == 0
assert not any(near(G, v, .5) for v in (B, C, D, E))

# Coordinates (y up, floor y = 0, big circle on the LEFT as in the bank figure)
O2, O1, T2, T1 = (0, 3), (2*R3, 1), (0, 0), (2*R3, 0)
P, K, TIP, FLIP = (0, 1), (3*R3/2, 3/2), (3*R3, 0), (0, -1)
assert near(d(O1, O2), 3 + 1) and near(d(O1, K), 1) and near(d(O2, K), 3)
assert near(d(O1, P), 2*R3) and near(d(P, O2), 3 - 1) and near(16 - 4, 12) and near((2*R3)**2, 12)
assert all(near(x, 4) for x in (d(O1, O2), d(O1, FLIP), d(O2, FLIP)))   # flipped copy -> equilateral


def ang(a, v, b):
    u, w = (a[0]-v[0], a[1]-v[1]), (b[0]-v[0], b[1]-v[1])
    return math.degrees(math.acos((u[0]*w[0]+u[1]*w[1]) / math.hypot(*u) / math.hypot(*w)))


assert near(ang(O1, O2, T2), 60, 1e-6) and near(ang(O2, O1, T1), 120, 1e-6)
assert near(ang(O2, O1, P), 30, 1e-6) and near(ang(P, O1, T1), 90, 1e-6)
trap = (1 + 3) / 2 * 2 * R3
assert near(trap, 4*R3) and near(9*PI/6, 3*PI/2) and near(3*PI/2 + PI/3, 9*PI/6 + 2*PI/6) and near(9*PI/6 + 2*PI/6, 11*PI/6)

# Hook: gap < 1 1/2 < half the small circle = pi / 2
assert G < 1.5 < PI/2 and round(4*R3, 2) == 6.93 and round(11*PI/6, 2) == 5.76 and round(G, 2) == 1.17 and round(PI/2, 2) == 1.57

# Solution 2: tip, similar triangles, nine copies
assert near(d(TIP, O1), 2) and near(d(TIP, O2), 6) and near(d(TIP, T1), R3) and near(2 + 4, 3*2)
assert near((O2[1]-O1[1])/(O2[0]-O1[0]), (O1[1]-TIP[1])/(O1[0]-TIP[0]))   # the tip is on the line of centers
assert near(ang(TIP, O1, T1), 60, 1e-6) and near(ang(TIP, O2, T2), 60, 1e-6)
small, big = .5*1*R3, .5*3*3*R3
assert near(small, R3/2) and near(big, 9*small) and near(8*small, trap)


def tri(p):
    return abs((p[1][0]-p[0][0])*(p[2][1]-p[0][1]) - (p[2][0]-p[0][0])*(p[1][1]-p[0][1])) / 2


# grid points g(i, j) = TIP + i*(-root 3, 0) + j*(0, 1), 0 <= j <= i <= 3
g = lambda i, j: (TIP[0] - R3*i, j)
tiles = [(g(i, j), g(i+1, j), g(i+1, j+1)) for i in range(3) for j in range(i+1)] + \
        [(g(i, j), g(i, j+1), g(i+1, j+1)) for i in range(3) for j in range(i)]
assert len(tiles) == 9 and all(near(tri(t), small) for t in tiles) and near(sum(map(tri, tiles)), big)
assert all(near(a, b) for p, r in zip(tiles[0], (TIP, T1, O1)) for a, b in zip(p, r))   # tile 0 is the removed one

# Traps: B 60 degrees twice, C big slice only, D the whole small circle only, E trapezoid not halved
assert near(trap - 3*PI/2 - PI/6, B) and near(trap - 3*PI/2, C) and near(trap - PI*1**2, D)
assert near((1 + 3)*2*R3 - 11*PI/6, E) and E > trap and round(E, 1) == 8.1 and round(trap, 1) == 6.9

# Variant: radii 3 and 9
V = 36*R3 - 33*PI/2
assert near(gap(3, 9), V, 1e-3) and near(V, 9*A) and 3 + 9 == 12 and 9 - 3 == 6 and 144 - 36 == 108 and near((6*R3)**2, 108)
assert near((3+9)/2*6*R3, 36*R3) and near(81*PI/6, 27*PI/2) and near(9*PI/3, 6*PI/2) and near(27*PI/2 + 6*PI/2, 33*PI/2)

# Screen positions quoted in brief.md
VIEWS = {  # px per unit, screen position of T2 -> expected O2, O1, T1, K, extra
    "full": (108, (386, 830), {O2: (386, 506), O1: (760, 722), T1: (760, 830), K: (667, 668)}),
    "zoom": (190, (77, 825), {O2: (77, 255), O1: (735, 635), T1: (735, 825), K: (571, 540), P: (77, 635)}),
    "flip": (150, (215, 670), {O2: (215, 220), O1: (735, 520), T1: (735, 670), K: (605, 445), P: (215, 520), FLIP: (215, 820)}),
    "tip": (156, (80, 800), {O2: (80, 332), O1: (620, 644), T1: (620, 800), K: (485, 566), TIP: (891, 800)}),
}
for s, (ox, oy), pts in VIEWS.values():
    assert all(abs(ox + x*s - X) < 1 and abs(oy - y*s - Y) < 1 for (x, y), (X, Y) in pts.items())

# Files
n = json.loads((HERE / "narration.json").read_text())
m = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert max(len(n["captions"].get(l, l)) for l in lines) <= 96
assert n["title"] == m["title"] and len(m["title"]) <= 60 and ("CHAPTERS" in m["description"] or "0:00" in m["description"])
print("all checks pass:", len(lines), "lines; gap =", round(G, 4), "variant =", round(V, 4))
