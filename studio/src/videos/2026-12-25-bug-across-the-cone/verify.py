"""Checks for 2026-12-25-bug-across-the-cone (c2-090). Run from anywhere: python3 verify.py"""
import json
from math import acos, cos, degrees, dist, isclose, pi, radians, sin, sqrt
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def brute(slant, r, start, n=36, m=481):
    """Shortest half-turn walk on the real 3D cone, `start` from the tip to the rim: DP over rays, no unrolling."""
    rho = np.linspace(0, slant, m)
    k, h = r / slant, sqrt(slant**2 - r**2) / slant
    a, b = rho[:, None], rho[None, :]
    d = np.sqrt(np.maximum(0, (k * a) ** 2 + (k * b) ** 2 - 2 * k * k * a * b * cos(pi / n) + (h * (a - b)) ** 2))
    cost = np.full(m, np.inf)
    cost[int(np.abs(rho - start).argmin())] = 0
    for _ in range(n):
        cost = (cost[:, None] + d).min(0)
    return cost[-1]


def chord(a, b, deg):
    return sqrt(a * a + b * b - 2 * a * b * cos(radians(deg)))


# original
assert isclose((2 * pi * 4) / (2 * pi * 12), 1 / 3) and 360 / 3 == 120
ans = 4 * sqrt(7)
assert isclose(chord(8, 12, 60), ans) and 64 + 144 - 96 == 112 == 16 * 7 and 10 < ans < 11
low = brute(12, 4, 8)
print("3D brute force", low, "vs", ans)
assert abs(low - ans) < 0.02

# flat figure in the brief: V at the origin, y up, Q straight down
V, H, Q = (0, 0), (0, -4), (0, -12)
P = (-4 * sqrt(3), -4)
assert isclose(dist(V, P), 8) and dist(V, Q) == 12 and dist(H, Q) == 8
assert isclose(P[0], 8 * cos(radians(210))) and isclose(P[1], 8 * sin(radians(210)))
assert isclose(dist(P, H) ** 2, 48) and isclose(dist(P, Q) ** 2, 112)
# "almost level, then slides down": closest approach to V is just above P's height
near = 8 * 12 * sin(radians(60)) / ans
assert 7.8 < near < 8
start = degrees(acos((8**2 + 112 - 12**2) / (2 * 8 * ans)))
assert 75 < start < 90  # angle between the path and the slant line toward the tip at P
print("closest to V", near, "start angle", start)

# choices and traps
sq = [112, 160, 208, 304, 400]
assert np.allclose([4 * sqrt(7), 4 * sqrt(10), 4 * sqrt(13), 4 * sqrt(19), 20], np.sqrt(sq))
assert 4**2 + 12**2 == 160 and 8**2 + 12**2 == 208 and isclose(chord(8, 12, 120) ** 2, 304) and 8 + 12 == 20
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    item = next(x for x in json.loads(bank.read_text())["questions"] if x["id"] == "c2-090")
    assert item["correct_index"] == 0 and "4\\sqrt7" in item["choices"][0]

# variant: slant 8, radius 4, bug 6 from the tip
assert 360 * 4 / 8 == 180 and isclose(chord(6, 8, 90), 10)
assert abs(brute(8, 4, 6) - 10) < 0.02

# packaging
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
caps = n["captions"]
assert len(lines) <= 60 and set(caps) <= set(lines), set(caps) - set(lines)
shown = [caps.get(l, l) for l in lines]
assert max(map(len, shown)) <= 105, [s for s in shown if len(s) > 105]
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "0:00 The question" in meta["description"]
print("all checks pass,", len(lines), "lines, title", len(meta["title"]))
