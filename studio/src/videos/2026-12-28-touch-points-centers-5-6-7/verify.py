"""Checks every number in this video. Run from anywhere: python3 verify.py"""
import json
from itertools import combinations, product
from math import dist, isclose, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
near = lambda p, q: all(isclose(u, v, abs_tol=1e-9) for u, v in zip(p, q))


def area(p, q, r):
    return abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / 2


def circumradius(p, q, r):
    return dist(q, r) * dist(p, r) * dist(p, q) / (4 * area(p, q, r))


def touch_points(circles):
    """Touch points by coordinates, no incircle used; asserts each pair touches from the outside."""
    out = []
    for (p, rp), (q, rq) in combinations(circles, 2):
        assert isclose(dist(p, q), rp + rq)
        out.append(tuple(u + (v - u) * rp / (rp + rq) for u, v in zip(p, q)))
    return out


def radii(xy, yz, xz):
    hits = [t for t in product(range(1, 20), repeat=3) if (t[0] + t[1], t[1] + t[2], t[0] + t[2]) == (xy, yz, xz)]
    assert len(hits) == 1
    return hits[0]


# main question
s6, s7 = sqrt(6), sqrt(7)
A, B, C = (1, 2 * s6), (0, 0), (6, 0)
assert isclose(dist(A, B), 5) and isclose(dist(B, C), 6) and isclose(dist(C, A), 7)
assert radii(5, 6, 7) == (3, 2, 4) and 5 + 7 - 6 == 6
T = touch_points([(A, 3), (B, 2), (C, 4)])  # AB, AC, BC
r = circumradius(*T)
choices = [s6 / 3, 2 * s6 / 3, 4 * s6 / 3, 35 * s6 / 24, 2 * s6]
assert [i for i, c in enumerate(choices) if isclose(r, c)] == [1]
I = (2, 2 * s6 / 3)
assert all(isclose(dist(t, I), r) for t in T)
assert near(T[0], (0.4, 4 * s6 / 5)) and near(T[1], (22 / 7, 8 * s6 / 7)) and near(T[2], (2, 0))  # brief
for t, (p, q) in zip(T, ((A, B), (A, C), (B, C))):  # the new circle is tangent to each side
    assert isclose((I[0] - t[0]) * (q[0] - p[0]) + (I[1] - t[1]) * (q[1] - p[1]), 0, abs_tol=1e-9)

# solution 1: 25 - d^2 = 49 - (6 - d)^2  ->  12d = 12
assert 5 + 6 + 7 == 18 and 18 / 2 == 9
for d in range(-9, 10):
    assert (25 - d * d) - (49 - (6 - d) ** 2) == 12 - 12 * d
assert 25 - 1 == 49 - 5**2 == 24 and isclose(sqrt(24), 2 * s6)
S = area(A, B, C)
assert isclose(S, 6 * s6) and isclose(6 * 2 * s6 / 2, S) and isclose(9 * r, S)
# solution 2
assert (9 - 6, 9 - 7, 9 - 5) == (3, 2, 4) and 9 * 3 * 2 * 4 == 216 == 36 * 6 and isclose(sqrt(216), S)
assert 3 + 2 + 4 == 9

# traps
assert isclose(choices[3], circumradius(A, B, C)) and isclose(dist((3, 19 * s6 / 24), A), choices[3])
assert isclose(choices[0], S / 18)
assert isclose(choices[2], 6 * 2 * s6 / 9)
assert isclose(choices[4], A[1]) and isclose(choices[4], 3 * r)

# variant: centers 8, 10, 12 apart
V = [((0, 0), 3), ((10, 0), 7), ((1, 3 * s7), 5)]
assert sorted(round(dist(p, q), 9) for (p, _), (q, _) in combinations(V, 2)) == [8, 10, 12]
W = touch_points(V)
assert isclose(circumradius(*W), s7) and all(isclose(dist(t, (3, s7)), s7) for t in W)
assert near(W[0], (3, 0)) and near(W[1], (3 / 8, 9 * s7 / 8)) and near(W[2], (19 / 4, 7 * s7 / 4))  # brief
assert 8 + 10 + 12 == 30 and (15 - 8, 15 - 10, 15 - 12) == (7, 5, 3) and 7 * 5 * 3 == 15 * 7
assert isclose(area(*(p for p, _ in V)), 15 * s7) and isclose(sqrt(15 * 15 * 7), 15 * s7)
assert not isclose(s7, r) and not isclose(s7, 4)  # differs from this question and from the parent's variant

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
long = [(len(l), l) for l in lines if len(l) > 95]
assert len(lines) <= 58 and not long, (len(lines), long)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            return o if o.get("id") == "c4-145" else next(filter(None, map(find, o.values())), None)
        return next(filter(None, map(find, o)), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == 1 and "AB=5" in q["prompt"]
print("all checks pass:", len(lines), "lines, longest", max(map(len, lines)), "| title", len(meta["title"]))
