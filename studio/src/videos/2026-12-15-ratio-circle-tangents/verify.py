"""Checks for 2026-12-15-ratio-circle-tangents (amc_practice_amc10_geometry_template:c3-004).

A = (-2, 0), B = (7, 0); {P : PA : PB = 1 : 2} is a circle omega; from Q = (1, 8) two tangents
touch omega at S and T. Find ST. Answer 48/5 (choice E, correct_index 4).
"""
from fractions import Fraction as F
from math import hypot, isclose, sqrt, cos, sin, pi, atan2

A, B, Q = (-2, 0), (7, 0), (1, 8)
CHOICES = [F(18, 5), F(24, 5), F(32, 5), F(36, 5), F(48, 5)]
CORRECT_INDEX = 4

# ---- the locus, brute force: scan every rational grid point (step 1/4) for PB = 2 PA exactly ----
pts = []
for i in range(-80, 81):
    for j in range(-40, 41):
        x, y = F(i, 4), F(j, 4)
        pa2 = (x - A[0]) ** 2 + (y - A[1]) ** 2
        pb2 = (x - B[0]) ** 2 + (y - B[1]) ** 2
        if pb2 == 4 * pa2:
            pts.append((x, y))
assert len(pts) >= 4
for x, y in pts:  # every one sits on (x+5)^2 + y^2 = 36
    assert (x + 5) ** 2 + y ** 2 == 36
assert (F(1), F(0)) in pts and (F(-11), F(0)) in pts  # the two x-axis points (Solution 2)

# and the reverse: every point of (x+5)^2 + y^2 = 36 has PB = 2 PA
for k in range(3600):
    t = 2 * pi * k / 3600
    x, y = -5 + 6 * cos(t), 6 * sin(t)
    assert isclose(hypot(x - 7, y), 2 * hypot(x + 2, y), rel_tol=1e-12)

# Solution 1 algebra: 4((x+2)^2+y^2) - ((x-7)^2+y^2) = 3x^2 + 30x + 3y^2 - 33 for all x, y
for x in range(-5, 6):
    for y in range(-5, 6):
        lhs = 4 * ((x + 2) ** 2 + y ** 2) - ((x - 7) ** 2 + y ** 2)
        assert lhs == 3 * x * x + 30 * x + 3 * y * y - 33
        assert x * x + 10 * x + y * y - 11 == (x + 5) ** 2 + y ** 2 - 36
C, R = (-5, 0), 6

# Solution 2: points on line AB. Between: AB = 9 split 3 : 6 -> x = 1. Outside past A: PA = 9, PB = 18 -> x = -11.
assert B[0] - A[0] == 9
assert (1 - A[0], B[0] - 1) == (3, 6)
assert (A[0] - (-11), B[0] - (-11)) == (9, 18)
assert ((-11 + 1) // 2, (1 - (-11)) // 2) == (C[0], R)

# ---- tangents from Q, numerically: points X on omega with CX . XQ = 0 ----
CQ = hypot(Q[0] - C[0], Q[1] - C[1])
assert (Q[0] - C[0], Q[1] - C[1]) == (6, 8) and CQ == 10
QS = sqrt(CQ ** 2 - R ** 2)
assert QS == 8

def g(t):
    x, y = C[0] + R * cos(t), C[1] + R * sin(t)
    return (x - C[0]) * (Q[0] - x) + (y - C[1]) * (Q[1] - y)

roots, N = [], 200000
for k in range(N):
    t0, t1 = 2 * pi * k / N, 2 * pi * (k + 1) / N
    if g(t0) == 0 or g(t0) * g(t1) < 0:
        lo, hi = t0, t1
        for _ in range(80):
            mid = (lo + hi) / 2
            if g(lo) * g(mid) <= 0:
                hi = mid
            else:
                lo = mid
        roots.append((C[0] + R * cos(lo), C[1] + R * sin(lo)))
assert len(roots) == 2, roots
S_num, T_num = sorted(roots, key=lambda p: -p[0])
assert isclose(S_num[0], 1, abs_tol=1e-9) and isclose(S_num[1], 0, abs_tol=1e-9)  # S = (1, 0): x = 1 is a tangent
T = (F(-167, 25), F(144, 25))
assert isclose(T_num[0], float(T[0]), abs_tol=1e-9) and isclose(T_num[1], float(T[1]), abs_tol=1e-9)
assert (T[0] + 5) ** 2 + T[1] ** 2 == 36
assert (T[0] - 1) ** 2 + (T[1] - 8) ** 2 == 64  # QT = 8
ST_num = hypot(S_num[0] - T_num[0], S_num[1] - T_num[1])
S = (F(1), F(0))
ST2 = (S[0] - T[0]) ** 2 + (S[1] - T[1]) ** 2
assert ST2 == F(48, 5) ** 2
assert isclose(ST_num, 48 / 5, rel_tol=1e-9)

# Area two ways (Solution 1): 1/2*6*8 = 24 = 1/2*10*h -> h = 24/5, ST = 2h
h = F(6 * 8, 10)
assert F(1, 2) * 6 * 8 == 24 and F(1, 2) * 10 * h == 24 and h == F(24, 5)
assert 2 * h == F(48, 5)
answer = 2 * h
assert CHOICES.index(answer) == CORRECT_INDEX

# Similar triangles (Solution 2): h/6 = 8/10; CM = 6^2/10, MQ = 8^2/10
CM, MQ = F(36, 10), F(64, 10)
assert h / 6 == F(8, 10) and CM + MQ == 10 and CM * MQ == h * h
M = (F(-5) + CM * F(3, 5), CM * F(4, 5))
assert M == (F(-71, 25), F(72, 25)) and M == ((S[0] + T[0]) / 2, (S[1] + T[1]) / 2)

# ---- traps: each wrong choice is a real piece of the figure ----
assert CHOICES[0] == CM                 # A 18/5 = CM
assert CHOICES[1] == h                  # B 24/5 = h, forgot to double
assert CHOICES[2] == MQ                 # C 32/5 = MQ
assert CHOICES[3] == 2 * CM             # D 36/5 = CM doubled
assert len(set(CHOICES)) == 5
# sanity: ST shorter than the diameter
assert answer < 2 * R

# ---- figure is honest: nothing coincidental drawn ----
def on_line(P, U, V):
    return (V[0] - U[0]) * (P[1] - U[1]) - (V[1] - U[1]) * (P[0] - U[0]) == 0
assert not on_line((F(-2), F(0)), S, T)       # A is not on ST
assert not on_line((F(7), F(0)), S, T)        # B is not on ST
assert not on_line((F(-2), F(0)), C, Q)       # A not on CQ
assert (-2 + 5) ** 2 + 0 < 36 and (7 + 5) ** 2 > 36  # A inside omega, B outside
assert (1 + 5) ** 2 + 8 ** 2 > 36  # Q outside

# ---- hook: PA : PB = 1 : 2 means P is twice as far from B (the cat) as from A (the owner) ----
assert hypot(1 - 7, 0) == 2 * hypot(1 + 2, 0)

# ---- variant: A = (0, 0), B = (18, 0), PA : PB = 1 : 2, Q = (6, 5). ST = 120/13 ----
vA, vB, vQ = (0, 0), (18, 0), (6, 5)
assert (6 - 0, 18 - 6) == (6, 12)            # inside point (6, 0)
assert (0 - (-18), 18 - (-18)) == (18, 36)   # outside point (-18, 0)
vC, vR = (-6, 0), 12
for k in range(720):
    t = 2 * pi * k / 720
    x, y = vC[0] + vR * cos(t), vR * sin(t)
    assert isclose(hypot(x - 18, y), 2 * hypot(x, y), rel_tol=1e-12)
vCQ = hypot(vQ[0] - vC[0], vQ[1] - vC[1])
assert vCQ == 13
vQS = sqrt(vCQ ** 2 - vR ** 2)
assert vQS == 5
vh = F(12 * 5, 13)
v_answer = 2 * vh
assert v_answer == F(120, 13)
# numeric tangent points for the variant
def gv(t):
    x, y = vC[0] + vR * cos(t), vR * sin(t)
    return (x - vC[0]) * (vQ[0] - x) + (y - vC[1]) * (vQ[1] - y)
vr = []
for k in range(N):
    t0, t1 = 2 * pi * k / N, 2 * pi * (k + 1) / N
    if gv(t0) == 0 or gv(t0) * gv(t1) < 0:
        lo, hi = t0, t1
        for _ in range(80):
            mid = (lo + hi) / 2
            if gv(lo) * gv(mid) <= 0:
                hi = mid
            else:
                lo = mid
        vr.append((vC[0] + vR * cos(lo), vR * sin(lo)))
assert len(vr) == 2
assert isclose(hypot(vr[0][0] - vr[1][0], vr[0][1] - vr[1][1]), 120 / 13, rel_tol=1e-9)
assert any(isclose(p[0], 6, abs_tol=1e-9) and isclose(p[1], 0, abs_tol=1e-9) for p in vr)
vT = [p for p in vr if not isclose(p[1], 0, abs_tol=1e-9)][0]

print("omega: center", C, "radius", R, "| S", S, "T", T, "M", M)
print("ST =", answer, "=", float(answer), "| choice", "ABCDE"[CHOICES.index(answer)])
print("variant T ~", tuple(round(v, 4) for v in vT), "| ST =", v_answer)
print("all checks passed")
