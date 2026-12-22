"""Verify amc_practice_amc10_geometry_template:c1-349 (exterior angle bisector length).

AB = 8, AC = 6, BC = 7; the bisector of the exterior angle at A meets line BC at E beyond C.
Answer: AE = 6*sqrt(15) (choice B, index 1). Variant: AB = 6, AC = 4, BC = 5 -> AE = 3*sqrt(14).
"""
from fractions import Fraction as Fr
import math, random

CHOICES = {"A": 12**2 * 3, "B": 6**2 * 15, "C": 14**2 * 3, "D": 2**2 * 159, "E": 4**2 * 42}  # squared values
CORRECT_INDEX = 1


def place(c, b, a):
    """B=(0,0), C=(a,0), A above; AB=c, AC=b. Returns A's foot x (exact) and height^2 (exact)."""
    x = Fr(c * c - b * b + a * a, 2 * a)
    return x, Fr(c * c) - x * x


def unit(v):
    n = math.hypot(*v)
    return (v[0] / n, v[1] / n)


def exterior_E_numeric(c, b, a):
    """Intersect the exterior bisector at A with line BC by real geometry (no ratio rule)."""
    x, h2 = place(c, b, a)
    A = (float(x), math.sqrt(h2)); B = (0.0, 0.0); C = (float(a), 0.0)
    uX = unit((A[0] - B[0], A[1] - B[1]))       # direction of ray BA past A (ray AX)
    uC = unit((C[0] - A[0], C[1] - A[1]))       # direction A -> C
    d = (uX[0] + uC[0], uX[1] + uC[1])          # bisects angle XAC (the exterior angle)
    t = -A[1] / d[1]                            # hit y = 0
    return A, (A[0] + t * d[0], 0.0)


def solve(c, b, a):
    # Step 1: parallel-line trick. AF = AC = b, BF = c - b, BC : BE = BF : BA.
    BE = Fr(a * c, c - b); CE = BE - a
    assert BE / CE == Fr(c, b)                  # exterior bisector theorem
    # Solution 1: height from A, foot H.
    x, h2 = place(c, b, a)
    assert Fr(c * c) - x * x == Fr(b * b) - (a - x) ** 2
    HE = BE - x
    ae2_height = HE * HE + h2
    # Solution 2: Stewart on triangle ABE, cevian AC, BC = a, CE.
    ae2_stewart = (BE * (b * b + a * CE) - c * c * CE) / a
    # Shortcut: AE^2 = EB*EC - AB*AC
    ae2_short = BE * CE - b * c
    assert ae2_height == ae2_stewart == ae2_short, (ae2_height, ae2_stewart, ae2_short)
    return BE, CE, x, h2, HE, ae2_height


# ---------- main question ----------
BE, CE, x, h2, HE, ae2 = solve(8, 6, 7)
assert (BE, CE) == (28, 21)
assert x == Fr(11, 2) and h2 == Fr(135, 4) and HE == Fr(45, 2)
assert 0 < x < 7                                # foot H lies between B and C
assert HE * HE == Fr(2025, 4) and HE * HE + h2 == Fr(2160, 4) == 540
assert ae2 == 540 == 36 * 15
# Stewart arithmetic exactly as narrated
assert 64 * 21 + 7 * 540 == 28 * (36 + 7 * 21)
assert 64 * 3 == 192 and 4 * 183 == 732 and 732 - 192 == 540
assert 28 * 21 == 588 and 8 * 6 == 48 and 588 - 48 == 540
# numeric geometry: E from the actual bisector, not from the ratio rule
A, E = exterior_E_numeric(8, 6, 7)
assert abs(E[0] - 28) < 1e-9
assert abs(math.dist(A, E) ** 2 - 540) < 1e-9
assert abs(math.dist(A, E) - 6 * math.sqrt(15)) < 1e-9
# the answer among the choices
matches = [k for k, v in CHOICES.items() if v == 540]
assert matches == ["B"] and "ABCDE".index("B") == CORRECT_INDEX

# parallel-line trick checked with coordinates: F on AB with CF || AE, AF = 6, angles equal
Ax, Ay = A
dAE = (E[0] - Ax, E[1] - Ay)
# F = B + s*(A - B), CF parallel to AE  -> solve cross((F - C), dAE) = 0
s = ((7 - 0) * dAE[1] - 0) / (Ax * dAE[1] - Ay * dAE[0])
F = (s * Ax, s * Ay)
assert 0 < s < 1 and abs(math.dist(A, F) - 6) < 1e-9 and abs(math.dist((0, 0), F) - 2) < 1e-9
assert abs(math.dist(F, (7, 0)) * 4 - math.dist(A, E)) < 1e-9   # BFC is a 1/4 copy of BAE

def ang(P, Q, R):
    v = (P[0] - Q[0], P[1] - Q[1]); w = (R[0] - Q[0], R[1] - Q[1])
    return math.degrees(math.acos((v[0] * w[0] + v[1] * w[1]) / math.hypot(*v) / math.hypot(*w)))
X = (Ax + (Ax - 0) * 0.5, Ay + Ay * 0.5)        # point on ray BA past A
half = ang(X, A, E)
assert abs(half - ang(E, A, (7, 0))) < 1e-9      # AE bisects the exterior angle
assert abs(ang(A, (7, 0), F) - half) < 1e-9      # angle ACF (Z angles)
assert abs(ang(A, F, (7, 0)) - half) < 1e-9      # angle AFC (corresponding angles)

# ---------- traps ----------
assert 14 ** 2 * 3 == 588 == 28 * 21             # C: forgets to subtract 48
assert 2 ** 2 * 159 == 636 == 588 + 48           # D: adds 48
assert 12 ** 2 * 3 == 432                        # A: too short
assert 4 ** 2 * 42 == 672                        # E: too long
low, high = HE * HE, HE * HE + 36                # AE > HE; height < AC = 6
assert low == Fr(2025, 4) and high == Fr(2169, 4)  # about 506 and about 542
assert round(float(low)) == 506 and int(high) == 542
assert h2 < 36 and low < 540 < high
assert 432 < low                                 # A too short
for v in (588, 636, 672):
    assert v > high                              # C, D, E too long
assert 12 * math.sqrt(3) < 21 < 6 * math.sqrt(15)

# ---------- variant: AB = 6, AC = 4, BC = 5 ----------
BE, CE, x, h2, HE, ae2 = solve(6, 4, 5)
assert (BE, CE) == (15, 10) and Fr(6 - 4, 6) == Fr(1, 3)
assert ae2 == 126 == 9 * 14 and 15 * 10 - 6 * 4 == 126
A, E = exterior_E_numeric(6, 4, 5)
assert abs(E[0] - 15) < 1e-9 and abs(math.dist(A, E) - 3 * math.sqrt(14)) < 1e-9
assert 4 + 5 > 6

# ---------- shortcut AE^2 = EB*EC - AB*AC holds for random triangles ----------
rng = random.Random(7)
for _ in range(2000):
    b = rng.uniform(1, 10); c = b + rng.uniform(0.2, 5)
    a = rng.uniform(c - b + 0.05, b + c - 0.05)
    xx = (c * c - b * b + a * a) / (2 * a); hh = math.sqrt(c * c - xx * xx)
    Ap = (xx, hh); Cp = (a, 0.0)
    uX = unit(Ap); uC = unit((Cp[0] - xx, -hh)); d = (uX[0] + uC[0], uX[1] + uC[1])
    Ex = xx - hh / d[1] * d[0]
    EB, EC = Ex, Ex - a
    assert EC > 0 and abs(EB / EC - c / b) < 1e-7
    assert abs((Ex - xx) ** 2 + hh * hh - (EB * EC - b * c)) < 1e-6 * EB * EC

print("all checks pass: AE = 6*sqrt(15) (choice B); variant AE = 3*sqrt(14)")
