"""Numeric check: square ABCD side 6, equilateral triangles ABE and BCF inside. EF = 3*sqrt6 - 3*sqrt2 (choice A).
Checks every number the narration says: both solutions, every trap value, the variant (BCF outside)."""
from math import acos, atan2, cos, degrees, dist, isclose, radians, sin, sqrt

r2, r3, r6 = sqrt(2), sqrt(3), sqrt(6)
A, B, C, D = (0, 0), (6, 0), (6, 6), (0, 6)


def apex(P, Q, side):
    """Third corner of the equilateral triangle on PQ, on the left (side=+1) or right (side=-1) of P->Q."""
    a = atan2(Q[1] - P[1], Q[0] - P[0]) + side * radians(60)
    L = dist(P, Q)
    return (P[0] + L * cos(a), P[1] + L * sin(a))


def inside(P):
    return 0 < P[0] < 6 and 0 < P[1] < 6


def angle(P, V, Q):
    """Angle PVQ in degrees."""
    u, w = (P[0] - V[0], P[1] - V[1]), (Q[0] - V[0], Q[1] - V[1])
    return degrees(acos((u[0] * w[0] + u[1] * w[1]) / (dist(P, V) * dist(Q, V))))


# Build E and F by rotation (independent of the formulas below), pick the inside apex.
E = next(p for p in (apex(A, B, 1), apex(A, B, -1)) if inside(p))
F = next(p for p in (apex(B, C, 1), apex(B, C, -1)) if inside(p))
EF = dist(E, F)
choices = [3 * r6 - 3 * r2, 3 * r2, 6 * r3 - 6, 3 * r3, 3 * r6]
correct_index = 0
matches = [i for i, c in enumerate(choices) if isclose(c, EF)]
assert matches == [correct_index], matches
print(f"E = ({E[0]:.4f}, {E[1]:.4f}), F = ({F[0]:.4f}, {F[1]:.4f}), EF = {EF:.6f} -> choice A")

# Equilateral sides (asked scene): AE = BE = BF = CF = 6.
assert all(isclose(dist(*p), 6) for p in ((A, E), (B, E), (B, F), (C, F)))

# Solution 1: coordinates.
h = sqrt(6**2 - 3**2)
assert 6**2 - 3**2 == 36 - 9 == 27 and isclose(h, sqrt(27)) and isclose(sqrt(27), sqrt(9) * r3) and isclose(h, 3 * r3)
assert isclose(E[0], 3) and isclose(E[1], 3 * r3)            # E: three across, 3 root 3 high
assert isclose(F[1], 3) and isclose(F[0], 6 - 3 * r3)        # F: halfway up BC, 3 root 3 left of BC
gx, gy = E[0] - F[0], E[1] - F[1]
assert gx > 0 and gy > 0                                     # E is right of and above F
assert isclose(gx, 3 - (6 - 3 * r3)) and isclose(gx, 3 * r3 - 3) and isclose(gy, 3 * r3 - 3)
assert isclose(EF, r2 * gx)                                  # diagonal of a little square = side * root 2
assert isclose(r2 * 3 * r3, 3 * r6) and isclose(r2 * 3, 3 * r2)
assert 3 < EF < 3.2                                          # "just over three": longer than half the side, barely
assert round(3 * r6, 2) == 7.35 and round(3 * r2, 2) == 4.24 and round(EF, 2) == 3.11
print(f"sol1: gaps {gx:.4f} = {gy:.4f} = 3*sqrt3 - 3, EF = sqrt2 * gap; 3*sqrt6 ~ 7.35, 3*sqrt2 ~ 4.24, EF ~ 3.11")

# Solution 2: triangle BEF, angle 30 at B, drop E onto BF at H.
assert isclose(angle(A, B, F), 90 - 60) and isclose(angle(A, B, E), 60) and isclose(angle(F, B, E), 60 - 30)
# H = foot of the perpendicular from E onto line BF
ux, uy = (F[0] - B[0]) / 6, (F[1] - B[1]) / 6
t = (E[0] - B[0]) * ux + (E[1] - B[1]) * uy
H = (B[0] + t * ux, B[1] + t * uy)
assert 0 < t < 6                                             # H lies between B and F
assert isclose(angle(B, H, E), 90) and isclose(angle(H, E, B), 60)
assert isclose(dist(E, H), 3) and isclose(dist(B, H), 3 * r3) and isclose(dist(H, F), 6 - 3 * r3)
assert isclose((6 - 3 * r3) ** 2, 36 - 2 * 6 * 3 * r3 + 27) and 2 * 6 * 3 == 36
assert isclose(3**2 + (6 - 3 * r3) ** 2, 72 - 36 * r3) and 9 + 36 + 27 == 72
assert isclose(EF**2, 72 - 36 * r3)
# Squaring choice A: 54 + 18 - 2 * 3root6 * 3root2 = 54 + 18 - 18 root12 = 72 - 36 root3
assert isclose((3 * r6) ** 2, 54) and isclose((3 * r2) ** 2, 18)
assert isclose(2 * 3 * r6 * 3 * r2, 18 * sqrt(12)) and isclose(18 * sqrt(12), 36 * r3)
assert isclose((3 * r6 - 3 * r2) ** 2, 54 + 18 - 36 * r3)
print(f"sol2: angle FBE = 30, EH = 3, BH = 3*sqrt3, HF = 6 - 3*sqrt3, EF^2 = 72 - 36*sqrt3 = {EF**2:.6f}")

# Traps.
# B: E and F at the midpoints of DC and DA -> gaps 3 and 3 -> 3 root 2. But the triangles are only root 27 tall < root 36 = 6.
Em, Fm = (3, 6), (0, 3)
assert Em == ((D[0] + C[0]) / 2, (D[1] + C[1]) / 2) and Fm == ((D[0] + A[0]) / 2, (D[1] + A[1]) / 2)
assert Em[0] - Fm[0] == 3 and Em[1] - Fm[1] == 3 and isclose(dist(Em, Fm), choices[1])
assert sqrt(27) < sqrt(36) == 6
# C: add the two gaps instead of taking the diagonal.
assert isclose(gx + gy, choices[2]) and EF < gx + gy
# D: the triangle's height.
assert isclose(h, choices[3])
# E: drop the "minus three" from each gap -> gap 3 root 3 -> root 2 * 3 root 3 = 3 root 6.
assert isclose(r2 * 3 * r3, choices[4])
print("traps: B", round(choices[1], 4), "C", round(choices[2], 4), "D", round(choices[3], 4), "E", round(choices[4], 4))

# Variant: same square, BCF drawn OUTSIDE. EF = 6 root 2 (the square's diagonal).
Fo = next(p for p in (apex(B, C, 1), apex(B, C, -1)) if not inside(p))
assert isclose(Fo[0], 6 + 3 * r3) and isclose(Fo[1], 3)
assert isclose(angle(E, B, C), 90 - 60) and isclose(angle(C, B, Fo), 60) and isclose(angle(E, B, Fo), 30 + 60)
EFv = dist(E, Fo)
assert isclose(EFv**2, 36 + 36) and 36 + 36 == 72 and isclose(sqrt(72), sqrt(36) * r2)
assert isclose(EFv, 6 * r2) and isclose(EFv, dist(B, D))
# grid check of the variant: gaps 3 root 3 + 3 across and 3 root 3 - 3 up
assert isclose(Fo[0] - E[0], 3 * r3 + 3) and isclose(E[1] - Fo[1], 3 * r3 - 3)
assert isclose((3 * r3 + 3) ** 2 + (3 * r3 - 3) ** 2, 72)
assert not any(isclose(EFv, c) for c in choices)             # the variant answer isn't one of the original choices
print(f"variant (BCF outside): angle EBF = 90, EF = sqrt72 = 6*sqrt2 = {EFv:.6f} = diagonal BD")

# Figure coordinates for the builder (bank SVG: 40 px per unit, y down, A at (0,240)).
sv = lambda P: (round(40 * P[0], 1), round(240 - 40 * P[1], 1))
assert sv(E) == (120.0, 32.2) and sv(F) == (32.2, 120.0)
print("svg: E", sv(E), "F", sv(F), "H", sv(H), "variant F", sv(Fo))
print("ok")
