"""Checks for 2026-12-25-tipped-tank-depth (amc_practice_amc10_mock_test_template:c1-937).  Run: python3 verify.py
Cube edge 12, water 3 deep, tipped 45 degrees onto an edge -> 6 deep (choice C). Variant: edge 25, water 4 deep -> 10."""
import json
from math import cos, isclose, pi, sin, sqrt, tan
from pathlib import Path

HERE = Path(__file__).resolve().parent


def poly_area_below(edge, th, level):
    """Area of the square (lowest corner at the origin, turned by th) with y <= level: clip + shoelace, no formulas from the video."""
    u, v = (cos(th), sin(th)), (-sin(th), cos(th))
    sq = [(0, 0), (edge*u[0], edge*u[1]), (edge*(u[0]+v[0]), edge*(u[1]+v[1])), (edge*v[0], edge*v[1])]
    out = []
    for (x1, y1), (x2, y2) in zip(sq, sq[1:] + sq[:1]):
        if y1 <= level:
            out.append((x1, y1))
        if (y1 <= level) != (y2 <= level):
            t = (level - y1) / (y2 - y1)
            out.append((x1 + t*(x2 - x1), level))
    return abs(sum(a[0]*b[1] - b[0]*a[1] for a, b in zip(out, out[1:] + out[:1]))) / 2


def depth(edge, d, th=pi/4):
    lo, hi = 0, 2*edge
    for _ in range(100):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if poly_area_below(edge, th, mid) < edge*d else (lo, mid)
    return lo


def near(a, b):
    assert isclose(a, b, abs_tol=1e-6), (a, b)


near(depth(12, 3), 6)
near(depth(25, 4), 10)                       # variant
assert 4/25 < 1/2 and 10 < 25/sqrt(2)        # variant's end is a triangle

# "half full" = the surface reaches the side corners, at depth 6 root 2
near(depth(12, 6), 6*sqrt(2))
assert 3/12 < 1/2

# Solution 1: the quarter turn (x, y) -> (y, -x) about the bottom corner completes the h-by-h square
h = 6
assert {(y, -x) for x, y in [(0, 0), (0, h), (-h, h)]} == {(0, 0), (h, 0), (h, h)}

# Solution 2: the diagonals' bottom triangle (long side 12, height 6) is congruent to the water triangle
def sides(t):
    return sorted((a[0]-b[0])**2 + (a[1]-b[1])**2 for a, b in zip(t, t[1:] + t[:1]))
assert sides([(0, 0), (12, 0), (6, 6)]) == sides([(0, 0), (-6, 6), (6, 6)]) == [72, 72, 144]
near(12*6/2, 12*12/4)

# Traps
near((6*sqrt(2))**2 / 2, 36)                 # D: h^2/2 = 36; also the wet length along a wall
near(sqrt(sides([(0, 0), (-6, 6), (6, 6)])[0]), 6*sqrt(2))
near(poly_area_below(12, pi/4, 3*sqrt(2)), 18)   # B: half of our water
near(poly_area_below(12, pi/4, 3), 9)        # A: a quarter of our water
assert 12 - 3 == 9 and poly_area_below(12, pi/4, 9) > 72   # E: more than half full

# Tipping animation formula given in brief.md
def anim(t):
    return (3 + 6*tan(t))*cos(t) if tan(t) <= 0.5 else 6*sqrt(sin(2*t))
prev = 3
for k in range(1, 46):
    t = k*pi/180
    near(anim(t), depth(12, 3, t))
    assert anim(t) > prev                    # hook: it really does get deeper all the way
    prev = anim(t)

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert set(n["captions"]) <= set(lines), set(n["captions"]) - set(lines)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    def walk(x):
        if isinstance(x, dict):
            if x.get("id") == "c1-937" and "choices" in x:
                yield x
            x = list(x.values())
        if isinstance(x, list):
            for v in x:
                yield from walk(v)
    q = next(walk(json.loads(bank.read_text())))
    assert q["choices"][q["correct_index"]] == r"\(6\)" and q["correct_index"] == 2
print("all checks pass;", len(lines), "lines")
