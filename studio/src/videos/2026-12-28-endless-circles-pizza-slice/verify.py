"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from fractions import Fraction as F
from math import dist, hypot, isclose, pi, sin, cos, radians, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


# Maths units, tip at (0, 0), d = distance down the middle line. No radius or ratio assumed.
def side_dist(x, d):  # distance to the right side, 30 degrees off the middle line
    return abs(x * cos(radians(30)) - d * sin(radians(30)))


def root(f, lo, hi):
    assert f(lo) < 0 < f(hi)
    for _ in range(200):
        m = (lo + hi) / 2
        lo, hi = (lo, m) if f(m) > 0 else (m, hi)
    return lo


def chain(R, n=14):
    """[(center distance, radius)], each circle found by bisection from 'touches both sides and the one before'."""
    out, end = [], R
    for _ in range(n):
        d = root(lambda d: d + side_dist(0, d) - end, 0, end)
        out.append((d, side_dist(0, d)))
        end = d - out[-1][1]
    return out


c12 = chain(12)
for (d, r), (d2, r2) in zip(c12, c12[1:]):
    assert isclose(d, 2 * r) and isclose(d2 + r2, d - r) and isclose(r2, r / 3)
assert isclose(c12[0][1], 4) and isclose(c12[0][0] + 4, 12)
assert isclose(pi * sum(r * r for _, r in c12), 18 * pi)

# Exact, in units of pi: solution 1 and 2
one = F(4**2)
assert one == 16 and one / 8 == 2 and 9 * (one / 8) == 18 == one / (1 - F(1, 9)) == one / 8 * 9
slice_area = F(12**2, 6)
assert 12**2 == 144 and slice_area == 24 and F(18) / slice_area == F(3, 4)

# Bank answer and the story of every choice
q = next(x for x in json.loads(
    Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json").read_text())["questions"]
    if x["id"] == "c2-001")
assert q["correct_index"] == 1 and q["choices"] == [
    r"\(16\pi\)", r"\(18\pi\)", r"\(\frac{64\pi}{3}\)", r"\(24\pi\)", r"\(\frac{81\pi}{2}\)"]
assert one / (1 - F(1, 4)) == one / 3 * 4 == F(64, 3)       # C: half as wide, a quarter of the area
assert one / (1 - F(1, 3)) == one / 2 * 3 == 24             # D: a third of the area
assert F(36) / 8 * 9 == F(81, 2) > slice_area               # E: first radius 6
assert not 24 < slice_area and F(64, 3) < slice_area        # the check rules out D and E only

# Solution 2: the flat side at distance 12 makes an equilateral triangle with circle one as incircle
half = 12 / sqrt(3)
assert isclose(2 * half, hypot(half, 12)) and isclose(half * 12 / (3 * half), 4)
tri = half * 12
assert isclose(tri - tri / 9, tri * 8 / 9)
for (d, r), (d2, r2) in zip(c12, c12[1:]):                  # same share of every strip
    strip = lambda d, r: ((d + r)**2 - (d - r)**2) / sqrt(3)
    assert isclose(r * r / strip(d, r), r2 * r2 / strip(d2, r2))

# Variant: total 72 pi -> radius 24
assert F(72) / 9 == 8 and 8 * 8 == 64 == 8**2 and 3 * 8 == 24 and 4 * 18 == 72
c24 = chain(24)
assert isclose(c24[0][1], 8) and isclose(sum(r * r for _, r in c24), 72)

# Brief coordinates: 52 px per unit, tip at (440, 156)
px = lambda x, d: (440 + 52 * x, 156 + 52 * d)
near = lambda a, b: dist(a, b) < 0.8
assert near(px(6, 6 * sqrt(3)), (752, 696)) and isclose(dist((0, 0), (6, 6 * sqrt(3))), 12)
assert near(px(0, 12), (440, 780)) and near(px(half, 12), (800, 780)) and near(px(-half, 12), (80, 780))
t = (2 * sqrt(3), 6)
assert near(px(*t), (620, 468)) and isclose(dist(t, (0, 8)), 4) and side_dist(*t) < 1e-9
assert [round(52 * r, 1) for _, r in c12[:5]] == [208, 69.3, 23.1, 7.7, 2.6]
assert [round(px(0, d)[1]) for d, _ in c12[:3]] == [572, 295, 202]
assert [round(px(0, d - r)[1]) for d, r in c12[:3]] == [364, 225, 179]

lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and max(map(len, lines)) <= 96, (len(lines), max(lines, key=len))
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60, len(meta["title"])
print("ok:", len(lines), "lines, answer B = 18pi, variant = 24")
