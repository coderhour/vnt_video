"""Checks for the coin-in-a-triangle video. Run: python3 verify.py"""
import json, re
from math import sqrt, pi, isclose, dist
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
R3 = sqrt(3)


def seg_dist(px, py, a, b):
    ax, ay = a; dx, dy = b[0] - ax, b[1] - ay
    t = np.clip(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1)
    return np.hypot(px - ax - t * dx, py - ay - t * dy)


def missed(s, h=0.005):
    """Brute force: grid cells inside the triangle that are more than 1 from every spot of the center's path."""
    H = s * R3 / 2
    x, y = np.meshgrid(np.arange(h / 2, s, h), np.arange(h / 2, H, h))
    left, right = (R3 * x - y) / 2, (R3 * (s - x) - y) / 2      # distances to the slanted walls
    inside = (left > 0) & (right > 0)
    p = [(R3, 1), (s - R3, 1), (s / 2, H - 2)]                   # coin snug in each corner
    d = np.minimum.reduce([seg_dist(x, y, p[i], p[(i + 1) % 3]) for i in range(3)])
    m = inside & (d > 1)
    hole = m & (y > 2) & (left > 2) & (right > 2)
    return m.sum() * h * h, hole.sum() * h * h


# main question
total, hole = missed(12)
ans = 51 * R3 - 72 - pi
assert abs(total - ans) < 0.02, (total, ans)
assert abs(hole - (48 * R3 - 72)) < 0.02
choices = [3 * R3 - pi, 48 * R3 - 72, ans, 51 * R3 - 72 - pi / 2, 51 * R3 - 72]
assert min(range(5), key=lambda i: abs(choices[i] - total)) == 2     # choice C

# solution 1: corner kite, slice, middle side
A, P, Q, O = (0, 0), (R3, 0), (R3 / 2, 1.5), (R3, 1)
assert isclose(dist(O, P), 1) and isclose(dist(O, Q), 1) and isclose(dist(A, O), 2) and isclose(dist(A, Q), R3)
kite = 2 * (1 * R3 / 2)
slice_deg = 360 - 90 - 90 - 60
assert slice_deg == 120
scrap = kite - pi * slice_deg / 360
assert isclose(3 * scrap, 3 * R3 - pi)
side = 12 - 2 * (2 * R3)
assert isclose(side, 12 - 4 * R3) and 5 < side < 5.1
assert isclose(side**2, 144 - 96 * R3 + 48) and isclose(R3 / 4 * side**2, 48 * R3 - 72)
assert isclose(R3 / 4 * side**2 + 3 * scrap, ans)

# solution 2: kites slide (no turning) around the coin; same shape scaled
big_r = 6 / R3
assert isclose(big_r, 2 * R3) and isclose((big_r - 2) ** 2, 16 - 8 * R3)
assert isclose(3 * R3 * (16 - 8 * R3), 48 * R3 - 72)
corner = [(0, 0), (12, 0), (6, 6 * R3)]; center = [(R3, 1), (12 - R3, 1), (6, 6 * R3 - 2)]
hug = [(c[0] - o[0], c[1] - o[1]) for c, o in zip(corner, center)]
for (x, y), (u, v) in zip(hug, [(-R3, -1), (R3, -1), (0, 2)]):
    assert isclose(x, u, abs_tol=1e-9) and isclose(y, v, abs_tol=1e-9)
assert isclose(R3 / 4 * (2 * R3) ** 2, 3 * R3)                       # hugging triangle = three kites

# traps
assert isclose(48 * R3 - 72 + 3 * (kite - pi / 6), choices[3])       # D: 60 degree slices
assert isclose(48 * R3 - 72 + 3 * kite, choices[4])                  # E: no slices removed

# variant: side 6 root 3
s = 6 * R3
assert isclose(s - 4 * R3, 2 * R3) and isclose(R3 / 4 * (2 * R3) ** 2, 3 * R3)
v, vh = missed(s)
assert abs(v - (6 * R3 - pi)) < 0.02 and abs(vh - 3 * R3) < 0.02

# script shape
n = json.loads((HERE / "narration.json").read_text())
lines = [l for sc in n["scenes"] for l in sc["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines)
assert set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 105 for l in lines), [l for l in lines if len(n["captions"].get(l, l)) > 105]
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    q = next(q for q in json.loads(bank.read_text())["questions"] if q["id"] == "c5-051")
    assert q["correct_index"] == 2 and "51\\sqrt3-72-\\pi" in q["choices"][2]
print(f"all checks pass: missed {total:.3f} = 51√3 − 72 − π = {ans:.3f}; variant {v:.3f}; {len(lines)} lines")
