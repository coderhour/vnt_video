"""Verify every number in the SAT median-doubling video (run: python3 verify.py)."""
import json
import math
from pathlib import Path

import sympy as sp

q = json.loads((Path(__file__).parent / "question.json").read_text())
choices = [60, 120, 130, 240]
assert [c.strip("\\()") for c in q["choices"]] == [str(c) for c in choices]


def dist(P, Q):
    return sp.sqrt((P[0] - Q[0]) ** 2 + (P[1] - Q[1]) ** 2)


def area(P, Q, R):
    return abs((Q[0] - P[0]) * (R[1] - P[1]) - (R[0] - P[0]) * (Q[1] - P[1])) / 2


def mid(P, Q):
    return (sp.Rational(1, 2) * (P[0] + Q[0]), sp.Rational(1, 2) * (P[1] + Q[1]))


# --- Independent solve: Apollonius gives BC, Heron gives the area ---
AB, AC, m = 10, 26, 12
BC2 = 2 * AB**2 + 2 * AC**2 - 4 * m**2              # BC^2 = 2b^2 + 2c^2 - 4m^2
assert BC2 == 976
BC = sp.sqrt(BC2)                                    # 4 sqrt(61)
s = (AB + AC + BC) / 2
heron = sp.nsimplify(sp.sqrt(sp.expand(s * (s - AB) * (s - AC) * (s - BC))))
assert sp.simplify(heron - 120) == 0
ANSWER = 120
assert choices[q["correct_index"]] == ANSWER

# --- Brute force: build the triangle numerically from (AB, AC, median) by search ---
# A at origin, AB along angle 0; sweep angle BAC, find where the median is 12.
best = min((abs(math.hypot((AB + AC * math.cos(t)) / 2, AC * math.sin(t) / 2) - m), t)
           for t in [i * 1e-6 for i in range(1, 3141592)])
t = best[1]
assert best[0] < 1e-4
assert abs(0.5 * AB * AC * math.sin(t) - 120) < 1e-2
assert abs(math.degrees(t) - 112.62) < 0.01        # angle A is obtuse (about 112.6 degrees), not 90

# --- Solution 2 coordinates (also the "axis" figure): A origin, median on the x-axis ---
p, qq = sp.symbols("p q", real=True)
A, M = (0, 0), (12, 0)
B_gen, C_gen = (p, qq), (24 - p, -qq)               # C = 2M - B
assert mid(B_gen, C_gen) == (12, 0)
e1 = p**2 + qq**2 - 100                              # AB = 10
e2 = (24 - p) ** 2 + qq**2 - 676                     # AC = 26
assert sp.expand(e2 - e1) == 576 - 48 * p - 576      # (24-p)^2 - p^2 = 576  ->  576 - 48p = 576
assert sp.solve(sp.expand(e2 - e1), p) == [0]
assert sorted(sp.solve(e1.subs(p, 0), qq)) == [-10, 10]
B, C = (0, 10), (24, -10)
assert dist(A, B) == 10 and dist(A, C) == 26 and dist(A, mid(B, C)) == 12
assert sp.sqrt(576 + 100) == 26                      # the spoken check
assert area(A, B, M) == 60 and area(A, M, C) == 60   # x-axis splits it: base 12, height 10 each
assert 2 * sp.Rational(1, 2) * 12 * 10 == 120 == area(A, B, C)

# --- Solution 1: double the median ---
D = (2 * M[0] - A[0], 2 * M[1] - A[1])              # (24, 0)
assert dist(A, D) == 24 and mid(A, D) == M
rot = lambda P: (2 * M[0] - P[0], 2 * M[1] - P[1])  # half turn about M
assert rot(A) == D and rot(C) == B and rot(M) == M   # AMC lands on DMB
assert dist(B, D) == dist(A, C) == 26
assert area(D, M, B) == area(A, M, C)
assert area(A, B, D) == area(A, B, C) == 120
assert 10**2 + 24**2 == 26**2 == 676 and 100 + 576 == 676
assert (5 * 2, 12 * 2, 13 * 2) == (10, 24, 26)
AB_v, AD_v = (B[0] - A[0], B[1] - A[1]), (D[0] - A[0], D[1] - A[1])
assert AB_v[0] * AD_v[0] + AB_v[1] * AD_v[1] == 0    # right angle at A, between AB and the median
assert sp.Rational(1, 2) * 10 * 24 == 120

# --- Traps ---
# 60: 1/2 * 10 * 12 (median used as the height on AB); true height from C to AB is 24; 60 = area ABM
assert sp.Rational(1, 2) * 10 * 12 == 60 == area(A, B, M)
assert 2 * area(A, B, C) / 10 == 24 and abs(C[0]) == 24   # AB lies on the y-axis, C is 24 away
# 130: angle A taken as 90 -> 1/2 * 10 * 26; then BC = sqrt(776), median = half of it, about 13.9 ("almost fourteen")
assert sp.Rational(1, 2) * 10 * 26 == 130
med_if_right = math.sqrt(10**2 + 26**2) / 2
assert 13.9 < med_if_right < 14
# 240: 10 * 24 with no half = area of the parallelogram ABDC
assert 10 * 24 == 240
assert area(A, B, D) + area(A, D, C) == 240 and mid(A, D) == mid(B, C)  # ABDC parallelogram

# --- Display figure ("tent": BC flat on the ground, A on top), exact ---
r61 = sp.sqrt(61)
Bt, Ct = (0, 0), (4 * r61, 0)
At = (50 / r61, 60 / r61)                           # (6.402, 7.682)
Mt = mid(Bt, Ct)                                     # (2 sqrt61, 0) = (15.620, 0)
Dt = (2 * Mt[0] - At[0], 2 * Mt[1] - At[1])         # (24.839, -7.682)
assert sp.simplify(dist(At, Bt) - 10) == 0 and sp.simplify(dist(At, Ct) - 26) == 0
assert sp.simplify(dist(At, Mt) - 12) == 0 and sp.simplify(dist(At, Dt) - 24) == 0
assert sp.simplify(dist(Bt, Dt) - 26) == 0 and sp.simplify(area(At, Bt, Ct) - 120) == 0
tent = {k: tuple(round(float(v), 3) for v in P) for k, P in
        dict(A=At, B=Bt, C=Ct, M=Mt, D=Dt).items()}
assert tent == {"A": (6.402, 7.682), "B": (0.0, 0.0), "C": (31.241, 0.0),
                "M": (15.62, 0.0), "D": (24.839, -7.682)}, tent

# --- Variant: PQ = 9, PR = 41, median from P = 20. Area? ---
PQ, PR, mv = 9, 41, 20
QR2 = 2 * PQ**2 + 2 * PR**2 - 4 * mv**2
assert QR2 == 1924 and PQ + math.sqrt(QR2) > PR and PQ + PR > math.sqrt(QR2)  # triangle exists
QR = sp.sqrt(QR2)
s = (PQ + PR + QR) / 2
assert sp.simplify(sp.sqrt(sp.expand(s * (s - PQ) * (s - PR) * (s - QR))) - 180) == 0
assert 9**2 + 40**2 == 41**2 and 81 + 1600 == 1681 and 2 * mv == 40
assert sp.Rational(1, 2) * 9 * 40 == 180
# variant traps: no half -> 360, median as height -> 90
assert 9 * 40 == 360 and sp.Rational(1, 2) * 9 * 20 == 90
# variant figure (to scale): Q = (0, 0), R = (2 sqrt481, 0), P = (81/sqrt481, 180/sqrt481)
r481 = sp.sqrt(481)
Pv, Qv, Rv = (81 / r481, 180 / r481), (0, 0), (2 * r481, 0)
Nv = mid(Qv, Rv)
Sv = (2 * Nv[0] - Pv[0], 2 * Nv[1] - Pv[1])
assert sp.simplify(dist(Pv, Qv) - 9) == 0 and sp.simplify(dist(Pv, Rv) - 41) == 0
assert sp.simplify(dist(Pv, Nv) - 20) == 0 and sp.simplify(dist(Qv, Sv) - 41) == 0
assert sp.simplify(area(Pv, Qv, Rv) - 180) == 0
fig = {k: tuple(round(float(c), 3) for c in P) for k, P in dict(P=Pv, R=Rv, N=Nv, S=Sv).items()}
assert fig == {"P": (3.693, 8.207), "R": (43.863, 0.0), "N": (21.932, 0.0), "S": (40.17, -8.207)}, fig
assert abs(math.degrees(math.acos((81 + 1681 - 1924) / (2 * 9 * 41))) - 102.7) < 0.05  # angle P
print("all checks pass")
