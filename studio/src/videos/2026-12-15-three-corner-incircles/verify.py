"""verify.py for amc_practice_amc10_geometry_template:c1-299 (2026-12-15-three-corner-incircles).
Sides 13, 20, 21; three lines tangent to the incircle, one parallel to each side, cut off corner triangles.
Sum of the corner triangles' inradii = r = 14/3 (choice E, index 4). Variant 7, 15, 20 -> 2."""
from fractions import Fraction as F
import math, itertools

choices = [F(7, 9), F(14, 9), F(7, 3), F(28, 9), F(14, 3)]
correct_index = 4

def incircle(P):
    A, B, C = P
    a, b, c = math.dist(B, C), math.dist(C, A), math.dist(A, B)
    p = a + b + c
    I = ((a*A[0] + b*B[0] + c*C[0]) / p, (a*A[1] + b*B[1] + c*C[1]) / p)
    area = abs((B[0]-A[0])*(C[1]-A[1]) - (C[0]-A[0])*(B[1]-A[1])) / 2
    return I, area / (p / 2)

def line_intersect(p, d, q, e):
    # p + t d = q + u e
    det = d[0]*(-e[1]) - d[1]*(-e[0])
    t = ((q[0]-p[0])*(-e[1]) - (q[1]-p[1])*(-e[0])) / det
    return (p[0]+t*d[0], p[1]+t*d[1])

def corner_sum_numeric(P):
    """Brute geometry: build each tangent line explicitly, intersect with the two sides, take incircles."""
    I, r = incircle(P)
    total, radii = 0, {}
    for k in range(3):
        V, U, W = P[k], P[(k+1) % 3], P[(k+2) % 3]   # corner V, opposite side UW
        d = (W[0]-U[0], W[1]-U[1]); L = math.hypot(*d); n = (-d[1]/L, d[0]/L)
        # tangent line parallel to UW: offset from I by r on the side towards V
        s = 1 if (V[0]-I[0])*n[0] + (V[1]-I[1])*n[1] > 0 else -1
        T = (I[0] + s*r*n[0], I[1] + s*r*n[1])
        Pp = line_intersect(T, d, V, (U[0]-V[0], U[1]-V[1]))
        Qq = line_intersect(T, d, V, (W[0]-V[0], W[1]-V[1]))
        _, rk = incircle([V, Pp, Qq])
        radii[k] = rk; total += rk
    return r, radii, total

# --- main problem, true coordinates: B(0,0), C(21,0), A(5,12)
A, B, C = (5, 12), (0, 0), (21, 0)
assert math.dist(A, B) == 13 and math.dist(A, C) == 20 and math.dist(B, C) == 21
r, radii, total = corner_sum_numeric([A, B, C])
s = F(13 + 20 + 21, 2); assert s == 27
assert 27*14*7*6 == 15876 == 126**2
K = F(126); rr = K / s; assert rr == F(14, 3)
assert abs(r - 14/3) < 1e-12 and abs(total - 14/3) < 1e-12
ans = rr
assert choices[correct_index] == ans
# incenter (7, 14/3)
I, _ = incircle([A, B, C]); assert abs(I[0]-7) < 1e-12 and abs(I[1]-14/3) < 1e-12

# Solution 1 numbers (top corner A over base 21)
h = 2*K/21; assert h == 12
assert 2*rr == F(28, 3); assert h - 2*rr == F(8, 3); assert (h - 2*rr)/h == F(2, 9)
assert F(2, 9)*rr == F(28, 27); assert abs(radii[0] - 28/27) < 1e-12
scales = [1 - F(13, 27), 1 - F(20, 27), 1 - F(21, 27)]
assert scales == [F(14, 27), F(7, 27), F(6, 27)] and sum(scales) == 1 and F(6, 27) == F(2, 9)
# heights / diameter ratio = side / s for every side
for side in (13, 20, 21):
    assert (2*rr) / (2*K/side) == F(side, 27)
# Solution 2: tangent lengths s - opposite side
tA, tB, tC = s-21, s-20, s-13
assert (tA, tB, tC) == (6, 7, 14)
assert tA + tB == 13 and tA + tC == 20 and tB + tC == 21
per = [2*tA, 2*tB, 2*tC]; assert per == [12, 14, 28] and sum(per) == 54
assert sum(F(p, 54) for p in per) == 1 and F(12, 54) == F(2, 9)
# numeric check: small perimeter at corner A = 12
# corner radii
rad = {"A": F(6, 27)*rr, "B": F(7, 27)*rr, "C": F(14, 27)*rr}
assert rad == {"A": F(28, 27), "B": F(98, 81), "C": F(196, 81)}
assert abs(radii[1] - 98/81) < 1e-12 and abs(radii[2] - 196/81) < 1e-12
assert sum(rad.values()) == F(14, 3) == F(378, 81)

# Traps
assert sum(rad.values()) / 3 == F(14, 9) == choices[1]           # averaging (bank note)
assert K / 54 == F(7, 3) == choices[2]                           # area / whole perimeter
assert (K / 54) / 3 == F(7, 9) == choices[0]                     # both slips
assert F(7, 3) == F(189, 81) and F(196, 81) > F(7, 3) > F(14, 9) > F(7, 9)   # biggest circle alone beats 3 choices
assert F(28, 9) == F(252, 81) == choices[3]
assert F(196, 81) + F(98, 81) == F(294, 81) > F(252, 81)          # two biggest beat 28/9

# Variant: 7, 15, 20
sv = F(7 + 15 + 20, 2); assert sv == 21
assert 21*14*6*1 == 1764 == 42**2
Kv = 42; rv = F(Kv) / sv; assert rv == 2
# brute geometry for variant: B(0,0), C(20,0), A with AB=7, AC=15
x = (49 - 225 + 400) / 40; y = math.sqrt(49 - x*x)
rV, _, totV = corner_sum_numeric([(x, y), (0, 0), (20, 0)])
assert abs(totV - 2) < 1e-12 and abs(rV - 2) < 1e-12
# not 2 in any other relation? variant answer distinct from main choices
assert rv not in choices

# Random triangles: sum of corner inradii always equals r
import random
random.seed(1)
for _ in range(200):
    P = [(random.uniform(-5, 5), random.uniform(-5, 5)) for _ in range(3)]
    r0, _, t0 = corner_sum_numeric(P)
    assert abs(r0 - t0) < 1e-9 * max(1, r0)

# Off-scale pre-pause figure (px, y down): labelled sides 13 (AB), 20 (AC), 21 (BC)
OFF = {"A": (800, 450), "B": (380, 760), "C": (1500, 760)}
Ao, Bo, Co = OFF["A"], OFF["B"], OFF["C"]
Io, ro = incircle([Ao, Bo, Co])
implied = {lab: lab * ro / math.dist(*seg) for lab, seg in ((13, (Ao, Bo)), (20, (Ao, Co)), (21, (Bo, Co)))}
def nearest(v): return min(choices, key=lambda c: abs(float(c) - v))
for lab, v in implied.items():
    assert nearest(v) != ans, (lab, v)
# angles not right / sides not to scale
def ang(P, Q, R):
    v1 = (P[0]-Q[0], P[1]-Q[1]); v2 = (R[0]-Q[0], R[1]-Q[1])
    return math.degrees(math.acos((v1[0]*v2[0]+v1[1]*v2[1])/(math.hypot(*v1)*math.hypot(*v2))))
angs = [ang(Bo, Ao, Co), ang(Ao, Bo, Co), ang(Ao, Co, Bo)]
assert all(abs(a - 90) > 8 for a in angs)
print("off-scale incircle", [round(v, 1) for v in Io], round(ro, 1), "implied r per label", {k: round(v, 2) for k, v in implied.items()}, "angles", [round(a) for a in angs])
# true-scale figure for after the pause: 60 px/unit, B at (330, 800)
S, ox, oy = 60, 330, 800
px = lambda p: (ox + S*p[0], oy - S*p[1])
print("true px A,B,C", px(A), px(B), px(C), "I", px((7, 14/3)), "r", S*14/3)
for nm, V, k in (("A", A, F(6, 27)), ("B", B, F(7, 27)), ("C", C, F(14, 27))):
    ctr = (V[0] + float(k)*(7 - V[0]), V[1] + float(k)*(14/3 - V[1]))
    print(f"corner {nm}: scale {k}, small center px {tuple(round(c,1) for c in px(ctr))}, radius px {round(S*float(k)*14/3,1)}")
    # corner triangle vertices: V + k*(U - V)
    others = [P for P in (A, B, C) if P != V]
    print("   cut points px", [tuple(round(c, 1) for c in px((V[0]+float(k)*(P[0]-V[0]), V[1]+float(k)*(P[1]-V[1])))) for P in others])

# --- every number the narration speaks (scene order)
assert 13 + 20 + 21 == 54 and F(54, 2) == 27                        # sol1-pieces L2
assert (27 - 21, 27 - 20, 27 - 13) == (6, 7, 14)                     # L3 (corner across 21, 20, 13)
assert 6 + 7 == 13 and 6 + 14 == 20 and 7 + 14 == 21                 # L4
assert (2*6, 2*7, 2*14) == (12, 14, 28)                              # sol1-perimeter L3-L4 (top corner = across 21 -> 6)
assert 12 + 14 + 28 == 54 and F(12, 54) + F(14, 54) + F(28, 54) == 1 # sol1-scale
assert math.isqrt(27*6*7*14) == 126 and 27*6*7*14 == 15876           # sol1-radius L1-L2
assert F(126, 27) == F(14, 3)                                        # L3 -> L4 "Fourteen over three!"
assert F(2*126, 21) == 12 and 2*F(14, 3) == F(28, 3)                 # sol2 L2
assert 12 - F(28, 3) == F(8, 3) and F(8, 3) / 12 == F(2, 9)          # sol2 L3
assert F(2, 9) == F(6, 27)                                           # sol2 L4 (matches 27 - 21 = 6 over 27)
# traps as spoken
assert F(126, 54) == F(7, 3) == choices[2]                           # C: area / 54
assert F(7, 3) / 3 == F(7, 9) == choices[0]                          # A: that slip, then averaged
assert F(14, 3) / 3 == F(14, 9) == choices[1]                        # B: average of the radii (sum 14/3)
assert F(2, 9) * F(14, 3) == F(28, 27) and 3 * F(28, 27) == F(28, 9) == choices[3]  # D: all circles = top one
assert len({F(6, 27), F(7, 27), F(14, 27)}) == 3                     # different scales
# variant as spoken
assert 7 + 15 + 20 == 42 and F(42, 2) == 21
assert (21 - 7, 21 - 15, 21 - 20) == (14, 6, 1) and 21*14*6*1 == 1764 and math.isqrt(1764) == 42
assert F(42, 21) == 2
print("spoken numbers OK")
print("ALL OK: answer 14/3 (E), variant 2")
