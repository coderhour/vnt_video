"""Verification for 2026-12-15-closest-corner.

Question amc_practice_amc10_geometry_template:c2-045: triangle ABC, AB=13, BC=14, CA=15.
Random point P inside. P(P closer to A than to B, and closer to A than to C)?
Choices: 1/4, 21/64, 1/3, 7/20, 25/64; correct_index 1 (21/64).
Run: python3 verify.py  (asserts everything said or shown in the video)
"""
from fractions import Fraction as F
import math

CHOICES = [F(1, 4), F(21, 64), F(1, 3), F(7, 20), F(25, 64)]
CORRECT_INDEX = 1


def area(*p):
    s = 0
    for i in range(len(p)):
        x1, y1 = p[i]
        x2, y2 = p[(i + 1) % len(p)]
        s += x1 * y2 - x2 * y1
    return abs(F(s)) / 2


def d2(P, Q):
    return (P[0] - Q[0]) ** 2 + (P[1] - Q[1]) ** 2


def mid(P, Q):
    return ((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2)


def brute(A, B, C, n=500):
    """Grid over the triangle (barycentric midpoints): fraction of points nearest A / B / C."""
    cnt = {"A": 0, "B": 0, "C": 0}
    tot = 0
    for i in range(n):
        for j in range(n - i):
            for (u, v) in (((i + 1 / 3) / n, (j + 1 / 3) / n), ((i + 2 / 3) / n, (j + 2 / 3) / n)):
                if u + v >= 1:
                    continue
                x = float(A[0]) + u * float(B[0] - A[0]) + v * float(C[0] - A[0])
                y = float(A[1]) + u * float(B[1] - A[1]) + v * float(C[1] - A[1])
                da = (x - float(A[0])) ** 2 + (y - float(A[1])) ** 2
                db = (x - float(B[0])) ** 2 + (y - float(B[1])) ** 2
                dc = (x - float(C[0])) ** 2 + (y - float(C[1])) ** 2
                tot += 1
                if da < db and da < dc:
                    cnt["A"] += 1
                elif db < da and db < dc:
                    cnt["B"] += 1
                else:
                    cnt["C"] += 1
    return {k: v / tot for k, v in cnt.items()}


def solve(A, B, C):
    """Both kid solutions for B=(0,0), C=(c,0), A=(p,h). Returns dict of every number used."""
    c = C[0]
    p, h = A
    T = area(A, B, C)
    # O on x = c/2 with OB = OA:  (c/2)^2 + y^2 = (c/2 - p)^2 + (h - y)^2
    x0 = F(c, 2)
    y = (h * h + (x0 - p) ** 2 - x0 * x0) / (2 * h)
    O = (x0, y)
    assert d2(O, A) == d2(O, B) == d2(O, C)
    M, N = mid(A, B), mid(A, C)
    # bisector of AB passes through M and O, perpendicular to AB (likewise AC)
    assert (O[0] - M[0]) * (B[0] - A[0]) + (O[1] - M[1]) * (B[1] - A[1]) == 0
    assert (O[0] - N[0]) * (C[0] - A[0]) + (O[1] - N[1]) * (C[1] - A[1]) == 0
    # O strictly inside (acute triangle)
    assert 0 < y < h * (x0 / p if x0 <= p else (c - x0) / (c - p))
    region = area(A, M, O, N)
    # Solution 1: midline triangle + sliver
    assert M[1] == N[1] == F(h, 2)
    MN = N[0] - M[0]
    assert MN == F(c, 2)
    amn = F(1, 2) * MN * F(h, 2)
    assert amn == T / 4
    sliver_h = F(h, 2) - y
    sliver = F(1, 2) * MN * sliver_h
    assert sliver == area(M, O, N)
    assert amn + sliver == region
    # Solution 2: halving trick
    obc = F(1, 2) * c * y
    assert obc == area(O, B, C)
    assert area(O, A, M) == area(O, A, B) / 2 and area(O, A, N) == area(O, A, C) / 2
    assert (T - obc) / 2 == region
    return dict(T=T, O=O, M=M, N=N, y=y, amn=amn, sliver_h=sliver_h, sliver=sliver,
                obc=obc, region=region, prob=region / T,
                cellB=(T - area(O, A, C)) / 2, cellC=(T - area(O, A, B)) / 2)


# ---------------- main question ----------------
B, C, A = (F(0), F(0)), (F(14), F(0)), (F(5), F(12))
assert d2(A, B) == 13 ** 2 and d2(B, C) == 14 ** 2 and d2(A, C) == 15 ** 2
# height 12 splits it into 5-12-13 and 9-12-15
assert 5 ** 2 + 12 ** 2 == 13 ** 2 and 9 ** 2 + 12 ** 2 == 15 ** 2 and 5 + 9 == 14
# acute: every angle < 90
assert 13 ** 2 + 14 ** 2 > 15 ** 2 and 13 ** 2 + 15 ** 2 > 14 ** 2 and 14 ** 2 + 15 ** 2 > 13 ** 2

r = solve(A, B, C)
assert r["T"] == 84
assert r["M"] == (F(5, 2), 6) and r["N"] == (F(19, 2), 6)
assert r["amn"] == 21
# O's height: 49 + y^2 = 4 + (12 - y)^2 = 148 - 24y + y^2  ->  24y = 99
assert 7 ** 2 == 49 and 2 ** 2 + 12 ** 2 == 148 and 148 - 49 == 99
assert r["y"] == F(33, 8) == F(99, 24)
assert r["sliver_h"] == F(15, 8)
assert r["sliver"] == F(105, 16)
assert r["amn"] / 84 == F(16, 64) and r["sliver"] / 84 == F(5, 64)
assert r["region"] == F(441, 16)
assert r["prob"] == F(21, 64)
assert CHOICES.index(r["prob"]) == CORRECT_INDEX
# Solution 2 numbers
assert r["obc"] == F(231, 8)
assert 84 - F(231, 8) == F(441, 8) and F(441, 8) / 2 == F(441, 16)
# circumradius (bank explanation) and distances to AB, AC
R2 = d2(r["O"], A)
assert R2 == F(65, 8) ** 2
assert d2(r["O"], r["M"]) == F(39, 8) ** 2 and d2(r["O"], r["N"]) == F(25, 8) ** 2

# hook: less than one third, by a hair (21/64 vs 21.33/64)
assert F(21, 64) < F(1, 3) and F(1, 3) - F(21, 64) == F(1, 192)

# brute force
bf = brute(A, B, C)
print("brute force main:", bf, "exact A:", float(r["prob"]))
assert abs(bf["A"] - float(r["prob"])) < 2e-3

# trap facts
cellA, cellB, cellC = r["region"], r["cellB"], r["cellC"]
assert cellA + cellB + cellC == 84
assert cellB > cellA > cellC                       # "B's region is the biggest, C's the smallest"
assert abs(bf["B"] - float(cellB / 84)) < 2e-3 and abs(bf["C"] - float(cellC / 84)) < 2e-3
assert F(7, 20) * 84 == F(147, 5) and F(147, 5) > 29        # 29.4
assert F(25, 64) * 84 == F(525, 16) and F(525, 16) > 29     # 32.8125
assert r["region"] < 28                                      # 27.5625
assert F(7, 20) > F(21, 64) and F(25, 64) > F(21, 64)
# 1/4 = midline triangle alone; 1/3 = equal shares
assert r["amn"] / 84 == F(1, 4)

# ---------------- variant: AB=13, BC=21, CA=20 ----------------
Bv, Cv, Av = (F(0), F(0)), (F(21), F(0)), (F(5), F(12))
assert d2(Av, Bv) == 13 ** 2 and d2(Bv, Cv) == 21 ** 2 and d2(Av, Cv) == 20 ** 2
assert 16 ** 2 + 12 ** 2 == 20 ** 2 and 5 + 16 == 21
assert 13 ** 2 + 20 ** 2 > 21 ** 2 and 13 ** 2 + 21 ** 2 > 20 ** 2 and 20 ** 2 + 21 ** 2 > 13 ** 2
rv = solve(Av, Bv, Cv)
assert rv["T"] == 126
assert rv["O"] == (F(21, 2), F(8, 3))
# (21/2)^2 + y^2 = (11/2)^2 + (12 - y)^2:  441/4 - 121/4 = 80;  80 = 144 - 24y -> y = 64/24
assert F(441, 4) - F(121, 4) == 80 and F(144 - 80, 24) == F(8, 3)
assert rv["obc"] == 28
assert (126 - 28) / F(2) == 49 == rv["region"]
assert rv["prob"] == F(49, 126) == F(7, 18)
assert rv["prob"] not in CHOICES
bfv = brute(Av, Bv, Cv)
print("brute force variant:", bfv, "exact A:", float(rv["prob"]))
assert abs(bfv["A"] - float(rv["prob"])) < 2e-3

print("all checks pass: answer 21/64 (choice B), variant 7/18")
