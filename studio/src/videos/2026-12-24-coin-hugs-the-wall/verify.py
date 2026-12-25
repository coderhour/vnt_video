"""Verify 2026-12-24-coin-hugs-the-wall: radius-1 coin touching a side of a 10 square never covers 40 - pi (C). Variant: 65 - 4 pi."""
import json, subprocess, os
from math import comb, prod, pi, hypot
from itertools import product, combinations
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
def bank(qid):
    return json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", qid],
                                     capture_output=True, text=True, cwd=ROOT, check=True).stdout)
def nums(q):
    return [c.replace(r"\(", "").replace(r"\)", "") for c in q["choices"]]

q = bank("amc_practice_amc8_geometry_template:c1-822")
assert nums(q) == [r"40-4\pi", r"40-2\pi", r"40-\pi", r"68-4\pi", r"68-\pi"] and q["correct_index"] == 2
CH = [40 - 4 * pi, 40 - 2 * pi, 40 - pi, 68 - 4 * pi, 68 - pi]
eq = lambda a, b, t=1e-9: abs(a - b) < t
def never(side, r, n=500):
    """Grid area of points farther than r from every allowed centre (boundary of the square [r, side-r]^2)."""
    lo, hi, h, miss = r, side - r, side / n, 0
    cl = lambda v: min(max(v, lo), hi)
    for i in range(n):
        for j in range(n):
            x, y = (i + .5) * h, (j + .5) * h
            d = min(hypot(x - cl(x), y - lo), hypot(x - cl(x), y - hi), hypot(x - lo, y - cl(y)), hypot(x - hi, y - cl(y)))
            miss += d > r
    return miss * h * h
g = never(10, 1)
assert eq(g, 40 - pi, .05) and min(range(5), key=lambda i: abs(CH[i] - g)) == 2

# solution 1
assert 1 + 1 == 2 and 10 - 2 - 2 == 6 and 6 * 6 == 36
gap = 1 * 1 - pi * 1 * 1 / 4
n = 500; grid_gap = sum(hypot((i + .5) / n - 1, (j + .5) / n - 1) > 1 for i in range(n) for j in range(n)) / n ** 2
assert eq(grid_gap, gap, 2e-3) and eq(4 * gap, 4 - pi) and 1 + 4 == 5
assert eq(36 + 4 - pi, CH[2])
# solution 2: covered pieces
assert 10 - 1 - 1 == 8 and 4 * 8 * 1 == 32 and 8 * 8 - 6 * 6 == 64 - 36 == 28 and 32 + 28 == 60
assert eq(4 * pi / 4, pi) and 10 * 10 == 100 and eq(100 - 60 - pi, CH[2]) and eq(100 - g, 60 + pi, .05)
# traps as spoken
assert eq(36 + 4 * (1 - pi), CH[0]) and pi > 1        # A whole circle per corner
assert eq(36 + 4 * (1 - pi / 2), CH[1])               # B half circle per corner
assert 8 * 8 == 64 and eq(64 + 4 * (1 - pi / 4), CH[4])  # E middle 8 by 8 (the centre's path: 10-1-1)
assert eq(64 + 4 * (1 - pi), CH[3])                   # D both mistakes
# variant: radius 2, side 15
assert 2 * 2 == 4 and 15 - 4 - 4 == 7 and 7 * 7 == 49 and eq(pi * 2 * 2 / 4, pi)
assert eq(4 * (2 * 2 - pi), 16 - 4 * pi) and 49 + 16 == 65
assert eq(never(15, 2, 750), 65 - 4 * pi, .1)
# pre-pause figures are off-scale: coin drawn with radius 1.5 (side 10); variant coin radius 3 (side 15)
IDLE_R, IDLE_RV = 1.5, 3
drawn = lambda s, r: (s - 4 * r) ** 2 + 4 * (r * r - pi * r * r / 4)
for unit in (1, IDLE_R):   # ruler = the side (10) or the coin's radius (1)
    m = drawn(10, IDLE_R) / unit ** 2
    assert min(range(5), key=lambda i: abs(CH[i] - m)) != 2, m
for unit in (1, IDLE_RV / 2):
    assert abs(drawn(15, IDLE_RV) / unit ** 2 - (65 - 4 * pi)) > 20
print("ok: 40 - pi (C); variant 65 - 4 pi")
