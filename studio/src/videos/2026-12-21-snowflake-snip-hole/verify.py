"""Verify amc_practice_amc8_geometry_template:c1-946 (folded square, one cut, hole area). Run: python3 verify.py

Coordinates: O = center of the square = (0, 0). Folding half, half, then the diagonal maps every point (x, y) of the
square to (max(|x|,|y|), min(|x|,|y|)), i.e. into triangle O(0,0) E(h,0) K(h,h), right angle at E (h = side / 2).
"""
import json, subprocess, os
from fractions import Fraction as F

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../.."))
q = json.loads(subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
    "amc_practice_amc8_geometry_template:c1-946"], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
choices = [int(c.strip("\\()")) for c in q["choices"]]
assert choices == [3, 6, 12, 24, 48], choices


def tri_area(a, b, c):
    return abs(F((b[0]-a[0])*(c[1]-a[1]) - (c[0]-a[0])*(b[1]-a[1]), 2))


def in_tri(p, a, b, c):
    def s(u, v, w): return (v[0]-u[0])*(w[1]-u[1]) - (w[0]-u[0])*(v[1]-u[1])
    d1, d2, d3 = s(a, b, p), s(b, c, p), s(c, a, p)
    return not ((d1 < 0 or d2 < 0 or d3 < 0) and (d1 > 0 or d2 > 0 or d3 > 0))


def fold(x, y):
    x, y = abs(x), abs(y)
    return (max(x, y), min(x, y))


def brute_hole(side, op, rh, n=600):
    """Midpoint-grid integration over the WHOLE unfolded square: area of points whose folded image lies in OPR."""
    h = side / 2
    P, R, O = (op, 0), (rh, rh), (0, 0)
    step = side / n
    cnt = 0
    for i in range(n):
        x = -h + (i + 0.5) * step
        for j in range(n):
            y = -h + (j + 0.5) * step
            if in_tri(fold(x, y), O, P, R):
                cnt += 1
    return cnt * step * step


def shoelace(pts):
    s = 0
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        s += F(x1) * y2 - F(x2) * y1
    return abs(s) / 2


# ---- main question: side 12, OE = EK = 6, OP = 3, R on OK two above OE -> R = (2, 2)
side, h, op, rh = 12, 6, 3, 2
# layers: each fold in half doubles: 1 -> 2 -> 4 -> 8; area check 144 / 18 = 8
layers = 1
for _ in range(3):
    layers *= 2
assert layers == 8
assert side * side == 144 and F(h * h, 2) == 18 and F(144, 18) == 8
piece = tri_area((0, 0), (op, 0), (rh, rh))
assert piece == 3 == F(1, 2) * 3 * 2
hole = layers * piece
assert hole == 24
b = brute_hole(side, op, rh)
assert abs(b - 24) < 0.3, b
assert choices[q["correct_index"]] == hole == 24 and q["correct_index"] == 3  # Choice D
# copies don't overlap and form one region: the 8 images of OPR are the convex octagon below
octagon = [(3, 0), (2, 2), (0, 3), (-2, 2), (-3, 0), (-2, -2), (0, -3), (2, -2)]
assert shoelace(octagon) == 24
# Solution 2: 6 by 6 box minus 8 thin triangles (base 3 on the box edge, height 1)
box = 6 * 6
thin = tri_area((3, 0), (3, 3), (2, 2))
assert box == 36 and thin == F(3, 2) == F(1, 2) * 3 * 1
assert tri_area((0, 3), (3, 3), (2, 2)) == thin
corner = 2 * thin
assert corner == 3 and 4 * corner == 12 and box - 12 == 24
# quarter after undoing the diagonal fold = kite O,P,R,P' with area 6 (= 9 - 3)
assert shoelace([(0, 0), (3, 0), (2, 2), (0, 3)]) == 6 == 9 - corner

# ---- traps as spoken
assert piece == 3                      # A: one layer only (bank note)
assert 2 * piece == 6                  # B: "stopped after one fold, two layers times three"
assert 4 * piece == 12                 # C: four layers (bank note) / skipped the diagonal fold
assert 3 * 2 == 6 and 6 * 8 == 48      # E: forgot the one half: 3 x 2 = 6, 6 x 8 = 48

# ---- variant: 16 by 16, same folds, OP = 5, R two above OE (on OK) -> R = (2, 2)
vside, vop, vrh = 16, 5, 2
assert 0 < vrh < vop < vside / 2
vpiece = tri_area((0, 0), (vop, 0), (vrh, vrh))
assert vpiece == 5 == F(1, 2) * 5 * 2
vhole = 8 * vpiece
assert vhole == 40
vb = brute_hole(vside, vop, vrh)
assert abs(vb - 40) < 0.4, vb
assert vhole not in choices

# ---- pre-pause figure must be OFF-scale: draw P at 0.70*OE and R at height 0.46*OE (on the diagonal).
# A viewer measuring the drawing (with OE = 6 as the ruler) must NOT land nearest the answer.
fp, fr = 0.70 * 6, 0.46 * 6            # implied OP = 4.2, implied height 2.76
implied_piece = 0.5 * fp * fr          # 4.61
implied_hole = 8 * implied_piece       # 36.9
near = min(choices, key=lambda c: abs(c - implied_hole))
assert near != 24, (implied_hole, near)
near1 = min(choices, key=lambda c: abs(c - implied_piece))
assert near1 != 3, (implied_piece, near1)
# drawn OP / height ratio vs labels: labels say 3 : 2 = 1.5, drawing 1.6 (not a ruler for "3 vs 2" either way)
print("OK: answer 24 (D), brute", round(b, 3), "| variant 40, brute", round(vb, 3),
      "| off-scale implied hole", round(implied_hole, 1), "-> nearest", near)
