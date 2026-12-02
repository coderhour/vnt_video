"""Verification for amc_practice_amc10_geometry_template:c2-061 (answer 1/20, choice C, index 2).

Triangle ABC, D on BC, E on CA, BD/DC = CE/EA = r, AD and BE meet at P, [ABP] = 1/4 [ABC].
Find [DPE] / [ABC].
"""
from fractions import Fraction as F
import math
import sympy as sp


def area(p, q, s):
    return abs((q[0] - p[0]) * (s[1] - p[1]) - (s[0] - p[0]) * (q[1] - p[1])) / 2


def lerp(p, q, t):
    return (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)


def intersect(p1, p2, p3, p4):
    x1, y1 = p1; x2, y2 = p2; x3, y3 = p3; x4, y4 = p4
    d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d
    return lerp(p1, p2, t)


def config(A, B, C, r):
    D = lerp(B, C, r / (r + 1))          # BD/DC = r
    E = lerp(C, A, r / (r + 1))          # CE/EA = r
    P = intersect(A, D, B, E)
    return D, E, P


def fractions(A, B, C, r):
    D, E, P = config(A, B, C, r)
    T = area(A, B, C)
    return {k: v / T for k, v in {
        "ABP": area(A, B, P), "DPE": area(D, P, E), "CDE": area(C, D, E),
        "ABD": area(A, B, D), "BCE": area(B, C, E), "BPD": area(B, P, D),
        "APE": area(A, P, E),
    }.items()}, (D, E, P)


# ---- symbolic: the general formulas used in the video --------------------------------
r = sp.symbols("r", positive=True)
ABP = r / (r**2 + r + 1)                  # mass points: A=r^2, B=1, C=r
CDE = r / (r + 1) ** 2
# mass points: AP/PD = (1+r)/r^2
mA, mB, mC = r**2, 1, r
assert sp.simplify(mB * r - mC * 1) == 0                  # balance on BC: BD = r*DC
assert sp.simplify(mC * r - mA * 1) == 0                  # balance on CA: CE = r*EA
AP_over_AD = (mB + mC) / (mB + mC + mA)
assert sp.simplify(AP_over_AD * r / (r + 1) - ABP) == 0   # [ABP] = AP/AD * [ABD]

# numeric check of the formulas on random triangles and ratios
for (A, B, C) in [((0, 0), (7, 0), (2, 5)), ((420, 140), (180, 760), (960, 760)), ((1, 3), (-4, -2), (6, -1))]:
    for rv in [0.3, 1, 1.7, 2.618, 5]:
        fr, _ = fractions(A, B, C, rv)
        assert math.isclose(fr["ABP"], float(ABP.subs(r, rv)), rel_tol=1e-9)
        assert math.isclose(fr["CDE"], float(CDE.subs(r, rv)), rel_tol=1e-9)
        assert math.isclose(fr["ABD"], rv / (rv + 1)) and math.isclose(fr["BCE"], rv / (rv + 1))
        # equal-area trick: [CDPE] = [ABP]
        assert math.isclose(fr["DPE"] + fr["CDE"], fr["ABP"], rel_tol=1e-9)

# ---- main question ---------------------------------------------------------------------
roots = sp.solve(sp.Eq(ABP, sp.Rational(1, 4)), r)
assert set(roots) == {(3 - sp.sqrt(5)) / 2, (3 + sp.sqrt(5)) / 2}, roots
assert sp.expand(r**2 + r + 1 - 4 * r) == r**2 - 3 * r + 1
for rt in roots:
    assert sp.simplify(rt + 1 / rt - 3) == 0
    assert sp.simplify((rt + 1) ** 2 / rt - 5) == 0          # r + 2 + 1/r = 5
    assert sp.simplify(CDE.subs(r, rt) - sp.Rational(1, 5)) == 0
rbig = (3 + sp.sqrt(5)) / 2
assert sp.simplify(rbig + 1 - (5 + sp.sqrt(5)) / 2) == 0
assert sp.simplify((rbig + 1) ** 2 - (15 + 5 * sp.sqrt(5)) / 2) == 0
assert sp.simplify((15 + 5 * sp.sqrt(5)) - 5 * (3 + sp.sqrt(5))) == 0   # bottom = 5 x top
ans = F(1, 4) - F(1, 5)
assert ans == F(1, 20)

# numeric, independent of the formulas: exact coordinates
for rv in [float(rt) for rt in roots]:
    fr, _ = fractions((0, 0), (7, 0), (2, 5), rv)
    assert math.isclose(fr["ABP"], 0.25, rel_tol=1e-12)
    assert math.isclose(fr["DPE"], 1 / 20, rel_tol=1e-9)
    assert math.isclose(fr["CDE"], 1 / 5, rel_tol=1e-9)

# brute force: scan r, the only r with [ABP]=1/4 give DPE = 1/20
hits = []
for i in range(1, 2000001):
    rv = i / 100000
    a = rv / (rv * rv + rv + 1)
    if abs(a - 0.25) < 2e-6:
        fr, _ = fractions((0, 0), (7, 0), (2, 5), rv)
        hits.append(round(fr["DPE"], 3))
assert hits and set(hits) == {0.05}, set(hits)

choices = [F(1, 30), F(1, 24), F(1, 20), F(1, 12), F(1, 5)]
correct_index = 2
assert choices[correct_index] == ans

# ---- traps -----------------------------------------------------------------------------
# D: midpoints (r = 1): ABP = 1/3, CDE = 1/4, DPE = 1/3 - 1/4 = 1/12
fr, _ = fractions((0, 0), (7, 0), (2, 5), 1)
assert math.isclose(fr["ABP"], 1 / 3) and math.isclose(fr["CDE"], 1 / 4) and math.isclose(fr["DPE"], 1 / 12)
assert F(1, 3) - F(1, 4) == choices[3]
# E: triangle CDE
assert F(1, 5) == choices[4]
# A, B: would need CDE = 1/4 - 1/30 = 13/60, or 1/4 - 1/24 = 5/24
assert F(1, 4) - choices[0] == F(13, 60)
assert F(1, 4) - choices[1] == F(5, 24)

# ---- variant: [ABP] = 1/6 -> r^2 + r + 1 = 6r -> r + 1/r = 5 -> CDE = 1/7 -> DPE = 1/42 ------
vroots = sp.solve(sp.Eq(ABP, sp.Rational(1, 6)), r)
assert set(vroots) == {(5 - sp.sqrt(21)) / 2, (5 + sp.sqrt(21)) / 2}, vroots
for rt in vroots:
    assert sp.simplify(rt + 1 / rt - 5) == 0
    assert sp.simplify(CDE.subs(r, rt) - sp.Rational(1, 7)) == 0
    fr, _ = fractions((0, 0), (7, 0), (2, 5), float(rt))
    assert math.isclose(fr["ABP"], 1 / 6, rel_tol=1e-9)
    assert math.isclose(fr["DPE"], 1 / 42, rel_tol=1e-9)
assert F(1, 6) - F(1, 7) == F(1, 42)
assert F(1, 42) not in choices

# ---- figure coordinates for the builder (screen px, y down) ------------------------------
A, B, C = (420, 140), (180, 760), (960, 760)
rv = float(rbig)
fr, (D, E, P) = fractions(A, B, C, rv)
print("r =", rv)
for name, pt in [("A", A), ("B", B), ("C", C), ("D", D), ("E", E), ("P", P)]:
    print(f"{name} ({pt[0]:.1f}, {pt[1]:.1f})")
print({k: round(v, 4) for k, v in fr.items()})
assert math.isclose(fr["ABP"], 0.25) and math.isclose(fr["DPE"], 0.05)


def ang(p, q, s):
    v1 = (p[0] - q[0], p[1] - q[1]); v2 = (s[0] - q[0], s[1] - q[1])
    c = (v1[0] * v2[0] + v1[1] * v2[1]) / math.hypot(*v1) / math.hypot(*v2)
    return math.degrees(math.acos(c))


angles = [ang(B, A, C), ang(A, B, C), ang(A, C, B)]
print("ABC angles", [round(a, 1) for a in angles])
assert all(abs(a - 90) > 8 for a in angles)
# AD not perpendicular to BE (no fake right angle at P)
apb = ang(A, P, B)
print("angle APB", round(apb, 1))
assert abs(apb - 90) > 8
# D and E visibly not midpoints
assert abs(D[0] - (B[0] + C[0]) / 2) > 100
print("all checks passed: answer 1/20 (C); variant 1/42")
