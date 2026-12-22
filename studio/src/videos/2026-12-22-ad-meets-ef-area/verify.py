"""Verify every number in 2026-12-22-ad-meets-ef-area.

Question amc_practice_amc10_mock_test_template:c2-118:
Triangle ABC, D on BC with BD:DC = 1:2, F on AB with AF:FB = 1:2, E on AC with AE:EC = 3:1.
AD and EF meet at P. [PDCE] / [ABC] = ?
Choices 25/78, 13/33, 5/12, 61/132, 37/60; correct_index 3 -> 61/132.
"""
from fractions import Fraction as Fr
import random, math

choices = [Fr(25, 78), Fr(13, 33), Fr(5, 12), Fr(61, 132), Fr(37, 60)]


def area(*pts):
    s = 0
    for i in range(len(pts)):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % len(pts)]
        s += x1 * y2 - x2 * y1
    return abs(Fr(s)) / 2


def lerp(p, q, t):
    return (p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1]))


def meet(p1, p2, p3, p4):
    """intersection of segments p1p2 and p3p4 -> (point, s along p1p2, u along p3p4)"""
    d1 = (p2[0] - p1[0], p2[1] - p1[1])
    d2 = (p4[0] - p3[0], p4[1] - p3[1])
    den = d1[0] * d2[1] - d1[1] * d2[0]
    rx, ry = p3[0] - p1[0], p3[1] - p1[1]
    s = Fr(rx * d2[1] - ry * d2[0]) / den
    u = Fr(rx * d1[1] - ry * d1[0]) / den
    return lerp(p1, p2, s), s, u


def solve(A, B, C, bd, af, ae):
    """bd = BD/BC, af = AF/AB, ae = AE/AC. Returns ([PDCE]/[ABC], AP/AD)."""
    D = lerp(B, C, bd)
    F = lerp(A, B, af)
    E = lerp(A, C, ae)
    P, s, u = meet(A, D, F, E)
    assert 0 < s < 1 and 0 < u < 1  # P really is on both segments
    q = area(P, D, C, E)
    # PDCE is a genuine (convex) quadrilateral: its area = [ADC] - [APE]
    assert q == area(A, D, C) - area(A, P, E)
    return q / area(A, B, C), s


# --- brute force on many random triangles (exact fractions) -------------------
random.seed(1)
for _ in range(200):
    while True:
        A, B, C = [(random.randint(-50, 50), random.randint(-50, 50)) for _ in range(3)]
        if area(A, B, C) != 0:
            break
    frac, t = solve(A, B, C, Fr(1, 3), Fr(1, 3), Fr(3, 4))
    assert frac == Fr(61, 132) and t == Fr(9, 22)
assert choices.index(Fr(61, 132)) == 3

# --- solution 1: one area, two ways -------------------------------------------
# tool: [AXY]/[ABC] = (AX/AB)(AY/AC)
AFE = Fr(1, 3) * Fr(3, 4)
assert AFE == Fr(1, 4)
ABD, ADC = Fr(1, 3), Fr(2, 3)
# [AFP] = (1/3) * t * [ABD] = t/9 ; [APE] = t * (3/4) * [ADC] = t/2
assert Fr(1, 3) * ABD == Fr(1, 9)
assert Fr(3, 4) * ADC == Fr(1, 2)
# t/9 + t/2 = 1/4  ->  2t/18 + 9t/18 = 11t/18 = 1/4
assert Fr(1, 9) + Fr(1, 2) == Fr(11, 18)
t = Fr(1, 4) / Fr(11, 18)
assert t == Fr(18, 44) == Fr(9, 22)
# AP : PD = 9 : 13
assert (t / (1 - t)) == Fr(9, 13)
APE = t * Fr(1, 2)
assert APE == Fr(9, 44)
assert ADC - APE == Fr(88, 132) - Fr(27, 132) == Fr(61, 132)
assert Fr(2, 3) == Fr(88, 132) and Fr(9, 44) == Fr(27, 132)
# the piece AFP really is t/9 on a concrete triangle
A, B, C = (0, 12), (0, 0), (12, 0)
D, F, E = lerp(B, C, Fr(1, 3)), lerp(A, B, Fr(1, 3)), lerp(A, C, Fr(3, 4))
P, s, _ = meet(A, D, F, E)
T = area(A, B, C)
assert area(A, F, P) / T == s / 9 and area(A, P, E) / T == s / 2 and area(A, F, E) / T == Fr(1, 4)

# --- solution 2: parallels through F and E (H, G on AD) -----------------------
# BD = 1 unit, DC = 2 units
HF = Fr(1, 3) * 1          # triangle AHF = 1/3 copy of ABD
GE = Fr(3, 4) * 2          # triangle AGE = 3/4 copy of ADC
assert HF == Fr(1, 3) and GE == Fr(3, 2)
assert HF / GE == Fr(2, 9)
AD = 132
assert AD % 3 == 0 and AD % 4 == 0 and AD % 11 == 0
AH, AG = AD // 3, AD * 3 // 4
assert (AH, AG, AG - AH) == (44, 99, 55)
HP, PG = 55 * 2 // 11, 55 * 9 // 11
assert (HP, PG) == (10, 45)
AP = AH + HP
assert AP == 54 and Fr(AP, AD) == Fr(9, 22) and AD - AP == 78
# check H, G, the bowtie ratio and P on the concrete triangle
H = lerp(A, D, Fr(1, 3)); G = lerp(A, D, Fr(3, 4))
assert H[1] == F[1] and G[1] == E[1]                 # HF, GE parallel to BC (horizontal here)
assert abs(F[0] - H[0]) / abs(E[0] - G[0]) == Fr(2, 9)
assert (P[0] - H[0]) / (G[0] - H[0]) == Fr(2, 11)

# --- traps ---------------------------------------------------------------------
# A: t = 9/13 (AP:PD read as AP/AD)
assert ADC - Fr(9, 13) * Fr(3, 4) * ADC == Fr(25, 78) == choices[0]
assert Fr(9, 13) * Fr(1, 2) == Fr(9, 26)
# B: forgets the 3/4 -> cuts away 9/22 * 2/3 = 3/11
assert Fr(9, 22) * ADC == Fr(3, 11)
assert ADC - Fr(3, 11) == Fr(13, 33) == choices[1]
# C: P the midpoint -> [APE] = 1/2 * 3/4 * 2/3 = 1/4
assert Fr(1, 2) * Fr(3, 4) * ADC == Fr(1, 4)
assert ADC - Fr(1, 4) == Fr(5, 12) == choices[2]
# E: AE:EC = 1:3
frac, tE = solve((0, 12), (0, 0), (12, 0), Fr(1, 3), Fr(1, 3), Fr(1, 4))
assert frac == Fr(37, 60) == choices[4] and tE == Fr(3, 10)
assert Fr(2, 3) - Fr(1, 20) == Fr(37, 60)
# the true t is not 1/2 (P is not the midpoint)
assert t != Fr(1, 2) and t < Fr(1, 2)

# --- variant: D midpoint of BC, E midpoint of AC, AF:FB = 1:2 -----------------
random.seed(2)
for _ in range(100):
    while True:
        A2, B2, C2 = [(random.randint(-50, 50), random.randint(-50, 50)) for _ in range(3)]
        if area(A2, B2, C2) != 0:
            break
    vf, vt = solve(A2, B2, C2, Fr(1, 2), Fr(1, 3), Fr(1, 2))
    assert vf == Fr(2, 5) and vt == Fr(2, 5)
assert Fr(1, 3) * Fr(1, 2) == Fr(1, 6)                 # [AFE]
assert Fr(1, 3) * Fr(1, 2) == Fr(1, 6)                 # [AFP] = t * 1/3 * 1/2 = t/6
assert Fr(1, 2) * Fr(1, 2) == Fr(1, 4)                 # [APE] = t * 1/2 * 1/2 = t/4
assert Fr(1, 6) + Fr(1, 4) == Fr(5, 12)
vt = Fr(1, 6) / Fr(5, 12)
assert vt == Fr(2, 5)
assert vt * Fr(1, 4) == Fr(1, 10)
assert Fr(1, 2) - Fr(1, 10) == Fr(2, 5)
assert Fr(2, 5) not in choices

# --- figure coordinates (screen px, y down) -----------------------------------
FA, FB, FC = (720, 140), (160, 760), (1060, 760)
FD = lerp(FB, FC, Fr(1, 3)); FF = lerp(FA, FB, Fr(1, 3)); FE = lerp(FA, FC, Fr(3, 4))
FP, fs, fu = meet(FA, FD, FF, FE)
assert FD == (460, 760) and fs == Fr(9, 22)
assert FE == (975, 605)
FH = lerp(FA, FD, Fr(1, 3)); FG = lerp(FA, FD, Fr(3, 4))
assert FG == (525, 605)
print("figure: D", FD, "F", tuple(map(float, FF)), "E", FE, "P", tuple(round(float(c), 1) for c in FP),
      "H", tuple(round(float(c), 1) for c in FH), "G", FG, "P along FE", float(fu))


def dist(p, q):
    return math.hypot(float(p[0] - q[0]), float(p[1] - q[1]))


# not misleading: scalene, AD not perpendicular to BC, EF not parallel to BC, P visibly off the midpoint
ab, ac, bc = dist(FA, FB), dist(FA, FC), dist(FB, FC)
assert min(abs(ab - ac), abs(ab - bc), abs(ac - bc)) > 60
assert abs(FD[0] - FA[0]) > 100                     # AD clearly slanted, not an altitude
assert FF[1] != FE[1]                               # EF not parallel to BC
mid = lerp(FA, FD, Fr(1, 2))
assert dist(FP, mid) > 50                           # P visibly above the midpoint of AD
# labels H, P, F not on top of each other
assert dist(FH, FP) > 40 and dist(FF, FH) > 80

# --- caption lengths (<= ~100 chars) ------------------------------------------
import json, os
n = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
caps = n.get("captions", {})
lines = [l for sc in n["scenes"] for l in sc["lines"]]
assert len(lines) <= 60, len(lines)
for l in lines:
    c = caps.get(l, l)
    assert len(c) <= 105, (len(c), c)
print("lines:", len(lines))
print("all checks pass")
