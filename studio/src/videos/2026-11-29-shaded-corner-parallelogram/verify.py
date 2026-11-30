"""Verify 2026-11-29-shaded-corner-parallelogram (amc_practice_amc8_geometry_template:c1-360).

Parallelogram ABCD, E on AB with AE = 2*EB, DE meets diagonal AC at F, [AEF] = 6. Find [ABCD].
Every number the narration states is checked here (exact Fractions, many random parallelograms).
"""
import math
import random
from fractions import Fraction as Fr

CHOICES = [27, 36, 45, 54, 90]
CORRECT_INDEX = 2


def area(p, q, r):
    return abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / 2


def meet(p1, p2, p3, p4):
    """Intersection of line p1p2 with line p3p4 (exact)."""
    d = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0])
    t = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / d
    return (p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1]))


def setup(e, ax=(Fr(0), Fr(0)), b=Fr(12), d=(Fr(2), Fr(4))):
    """e = AE/AB. Returns points and areas (parallelogram area normalised later)."""
    A = ax
    B = (A[0] + b, A[1])
    D = d
    C = (B[0] + D[0] - A[0], B[1] + D[1] - A[1])
    E = (A[0] + e * (B[0] - A[0]), A[1] + e * (B[1] - A[1]))
    F = meet(A, C, D, E)
    P = 2 * area(A, B, C)
    return dict(A=A, B=B, C=C, D=D, E=E, F=F, P=P)


def scaled_parallelogram(e, shaded):
    s = setup(e)
    return shaded / (area(s["A"], s["E"], s["F"]) / s["P"])


# ---- main answer: random parallelograms, exact arithmetic ----
random.seed(1)
for _ in range(500):
    bx = Fr(random.randint(1, 40))
    d = (Fr(random.randint(-30, 30)), Fr(random.randint(1, 30)))
    s = setup(Fr(2, 3), b=bx, d=d)
    A, B, C, D, E, F, P = (s[k] for k in "ABCDEFP")
    k = Fr(6) / area(A, E, F)          # scale so [AEF] = 6
    assert P * k == 45
    # bowtie: AF:FC = EF:FD = 2:3
    assert (F[0] - A[0]) * 5 == (C[0] - A[0]) * 2 and (F[1] - A[1]) * 5 == (C[1] - A[1]) * 2
    assert (F[0] - E[0]) * 5 == (D[0] - E[0]) * 2
    assert area(A, F, D) * k == 9       # "triangle A F D is nine"
    assert area(A, E, D) * k == 15      # "six plus nine, fifteen"
    assert area(A, E, D) / P == Fr(1, 3)  # "one third of the parallelogram"
    assert area(A, B, C) / P == Fr(1, 2)
    assert area(A, E, C) / area(A, B, C) == Fr(2, 3)
    assert area(A, E, F) / area(A, E, C) == Fr(2, 5)
    assert area(A, E, F) / P == Fr(2, 15)
assert CHOICES[CORRECT_INDEX] == 45
assert Fr(6, 2) == 3 and 3 * 3 == 9 and 6 + 9 == 15 and 3 * 15 == 45  # sol1 lines
assert Fr(1, 2) * Fr(2, 3) == Fr(1, 3)
assert Fr(1, 2) * Fr(2, 3) * Fr(2, 5) == Fr(2, 15)                    # sol2
assert 6 / 2 == 3 and 3 * 15 == 45

# ---- traps, as spoken ----
# B 36: F at the middle of AC -> 1/2 * 2/3 * 1/2 = 1/6 of the whole; 6 * 6 = 36
assert Fr(1, 2) * Fr(2, 3) * Fr(1, 2) == Fr(1, 6) and 6 * 6 == 36
# A 27: F splits AC 2:1 like E splits AB -> AF = 2/3 AC -> 2/9 of the whole; 1/9 = 3, 9 * 3 = 27
assert Fr(1, 2) * Fr(2, 3) * Fr(2, 3) == Fr(2, 9) and Fr(6, 2) * 9 == 27
# D 54: AF = 1/3 AC (like EB = 1/3 AB) -> 1/2 * 2/3 * 1/3 = 1/9; 9 * 6 = 54
assert Fr(1, 2) * Fr(2, 3) * Fr(1, 3) == Fr(1, 9) and 9 * 6 == 54
# E 90: 6 * 15 (treating the shaded triangle as 1/15)
assert 6 * 15 == 90 and 6 / Fr(1, 15) == 90
# the right split: AE : CD = 2 : 3 -> AF = 2/5 AC
assert Fr(2, 2 + 3) == Fr(2, 5)
# no trap story accidentally gives 45
assert 45 not in (36, 27, 54, 90)

# ---- variant: AE = 3 * EB, [AEF] = 9 ----
for _ in range(300):
    bx = Fr(random.randint(1, 40))
    d = (Fr(random.randint(-30, 30)), Fr(random.randint(1, 30)))
    s = setup(Fr(3, 4), b=bx, d=d)
    A, B, C, D, E, F, P = (s[k] for k in "ABCDEFP")
    k = Fr(9) / area(A, E, F)
    assert P * k == 56
    assert area(A, F, D) * k == 12      # "four thirds of nine, twelve"
    assert area(A, E, D) * k == 21      # "nine plus twelve, twenty-one"
    assert area(A, E, D) / P == Fr(3, 8)
assert Fr(4, 3) * 9 == 12 and 9 + 12 == 21 and Fr(1, 2) * Fr(3, 4) == Fr(3, 8)
assert Fr(21, 3) == 7 and 7 * 8 == 56
VARIANT = 56

# ---- off-scale figure checks ----
def nearest(x, opts):
    return min(opts, key=lambda o: abs(o - x))

def rulers(e_drawn, e_true, shaded):
    """Every way a kid could measure the drawing: the whole figure, or one drawn ratio mixed
    with the given ratio. Returns the parallelogram area each one predicts."""
    m_drawn = e_drawn / (1 + e_drawn)        # drawn AF/AC (= drawn EF/ED)
    m_true = e_true / (1 + e_true)
    return {
        "whole figure": shaded / (Fr(1, 2) * e_drawn * m_drawn),
        "given AE, drawn AF/AC (or EF:FD)": shaded / (Fr(1, 2) * e_true * m_drawn),
        "drawn AE, true AF/AC": shaded / (Fr(1, 2) * e_drawn * m_true),
    }

# Pre-pause figure: A(0,0) B(12,0) C(14,4) D(2,4), E at (6.6,0): AE/AB = 0.55 drawn (true 2/3).
E_DRAWN = Fr(11, 20)
for k, v in rulers(E_DRAWN, Fr(2, 3), 6).items():
    print("figure ruler", k, "->", round(float(v), 1))
    assert nearest(v, CHOICES) != 45, (k, v)
assert scaled_parallelogram(E_DRAWN, 6) == rulers(E_DRAWN, Fr(2, 3), 6)["whole figure"]
fig = setup(E_DRAWN)
A, B, C, D, E, F = (fig[k] for k in "ABCDEF")
print("F =", tuple(map(float, F)), " E =", tuple(map(float, E)))

def ang(p, q, r):
    v1 = (float(p[0] - q[0]), float(p[1] - q[1]))
    v2 = (float(r[0] - q[0]), float(r[1] - q[1]))
    c = (v1[0] * v2[0] + v1[1] * v2[1]) / math.hypot(*v1) / math.hypot(*v2)
    return math.degrees(math.acos(c))

angles = {"DAB": ang(D, A, B), "AFE": ang(A, F, E), "AED": ang(A, E, D),
          "ADE": ang(A, D, E), "CAB": ang(C, A, B), "EFC": ang(E, F, C)}
print("angles:", {k: round(v, 1) for k, v in angles.items()})
for k, v in angles.items():
    assert abs(v - 90) > 8, (k, v)     # no accidental right angles
    assert abs(v - 60) > 3 or k == "ADE", (k, v)
dist = lambda p, q: math.dist(tuple(map(float, p)), tuple(map(float, q)))
assert abs(dist(A, D) - dist(D, E)) > 0.5 and abs(dist(A, D) - dist(A, E)) > 0.3  # no accidental isosceles
assert E[0] - A[0] > B[0] - E[0]       # AE still looks longer than EB

# Variant figure: same parallelogram, E slides to (7.2,0): AE/AB = 0.6 drawn (true 3/4), answer 56.
# (No choice row on the variant card, so a margin of 8 is enough.)
for k, v in rulers(Fr(3, 5), Fr(3, 4), 9).items():
    print("variant ruler", k, "->", round(float(v), 1))
    assert abs(v - 56) >= 8, (k, v)
vf = setup(Fr(3, 5))
A, B, C, D, E, F = (vf[k] for k in "ABCDEF")
for v in (ang(A, F, E), ang(A, E, D), ang(A, D, E), ang(E, F, C)):
    assert abs(v - 90) > 8, v
assert min(abs(dist(A, D) - dist(D, E)), abs(dist(A, D) - dist(A, E)), abs(dist(D, E) - dist(A, E))) > 0.5
print("variant F =", tuple(map(float, F)))

print("OK: answer", CHOICES[CORRECT_INDEX], "(choice C), variant", VARIANT)
