"""Verify 2026-12-28-corner-to-midpoint-double-layer (amc_practice_amc10_geometry_template:c5-057).

Square ABCD side 12, y up, A=(0,0) B=(12,0) C=(12,12) D=(0,12). M=(6,12) is the midpoint of CD. Fold A onto M.
Area that is two layers thick? Choices 45, 51, 105/2, 54, 72; correct_index 2 -> 105/2.
"""
from fractions import Fraction as F
import json
from pathlib import Path

CHOICES = [F(45), F(51), F(105, 2), F(54), F(72)]
CORRECT_INDEX = 2
H = F(1, 2)


def area(pts):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1]))) / F(2)


def dist2(a, b):
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2


def solve(w, h, d):
    """Exact fold of a w x h sheet: A=(0,0) onto M=(d,h). Every length comes from coordinates."""
    w, h, d = F(w), F(h), F(d)
    c, n = (d * d + h * h) / 2, d * d + h * h          # crease: d x + h y = c
    A, B, C, D, M = (F(0), F(0)), (w, F(0)), (w, h), (F(0), h), (d, h)
    P, Q = (F(0), c / h), (w, (c - d * w) / h)
    k = (d * w - c) / n
    K = (w - 2 * k * d, -2 * k * h)                    # image of B
    R = (w, h + (w - d) / (K[0] - d) * (K[1] - h))     # MK meets x = w
    for X in (P, Q):
        assert dist2(X, A) == dist2(X, M)
    assert dist2(M, K) == w * w and dist2(K, Q) == Q[1] ** 2 and 0 < Q[1] and K[0] > w
    assert (P[0] - M[0]) * (K[0] - M[0]) + (P[1] - M[1]) * (K[1] - M[1]) == 0   # square corner at M
    assert (M[0] - K[0]) * (Q[0] - K[0]) + (M[1] - K[1]) * (Q[1] - K[1]) == 0   # square corner at K
    return dict(AP=P[1], BQ=Q[1], P=P, Q=Q, K=K, R=R, PD=h - P[1], CR=h - R[1],
                flap=area([A, B, Q, P]), over=area([R, K, Q]), double=area([P, M, R, Q]),
                pdm=area([P, D, M]), mcr=area([M, C, R]))


def brute(w, h, d, n=600):
    """Grid count: a spot is doubled when it stayed on the sheet AND the flap covers it."""
    c, m, cnt = (d * d + h * h) / 2, d * d + h * h, 0
    for i in range(n):
        x = (i + .5) * w / n
        for j in range(n):
            y = (j + .5) * h / n
            if d * x + h * y < c:
                continue
            k = (d * x + h * y - c) / m
            cnt += 0 <= x - 2 * k * d <= w and 0 <= y - 2 * k * h <= h
    return cnt * w * h / n / n


# ---------- main ----------
r = solve(12, 12, 6)
assert r["double"] == F(105, 2) == CHOICES[CORRECT_INDEX] and CHOICES.count(F(105, 2)) == 1
assert abs(brute(12, 12, 6) - 52.5) < 0.2
# solution 1
x, y = r["AP"], r["BQ"]
assert x == 7 + H and y == 1 + H
assert x ** 2 == (12 - x) ** 2 + 6 ** 2 and 144 + 36 == 180 == 24 * x
assert 12 ** 2 + y ** 2 == 6 ** 2 + (12 - y) ** 2 and 24 * y == 36
assert x + y == 9 and F(9, 2) * 12 == 54 == r["flap"]
assert r["PD"] == 4 + H and (4 + H) ** 2 + 6 ** 2 == (7 + H) ** 2
assert [3 * F(3, 2), 4 * F(3, 2), 5 * F(3, 2)] == [4 + H, 6, 7 + H]       # 3-4-5 times one and a half
assert 6 == 3 * 2 and r["CR"] == 8 == 4 * 2 and dist2((6, 12), r["R"]) == 10 ** 2 == (5 * 2) ** 2
assert 12 - 10 == 2 and dist2(r["R"], r["K"]) == 2 ** 2
assert 2 * (1 + H) / 2 == 1 + H == r["over"] and 54 - (1 + H) == 52 + H == F(105, 2)
# solution 2
assert (F(6, 2), F(12, 2)) == (3, 6)
assert 1 * 2 + 2 * -1 == 0                               # (1,2) quarter turn -> (2,-1)
assert 6 + F(3, 2) == x and 6 - F(9, 2) == y and 3 + 9 == 12
assert (F(6), 12 - x) == (4 * F(3, 2), 3 * F(3, 2))      # P to M: 4 right, 3 up, one and a half times
assert 4 * 3 + 3 * -4 == 0 and 6 == 3 * 2 and r["CR"] == 4 * 2
assert r["pdm"] == 6 * (4 + H) / 2 == 13 + H and r["mcr"] == F(6 * 8, 2) == 24
assert 144 - 54 - (13 + H) - 24 == 52 + H
# traps
assert r["flap"] == 54                                   # whole flap
assert 54 - 2 * r["over"] == 54 - 3 == 51                # overhang taken away twice
assert F(144, 2) == 72 and 6 * 6 + 12 * 6 > 90           # half; center (6,6) isn't on 6x + 12y = 90
assert 12 * (7 + H) / 2 == 45                            # flap if the crease ran from P to B

# ---------- variant: 24 wide, 36 tall, M the midpoint of CD ----------
v = solve(24, 36, 12)
assert (v["AP"], v["BQ"]) == (20, 12)
assert 20 ** 2 == 16 ** 2 + 12 ** 2 and 24 ** 2 + 12 ** 2 == 12 ** 2 + 24 ** 2
assert F(20 + 12, 2) * 24 == 384 == v["flap"]
assert v["PD"] == 16 and 12 == 16 * F(3, 4) and v["CR"] == 9 == 12 * F(3, 4) and 20 * F(3, 4) == 15
assert dist2((12, 36), v["R"]) == 15 ** 2 and 24 - 15 == 9 and dist2(v["R"], v["K"]) == 9 ** 2
assert F(9 * 12, 2) == 54 == v["over"] and 384 - 54 == 330 == v["double"]
assert abs(brute(24, 36, 12) - 330) < 1.5

# ---------- script limits ----------
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 58 and all(t in lines for t in n["captions"])
if __name__ == "__main__":
    print("main", r, "\nvariant", v, "\nlines", len(lines), "\nALL OK")
