"""Verify every number in the angle bisector theorem formula video (run: python3 verify.py)."""
from fractions import Fraction as F
import math


def angle(p, q, r):
    """Angle at q between rays q->p and q->r, in degrees."""
    a = (p[0] - q[0], p[1] - q[1])
    b = (r[0] - q[0], r[1] - q[1])
    return math.degrees(math.acos((a[0] * b[0] + a[1] * b[1]) / (math.hypot(*a) * math.hypot(*b))))


def apex(ab, ac, bc):
    """B = (0,0), C = (bc,0), A above BC with |AB| = ab, |AC| = ac."""
    x = (ab * ab - ac * ac + bc * bc) / (2 * bc)
    return (x, math.sqrt(ab * ab - x * x))


def foot(p, a, b):
    """Foot of the perpendicular from p to line ab."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)
    return (a[0] + t * dx, a[1] + t * dy)


def area(p, q, r):
    return abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / 2


def close(x, y):
    return abs(x - y) < 1e-9


# --- Figure F (own): AB = 6, AC = 8, BC = 7. Bisector from A hits BC at D with BD = 3, DC = 4 ---
B, C = (0.0, 0.0), (7.0, 0.0)
A = apex(6, 8, 7)
assert close(A[0], 1.5) and close(A[1], math.sqrt(33.75))      # A = (1.5, 5.809)
D = (3.0, 0.0)
assert close(angle(B, A, D), angle(D, A, C))                     # AD really bisects angle A
assert F(3, 4) == F(6, 8) == F(3, 4)                             # check: 3/4 = 6/8 = three quarters
assert abs(D[0] - 3.5) > 0.4                                     # hook: D is NOT the midpoint (3.5), it's nearer B
assert 3 < 4 and 6 < 8                                           # shorter side gets the shorter piece
H = (A[0], 0.0)                                                  # height from A, foot at (1.5, 0)
P, Q = foot(D, A, B), foot(D, A, C)                              # drops from D to AB and AC
dP, dQ = math.dist(D, P), math.dist(D, Q)
assert close(dP, dQ)                                             # the fold: same length
# Proof, numerically: [ABD]/[ADC] = BD/DC (same height h) = AB/AC (same height d)
r = area(A, B, D) / area(A, D, C)
assert close(r, 3 / 4) and close(area(A, B, D), 0.5 * 3 * A[1]) and close(area(A, B, D), 0.5 * 6 * dP)
assert close(area(A, D, C), 0.5 * 4 * A[1]) and close(area(A, D, C), 0.5 * 8 * dQ)
# Fold: reflecting B over line AD lands on ray AC at distance 6 from A (B' inside AC, since 6 < 8)
ux, uy = (D[0] - A[0]) / math.dist(A, D), (D[1] - A[1]) / math.dist(A, D)
vx, vy = B[0] - A[0], B[1] - A[1]
dot = vx * ux + vy * uy
Bp = (A[0] + 2 * dot * ux - vx, A[1] + 2 * dot * uy - vy)
assert close(math.dist(A, Bp), 6) and close(math.dist(A, Bp) + math.dist(Bp, C), 8)
Pp = (A[0] + 2 * ((P[0] - A[0]) * ux + (P[1] - A[1]) * uy) * ux - (P[0] - A[0]),
      A[1] + 2 * ((P[0] - A[0]) * ux + (P[1] - A[1]) * uy) * uy - (P[1] - A[1]))
assert close(Pp[0], Q[0]) and close(Pp[1], Q[1])                 # the drop to AB folds onto the drop to AC
print(f"Figure F: A={A[0]:.3f},{A[1]:.3f}  P={P[0]:.3f},{P[1]:.3f}  Q={Q[0]:.3f},{Q[1]:.3f}  d={dP:.3f}  B'={Bp[0]:.3f},{Bp[1]:.3f}")

# General theorem on many triangles (theorem holds for any triangle)
for ab, ac, bc in [(4, 6, 5), (9, 11, 5), (8, 8, 4.8), (6, 10, 8), (5, 7, 9), (3, 13, 12)]:
    a_ = apex(ab, ac, bc)
    bd = bc * ab / (ab + ac)
    d_ = (bd, 0.0)
    assert close(angle((0, 0), a_, d_), angle(d_, a_, (bc, 0)))

# --- Example 1 (bank amc_practice_amc10_geometry_template:c1-303, no choices shown): BD = 3, DC = 5, AB = 6 -> AC = 10 ---
ac1 = F(6) * F(5, 3)
assert ac1 == 10 and F(3, 5) == F(6, ac1) and 6 == 2 * 3 and 2 * 5 == 10
B1, C1 = (0.0, 0.0), (8.0, 0.0)
A1 = apex(6, 10, 8)
assert close(A1[0], 0) and close(A1[1], 6)                       # it is the 6-8-10 triangle: A = (0,6)
assert close(angle(B1, A1, (3, 0)), angle((3, 0), A1, C1))       # D = (3,0) on the bisector
# traps on Example 1: shift +3 gives 8; flipped pairing 3/5 = AC/6 gives 18/5; midpoint would need BD = DC
assert 6 - 3 == 3 and 5 + 3 == 8 and F(3, 5) * 6 == F(18, 5) and F(18, 5) == F(36, 10)
# bank's choice notes (not used on screen): 6+3 = 9, 6+5 = 11

# --- Example 2 (bank amc_practice_amc10_geometry_template:c1-318, own choices): AB = AC, bisector of B meets AC at E ---
ae, ec = 5, 3
ac2 = ae + ec
assert ac2 == 8
bc2 = F(ec * ac2, ae)                                           # AE/EC = BA/BC -> 5/3 = 8/BC
assert bc2 == F(24, 5) and 5 * bc2 == 3 * 8 == 24
B2, C2 = (0.0, 0.0), (float(bc2), 0.0)
A2 = apex(8, 8, float(bc2))
E2 = (A2[0] + F(5, 8) * (C2[0] - A2[0]), A2[1] * F(3, 8))
E2 = (float(E2[0]), float(E2[1]))
assert close(math.dist(A2, E2), 5) and close(math.dist(E2, C2), 3)
assert close(angle(A2, B2, E2), angle(E2, B2, C2))              # BE bisects angle B
print(f"Ex2: A={A2[0]:.4f},{A2[1]:.4f}  E={E2[0]:.4f},{E2[1]:.4f}")
choices2 = [F(3), F(24, 5), F(5), F(8), F(40, 3)]
assert sorted(choices2) == choices2 and choices2.index(bc2) == 1   # answer B
assert F(8) * F(5, 3) == F(40, 3)                               # flipped ratio
# if BC were 8 the triangle is equilateral and the bisector from B hits the midpoint: AE = EC = 4, not 5 and 3
assert F(8, 8) == 1 and F(5, 3) != 1

# --- Example 3 (bank amc_practice_amc10_geometry_template:c1-411, own choices): AB 9, AC 11, BC 5, incenter I ---
ab3, ac3, bc3 = 9, 11, 5
parts = ab3 + ac3
assert parts == 20 and F(bc3, parts) == F(1, 4)
bd3, dc3 = F(9, 4), F(11, 4)
assert bd3 == 9 * F(1, 4) and dc3 == 11 * F(1, 4) and bd3 + dc3 == 5
ratio = F(ab3) / bd3
assert ratio == 4 and F(ac3) / dc3 == 4 and F(ab3 + ac3, bc3) == 4
B3, C3 = (0.0, 0.0), (5.0, 0.0)
A3 = apex(9, 11, 5)
I3 = ((5 * A3[0] + 11 * B3[0] + 9 * C3[0]) / 25, (5 * A3[1] + 11 * B3[1] + 9 * C3[1]) / 25)
D3 = (2.25, 0.0)
assert close(angle(B3, A3, D3), angle(D3, A3, C3))
assert close(angle(A3, B3, I3), angle(I3, B3, C3)) and close(angle(A3, C3, I3), angle(I3, C3, B3))
assert close(math.dist(A3, I3) / math.dist(I3, D3), 4)
print(f"Ex3: A={A3[0]:.4f},{A3[1]:.4f}  I={I3[0]:.4f},{I3[1]:.4f}  D=2.25,0")
choices3 = [F(9, 11), F(9, 5), F(11, 5), F(9, 4), F(4)]
assert sorted(choices3) == choices3 and choices3.index(ratio) == 4   # answer E
assert F(9, 11) == F(ab3, ac3) == bd3 / dc3                         # = BD/DC, not AI/ID
assert F(9, 5) == F(ab3, bc3) and F(11, 5) == F(ac3, bc3)           # whole BC instead of a piece
assert F(9, 4) == bd3                                                # BD itself
print("all checks pass")
