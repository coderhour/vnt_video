"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from fractions import Fraction as F
from math import dist, isclose, pi, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
s3 = sqrt(3)


def line_dist(p, a, b):
    return abs((b[0]-a[0])*(p[1]-a[1]) - (b[1]-a[1])*(p[0]-a[0])) / dist(a, b)


def figure(R, n=12):
    """Triangle around a circle of radius R; each next circle found by bisection, no ratio assumed."""
    A, B, C, I = (s3*R, 3*R), (0, 0), (2*s3*R, 0), (s3*R, R)
    assert isclose(dist(A, B), dist(B, C)) and isclose(dist(A, C), dist(B, C))
    assert all(isclose(line_dist(I, *e), R) for e in ((A, B), (B, C), (C, A)))
    chains = []
    for tip, e1, e2 in ((A, B, C), (B, A, C), (C, A, B)):
        out, c, r = [], I, R
        for _ in range(n):
            pos = lambda t: (tip[0]+t*(c[0]-tip[0]), tip[1]+t*(c[1]-tip[1]))
            gap = lambda t: dist(pos(t), c) - r - line_dist(pos(t), tip, e1)
            lo, hi = 0.0, 1 - r / dist(tip, c)
            assert gap(lo) > 0 > gap(hi)
            for _ in range(200):
                m = (lo + hi) / 2
                lo, hi = (m, hi) if gap(m) > 0 else (lo, m)
            c2 = pos(lo); r2 = line_dist(c2, tip, e1)
            assert isclose(r2, line_dist(c2, tip, e2), rel_tol=1e-5)
            assert isclose(r2, r / 3, rel_tol=1e-5)              # a third as wide
            assert isclose(dist(tip, c2), 2 * r2, rel_tol=1e-5)  # center 2 radii from the tip
            c, r = c2, r2
            out.append((c, r))
        chains.append(out)
    return chains, pi * (R*R + sum(r*r for ch in chains for _, r in ch))


chains, area = figure(3)
assert isclose(area, 99 * pi / 8, rel_tol=1e-8)
assert area < 27 * s3                                    # fits inside the triangle (sides 6 sqrt 3, height 9)

# Exact, in units of pi
big, first = F(9), F(1)
one = first / 8 * 9
assert first == big / 9 and one == F(9, 8) == first / (1 - F(1, 9))
assert 3 * one == F(27, 8) and big == F(72, 8) and big + 3 * one == F(99, 8)
# Solution 2
col = big / 8 * 9
assert col == F(81, 8) and col - big == one and 2 * one == F(18, 8) and col + 2 * one == F(99, 8)

# Choices and their stories
choices = [F(45, 4), F(12), F(99, 8), F(27, 2), F(18)]
stories = [big + 2 * one,                                # chains in two corners only
           big + 3 * first,                              # first circle in each corner only
           big + 3 * one,
           big + 3 * first / (1 - F(1, 3)),              # areas pi, pi/3, pi/9...
           big + 3 * (big / 3)]                          # first circle = a third of the big area, stop
assert choices == stories and len(set(choices)) == 5
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-671" and "prompt" in o: return o
            o = list(o.values())
        return next((r for r in map(find, o) if r), None) if isinstance(o, list) else None
    assert find(json.loads(bank.read_text()))["correct_index"] == 2

# Variant: total 22 pi -> radius 4
chain_share = F(1, 9) / 8 * 9
assert chain_share == F(1, 8) and 1 + 3 * chain_share == F(11, 8)
assert F(22) / 11 == 2 and 2 * 8 == 16 == 4 * 4
assert isclose(figure(4)[1], 22 * pi, rel_tol=1e-8)

# Brief coordinates (maths units), then pixels
for k in range(1, 5):
    r = 3 / 3**k
    for ch, want in zip(chains, ((3*s3, 9 - 2*r), (s3*r, r), (6*s3 - s3*r, r))):
        assert dist(ch[k-1][0], want) < 1e-4
near = lambda a, b: abs(a - b) <= 0.6
u, z = 120 / s3, 240 / s3
full = lambda x, y: (80 + u*x, 780 - u*y)
assert all(near(a, b) for p, q in ((full(6*s3, 0), (800, 780)), (full(3*s3, 9), (440, 156)), (full(3*s3, 3), (440, 572)))
           for a, b in zip(p, q))
assert near(3*u, 208) and near(u, 69) and near(u/3, 23) and near(u/9, 7.7)
assert all(near(780 - u*(9 - d), y) for d, y in ((3, 364), (1, 226), (1/3, 180)))   # strip cuts
assert near(150 + 2*z, 427) and near(z, 139) and near(440 + z*s3/2, 560) and near(150 + 1.5*z, 358)
assert near(150 + z, 289) and near(150 + 3*z, 566) and near(150 + 6*z, 981)

scenes = json.loads((HERE / "narration.json").read_text())["scenes"]
lines = [l for s in scenes for l in s["lines"]]
assert len(lines) <= 58 and max(map(len, lines)) <= 95, (len(lines), len(max(lines, key=len)), max(lines, key=len))
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60
print("ok:", len(lines), "lines, answer C = 99pi/8, variant radius = 4")
