"""Checks for 2026-12-15-circle-on-the-median (amc_practice_amc10_geometry_template:c4-001).

Triangle ABC, AB = 12, AC = 20, D = foot of the altitude from A, M = midpoint of BC, D between B and M,
circle ADM tangent to line AB. Area of ABC? Answer 96 (choice B, index 1).
Run: python3 verify.py   (asserts everything; prints the figure coordinates for the builder)
"""
import math
from fractions import Fraction as F

CHOICES = [48, 96, 120, 160, 192]
CORRECT_INDEX = 1


def circumcenter(P, Q, R):
    ax, ay = P; bx, by = Q; cx, cy = R
    d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
    ux = ((ax*ax + ay*ay) * (by - cy) + (bx*bx + by*by) * (cy - ay) + (cx*cx + cy*cy) * (ay - by)) / d
    uy = ((ax*ax + ay*ay) * (cx - bx) + (bx*bx + by*by) * (ax - cx) + (cx*cx + cy*cy) * (bx - ax)) / d
    return ux, uy


def foot(P, Q, R):
    """foot of the perpendicular from P to line QR, and its parameter t (Q + t(R-Q))"""
    dx, dy = R[0] - Q[0], R[1] - Q[1]
    t = ((P[0] - Q[0]) * dx + (P[1] - Q[1]) * dy) / (dx * dx + dy * dy)
    return (Q[0] + t * dx, Q[1] + t * dy), t


def setup(ab, ac, theta):
    A = (0.0, 0.0); B = (float(ab), 0.0); C = (ac * math.cos(theta), ac * math.sin(theta))
    M = ((B[0] + C[0]) / 2, (B[1] + C[1]) / 2)
    D, t = foot(A, B, C)
    return A, B, C, M, D, t


def brute_force(ab, ac):
    """Independent check, no Thales: sweep the angle at A. The circle ADM is tangent to line AB (the x-axis) at A
    exactly when its centre lies straight above A (centre x = 0). Keep only roots with D strictly between B and M."""
    sols = []
    N = 200000
    def f(th):
        A, B, C, M, D, t = setup(ab, ac, th)
        return circumcenter(A, D, M)[0]
    prev_th, prev = None, None
    for i in range(1, N):
        th = math.pi * i / N
        try:
            v = f(th)
        except ZeroDivisionError:
            prev_th, prev = None, None
            continue
        if prev is not None and prev * v < 0 and abs(v) < 1 and abs(prev) < 1:
            lo, hi = prev_th, th
            for _ in range(80):
                mid = (lo + hi) / 2
                if f(lo) * f(mid) <= 0: hi = mid
                else: lo = mid
            A, B, C, M, D, t = setup(ab, ac, lo)
            if 1e-9 < t < 0.5 - 1e-9:  # D strictly between B (t=0) and M (t=1/2)
                sols.append(0.5 * ab * ac * math.sin(lo))
        prev_th, prev = th, v
    return sols


# ---------- main question ----------
sols = brute_force(12, 20)
assert len(sols) == 1, sols
assert abs(sols[0] - 96) < 1e-6, sols
assert CHOICES[CORRECT_INDEX] == 96

# Solution 1 (median doubling): AM is a diameter (angle ADM = 90), tangent at A => AB _|_ AM.
# A' = reflection of A in M; ABA'C parallelogram, BA' = AC = 20; right triangle B A A' with legs 12, AA'
AA2 = 20**2 - 12**2
assert AA2 == 256 and math.isqrt(AA2) ** 2 == AA2
AAp = math.isqrt(AA2); assert AAp == 16
AM = F(AAp, 2); assert AM == 8
area_ABM = F(1, 2) * 12 * AM; assert area_ABM == 48
assert 2 * area_ABM == 96
assert F(1, 2) * 12 * AAp == 96          # triangle ABA' has the same area as ABC
assert (12, 16, 20) == (4 * 3, 4 * 4, 4 * 5)   # a 3-4-5 triangle times 4

# Solution 2 (coordinates): A(0,0), B(12,0), M(0,m), C = 2M - B = (-12, 2m); AC^2 = 144 + 4m^2 = 400
for m in range(1, 50):
    if 144 + (2 * m) ** 2 == 400:
        break
assert m == 8
A, B, M, C = (0, 0), (12, 0), (0, 8), (-12, 16)
assert (M[0] * 2 - B[0], M[1] * 2 - B[1]) == C
assert C[0] ** 2 + C[1] ** 2 == 400 and B[0] ** 2 + B[1] ** 2 == 144
shoelace = abs(A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1])) / 2
assert shoelace == 96 and F(1, 2) * 12 * 16 == 96    # base AB = 12, height of C = 16
# exact D, circle check, D between B and M
Dx, Dy = F(12) + F(9, 26) * (-24), F(9, 26) * 16
t = F(-(12 * -24), (24 ** 2 + 16 ** 2)); assert t == F(9, 26) and 0 < t < F(1, 2)
assert (Dx - 0) * (-24) + (Dy - 0) * 16 == 0  # AD _|_ BC
assert Dx ** 2 + (Dy - 4) ** 2 == 16           # D on the circle with diameter AM (centre (0,4), r 4)
BC2 = 24 ** 2 + 16 ** 2; assert BC2 == 832      # BC = 8 sqrt 13
assert 12**2 + 20**2 < BC2                       # angle A is obtuse (so it is NOT a right angle: trap 120)
# Apollonius cross-check: AB^2 + AC^2 = 2 AM^2 + 2 BM^2 with BM^2 = AB^2 + AM^2
assert 144 + 400 == 2 * 64 + 2 * (144 + 64)

# ---------- traps ----------
assert F(1, 2) * 12 * 8 == 48            # A: area of ABM, not doubled
assert F(1, 2) * 12 * 20 == 120          # C: right angle at A of ABC
assert F(1, 2) * 20 * 16 == 160          # D: AC instead of AB beside AA' = 16
assert 2 * F(1, 2) * 12 * 16 == 192      # E: AM = 16 instead of 8
assert math.sin(math.acos((144 + 400 - 832) / (2 * 12 * 20))) * 120 - 96 < 1e-9  # real area = 120 sin A = 96

# ---------- variant: AB = 5, AC = 13 (same conditions) -> AA' = 12, AM = 6, area 30 ----------
vs = brute_force(5, 13)
assert len(vs) == 1 and abs(vs[0] - 30) < 1e-6, vs
assert 13**2 - 5**2 == 144 and math.isqrt(144) == 12
assert F(1, 2) * 5 * 6 * 2 == 30 and F(1, 2) * 5 * 12 == 30
tv = F(5 * 10, 10 ** 2 + 12 ** 2); assert 0 < tv < F(1, 2)    # D between B and M in the variant
# variant traps (not narrated, sanity): 15 (undoubled), 32.5 (right angle at A), 60 (AM = 12)
assert F(1, 2) * 5 * 6 == 15 and F(1, 2) * 5 * 13 == F(65, 2) and F(1, 2) * 5 * 12 * 2 == 60

# ---------- figure coordinates (BC horizontal, A above) for the builder ----------
def rotate_to_bc(points, Bp, Cp):
    ang = math.atan2(Cp[1] - Bp[1], Cp[0] - Bp[0])
    out = {}
    for k, (x, y) in points.items():
        x0, y0 = x - Bp[0], y - Bp[1]
        c, s = math.cos(-ang), math.sin(-ang)
        out[k] = (x0 * c - y0 * s, x0 * s + y0 * c)
    # A must be above BC (y > 0)
    if out['A'][1] < 0:
        out = {k: (x, -y) for k, (x, y) in out.items()}
    return out

def angle(P, Q, R):
    v1 = (P[0] - Q[0], P[1] - Q[1]); v2 = (R[0] - Q[0], R[1] - Q[1])
    return math.degrees(math.acos((v1[0]*v2[0] + v1[1]*v2[1]) / math.hypot(*v1) / math.hypot(*v2)))

if __name__ == '__main__':
    for name, (ab, ac, Cc, Mm) in {'main': (12, 20, (-12, 16), (0, 8)), 'variant': (5, 13, (-5, 12), (0, 6))}.items():
        Bb = (ab, 0)
        Dd, _ = foot((0, 0), Bb, Cc)
        Ap = (2 * Mm[0], 2 * Mm[1])
        O = (Mm[0] / 2, Mm[1] / 2)
        pts = {'A': (0, 0), 'B': Bb, 'C': Cc, 'M': Mm, 'D': Dd, "A'": Ap, 'O': O}
        r = rotate_to_bc(pts, Bb, Cc)
        print(name, {k: (round(x, 3), round(y, 3)) for k, (x, y) in r.items()}, 'r =', math.hypot(*Mm) / 2)
        print('  angles: BAC %.1f  ABC %.1f  ACB %.1f  BAM %.1f  MAC %.1f  DAM %.1f  BAD %.1f  DAC %.1f' % (
            angle(Bb, (0, 0), Cc), angle((0, 0), Bb, Cc), angle((0, 0), Cc, Bb), angle(Bb, (0, 0), Mm),
            angle(Mm, (0, 0), Cc), angle(Dd, (0, 0), Mm), angle(Bb, (0, 0), Dd), angle(Dd, (0, 0), Cc)))
    print('all checks passed')
