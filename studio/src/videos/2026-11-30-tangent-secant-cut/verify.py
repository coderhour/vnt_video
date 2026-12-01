"""Verify 2026-11-30-tangent-secant-cut (amc_practice_amc10_geometry_template:c2-015).

P outside a circle, tangents PA, PB; secant P-C-D with PC = 3, CD = 9; line AB meets CD at Q. Find CQ.
Answer 9/5 (choice A, index 0). Variant: PC = 4, CD = 5 -> CQ = 20/13.
"""
from fractions import Fraction as F
import math

def solve_coords(pc, cd, h):
    """P at origin, secant on the x-axis (y up). Centre O = (N_x, h), N = midpoint of CD.
    Returns CQ from honest coordinates (tangent points computed, AB intersected with the x-axis)."""
    pd = pc + cd
    nx = (pc + pd) / 2
    r = math.hypot(h, cd / 2)
    ox, oy = nx, h
    d = math.hypot(ox, oy)
    t = math.sqrt(d * d - r * r)               # tangent length
    # tangent points: angle at P between PO and PA = asin(r/d)
    base = math.atan2(oy, ox); a = math.asin(r / d)
    A = (t * math.cos(base + a), t * math.sin(base + a))
    B = (t * math.cos(base - a), t * math.sin(base - a))
    for X in (A, B):                            # on circle, and tangent (OX perpendicular to PX)
        assert abs(math.hypot(X[0] - ox, X[1] - oy) - r) < 1e-9
        assert abs((X[0] - ox) * X[0] + (X[1] - oy) * X[1]) < 1e-9
    # C, D on circle
    for x in (pc, pd):
        assert abs(math.hypot(x - ox, oy) - r) < 1e-9
    # AB meets y = 0
    s = A[1] / (A[1] - B[1])
    qx = A[0] + s * (B[0] - A[0])
    assert pc < qx < pd                         # Q is on segment CD
    return qx - pc, t, A, B, (ox, oy), r, qx

def exact(pc, cd):
    pd = pc + cd
    pa2 = F(pc * pd)                            # power of the point
    pn = F(pc + pd, 2)                          # P to midpoint N of CD
    pq = pa2 / pn                               # Solution 1: PQ * PN = PM * PO = PA^2
    cq1 = pq - pc
    # Solution 2: AC/AD = PA/PD, BC/BD = PA/PD, so CQ:QD = (PA/PD)^2 = PC/PD
    ratio = pa2 / (pd * pd)                     # (PA/PD)^2
    cq2 = F(cd) * ratio / (1 + ratio)
    assert cq1 == cq2
    return cq1, pq, pa2

# ---- main question ----
cq, pq, pa2 = exact(3, 9)
assert pa2 == 36 and pq == F(24, 5) and cq == F(9, 5)
assert F(12) - pq == F(36, 5)                  # QD
for h in (0.5, 2, 4, 7, 13):                   # any circle through C, D works
    c, t, *_ = solve_coords(3, 9, h)
    assert abs(t - 6) < 1e-9 and abs(c - 1.8) < 1e-9

choices = [F(9, 5), F(18, 5), F(9, 2), F(24, 5), F(36, 5)]
assert choices.index(cq) == 0                  # bank correct_index 0
# trap values
assert F(9, 2) == F(9, 2)                      # C: midpoint of CD (CD/2)
assert choices[3] == pq                        # D: PQ
assert choices[4] == 12 - pq                   # E: QD
assert choices[1] == 2 * cq                    # B: double the answer
# B as "CQ:QD = 2:3" (e.g. adding 1+1 : 1+2 instead of multiplying 1x1 : 2x2)
assert F(9) * F(2, 5) == F(18, 5)
# B as "stopped at the chord ratio 1:2 without squaring" gives 3, not 18/5 -> not a choice
assert F(9) * F(1, 3) == 3 and 3 not in choices

# Solution 2 pieces: similar triangles PAC ~ PDA, ratio PA/PD = 6/12 = 1/2
_, t, A, B, O, r, qx = solve_coords(3, 9, 4)
C, D = (3.0, 0.0), (12.0, 0.0)
dist = lambda u, v: math.hypot(u[0] - v[0], u[1] - v[1])
assert abs(dist(A, C) / dist(A, D) - 0.5) < 1e-9
assert abs(dist(B, C) / dist(B, D) - 0.5) < 1e-9
# angles ACB + ADB = 180 (cyclic quad ACBD)
def ang(p, q, s):
    v1 = (p[0] - q[0], p[1] - q[1]); v2 = (s[0] - q[0], s[1] - q[1])
    return math.degrees(math.acos((v1[0]*v2[0] + v1[1]*v2[1]) / math.hypot(*v1) / math.hypot(*v2)))
assert abs(ang(A, C, B) + ang(A, D, B) - 180) < 1e-9
# area ratio [ACB]:[ADB] = CQ:QD = 1:4
area = lambda p, q, s: abs((q[0]-p[0])*(s[1]-p[1]) - (s[0]-p[0])*(q[1]-p[1])) / 2
assert abs(area(A, C, B) / area(A, D, B) - 0.25) < 1e-9
assert abs((qx - 3) / (12 - qx) - 0.25) < 1e-9

# Solution 1 pieces: M = midpoint of AB lies on PO, AB perpendicular to PO, PM*PO = PA^2
M = ((A[0] + B[0]) / 2, (A[1] + B[1]) / 2)
assert abs(M[0] * O[1] - M[1] * O[0]) < 1e-9                     # M on line PO
assert abs((B[0]-A[0]) * O[0] + (B[1]-A[1]) * O[1]) < 1e-9        # AB perp PO
PM, PO = math.hypot(*M), math.hypot(*O)
assert abs(PM * PO - 36) < 1e-9
assert abs(qx * 7.5 - 36) < 1e-9                                 # PQ * PN = 36
# for the figure: angle between AB and CD is not near 90 (so the picture doesn't mislead)
abq = abs(math.degrees(math.atan2(B[1]-A[1], B[0]-A[0])))
print("A", A, "B", B, "O", O, "r", r, "M", M, "Q", qx, "angle AB vs CD", abq, "AC", dist(A, C), "AD", dist(A, D), "BC", dist(B, C), "BD", dist(B, D))

# ---- variant: PC = 4, CD = 5 ----
vcq, vpq, vpa2 = exact(4, 5)
assert vpa2 == 36 and vpq == F(72, 13) and vcq == F(20, 13)
assert F(4 + 5) - vpq == F(45, 13)
# ratio way: PA/PD = 6/9 = 2/3, squared 4/9 -> CQ:QD = 4:9, CQ = 5 * 4/13
assert F(5) * F(4, 13) == vcq
for h in (1, 3, 6):
    c, t, *_ = solve_coords(4, 5, h)
    assert abs(t - 6) < 1e-9 and abs(c - 20 / 13) < 1e-9
# also: CQ:QD = PC:PD in general (= (PA/PD)^2 = PC*PD/PD^2)
for pc in range(1, 8):
    for cd in range(1, 12):
        c, *_ = exact(pc, cd)
        assert c / (cd - c) == F(pc, pc + cd)

# ---- screen coordinates for the builder (unit 56 px, P at (120, 700), y down) ----
U, X0, Y0 = 56, 120, 700
px = lambda p: (round(X0 + U * p[0], 1), round(Y0 - U * p[1], 1))
for name, p in [("P", (0, 0)), ("C", C), ("D", D), ("Q", (qx, 0)), ("N", (7.5, 0)), ("A", A), ("B", B), ("O", O), ("M", M)]:
    print(name, px(p))
print("r px", round(U * r, 1))
print("ALL CHECKS PASS: CQ = 9/5; variant CQ = 20/13")
