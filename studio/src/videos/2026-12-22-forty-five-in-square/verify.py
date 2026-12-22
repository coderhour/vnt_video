"""Checks for 2026-12-22-forty-five-in-square (amc_practice_amc10_geometry_template:c1-010).

Square ABCD, side 12, A=(0,0) B=(12,0) C=(12,12) D=(0,12) (maths coords, y up).
E on BC with BE = 4 -> E=(12,4). F on CD with angle EAF = 45 deg. Area of AEF? Answer 60 (choice C).
"""
import json
import math
from fractions import Fraction as Fr
from pathlib import Path


def angle(o, p, q):
    a = (p[0] - o[0], p[1] - o[1])
    b = (q[0] - o[0], q[1] - o[1])
    return math.degrees(math.acos((a[0] * b[0] + a[1] * b[1]) / math.hypot(*a) / math.hypot(*b)))


def area(*pts):
    s = 0
    for i in range(len(pts)):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % len(pts)]
        s += x1 * y2 - x2 * y1
    return abs(Fr(s)) / 2


def solve(s, b):
    """Return DF for square side s, BE=b, angle EAF=45 (bisection on F along CD)."""
    A, E = (0, 0), (s, b)
    lo, hi = 0.0, float(s)  # x of F; angle EAF decreases as F moves from D toward C
    for _ in range(200):
        mid = (lo + hi) / 2
        if angle(A, E, (mid, s)) > 45:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


# ---- the question -------------------------------------------------------
A, B, C, D, E = (0, 0), (12, 0), (12, 12), (0, 12), (12, 4)
x = solve(12, 4)
assert abs(x - 6) < 1e-9, x
F = (6, 12)
assert abs(angle(A, E, F) - 45) < 1e-9
ans = area(A, E, F)
assert ans == 60
choices = [48, 56, 60, 64, 72]
assert choices.index(ans) == 2  # bank correct_index

# brute force: scan F along CD in 1/1000 steps, only DF=6 gives 45 deg
hits = [k / 1000 for k in range(0, 12001) if abs(angle(A, E, (k / 1000, 12)) - 45) < 1e-6]
assert hits == [6.0], hits

# ---- solution 1: grid quarter turn ---------------------------------------
P = (3, 1)                     # AE = 4 * (3,1)
assert (E[0], E[1]) == (4 * P[0], 4 * P[1])
Q = (P[0] - 1, P[1] + 3)       # turn (3,1) a quarter turn left: (-1,3)
assert Q == (2, 4)
assert (P[0] * (-1) + P[1] * 3) == 0                      # right angle at P
assert 3 ** 2 + 1 ** 2 == 1 ** 2 + 3 ** 2                 # equal legs AP = PQ
assert abs(angle(A, P, Q) - 45) < 1e-9
# AQ: 2 up for every 1 right; climbing 12 -> 6 right
assert Fr(12, 1) / Fr(Q[1], Q[0]) == 6
# corner subtraction
corners = [Fr(1, 2) * 12 * 4, Fr(1, 2) * 12 * 6, Fr(1, 2) * 8 * 6]
assert corners == [24, 36, 24]
assert 144 - sum(corners) == 60

# ---- solution 2: rotate ABE a quarter turn about A ------------------------
G = (-E[1], E[0])              # rotate (12,4) by +90 deg -> (-4,12): on line CD, 4 past D
assert G == (-4, 12)
assert abs(angle(A, D, G) - angle(A, B, E)) < 1e-9
assert abs(angle(A, G, F) - 45) < 1e-9
assert math.dist(A, E) == math.dist(A, G)
EF, GF = math.dist(E, F), math.dist(G, F)
assert abs(EF - GF) < 1e-12 and abs(EF - 10) < 1e-12
# Pythagoras: 8^2 + (12-x)^2 = (4+x)^2  ->  208 - 24x = 16 + 8x  ->  32x = 192
for xx in range(0, 13):
    lhs, rhs = 64 + (12 - xx) ** 2, (4 + xx) ** 2
    assert (lhs == rhs) == (xx == 6)
assert 64 + 144 == 208 and 208 - 16 == 192 and 192 / 32 == 6
assert area(A, G, F) == 60 == Fr(1, 2) * 10 * 12

# ---- traps: area as a function of DF = x is 72 - 2x ------------------------
for k in range(0, 13):
    Fk = (k, 12)
    assert area(A, E, Fk) == 144 - 24 - 6 * k - 4 * (12 - k) == 72 - 2 * k
trap_x = {48: 12, 56: 8, 60: 6, 64: 4, 72: 0}
for v, k in trap_x.items():
    assert 72 - 2 * k == v
assert round(angle(A, E, (4, 12))) == 53      # D: copy BE=4 onto DF -> about 53 deg
assert abs(angle(A, B, C) - 45) < 1e-9        # A: F at C = diagonal, 45 with AB ...
assert round(angle(A, E, C), 1) == 26.6       # ... but only 26.6 with AE
assert round(angle(A, E, D), 1) == 71.6       # E: F at D, half the square, far too wide
assert area(A, E, D) == 72 == 144 / 2
assert 12 - 4 == 8                            # B: DF = EC = 8

# ---- variant: side 20, BE = 5 ---------------------------------------------
s, b = 20, 5
xv = solve(s, b)
assert abs(xv - 12) < 1e-9
Ev, Fv = (20, 5), (12, 20)
assert abs(angle(A, Ev, Fv) - 45) < 1e-9
assert area(A, Ev, Fv) == 170
Pv = (4, 1); Qv = (Pv[0] - 1, Pv[1] + 4)
assert Qv == (3, 5) and abs(angle(A, Pv, Qv) - 45) < 1e-9
assert Fr(20, 5) * 3 == 12
assert 5 + 12 == 17 and 15 ** 2 + 8 ** 2 == 17 ** 2
assert Fr(1, 2) * 17 * 20 == 170
assert 400 - 50 - 120 - 60 == 170               # corner check
# general formula DF = s(s-b)/(s+b)
assert Fr(s * (s - b), s + b) == 12 and Fr(12 * 8, 16) == 6
assert 170 not in choices

# ---- builder figure coordinates (screen px, y down) -----------------------
U, OX, OY = 52, 320, 780
scr = lambda p: (OX + U * p[0], OY - U * p[1])
pts = {"A": A, "B": B, "C": C, "D": D, "E": E, "F": F, "G": G, "P": P, "Q": Q}
S = {k: scr(v) for k, v in pts.items()}
assert S == {"A": (320, 780), "B": (944, 780), "C": (944, 156), "D": (320, 156), "E": (944, 572),
             "F": (632, 156), "G": (112, 156), "P": (476, 728), "Q": (424, 572)}, S
assert all(0 < v[0] < 1000 and 100 < v[1] < 860 for v in S.values())
# EF is not perpendicular to AE (figure doesn't hint a fake right angle)
assert abs(angle(E, A, F) - 90) > 5 and abs(angle(F, A, E) - 90) > 5
assert round(angle(E, A, F)) == 72 and round(angle(F, A, E)) == 63  # angles at E and F of AEF

# ---- narration: line count, caption length -------------------------------
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for sc in n["scenes"] for l in sc["lines"]]
assert len(lines) <= 60, len(lines)
caps = n.get("captions", {})
for l in lines:
    assert len(caps.get(l, l)) <= 100, (len(caps.get(l, l)), l)
for k in caps:
    assert k in lines, k
print(f"all checks pass: answer 60 (C), variant 170, {len(lines)} lines")
