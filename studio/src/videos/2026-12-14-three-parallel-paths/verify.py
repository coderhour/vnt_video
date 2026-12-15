"""verify.py for 2026-12-14-three-parallel-paths (amc_practice_amc8_geometry_template:c1-622).
Coordinates: build the chain D -> E -> F -> G with real line intersections, exact fractions."""
from fractions import Fraction as Fr
import math

def chain(A, B, C, t):
    """D on AB with AD/AB = t. DE || BC (E on AC), EF || AB (F on BC), FG || AC (G on AB)."""
    lerp = lambda P, Q, s: (P[0] + (Q[0]-P[0])*s, P[1] + (Q[1]-P[1])*s)
    def hit(P, d, Q1, Q2):
        # P + u*d meets Q1 + v*(Q2-Q1); return v
        ex, ey = Q2[0]-Q1[0], Q2[1]-Q1[1]
        det = d[0]*(-ey) - d[1]*(-ex)
        rx, ry = Q1[0]-P[0], Q1[1]-P[1]
        v = (d[0]*ry - d[1]*rx) / det
        return v
    D = lerp(A, B, t)
    vE = hit(D, (C[0]-B[0], C[1]-B[1]), A, C); E = lerp(A, C, vE)
    vF = hit(E, (B[0]-A[0], B[1]-A[1]), B, C); F = lerp(B, C, vF)
    vG = hit(F, (C[0]-A[0], C[1]-A[1]), A, B); G = lerp(A, B, vG)
    return D, E, F, G, vE, vF, vG

AB, AD = 27, 18
choices = [3, 6, 9, 12, 18]
correct_index = 2

# exact, with a generic rational triangle (no special angles)
A, B, C = (Fr(3), Fr(11)), (Fr(0), Fr(0)), (Fr(17), Fr(0))
t = Fr(AD, AB)
D, E, F, G, vE, vF, vG = chain(A, B, C, t)
assert vE == Fr(2, 3)            # AE/AC = 2/3

assert vF == Fr(2, 3)            # BF/BC = 2/3, so CF/CB = 1/3
AG = vG * AB; BG = AB - AG
assert BG == 18 and AG == 9
DG = AD - AG
assert DG == 9 and choices[correct_index] == DG
print("answer DG =", DG, "BG =", BG, "AG =", AG)

# --- narration numbers (Solution 1: fractions)
assert Fr(18, 27) == Fr(2, 3)                    # AD/AB = 18/27 = 2/3
assert 1 - Fr(2, 3) == Fr(1, 3)                  # CE is one third of CA
assert Fr(2, 3) * 27 == 18                       # BG = two thirds of 27
assert 27 - 18 == 9                              # AG
assert 18 - 9 == 9                               # DG
# --- Solution 2: parallelograms. AGFE: AG = EF. Triangle EFC ~ ABC with ratio CE/CA = DB/AB.
DB = AB - AD
assert DB == 9
EF = math.dist(E, F); ABlen = math.dist(A, B)
assert abs(EF / ABlen - Fr(1, 3)) < 1e-12           # EF = one third of AB = 9
assert abs(math.dist(A, G) - EF) < 1e-12             # AG = EF (parallelogram AGFE)
assert abs(math.dist(D, E) - math.dist(B, F)) < 1e-12  # DE = BF (parallelogram DBFE)
assert Fr(1, 3) * 27 == 9 and 27 - 9 - 9 == 9       # AG = DB = 9, middle piece 9
# chain is general: BG == AD for any D, any triangle
for tt in [Fr(1, 5), Fr(2, 7), Fr(5, 8), Fr(9, 10)]:
    for tri in [((Fr(3), Fr(11)), (Fr(0), Fr(0)), (Fr(17), Fr(0))), ((Fr(-4), Fr(5)), (Fr(1), Fr(-2)), (Fr(9), Fr(3)))]:
        *_, vg = chain(*tri, tt)
        assert 1 - vg == tt   # BG/BA = AD/AB

# --- traps (as spoken)
assert BG == 18                                  # choice 18: BG, the distance from B (bank note)
assert Fr(2, 3) * 18 == 12                       # 12: two thirds of AD (18) instead of AB (27)
assert Fr(1, 3) * 18 == 6                        # 6: one third of AD instead of AB
assert Fr(1, 3) * 9 == 3                         # 3: one third of DB (9)
assert sorted([3, 6, 12, 18]) == sorted(c for c in choices if c != 9)

# --- variant: AB = 24, AD = 15 -> DG = 6
vAB, vAD = 24, 15
*_, vg = chain(A, B, C, Fr(vAD, vAB))
vAG = vg * vAB
assert vAG == 9 and vAD - vAG == 6
assert Fr(15, 24) == Fr(5, 8) and 1 - Fr(5, 8) == Fr(3, 8)
assert Fr(5, 8) * 24 == 15 and 24 - 15 == 9 and 15 - 9 == 6     # BG = AD = 15, AG = 9
assert 24 - 15 == 9                               # DB = 9 = AG (Solution 2 route)
print("variant DG =", vAD - vAG)

# --- figure coordinates (1920x1080, y down). Off-scale before the pause.
A1, B1, C1 = (370.0, 170.0), (170.0, 820.0), (1120.0, 820.0)
def ang(P, Q, R):
    a = (P[0]-Q[0], P[1]-Q[1]); b = (R[0]-Q[0], R[1]-Q[1])
    return math.degrees(math.acos((a[0]*b[0]+a[1]*b[1]) / (math.hypot(*a)*math.hypot(*b))))
angs = [ang(B1, A1, C1), ang(A1, B1, C1), ang(A1, C1, B1)]
print("angles A,B,C:", [round(x, 1) for x in angs])
assert all(abs(x - 90) > 12 and abs(x - 60) > 6 and abs(x - 45) > 4 for x in angs)
for name, tt in [("OFF-scale (pre-pause), AD/AB = 0.58", 0.58), ("to-scale (solutions), AD/AB = 2/3", 2/3)]:
    Dp, Ep, Fp, Gp, *_ = chain(A1, B1, C1, tt)
    print(name, {k: (round(p[0], 1), round(p[1], 1)) for k, p in zip("DEFG", (Dp, Ep, Fp, Gp))})
    if tt == 0.58:
        L = math.dist(A1, B1)
        dg_ab = math.dist(Dp, Gp) / L * 27          # DG measured with AB = 27 as ruler
        dg_ad = math.dist(Dp, Gp) / math.dist(A1, Dp) * 18   # with AD = 18 as ruler
        print("pre-pause ruler DG via AB:", round(dg_ab, 2), "via AD:", round(dg_ad, 2))
        for est in (dg_ab, dg_ad):
            assert min(choices, key=lambda c: abs(c - est)) != 9
# variant figure: off-scale too (true DG/AB = 6/24 = 0.25); draw AD/AB = 0.58
Dp, Ep, Fp, Gp, *_ = chain(A1, B1, C1, 0.58)
est = math.dist(Dp, Gp) / math.dist(A1, B1) * 24
print("variant off-scale (AD/AB=0.58)", {k: (round(p[0], 1), round(p[1], 1)) for k, p in zip("DEFG", (Dp, Ep, Fp, Gp))}, "ruler DG:", round(est, 2))
assert abs(est - 6) > 2
print("ALL OK")
