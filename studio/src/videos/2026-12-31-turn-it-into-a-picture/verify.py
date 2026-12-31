"""AMC 10 Core Strategies #2: Turn it into a picture. Independent checks for every number said in the video.
Sources: demo = own example (absolute values as distances);
ex1 = own, region of amc_practice_amc10_geometry_template:c1-932 (that one counts lattice points, here: the area);
ex2 (hook) = amc_practice_amc10_algebra_template:c1-422 with the line's slope changed from 1/6 to 1/2 (exact touch at a corner);
ex3 = own example (moving point, coordinates give a circle);
traps = own examples; challenge = own (type of amc_practice_amc10_mock_test_template:c1-695, shifted parabola)."""
from fractions import Fraction as F
from math import cos, hypot, isclose, pi, sin, sqrt


def roots(f, breaks):
    """Exact zeros of f, linear between consecutive breaks and beyond both ends."""
    out = {b for b in breaks if f(b) == 0}
    segs = [(None, breaks[0]), *zip(breaks, breaks[1:]), (breaks[-1], None)]
    for lo, hi in segs:
        p, q = (lo, hi) if None not in (lo, hi) else ((hi - 1, hi) if lo is None else (lo, lo + 1))
        fp, fq = f(p), f(q)
        assert f((p + q) / 2) == (fp + fq) / 2          # really linear here
        assert not (fp == fq == 0)                      # never a whole shared piece
        if fp != fq:
            r = p - fp * (q - p) / (fq - fp)
            if (lo is None or r >= lo) and (hi is None or r <= hi):
                out.add(r)
    return sorted(out)


def area(poly):
    return abs(sum(a * d - b * c for (a, b), (c, d) in zip(poly, poly[1:] + poly[:1]))) / F(2)


# demo: |x-1| + |x-5| = 4
g = lambda x: abs(x - 1) + abs(x - 5)
assert [x for x in range(-100, 101) if g(x) == 4] == [1, 2, 3, 4, 5]
assert 5 - 1 == 4 and abs(6 - 1) == 5 and abs(6 - 5) == 1 and g(6) == 6
assert all(g(F(n, 10)) > 4 for n in [*range(-50, 10), *range(51, 120)])

# ex1: |x|<=4, |y|<=4, |x|+|y|<=6. Corners of the figure, then shoelace, then an independent integral by strips
OCT = [(4, -2), (4, 2), (2, 4), (-2, 4), (-4, 2), (-4, -2), (-2, -4), (2, -4)]
assert all(max(abs(x), abs(y)) == 4 and abs(x) + abs(y) == 6 for x, y in OCT)
assert area(OCT) == 56 == 8 * 8 - 4 * F(2 * 2, 2) and 8 * 8 == 64
height = lambda x: 2 * min(F(4), 6 - abs(x))            # vertical slice, linear between -4, -2, 2, 4
xs = [F(-4), F(-2), F(2), F(4)]
assert sum((height(a) + height(b)) / 2 * (b - a) for a, b in zip(xs, xs[1:])) == 56

# ex2: | ||x|-2| - 1 | = x/2
zig = lambda x: abs(abs(abs(x) - 2) - 1)
br = [F(n) for n in range(-3, 4)]
assert [zig(b) for b in br] == [0, 1, 0, 1, 0, 1, 0]    # the corners in brief.md
for n in range(-400, 401):                              # the build steps: slide 2, flip, slide 1, flip
    x = F(n, 40); a = abs(x) - 2; b = abs(a) - 1
    assert abs(b) == zig(x)
# brief.md figure Z: every polyline (build stages and final) lies exactly on its graph
for pts, fn in [
    ([(-4, 4), (0, 0), (4, 4)], abs),
    ([(-4, 2), (-2, 0), (0, -2), (2, 0), (6, 4)], lambda x: abs(x) - 2),
    ([(-4, 2), (-2, 0), (0, 2), (2, 0), (6, 4)], lambda x: abs(abs(x) - 2)),
    ([(-4, 1), (-3, 0), (-2, -1), (0, 1), (2, -1), (3, 0), (7, 4)], lambda x: abs(abs(x) - 2) - 1),
    ([(-4, 1), (-3, 0), (-2, 1), (-1, 0), (0, 1), (1, 0), (2, 1), (3, 0), (7, 4)], zig),
]:
    for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
        assert all(fn(x1 + F(k, 8) * (x2 - x1)) == y1 + F(k, 8) * (y2 - y1) for k in range(9))
sol = roots(lambda x: zig(x) - x / 2, br)
assert sol == [F(2, 3), 2, 6]                           # three solutions: B
assert zig(F(2)) == F(2) / 2 == 1 and zig(F(6)) == F(6) / 2 == 3
d = lambda x: zig(x) - x / 2
assert d(F(0)) > 0 > d(F(1)) and d(F(3)) < 0            # above at 0, below at 1 and 3
assert all(d(1 + F(n, 100)) < 0 for n in range(201) if n != 100)  # below on both sides of the touch
assert all(x / 2 < 0 <= zig(x) for x in (F(-n, 10) for n in range(1, 200)))
# wrong choices: A 2 = without the touch; C 4 = line a hair under the corner; D 6, E 8 = mirrored counts
assert len(sol) - 1 == 2
eps = F(1, 100)
assert len(roots(lambda x: zig(x) - (F(1, 2) - eps) * x, br)) == 4
assert len(roots(lambda x: zig(x) - (F(1, 2) + eps) * x, br)) == 2
assert len(roots(lambda x: zig(x) - abs(x) / 2, br)) == 6
assert len(roots(lambda x: zig(x) - (F(1, 2) - eps) * abs(x), br)) == 8
assert [c for c in (2, 3, 4, 6, 8) if c == len(sol)] == [3]
assert len([s for s in sol if s <= 4]) == 2             # trap 2: a sketch that ends at x = 4 misses 6

# ex3: A(0,0) B(4,0) C(4,4) D(0,4), PA^2 + PB^2 = PC^2
A, B, C, D = (0, 0), (4, 0), (4, 4), (0, 4)
sq = lambda p, q: (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2
rule = lambda p: sq(p, A) + sq(p, B) - sq(p, C)
for i in range(-30, 31):
    for j in range(-30, 31):
        x, y = F(i, 3), F(j, 3)
        assert rule((x, y)) == x * x + (y + 4) ** 2 - 32          # rule <=> circle, centre (0,-4), r^2 = 32
        assert sq((x, y), C) == (x - 4) ** 2 + y * y - 8 * y + 16
        assert (rule((x, y)) == 0) == (x * x + y * y == -8 * y + 16)
r = sqrt(32)
assert isclose(r, 4 * sqrt(2)) and rule(B) == 0 and sq(D, (0, -4)) == 64
far = near = None
for k in range(36000):                                  # walk the circle
    t = 2 * pi * k / 36000
    p = (r * cos(t), -4 + r * sin(t))
    assert abs(rule(p)) < 1e-9
    q = hypot(p[0] - D[0], p[1] - D[1])
    far, near = max(far or q, q), min(near or q, q)
ex3 = [8 - 4 * sqrt(2), 4 * sqrt(2), 8, 8 + 4 * sqrt(2), 40]
assert ex3 == sorted(ex3) and isclose(far, ex3[3]) and isclose(near, ex3[0]) and 8 + 32 == 40
assert abs(rule((0, -4 - r))) < 1e-9                    # the farthest point in the figure

# trap 1: circle x^2+y^2=25 and diamond |x|+|y|=7. On the side x+y=7: 2x^2-14x+24=0, x = 3 or 4
assert all(x * x + (7 - x) ** 2 - 25 == 2 * (x - 3) * (x - 4) for x in range(-20, 21))
pts = {(s * x, t * y) for x, y in ((3, 4), (4, 3)) for s in (1, -1) for t in (1, -1)}
assert len(pts) == 8 and all(x * x + y * y == 25 and abs(x) + abs(y) == 7 for x, y in pts)
assert 0.98 < (7 / sqrt(2)) / 5 < 1                     # the side passes only 1% inside the circle: looks like a touch
# trap 3: |x|+|y| <= 2
assert area([(2, 0), (0, 2), (-2, 0), (0, -2)]) == 8
assert sum(abs(x) + abs(y) <= 2 for x in range(-9, 10) for y in range(-9, 10)) == 13


# challenge: |x^2-6x+1| = k, i.e. (x-3)^2 = 8+k or 8-k
def count(k):
    return 0 if k < 0 else len({(s, v) for v in (8 + k, 8 - k) if v >= 0 for s in ((1, -1) if v else (0,))})


assert all(x * x - 6 * x + 1 == (x - 3) ** 2 - 8 for x in range(-20, 21))
assert [k for k in range(-50, 200) if count(k) == 4] == [1, 2, 3, 4, 5, 6, 7]
assert count(0) == 2 and count(8) == 3 and count(9) == 2

print("turn-it-into-a-picture: all checks pass")


# ---------- the figures: graphs.ts (what the video draws) against the equations above
import json, subprocess  # noqa: E402
from pathlib import Path  # noqa: E402

G = json.loads(subprocess.run(
    ["node", "--input-type=module", "-e",
     f"const g = await import('{(Path(__file__).resolve().parent / 'graphs.ts').as_uri()}');"
     "console.log(JSON.stringify({...g, stages: [g.g1(0,0), g.g1(2,0), g.g1(2,1), g.g2(1,0), g.g2(1,1)],"
     "path: Array.from({length: 361}, (_, d) => g.onQ(d)),"
     "para: g.plot(g.para, -0.2, 4.6, [], 60), slant: g.plot(g.slant, -0.2, 4.6), ugly: g.plot(g.ugly, -0.4, 3.9, [], 60)}))"],
    capture_output=True, text=True, check=True).stdout)
near = lambda p, q: abs(p[0] - q[0]) < 1e-9 and abs(p[1] - q[1]) < 1e-9
same = lambda ps, qs: len(ps) == len(qs) and all(any(near(p, q) for q in qs) for p in ps)
stage = [abs, lambda x: abs(x) - 2, lambda x: abs(abs(x) - 2), lambda x: abs(abs(x) - 2) - 1, zig]
for pts_, fn in [*zip(G["stages"], stage), (G["ZIG"], zig), (G["HALF"], lambda x: x / 2)]:
    assert pts_[0][0] == -4
    for (x1, y1), (x2, y2) in zip(pts_, pts_[1:]):       # each drawn piece lies on its graph
        assert x1 < x2 and all(abs(fn(x1 + k / 8 * (x2 - x1)) - (y1 + k / 8 * (y2 - y1))) < 1e-9 for k in range(9))
assert [p[-1] for p in G["stages"]] == [[4, 4], [6, 4], [6, 4], [7, 4], [7, 4]]
assert same(G["SOL"], [(float(s), float(s / 2)) for s in sol])
assert len(G["LOW"]) == 2 and all(abs(zig(x) - 0.45 * x) < 1e-9 and abs(y - 0.45 * x) < 1e-9 for x, y in G["LOW"])
# regions: every point of a fine grid is inside the drawn polygon exactly when the inequalities hold


def inside(p, poly):  # convex polygon, edge included
    s = [(b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) for a, b in zip(poly, poly[1:] + poly[:1])]
    return min(s) >= -1e-9 or max(s) <= 1e-9


assert same(G["OCT"], OCT) and len(G["CUTS"]) == 4 and all(area([(F(a), F(b)) for a, b in c]) == 2 for c in G["CUTS"])
for i in range(-20, 21):
    for j in range(-20, 21):
        p = (i / 4, j / 4)
        sq4, six = max(abs(p[0]), abs(p[1])) <= 4, abs(p[0]) + abs(p[1])
        assert inside(p, G["OCT"]) == (sq4 and six <= 6)
        assert inside(p, G["OCT1"]) == (sq4 and six <= 6 and min(p) >= 0)
        assert any(inside(p, c) for c in G["CUTS"]) == (sq4 and six >= 6)
        assert inside(p, [(2, 0), (0, 2), (-2, 0), (0, -2)]) == (six <= 2)
assert all(abs(rule(p)) < 1e-9 for p in G["path"]) and near(G["FAR"], (0, -4 - r)) and near(G["NEAR"], (0, -4 + r))
assert same(G["MEET8"], pts)
assert [len(row) for row in G["GRID13"]] == [1, 3, 5, 3, 1]
assert all(abs(y - (0.5 * (x - 2) ** 2 + 0.4)) < 1e-9 for x, y in G["para"]) and all(abs(y - 0.4 * x - 1) < 1e-9 for x, y in G["slant"])
assert len(G["PL"]) == 2 and all(abs(0.5 * (x - 2) ** 2 + 0.4 - y) < 1e-9 and abs(0.4 * x + 1 - y) < 1e-9 for x, y in G["PL"])
assert all(abs(0.5 * x * x - 1.7 * x + 0.6 - y) < 1e-9 for x, y in G["ugly"]) and all(abs(0.5 * x * x - 1.7 * x + 0.6) < 1e-9 for x in G["UGLY"])
print("graphs.ts: every drawn graph, crossing and region matches its equation")
