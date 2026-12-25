"""Checks for 2026-12-25-ant-once-around-cone (c5-055). Run from anywhere: python3 verify.py"""
import json
from math import cos, dist, hypot, isclose, pi, radians, sin, sqrt
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def brute(slant, r, end, n=72, m=361):
    """Shortest once-around walk on the real 3D cone: DP over rays, no unrolling. Returns (length, closest distance to V)."""
    rho = np.linspace(0, slant, m)
    k, h, step = r / slant, sqrt(slant**2 - r**2) / slant, 2 * pi / n
    a, b = rho[:, None], rho[None, :]
    d = np.sqrt((k * a) ** 2 + (k * b) ** 2 - 2 * k * k * a * b * cos(step) + (h * (a - b)) ** 2)
    cost, back = np.full(m, np.inf), []
    cost[-1] = 0  # start at A
    for _ in range(n):
        t = cost[:, None] + d
        back.append(t.argmin(0))
        cost = t.min(0)
    j = i = int(np.abs(rho - end).argmin())
    path = [i]
    for p in reversed(back):
        i = int(p[i])
        path.append(i)
    return cost[j], rho[min(path)]


def chord(a, b, deg):
    return sqrt(a * a + b * b - 2 * a * b * cos(radians(deg)))


# original
assert 360 * 2 / 6 == 120 and isclose(2 * pi * 2 / (2 * pi * 6), 1 / 3)
ans = 3 * sqrt(7)
assert isclose(chord(6, 3, 120), ans)
low, closest = brute(6, 2, 3)
assert 0 <= low - ans < 0.02, low
assert closest < 2.05  # the ant climbs above M (3 from V), then comes back down
print("3D brute force", low, "vs", ans, "| closest to V", closest)

# flat figure in the brief: V origin, far edge on the x axis
V, H, A, M, A2 = (0, 0), (-3, 0), (-3, 3 * sqrt(3)), (3, 0), (6, 0)
assert isclose(dist(V, A), 6) and isclose(A[0], 6 * cos(radians(120))) and isclose(A[1], 6 * sin(radians(120)))
assert dist(H, V) == 3 and isclose(dist(A, H) ** 2, 36 - 9) and dist(H, M) == 6
assert isclose(dist(A, M) ** 2, 6**2 + 27) and 63 == 9 * 7
# perpendicular foot from V lies inside the path; that distance is the closest approach
t = -(A[0] * (M[0] - A[0]) + A[1] * (M[1] - A[1])) / 63
F = (A[0] + t * (M[0] - A[0]), A[1] + t * (M[1] - A[1]))
assert 0 < t < 1 and isclose(hypot(*F), 9 * sqrt(3) / sqrt(63)) and abs(hypot(*F) - closest) < 0.05
print("closest point F", F, "t", t, "dist", hypot(*F))

# choices, bank answer, solution 2, traps
sq = [27, 45, 63, 81, 108]
assert np.allclose([3 * sqrt(3), 3 * sqrt(5), 3 * sqrt(7), 9, 6 * sqrt(3)], np.sqrt(sq))
assert [i for i, s in enumerate(sq) if 45 < s < 81] == [2]
assert isclose(chord(6, 3, 60) ** 2, 27) and isclose(chord(6, 3, 90) ** 2, 45)
assert 6 + 3 == 9 and isclose(chord(6, 6, 120) ** 2, 108)
q = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if q.exists():
    item = next(x for x in json.loads(q.read_text())["questions"] if x["id"] == "c5-055")
    assert item["correct_index"] == 2 and "3\\sqrt7" in item["choices"][2]

# variant: slant 8, radius 2, stop halfway up (4 from V)
assert 360 * 2 / 8 == 90 and isclose(chord(8, 4, 90), 4 * sqrt(5)) and 64 + 16 == 80 == 16 * 5
low, _ = brute(8, 2, 4)
assert 0 <= low - 4 * sqrt(5) < 0.02, low  # radial grid step is 8/360

# packaging
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
caps = n.get("captions", {})
assert len(lines) <= 60 and set(caps) <= set(lines), set(caps) - set(lines)
shown = [caps.get(l, l) for l in lines]
assert max(map(len, shown)) <= 108, [s for s in shown if len(s) > 108]
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "\n0:00 The question\n" in meta["description"] and "CHAPTERS" not in meta["description"]
print("all checks pass,", len(lines), "lines, title", len(meta["title"]))
