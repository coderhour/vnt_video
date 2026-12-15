"""Checks for 2026-12-15-feet-of-the-heights (amc_practice_amc10_mock_test_template:c2-154).

Triangle 13-14-15, D/E/F = feet of the altitudes from A/B/C. Ratio [DEF]/[ABC] = 198/845 (choice B).
Run: python3 verify.py  (all asserts must pass)
"""
from fractions import Fraction as Fr
import math, random

def foot(P, Q, R):
    """Foot of the perpendicular from P to line QR (exact Fractions)."""
    qx, qy = Q; rx, ry = R; px, py = P
    dx, dy = rx - qx, ry - qy
    t = ((px - qx) * dx + (py - qy) * dy) / Fr(dx * dx + dy * dy)
    return (qx + t * dx, qy + t * dy)

def area(P, Q, R):
    return abs((Q[0]-P[0])*(R[1]-P[1]) - (R[0]-P[0])*(Q[1]-P[1])) / 2

def d2(P, Q):
    return (P[0]-Q[0])**2 + (P[1]-Q[1])**2

def orthic_ratio(A, B, C):
    D, E, F = foot(A, B, C), foot(B, C, A), foot(C, A, B)
    return area(D, E, F) / area(A, B, C), D, E, F

# ---------- main question: exact coordinates (also the figure frame) ----------
B, C, A = (Fr(0), Fr(0)), (Fr(14), Fr(0)), (Fr(5), Fr(12))
assert d2(A, B) == 169 and d2(B, C) == 196 and d2(C, A) == 225       # 13, 14, 15
assert area(A, B, C) == 84
ratio, D, E, F = orthic_ratio(A, B, C)
assert ratio == Fr(198, 845)
print("ratio [DEF]/[ABC] =", ratio, "~", float(ratio))
print("D =", D, " E =", E, " F =", F)
assert D == (5, 0) and E == (Fr(224, 25), Fr(168, 25)) and F == (Fr(350, 169), Fr(840, 169))
# acute triangle: every foot lies strictly inside its side
for P, Q, R in [(D, B, C), (E, C, A), (F, A, B)]:
    assert abs(math.sqrt(d2(Q, P)) + math.sqrt(d2(P, R)) - math.sqrt(d2(Q, R))) < 1e-9

# bank answer
choices = [Fr(5774, 38025), Fr(198, 845), Fr(1, 4), Fr(1, 2), Fr(647, 845)]
correct_index = 1
assert choices.index(ratio) == correct_index

# ---------- numeric brute force: random similar copies (rotate / scale) ----------
random.seed(1)
for _ in range(5):
    th = random.random() * 6.28; s = random.uniform(0.5, 3)
    rot = lambda P: (s*(float(P[0])*math.cos(th) - float(P[1])*math.sin(th)) + 3,
                     s*(float(P[0])*math.sin(th) + float(P[1])*math.cos(th)) - 7)
    a2, b2, c2 = rot(A), rot(B), rot(C)
    def footf(P, Q, R):
        dx, dy = R[0]-Q[0], R[1]-Q[1]
        t = ((P[0]-Q[0])*dx + (P[1]-Q[1])*dy) / (dx*dx+dy*dy)
        return (Q[0]+t*dx, Q[1]+t*dy)
    df, ef, ff = footf(a2, b2, c2), footf(b2, c2, a2), footf(c2, a2, b2)
    assert abs(area(df, ef, ff)/area(a2, b2, c2) - 198/845) < 1e-12

# ---------- Solution 1: where the feet land (difference of squares), corner rule ----------
BD, DC = Fr(5), Fr(9)
assert BD + DC == 14 and BD**2 - DC**2 == 13**2 - 15**2 == -56 and DC - BD == Fr(56, 14) == 4
assert 5**2 + 12**2 == 13**2 and 9**2 + 12**2 == 15**2                 # height 12
AE, EC = Fr(33, 5), Fr(42, 5)
assert AE + EC == 15 and AE**2 - EC**2 == 13**2 - 14**2 == -27 and EC - AE == Fr(27, 15) == Fr(9, 5)
AF, FB = Fr(99, 13), Fr(70, 13)
assert AF + FB == 13 and AF**2 - FB**2 == 15**2 - 14**2 == 29 and AF - FB == Fr(29, 13)
assert AE**2 == d2(A, E) and EC**2 == d2(E, C) and AF**2 == d2(A, F) and FB**2 == d2(F, B)
assert BD**2 == d2(B, D) and DC**2 == d2(D, C)
# corner rule: shared angle -> area fraction = product of side fractions
cA = (AF / 13) * (AE / 15); cB = (FB / 13) * (BD / 14); cC = (DC / 14) * (EC / 15)
assert AF / 13 == Fr(99, 169) and AE / 15 == Fr(11, 25) and cA == Fr(1089, 4225)
assert FB / 13 == Fr(70, 169) and BD / 14 == Fr(5, 14) and cB == Fr(25, 169) == Fr(625, 4225)
assert DC / 14 == Fr(9, 14) and EC / 15 == Fr(14, 25) and cC == Fr(9, 25) == Fr(1521, 4225)
assert cA == area(A, F, E) / 84 and cB == area(B, F, D) / 84 and cC == area(C, D, E) / 84
assert 1089 + 625 + 1521 == 3235 and 4225 - 3235 == 990 and Fr(990, 4225) == Fr(198, 845)
assert 990 // 5 == 198 and 4225 // 5 == 845 and math.gcd(198, 845) == 1
# "why": [AFE]/[ABE] = AF/AB (same height from E), [ABE]/[ABC] = AE/AC (same height from B)
assert area(A, F, E) / area(A, B, E) == AF / 13 and area(A, B, E) / area(A, B, C) == AE / 15

# ---------- Solution 2: shrunk copies ----------
kB = BD / 13; assert kB == Fr(5, 13) and FB / 14 == kB                 # BD/BA = BF/BC
kC = DC / 15; assert kC == Fr(3, 5) and EC / 14 == kC                  # CD/CA = CE/CB
assert 14 * kC == Fr(42, 5) == EC and 15 - EC == Fr(33, 5) == AE
kA = AE / 13; assert kA == Fr(33, 65) and AF / 15 == kA                # AE/AB = AF/AC
# corner triangles really are similar to ABC with those scales (side lengths, exact squares)
assert d2(E, F) == (kA * 14)**2 and d2(F, D) == (kB * 15)**2 and d2(D, E) == (kC * 13)**2
assert (kA*65, kB*65, kC*65) == (33, 25, 39)
assert 33**2 == 1089 and 25**2 == 625 and 39**2 == 1521 and 65**2 == 4225
assert 1 - kA**2 - kB**2 - kC**2 == ratio
assert 2 * kA * kB * kC == ratio   # side fact (not in the script)

# ---------- traps ----------
# C: midpoint triangle is always 1/4 (corners shrunk by 1/2); D's foot is at 5, midpoint at 7
M = lambda P, Q: ((P[0]+Q[0])/2, (P[1]+Q[1])/2)
assert area(M(B, C), M(C, A), M(A, B)) / 84 == Fr(1, 4) and 1 - 3*Fr(1, 4) == Fr(1, 4)
assert D[0] == 5 and M(B, C)[0] == 7
# E: the three corners together = outside DEF
assert cA + cB + cC == Fr(647, 845) == 1 - ratio
# D: corners alone cover more than half
assert Fr(3235, 4225) > Fr(1, 2)
# A: swap BD and DC (9 and 5): scales 9/13 at B and 5/15 = 1/3 at C
assert 1 - kA**2 - Fr(9, 13)**2 - Fr(5, 15)**2 == Fr(5774, 38025)
assert 38025 == 195**2

# ---------- variant: AB = AC = 5, BC = 6 ----------
Bv, Cv, Av = (Fr(0), Fr(0)), (Fr(6), Fr(0)), (Fr(3), Fr(4))
assert d2(Av, Bv) == 25 and d2(Av, Cv) == 25 and d2(Bv, Cv) == 36
rv, Dv, Ev, Fv = orthic_ratio(Av, Bv, Cv)
assert rv == Fr(126, 625)
vB = Fr(3, 5); vC = Fr(3, 5)                                           # 3-4-5: BD/BA = 3/5
ECv = 6 * vC; assert ECv == Fr(18, 5) and d2(Ev, Cv) == ECv**2
AEv = 5 - ECv; assert AEv == Fr(7, 5) and d2(Av, Ev) == AEv**2
vA = AEv / 5; assert vA == Fr(7, 25)
assert (vA*25, vB*25, vC*25) == (7, 15, 15)
assert 49 + 225 + 225 == 499 and 625 - 499 == 126
assert 1 - vA**2 - vB**2 - vC**2 == rv and math.gcd(126, 625) == 1
print("variant ratio =", rv)

# ---------- figure sanity (screen frame: x right, y up in maths coords) ----------
H = (Fr(5), Fr(15, 4))   # orthocenter
for P, Q in [(A, D), (B, E), (C, F)]:
    # H lies on each altitude
    assert (H[0]-P[0])*(Q[1]-P[1]) - (H[1]-P[1])*(Q[0]-P[0]) == 0
angles = [math.degrees(math.acos(float(k))) for k in (kA, kB, kC)]
print("angles A,B,C =", [round(x, 1) for x in angles], " DEF angles =", [round(180 - 2*x, 1) for x in angles])
print("all checks passed")

# variant figure feet used in the brief
assert Ev == (Fr(96, 25), Fr(72, 25)) and Fv == (Fr(54, 25), Fr(72, 25)) and Dv == (3, 0)
print("variant feet ok")
