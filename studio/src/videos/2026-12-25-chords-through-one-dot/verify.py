"""Checks for amc_practice_amc10_mock_test_template:c1-223 and the numbers in narration.json / brief.md."""
import json, math
from pathlib import Path

HERE = Path(__file__).resolve().parent
near = lambda a, b, e=1e-9: abs(a - b) < e


def ends(r, p, deg):
    """Ends of the chord through P = (p, 0) at tilt deg: solve |P + t u| = r. t1 > 0 is the right-hand piece."""
    u = (math.cos(math.radians(deg)), math.sin(math.radians(deg)))
    b, c = p * u[0], p * p - r * r
    s = math.sqrt(b * b - c)
    return [((p + t * u[0], t * u[1]), abs(t)) for t in (-b + s, -b - s)]


def length(r, p, deg):
    (_, a), (_, b) = ends(r, p, deg)
    return a + b


def sweep(r, p, n=36000):
    """Brute force: turn the chord through a half turn from upright, find every tilt with a whole length by bisection."""
    lo, hi = length(r, p, 90), length(r, p, 0)
    found = []
    f = lambda i: length(r, p, 90 - 180 * i / n)
    for i in range(n):
        x, y = f(i), f(i + 1)
        assert (x < y) if i < n // 2 else (x > y)      # grows to flat, then shrinks
        for L in range(1, 2 * r + 1):
            if x < L - 1e-9 and y > L + 1e-9 or x > L + 1e-9 and y < L - 1e-9:
                found.append(L)
            elif near(x, L):                           # start of the step; the half turn's end is the same chord as its start
                found.append(L)
    return lo, hi, found


lo, hi, found = sweep(13, 12)
assert near(lo, 10) and near(hi, 26) and len(found) == 32
assert found.count(10) == found.count(26) == 1 and all(found.count(L) == 2 for L in range(11, 26))
choices = [15, 16, 17, 30, 32]
assert choices.index(len(found)) == 4
between = len(range(11, 26))
assert [between, len(range(11, 27)), len(range(10, 27)), 2 * between, 2 * between + 2] == choices
assert 169 - 144 == 25 == 5 ** 2 and 25 - 10 == 15

# solution 1: length from the distance d to the center, d = 12 sin(tilt) <= 12
for deg in range(1, 90):
    d = 12 * math.sin(math.radians(deg))
    assert near(length(13, 12, deg), 2 * math.sqrt(169 - d * d)) and near(length(13, 12, deg), length(13, 12, -deg)) and d < 12
# solution 2: pieces multiply to 25; the right-hand piece is the short one and points up for tilt > 0
for deg in range(-89, 90):
    (E1, a), (E2, b) = ends(13, 12, deg)
    assert near(a * b, 25) and a < b and near(math.hypot(*E1), 13) and near(math.hypot(*E2), 13)
    assert (E1[1] > 0) == (deg > 0)
assert (13 - 12, 13 + 12) == (1, 25)
assert near(4 + 6.25, 10.25) and near(4 * 6.25, 25) and near(2 * 12.5, 25) and near(2 + 12.5, 14.5)

# variant
lo, hi, found = sweep(6, 4)
assert near(lo * lo, 80) and 36 - 16 == 20 and 81 > 80 > 64 and near(hi, 12)
assert sorted(found) == [9, 9, 10, 10, 11, 11, 12]

# brief.md: tilts, coordinates
tilt = lambda r, p, L: math.degrees(math.asin(math.sqrt(r * r - L * L / 4) / p))
T = [tilt(13, 12, L) for L in range(10, 27)]
for L, v in {11: 78.99, 12: 73.95, 16: 58.64, 20: 43.81, 24: 24.62, 25: 17.31}.items():
    assert near(tilt(13, 12, L), v, 0.006), (L, tilt(13, 12, L))
assert min(a - b for a, b in zip(T, T[1:])) > 3.4
for L, v in {9: 82.82, 10: 56.01, 11: 36.83}.items():
    assert near(tilt(6, 4, L), v, 0.006), (L, tilt(6, 4, L))
def pose(deg, e1, e2, foot):
    (E1, a), (E2, b) = ends(13, 12, deg)
    s = math.sin(math.radians(deg)); c = math.cos(math.radians(deg))
    F = (12 * s * s, -12 * s * c)
    for g, w in ((E1, e1), (E2, e2), (F, foot)):
        assert math.dist(g, w) < 0.011, (deg, g, w)
    assert math.dist(F, ((E1[0] + E2[0]) / 2, (E1[1] + E2[1]) / 2)) < 1e-9
pose(30, (12.99, 0.57), (-6.99, -10.96), (3, -5.20))
pose(50, (12.95, 1.13), (1.13, -12.95), (7.04, -5.91))
pose(tilt(13, 12, 12), (12.74, 2.58), (9.42, -8.95), (11.08, -3.19))
# rule inset: matching angles at A and D
at = lambda d: (math.cos(math.radians(d)), math.sin(math.radians(d)))
A, B, C, D_ = at(150), at(-15), at(75), at(-110)
def ang(v, p, q):
    a, b = [(z[0] - v[0], z[1] - v[1]) for z in (p, q)]
    return math.degrees(math.acos((a[0] * b[0] + a[1] * b[1]) / math.hypot(*a) / math.hypot(*b)))
assert near(ang(A, C, B), 45, 1e-6) and near(ang(D_, C, B), 45, 1e-6)
x1, y1, x2, y2, x3, y3, x4, y4 = *A, *B, *C, *D_
t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / ((x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4))
P = (x1 + t * (x2 - x1), y1 + t * (y2 - y1))
assert math.dist(P, (-0.001, 0.142)) < 0.002 and near(math.dist(P, A) * math.dist(P, B), math.dist(P, C) * math.dist(P, D_)), P

# script and packaging
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines) and set(n["captions"]) <= set(lines)
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert meta["title"] == n["title"] and len(meta["title"]) <= 60 and "\n0:00 The question\n" in meta["description"]
print("ok:", len(lines), "lines, answer 32 (E), variant 7")
