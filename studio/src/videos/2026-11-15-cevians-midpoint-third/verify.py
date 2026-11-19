"""Verify 2026-11-15-cevians-midpoint-third (amc_practice_amc8_geometry_template:c1-624).

Triangle ABC, D midpoint of BC, E on AC with AE = 2*EC, AD and BE cross at P, AD = 20. Find AP.
Exact arithmetic (Fractions) on several triangles, including the bank figure's coordinates.
"""
from fractions import Fraction as Fr

CHOICES = [10, 12, 15, 16, 18]
CORRECT_INDEX = 3


def lerp(p, q, t):
    return (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)


def cross(p, q, r, s):
    """Intersection of lines PQ and RS: returns (t, u) with point = P + t(Q-P) = R + u(S-R)."""
    d1 = (q[0] - p[0], q[1] - p[1])
    d2 = (s[0] - r[0], s[1] - r[1])
    den = d1[0] * d2[1] - d1[1] * d2[0]
    w = (r[0] - p[0], r[1] - p[1])
    t = (w[0] * d2[1] - w[1] * d2[0]) / den
    u = (w[0] * d1[1] - w[1] * d1[0]) / den
    return t, u


def solve(A, B, C, k):
    """AE = k*EC. Returns AP/AD, BP/BE, F (DF || BE on AC) as fraction AF/AC."""
    D = lerp(B, C, Fr(1, 2))
    E = lerp(A, C, Fr(k, k + 1))
    t, u = cross(A, D, B, E)
    # F on AC with DF || BE: F = A + f(C-A), (F - D) x (E - B) = 0
    f, _ = cross(A, C, D, (D[0] + E[0] - B[0], D[1] + E[1] - B[1]))
    return t, u, f


def F(x):
    return Fr(x).limit_denominator(10**6) if isinstance(x, float) else Fr(x)


triangles = [
    # bank figure (SVG coords)
    ((F("91.8"), F(30)), (F(30), F(200)), (F("246.4"), F(200))),
    ((Fr(0), Fr(6)), (Fr(0), Fr(0)), (Fr(6), Fr(0))),
    ((Fr(1), Fr(9)), (Fr(-3), Fr(0)), (Fr(11), Fr(2))),
    ((Fr(5), Fr(7)), (Fr(0), Fr(0)), (Fr(2), Fr(-4))),
]

for A, B, C in triangles:
    t, u, f = solve(A, B, C, 2)
    assert t == Fr(4, 5), t          # AP / AD = 4/5
    assert u == Fr(3, 5), u          # BP / BE = 3/5  (trap B)
    assert f == Fr(5, 6), f          # AF / AC = 5/6 -> F is the midpoint of EC
ap = Fr(4, 5) * 20
assert ap == 16 and CHOICES.index(ap) == CORRECT_INDEX
print("answer: AP =", ap, "-> choice", "ABCDE"[CORRECT_INDEX])

# Solution 1 (parallel line, units): EC = 2 units, AE = 4, EF = FC = 1, AF = 5, AP/AD = AE/AF
EC, AE = 2, 4
EF = FC = Fr(EC, 2)
AF = AE + EF
assert (EF, FC, AF) == (1, 1, 5) and Fr(AE, AF) * 20 == 16
print("sol1: EC=2, AE=4, EF=FC=1, AF=5, AP = 4/5 * 20 = 16")

# Solution 2 (seesaw / mass points): B=2, C=2, A=1 (1*AE(2) == 2*EC(1)), D=4, E=3
mB, mC = 2, 2
mA = Fr(mC * 1, 2)                   # weight*distance at E: mA*2 = mC*1
assert mA == 1
mD, mE = mB + mC, mA + mC
assert (mD, mE) == (4, 3)
assert Fr(mD, mA + mD) * 20 == 16    # AP : PD = mD : mA = 4 : 1, 5 parts of 4
assert Fr(mE, mB + mE) == Fr(3, 5)   # BP : PE = mE : mB = 3 : 2
print("sol2: weights A=1 B=2 C=2, D=4, E=3; AP:PD = 4:1 -> 16; BP:PE = 3:2")

# Traps
assert Fr(1, 2) * 20 == 10                       # A: P as midpoint of AD
assert Fr(3, 5) * 20 == 12                       # B: BE's 3/5 used on AD
wrong_mB = 1                                     # C: forgot B must equal C
assert Fr(wrong_mB + mC, mA + wrong_mB + mC) * 20 == 15
assert 20 - 18 == 2 and Fr(18, 2) == 9           # E: PD = 2, a 9 : 1 split (true split 4 : 1)
assert Fr(16, 4) == 4
print("traps: A=10 (midpoint), B=12 (3/5 of BE), C=15 (B weight 1, D=3), E=18 (PD=2, 9:1)")

# Variant: AE = 3*EC, AD = 28 -> AP/AD = 6/7, AP = 24
for A, B, C in triangles:
    t, u, f = solve(A, B, C, 3)
    assert t == Fr(6, 7), t
    assert f == Fr(7, 8), f          # EC = 2 units, AE = 6, EF = 1, AF = 7 -> AF/AC = 7/8
vB = vC = 3
vA = Fr(vC * 1, 3)
assert vA == 1 and vB + vC == 6
assert Fr(28, 7) == 4 and 6 * 4 == 24 and Fr(6, 7) * 28 == 24
print("variant: AE = 3 EC, AD = 28 -> weights A=1, B=C=3, D=6; AP:PD = 6:1; AP = 24")

# Figure sanity for the builder: AD not perpendicular to BE, P label point
A, B, C = triangles[0]
D = lerp(B, C, Fr(1, 2)); E = lerp(A, C, Fr(2, 3)); P = lerp(A, D, Fr(4, 5)); Fp = lerp(A, C, Fr(5, 6))
dot = (D[0] - A[0]) * (E[0] - B[0]) + (D[1] - A[1]) * (E[1] - B[1])
assert dot != 0
print("figure (SVG units): D=%s E=%s F=%s P=%s" % tuple(tuple(round(float(c), 2) for c in pt) for pt in (D, E, Fp, P)))
print("all checks pass")
