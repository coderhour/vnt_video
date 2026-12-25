"""Checks every number in this video. Run from anywhere: python3 verify.py"""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
SLUG = HERE.name
ROOT = HERE.parents[3]


def tangent(p):
    """Line (m, c) through (p, p^2) meeting y=x^2 only there: search slopes for a zero discriminant."""
    hits = []
    for k in range(-400, 401):
        m = F(k, 20)
        c = p * p - m * p
        if m * m + 4 * c == 0:  # x^2 - m x - c has a double root
            hits.append((m, c))
    assert len(hits) == 1
    return hits[0]


def meet(l1, l2):
    x = (l2[1] - l1[1]) / (l1[0] - l2[0])
    return x, l1[0] * x + l1[1]


def area(a, b, c):
    return abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2


def solve(p, q, r):
    P, Q, R = (tangent(F(t)) for t in (p, q, r))
    return meet(P, Q), meet(P, R), meet(Q, R)


# main question
assert [tangent(F(t)) for t in (-1, 1, 3)] == [(-2, -1), (2, -1), (6, -9)]
T = solve(-1, 1, 3)
assert T == ((0, -1), (1, -3), (2, 3))
assert area(*T) == 4
# solution 1: slice at x = 1 from the edge y = 2x - 1 down to -3
assert 2 * 1 - 1 == 1 and 1 - (-3) == 4
assert F(1, 2) * 4 * 1 + F(1, 2) * 4 * 1 == 4
# solution 2: 2 by 6 box minus three right triangles
assert (F(1, 2) * 2 * 4, F(1, 2) * 1 * 2, F(1, 2) * 1 * 6) == (4, 1, 3)
assert 2 * 6 - (4 + 1 + 3) == 4
# gap = square, and crossing = (average, product)
for p in range(-6, 7):
    m, c = tangent(F(p))
    for x in range(-9, 10):
        assert x * x - (m * x + c) == (x - p) ** 2
    for q in range(p + 1, 7):
        assert meet((m, c), tangent(F(q))) == (F(p + q, 2), p * q)
# hook: the curve never enters the triangle (a point inside is strictly below y = 2x - 1; the curve never is)
N = 60
for i in range(1, N):
    for j in range(1, N - i):
        k = N - i - j
        x = sum(F(w, N) * v[0] for w, v in zip((i, j, k), T))
        y = sum(F(w, N) * v[1] for w, v in zip((i, j, k), T))
        assert y < 2 * x - 1 <= x * x
# traps
assert F(1, 2) * 1 * 2 == 1          # A: slice only above the x-axis
assert F(1, 2) * 4 * 1 == 2          # B: one of the two pieces
assert F(1, 2) * 3 * 2 == 3          # C: slice only below the x-axis
assert 4 * 2 == 8                    # E: no one-half
assert area((-1, 1), (1, 1), (3, 9)) == 8  # E again: triangle of the touch points
# variant
V = solve(-2, 0, 4)
assert V == ((-1, 0), (1, -8), (2, 0))
assert area(*V) == F(1, 2) * 3 * 8 == 12

# bank, script and meta
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-674" and "prompt" in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(4\)"
lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
for l in lines:
    assert len(l) <= 105, (len(l), l)
meta = json.loads((ROOT / "videos" / SLUG / "meta.json").read_text())
assert len(meta["title"]) <= 60
print("all checks pass:", len(lines), "lines; title", len(meta["title"]), "chars")
