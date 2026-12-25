"""Checks every number in this video. Run from anywhere: python3 verify.py"""
import json
from fractions import Fraction as F
from math import isclose, isqrt, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def d2(p, q):
    return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2


def solve(ac, bc):
    """C=(0,0), A=(0,ac), B=(bc,0). Exact, by coordinates (neither method of the video)."""
    ab = isqrt(ac * ac + bc * bc)
    assert ab * ab == ac * ac + bc * bc
    r = F(ac * bc, ac + bc + ab)  # area / semiperimeter
    A, D, O = (F(0), F(ac)), (r, F(0)), (r, r)
    # distance from O to AB really is r
    assert (ac * O[0] + bc * O[1] - ac * bc) ** 2 == r * r * ab * ab
    # points A + t(D-A) on the circle: one root is t=1, the other is c/a
    dx, dy = D[0] - A[0], D[1] - A[1]
    a = dx * dx + dy * dy
    c = d2(A, O) - r * r
    t = c / a
    X = (A[0] + t * dx, A[1] + t * dy)
    assert d2(X, O) == d2(D, O) == r * r and 0 < t < 1
    return r, A, D, O, X, d2(A, D), d2(A, X), d2(X, D)


# main question
r, A, D, O, X, ad2, ax2, xd2 = solve(6, 8)
assert (r, D, X) == (2, (2, 0), (F(4, 5), F(18, 5)))
choices = [F(16 * 10, 25), F(10), F(36 * 10, 25), F(64 * 10, 25), F(40)]  # squared
assert choices.index(xd2) == 2 and ax2 == choices[0] and ad2 == choices[4]
assert ad2 / 4 == choices[1]          # B = half of AD
assert F(16 * 16, 10) == choices[3]   # D = 16/sqrt(10)
assert xd2 > ax2                      # hook: the bottom piece is longer
assert 14 - 2 * r == 10

# solution 1: diameter DT, right angle at X, similar to ACD
T, C = (F(2), F(4)), (F(0), F(0))
assert d2(T, O) == r * r and d2(D, T) == 16
assert (T[0] - X[0]) * (D[0] - X[0]) + (T[1] - X[1]) * (D[1] - X[1]) == 0
assert xd2 / d2(D, T) == d2(A, C) / ad2 and d2(T, X) / d2(D, T) == d2(C, D) / ad2
assert xd2 > d2(T, X)                 # XD is the long leg
assert T[1] < 6 - F(6, 8) * T[0]      # T is inside the triangle
assert isclose(sqrt(xd2), 4 * 6 / (2 * sqrt(10))) and isclose(sqrt(xd2), 6 * sqrt(10) / 5)

# solution 2: every line of the proof
P, M = (F(0), F(2)), ((X[0] + D[0]) / 2, (X[1] + D[1]) / 2)
assert M == (F(7, 5), F(9, 5)) and d2(A, P) == 16
assert (O[0] - M[0]) * (D[0] - A[0]) + (O[1] - M[1]) * (D[1] - A[1]) == 0
assert ax2 * ad2 == d2(A, P) ** 2
assert isclose(sqrt(ax2), sqrt(d2(A, M)) - sqrt(d2(M, D)))
assert isclose(sqrt(ad2), sqrt(d2(A, M)) + sqrt(d2(M, D)))
assert d2(A, M) == d2(A, O) - d2(O, M) and d2(M, D) == r * r - d2(O, M)
assert d2(A, O) - r * r == d2(A, P) and d2(A, O) == 20

# variant
r, A, D, O, X, ad2, ax2, xd2 = solve(12, 35)
assert (r, ad2, ax2, xd2) == (5, 169, F(49, 13) ** 2, F(120, 13) ** 2)
assert 12 + 35 == 47 and 47 - 2 * r == 37
assert X == (F(245, 169), F(1440, 169))

# bank + files
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    assert '"c1-574"' in bank.read_text()
n = json.load(open(HERE / "narration.json"))
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60
assert max(map(len, lines)) <= 102, max(lines, key=len)
meta = json.load(open(ROOT / "videos" / HERE.name / "meta.json"))
assert len(meta["title"]) <= 60
print("all checks pass:", len(lines), "lines, longest", max(map(len, lines)), "| title", len(meta["title"]))
