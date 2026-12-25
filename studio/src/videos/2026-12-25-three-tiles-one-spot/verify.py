"""Checks every number in narration.json / brief.md. Runs from any directory."""
import json, math
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
corner = lambda n: F(180) - F(360, n)  # interior angle, degrees

# Brute force in degrees. The largest c for three polygons is 42 (a=3, b=7), so 400 is generous; the exact solve below has no cap.
brute = [(a, b, c) for a in range(3, 401) for b in range(a, 401)
         for rest in [360 - corner(a) - corner(b)] if 0 < rest < 180
         for c in [360 / (180 - rest)] if c.denominator == 1 and c >= b]
brute = [tuple(int(x) for x in t) for t in brute]
want = [(3, 7, 42), (3, 8, 24), (3, 9, 18), (3, 10, 15), (3, 12, 12), (4, 5, 20), (4, 6, 12), (4, 8, 8), (5, 5, 10), (6, 6, 6)]
assert brute == want and len(want) == 10
assert all(F(1, a) + F(1, b) + F(1, c) == F(1, 2) for a, b, c in want)

# Solution 1: the bounds and every leftover said aloud
assert F(3, 7) < F(1, 2) <= F(3, 6)
left = lambda a, b: F(1, 2) - F(1, a) - F(1, b)
assert [left(3, b) for b in range(7, 13)] == [F(1, 42), F(1, 24), F(1, 18), F(1, 15), F(5, 66), F(1, 12)]
assert left(3, 6) == 0 and F(2, 13) < F(1, 6)
assert [left(4, b) for b in range(5, 9)] == [F(1, 20), F(1, 12), F(3, 28), F(1, 8)]
assert left(4, 4) == 0 and F(2, 9) < F(1, 4)
assert F(1, 2) - F(1, 5) == F(3, 10) and F(2, 7) < F(3, 10)
assert left(5, 5) == F(1, 10) and left(5, 6) == F(2, 15)
assert F(1, 2) - F(1, 6) == F(1, 3) == F(2, 6)
assert [sum(t[0] == a for t in want) for a in (3, 4, 5, 6)] == [5, 3, 1, 1]

# Solution 2: (b - k)(c - k) = k^2
pairs = lambda m: [(d, m // d) for d in range(1, m + 1) if m % d == 0 and d * d <= m]
assert pairs(36) == [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)] and pairs(16) == [(1, 16), (2, 8), (4, 4)]
assert [(3, x + 6, y + 6) for x, y in pairs(36)] == want[:5]
assert [(4, x + 4, y + 4) for x, y in pairs(16)] == want[5:8]

# Traps
assert 5 + 3 == 8 and 5 + 3 + 1 == 9
near = 360 - corner(3) - corner(11) - corner(13)
assert 0 < near < F(1, 2) and round(float(near), 2) == 0.42
extra = [(5, 4, 20), (6, 4, 12)]  # choice E: two trios written again in another order
assert all(t not in want and tuple(sorted(t)) in want for t in extra) and len(want) + len(extra) == 12

# Variant: four polygons, fractions add to 1 (corners checked in degrees)
var = [(a, b, c, d) for a in range(3, 13) for b in range(a, 60) for c in range(b, 60) for d in range(c, 200)
       if a <= 4 and b <= 6 and c <= 12 and corner(a) + corner(b) + corner(c) + corner(d) == 360]
assert var == [(3, 3, 4, 12), (3, 3, 6, 6), (3, 4, 4, 6), (4, 4, 4, 4)]
assert F(4, 5) < 1 and F(3, 5) < F(2, 3) and 1 - F(1, 3) == F(2, 3) and F(2, 3) - F(1, 3) == F(1, 3) and F(2, 3) - F(1, 4) == F(5, 12)
assert F(2, 5) < F(5, 12) == F(1, 4) + F(1, 6) and F(1, 3) - F(1, 5) == F(2, 15) and F(2, 7) < F(1, 3)


def poly(n, start, s=1.0):
    """Regular n-gon with a corner at (0, 0), filling angles start .. start + interior (y up). Same helper as the brief."""
    x = y = 0.0
    out = []
    for i in range(n):
        out.append((x, y))
        t = math.radians(start + 360 * i / n)
        x, y = x + s * math.cos(t), y + s * math.sin(t)
    assert math.hypot(x, y) < 1e-9
    return out


def around(t, start=0.0):
    ps = []
    for n in t:
        ps.append(poly(n, start))
        start += float(corner(n))
    return ps, start


sizes = {}
for t in want + var + [(3, 11, 13)]:
    ps, end = around(t)
    if t != (3, 11, 13):
        assert abs(end - 360) < 1e-9
        for p, q in zip(ps, ps[1:] + ps[:1]):  # neighbours share a whole edge
            assert math.dist(p[-1], q[1]) < 1e-9
    xs, ys = [x for p in ps for x, _ in p], [y for p in ps for _, y in p]
    sizes[t] = [round(v, 2) for v in (min(xs), max(xs), min(ys), max(ys))]
assert corner(4) + corner(6) + corner(12) == 360 and corner(12) == 150  # thumb: the missing piece

# Script and meta
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert meta["title"] == n["title"] and len(meta["title"]) <= 60 and "\n0:00 The question\n" in meta["description"]

if __name__ == "__main__":
    print("bounding boxes for side 1, first polygon starting at angle 0 (xmin, xmax, ymin, ymax):")
    for t, b in sizes.items():
        print(" ", t, b)
    print("answer 10, variant 4,", len(lines), "lines: all checks pass")
