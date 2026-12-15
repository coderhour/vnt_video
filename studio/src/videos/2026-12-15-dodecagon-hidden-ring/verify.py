"""Verification for 2026-12-15-dodecagon-hidden-ring
(amc_practice_amc10_geometry_template:c3-012, answer 64 = choice E; variant answer 72).
Run: python3 verify.py  (asserts everything, prints figure coordinates for the builder)."""
from fractions import Fraction as F
from math import cos, sin, radians, atan2, degrees, hypot, sqrt, isclose

def corners(R, off=90):
    # A_1 at the top, then clockwise (maths coords, y up): A_k at angle 90 - 30(k-1)
    return [(R * cos(radians(off - 30 * k)), R * sin(radians(off - 30 * k))) for k in range(12)]

def cross(p1, p2, p3, p4):
    (x1, y1), (x2, y2), (x3, y3), (x4, y4) = p1, p2, p3, p4
    d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d
    u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / d
    assert 0 < t < 1 and 0 < u < 1, "diagonals must cross inside"
    return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))

def shoelace(P):
    return abs(sum(P[i][0] * P[i - 1][1] - P[i - 1][0] * P[i][1] for i in range(len(P)))) / 2

def inner(R, jump, shift=2):
    A = corners(R)
    return A, [cross(A[i], A[(i + jump) % 12], A[(i + shift) % 12], A[(i + shift + jump) % 12]) for i in range(12)]

# ---------- main question: R = 8, P_i = A_iA_{i+4} x A_{i+2}A_{i+6}
A, P = inner(8, 4)
area = shoelace(P)
assert isclose(area, 64, abs_tol=1e-9), area
choices = [32, 36, 48, 60, 64]; correct_index = 4
assert choices[correct_index] == 64
# P polygon is regular: all P_i same distance from O, consecutive 30 deg apart, in order
r = [hypot(*p) for p in P]
assert all(isclose(x, 8 / sqrt(3)) for x in r)
ang = [degrees(atan2(p[1], p[0])) for p in P]
for i in range(12):
    assert isclose((ang[i] - ang[(i + 1) % 12]) % 360, 30, abs_tol=1e-9)
    # P_i lies on radius OA_{i+3}  (P_1 on OA_4)
    a = A[(i + 3) % 12]
    assert isclose(degrees(atan2(a[1], a[0])) % 360, ang[i] % 360, abs_tol=1e-9)

# Solution 1 steps
M = ((A[0][0] + A[4][0]) / 2, (A[0][1] + A[4][1]) / 2)   # midpoint of A1A5
N = ((A[2][0] + A[6][0]) / 2, (A[2][1] + A[6][1]) / 2)   # midpoint of A3A7
assert isclose(hypot(*M), 4) and isclose(hypot(*N), 4)                         # OM = ON = 4
assert isclose(8 * cos(radians(60)), 4)                                          # half of hypotenuse 8
def angle(u, v): return degrees(abs(atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])))
assert isclose(angle(A[0], A[4]), 120)                                           # central angle of A1A5
assert isclose(angle(M, N), 60) and isclose(angle(M, P[0]), 30)                  # MON = 60, MOP1 = 30
v1 = (A[4][0] - A[0][0], A[4][1] - A[0][1])
assert isclose(v1[0] * M[0] + v1[1] * M[1], 0, abs_tol=1e-9)                    # OM perpendicular to A1A5
mp = hypot(P[0][0] - M[0], P[0][1] - M[1])
assert isclose(mp, 4 / sqrt(3)) and isclose(hypot(*P[0]), 2 * mp)                # short leg 4/sqrt3, hyp 8/sqrt3
OP2 = F(64, 3)
assert isclose(hypot(*P[0]) ** 2, float(OP2))
# slice O P1 P2: height from P2 onto OP1 = OP/2, area OP^2/4; 12 slices = 3 OP^2
u = (P[0][0] / r[0], P[0][1] / r[0])
h = abs(P[1][0] * u[1] - P[1][1] * u[0])
assert isclose(h, r[0] / 2)
assert isclose(shoelace([(0, 0), P[0], P[1]]), r[0] ** 2 / 4)
assert 12 * OP2 / 4 == 3 * OP2 == 64

# Solution 2 steps: angle A1 O A4 = 90, P1 on OA4, angle O A1 A5 = 30, OP1 = 8 tan 30 = 8/sqrt3
assert isclose(angle(A[0], A[3]), 90)
w = (A[0][0] - A[4][0], A[0][1] - A[4][1])
assert isclose(angle((-A[0][0], -A[0][1]), (-w[0], -w[1])), 30)                 # base angle at A1
assert isclose(8 / sqrt(3), 8 * sin(radians(30)) / cos(radians(30)))
big = shoelace(A)
assert isclose(big, 3 * 64) and isclose(big, 192)                                 # big dodecagon 3 R^2
assert isclose(big / 3, area)                                                     # scale 1/sqrt3 -> area / 3

# Traps (each wrong choice reproduced)
assert 3 * 4 ** 2 == 48                        # C: 4 used as the radius
assert isclose((4 * sqrt(3) / 2) ** 2, 12) and 3 * 12 == 36   # B: 4 cos30 = 2 sqrt3 (multiplied instead of divided)
assert 6 * OP2 / 4 == 32                       # A: only 6 of 12 slices
assert 3 * 20 == 60                            # D: 64/3 rounded to 20
assert all(c != 64 for c in [48, 36, 32, 60])

# ---------- variant: R = 6, Q_i = A_iA_{i+3} x A_{i+2}A_{i+5}
B, Q = inner(6, 3)
assert isclose(shoelace(Q), 72)
Mv = ((B[0][0] + B[3][0]) / 2, (B[0][1] + B[3][1]) / 2)
assert isclose(angle(B[0], B[3]), 90) and isclose(hypot(*Mv), 3 * sqrt(2))       # OM = 6/sqrt2 = 3 sqrt2
Nv = ((B[2][0] + B[5][0]) / 2, (B[2][1] + B[5][1]) / 2)
assert isclose(angle(Mv, Nv), 60) and isclose(angle(Mv, Q[0]), 30)
assert isclose(hypot(*Q[0]), 3 * sqrt(2) * 2 / sqrt(3)) and isclose(hypot(*Q[0]) ** 2, 24)
assert F(18) * 4 / 3 == 24 and 3 * 24 == 72
assert all(isclose(hypot(*q) ** 2, 24) for q in Q)

# ---------- figure coordinates (screen px, y down) for the builder: centre (560, 450), radius 8 -> 330 px
CX, CY, S = 560, 450, 330 / 8
def scr(p): return (round(CX + S * p[0], 1), round(CY - S * p[1], 1))
if __name__ == "__main__":
    print("A1..A12:", [scr(a) for a in A])
    print("P1..P12:", [scr(p) for p in P])
    print("M (mid A1A5):", scr(M), " N (mid A3A7):", scr(N), " O:", (CX, CY))
    print("variant (radius 6 -> 330 px, same centre):")
    S = 330 / 6
    print("  A1..A12:", [scr(b) for b in B])
    print("  Q1..Q12:", [scr(q) for q in Q], " M:", scr(Mv), " N:", scr(Nv))
    print("all checks passed: answer 64 (choice E), variant 72")
