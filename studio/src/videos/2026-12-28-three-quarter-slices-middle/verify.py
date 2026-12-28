"""Verify amc_practice_amc10_geometry_template:c1-246 (three 1:3 cevians, middle triangle).

Triangle ABC, area 65. BD:DC = CE:EA = AF:FB = 1:3. Answer: 20 (choice C, correct_index 2).
Run: python3 verify.py
"""
import json
import math
import random
import re
from fractions import Fraction as Fr
from pathlib import Path

CHOICES = [13, 15, 20, 25, 26]
CORRECT_INDEX = 2
HERE = Path(__file__).resolve().parent


def lerp(P, Q, t):
    return (P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t)


def cross(P1, P2, P3, P4):
    """Intersection of line P1P2 with line P3P4; returns (point, t along P1P2)."""
    x1, y1 = P1; x2, y2 = P2; x3, y3 = P3; x4, y4 = P4
    den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    t = Fr((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den
    return lerp(P1, P2, t), t


def area(*pts):
    s = 0
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        s += x1 * y2 - x2 * y1
    return Fr(abs(s)) / 2


def setup(A, B, C, k):
    """k = BD/BC = CE/CA = AF/AB."""
    D, E, F = lerp(B, C, k), lerp(C, A, k), lerp(A, B, k)
    P, tP = cross(A, D, B, E)
    Q, tQ = cross(B, E, C, F)
    R, tR = cross(C, F, A, D)
    return dict(A=A, B=B, C=C, D=D, E=E, F=F, P=P, Q=Q, R=R, tP=tP, tQ=tQ, tR=tR)


def share(A, B, C, k):
    s = setup(A, B, C, k)
    return area(s["P"], s["Q"], s["R"]) / area(A, B, C)


# ---- 1. Main answer on random triangles (shape doesn't matter), exact ------
q = Fr(1, 4)
rng = random.Random(7)
for _ in range(300):
    pts = [(Fr(rng.randint(-50, 50)), Fr(rng.randint(-50, 50))) for _ in range(3)]
    if area(*pts):
        assert share(*pts, q) == Fr(4, 13)
        assert share(*pts, Fr(1, 5)) == Fr(3, 7)
assert Fr(4, 13) * 65 == 20 == CHOICES[CORRECT_INDEX]

# ---- 2. Screen figure (brief.md) and Solution 1 ----------------------------
A, B, C = (520, 120), (180, 740), (1020, 740)
s = setup(A, B, C, q)
assert s["D"] == (390, 740) and s["E"] == (895, 585) and s["F"] == (435, 275)
T = area(A, B, C)
sc = lambda *p: area(*p) / T * 65
D, E, F, P, Q, R = (s[k] for k in "DEFPQR")
assert s["tP"] == s["tQ"] == s["tR"] == Fr(12, 13)      # 12 : 1 on AD, BE, CF
for wB, wC, wA in [(9, 3, 1)]:                          # weights for AD
    assert wB == 3 * wC and wC == 3 * wA and wB + wC == 12 and wA + wB + wC == 13
wB, wA, wC = 1, 3, 9                                    # weights for BE
assert wA == 3 * wB and wC == 3 * wA and wA + wC == 12
wC, wB, wA = 1, 3, 9                                    # weights for CF
assert wB == 3 * wC and wA == 3 * wB and wA + wB == 12
assert sc(A, B, D) == sc(B, C, E) == sc(C, A, F) == Fr(65, 4)   # "slices a quarter off"
assert sc(A, B, P) == sc(B, C, Q) == sc(C, A, R) == 15 == Fr(12, 13) * Fr(65, 4)
assert sc(P, Q, R) == 65 - 3 * 15 == 20                 # so the four pieces tile ABC


def angle(u, v, w):
    a = math.atan2(u[1] - v[1], u[0] - v[0]) - math.atan2(w[1] - v[1], w[0] - v[0])
    a = abs(math.degrees(a)) % 360
    return min(a, 360 - a)


# nothing looks special: no angle within 5 degrees of 90 at any corner, foot or crossing
for v in [(B, A, C), (A, B, C), (A, C, B), (A, D, C), (B, E, C), (C, F, A), (Q, P, R), (P, Q, R), (P, R, Q)]:
    assert abs(angle(*v) - 90) > 5, v

# ---- 3. Solution 2: the 13 x 13 grid triangle --------------------------------
g = setup((0, 13), (0, 0), (13, 0), q)
assert g["D"] == (Fr(13, 4), 0) and g["E"] == (Fr(39, 4), Fr(13, 4)) and g["F"] == (0, Fr(39, 4))
walks = {
    "AD": [(0 + i, 13 - 4 * i) for i in (1, 2, 3)],
    "BE": [(3 * i, i) for i in (1, 2, 3)],
    "CF": [(13 - 4 * i, 3 * i) for i in (1, 2, 3)],
}
assert walks["AD"] == [(1, 9), (2, 5), (3, 1)]
assert walks["BE"] == [(3, 1), (6, 2), (9, 3)]
assert walks["CF"] == [(9, 3), (5, 6), (1, 9)]
for name, dots in walks.items():                         # the walks stay on the segments
    for d in dots:
        assert area(g[name[0]], g[name[1]], d) == 0
        assert min(g[name[0]][0], g[name[1]][0]) <= d[0] <= max(g[name[0]][0], g[name[1]][0])
flat = [d for w in walks.values() for d in w]
assert {d for d in flat if flat.count(d) == 2} == {(3, 1), (9, 3), (1, 9)}
assert (g["P"], g["Q"], g["R"]) == ((3, 1), (9, 3), (1, 9))
assert (9 - 1) * (9 - 1) == 64
cuts = area(g["R"], (1, 1), g["P"]), area(g["P"], (9, 1), g["Q"]), area(g["Q"], (9, 9), g["R"])
assert cuts == (8, 6, 24) and 64 - sum(cuts) == 26 == area(g["P"], g["Q"], g["R"])
assert area(g["A"], g["B"], g["C"]) == Fr(169, 2)
assert Fr(26) / Fr(169, 2) == Fr(52, 169) == Fr(4, 13)

# ---- 4. Wrong choices --------------------------------------------------------
assert sc(A, B, P) == 15 == CHOICES[1]                   # B: one outside triangle
assert area(g["P"], g["Q"], g["R"]) == 26 == CHOICES[4]  # E: grid area not scaled
assert 1 + 3 + 9 == 13 == CHOICES[0]                     # A: total seesaw weight
assert 65 - CHOICES[3] == 40 and 3 * 15 == 45            # D: outside would total 40

# ---- 5. Variant: area 105, every ratio 1:4 -> 45 -----------------------------
vA, vB, vC = (820, 130), (200, 740), (1060, 740)
v = setup(vA, vB, vC, Fr(1, 5))
vs = lambda *p: area(*p) / area(vA, vB, vC) * 105
assert 16 == 4 * 4 and 16 + 4 == 20 and v["tP"] == Fr(20, 21)
assert vs(vA, vB, v["D"]) == 21
assert vs(vA, vB, v["P"]) == vs(vB, vC, v["Q"]) == vs(vC, vA, v["R"]) == 20
assert vs(v["P"], v["Q"], v["R"]) == 105 - 3 * 20 == 45

# ---- 6. Script limits ----------------------------------------------------------
lines = [l for sc_ in json.loads((HERE / "narration.json").read_text())["scenes"] for l in sc_["lines"]]
assert len(lines) <= 58
for l in lines:
    assert len(re.sub(r"<[^>]+> ?", "", l)) <= 96, (len(l), l)

fmt = lambda d: {k: tuple(round(float(c), 1) for c in d[k]) for k in "DEFPQR"}
print("figure", fmt(s)); print("variant", fmt(v))
print(f"all checks passed: answer 20 (C); variant 45; {len(lines)} lines")
