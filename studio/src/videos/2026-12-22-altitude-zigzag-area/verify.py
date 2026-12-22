"""Checks for amc_practice_amc10_geometry_template:c2-046 (altitude, then perpendiculars to both legs).

Right triangle ABC, right angle at C. D = foot of the altitude from C to AB.
E, F = feet of perpendiculars from D to AC and BC. AE = 2, BF = 16. Area of ABC?
Answer: 100 (choice D, correct_index 3). Variant: AE = 1, BF = 27 -> 150.
"""
from fractions import Fraction as Fr
import math

CHOICES = [40, 50, 64, 100, 200]
CORRECT_INDEX = 3


def foot(P, A, B):
    (ax, ay), (bx, by), (px, py) = A, B, P
    dx, dy = bx - ax, by - ay
    t = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)
    assert -1e-12 <= t <= 1 + 1e-12, "foot must land on the segment"
    return (ax + t * dx, ay + t * dy)


def build(a, b):
    """C at origin, A=(0,a) on the y-axis, B=(b,0) on the x-axis. AC = a, BC = b."""
    C, A, B = (0.0, 0.0), (0.0, float(a)), (float(b), 0.0)
    D = foot(C, A, B)
    E = foot(D, A, C)
    F = foot(D, B, C)
    return A, B, C, D, E, F


def dist(P, Q):
    return math.hypot(P[0] - Q[0], P[1] - Q[1])


def ae_bf(a, b):
    A, B, C, D, E, F = build(a, b)
    return dist(A, E), dist(B, F)


# --- 1. Brute force: search legs on a fine grid for AE = 2, BF = 16 (no formula used) ---
hits = []
for a10 in range(10, 601):          # a = 1.0 .. 60.0 step 0.1
    for b10 in range(10, 601):
        a, b = a10 / 10, b10 / 10
        ae, bf = ae_bf(a, b)
        if abs(ae - 2) < 1e-9 and abs(bf - 16) < 1e-9:
            hits.append((a, b))
assert hits == [(10.0, 20.0)], hits
a, b = 10, 20
area = a * b / 2
assert area == 100 and CHOICES[CORRECT_INDEX] == 100

# uniqueness (continuous): BF/AE = (b/a)^3 is strictly increasing in b/a, and AE = a/(1+r^2) for fixed r=b/a
for a_, b_ in [(3, 7), (5, 5), (11, 2), (1.5, 9.25)]:
    ae, bf = ae_bf(a_, b_)
    c2 = a_ * a_ + b_ * b_
    assert abs(ae - a_ ** 3 / c2) < 1e-9 and abs(bf - b_ ** 3 / c2) < 1e-9
    assert abs(bf / ae - (b_ / a_) ** 3) < 1e-9

# --- 2. The figure (to scale): exact coordinates used in the brief ---
A, B, C, D, E, F = build(10, 20)
for P, Q in [(A, (0, 10)), (B, (20, 0)), (C, (0, 0)), (D, (4, 8)), (E, (0, 8)), (F, (4, 0))]:
    assert dist(P, Q) < 1e-9, (P, Q)
assert dist(A, E) == 2 and dist(B, F) == 16
assert dist(E, C) == 8 and dist(C, F) == 4 and dist(E, D) == 4 and dist(D, F) == 8
# CEDF is a rectangle (4 by 8, not a square): EC = DF, CF = ED
assert dist(E, C) == dist(D, F) and dist(C, F) == dist(E, D) and dist(E, C) != dist(C, F)
# CD is NOT along a diagonal of symmetry; AB length sqrt(500)
assert abs(dist(A, B) - math.sqrt(500)) < 1e-12

# --- 3. Solution 1: one ratio t = BC/AC; across-from-orange = t * across-from-blue ---
alpha = math.atan2(20, 10)   # angle at A (orange): tan = BC/AC
beta = math.atan2(10, 20)    # angle at B (blue)
assert abs(alpha + beta - math.pi / 2) < 1e-12


def angle(P, V, Q):
    v1 = (P[0] - V[0], P[1] - V[1]); v2 = (Q[0] - V[0], Q[1] - V[1])
    return math.acos((v1[0] * v2[0] + v1[1] * v2[1]) / (math.hypot(*v1) * math.hypot(*v2)))


# colours of the angles in each small right triangle
assert abs(angle(D, A, E) - alpha) < 1e-12 and abs(angle(A, D, E) - beta) < 1e-12      # AED
assert abs(angle(D, B, F) - beta) < 1e-12 and abs(angle(B, D, F) - alpha) < 1e-12       # DFB
assert abs(angle(E, C, D) - beta) < 1e-12 and abs(angle(C, D, E) - alpha) < 1e-12       # CED
assert abs(angle(A, C, D) - beta) < 1e-12                                                # ACD: blue at C
t = 2
assert abs(dist(E, D) - t * dist(A, E)) < 1e-12      # ED (across orange A) = t * AE (across blue D)
assert abs(dist(B, F) - t * dist(D, F)) < 1e-12      # BF (across orange D) = t * DF (across blue B)
assert abs(dist(E, C) - t * dist(E, D)) < 1e-12      # EC (across orange D) = t * ED (across blue C)
# algebra: ED = 2t, DF = 16/t, EC = 2t^2, EC = DF -> 2t^3 = 16 -> t^3 = 8
sols = [tt for tt in [Fr(n, 100) for n in range(1, 1001)] if 2 * tt ** 2 == 16 / tt]
assert sols == [2]
assert 2 * t == 4 and 2 * t * t == 8 and Fr(16, t) == 8
assert 2 + 8 == 10 and 4 + 16 == 20 and Fr(1, 2) * 10 * 20 == 100

# --- 4. Solution 2: three hops, each times k = AC/AB from A, times m = BC/AB from B ---
AB = dist(A, B); k = 10 / AB; m = 20 / AB
assert abs(AB * k - dist(A, C)) < 1e-12 and abs(AB * k ** 2 - dist(A, D)) < 1e-12 and abs(AB * k ** 3 - dist(A, E)) < 1e-12
assert abs(AB * m - dist(B, C)) < 1e-12 and abs(AB * m ** 2 - dist(B, D)) < 1e-12 and abs(AB * m ** 3 - dist(B, F)) < 1e-12
assert abs((m / k) ** 3 - 16 / 2) < 1e-12 and abs(m / k - 2) < 1e-12
assert abs(k ** 2 - Fr(1, 5)) < 1e-12           # AB^2 = AC^2 + 4 AC^2 = 5 AC^2
assert abs(dist(A, C) * k ** 2 - 2) < 1e-12      # AE = AC * k^2 = AC/5 -> AC = 10
assert abs(dist(B, C) * m ** 2 - 16) < 1e-12     # BC * 4/5 = 16 (side check)

# --- 5. Traps ("what you'd get if ...") ---
assert 10 * 20 == 200                            # E: no 1/2
assert Fr(1, 2) * 8 * 16 == 64                   # C: only the long pieces EC=8 and BF=16
assert Fr(1, 2) * 10 * 8 == 40                   # A: EC=8 in place of BC
assert Fr(1, 2) * 10 * 10 == 50                  # B: equal legs 10 and 10 ...
ae, bf = ae_bf(10, 10)
assert abs(ae - bf) < 1e-12 and abs(ae - 5) < 1e-12   # ... but then AE = BF (both 5), not 2 and 16
assert 16 / 2 == 8 and 8 ** (1 / 3) - 2 < 1e-12      # ratio trap: 8 is the CUBE of the leg ratio
ae8, bf8 = ae_bf(1, 8)
assert abs(bf8 / ae8 - 512) < 1e-9                    # legs 1:8 would make BF/AE = 512, not 8

# --- 6. Variant: AE = 1, BF = 27 -> t^3 = 27, t = 3; AC = 10, BC = 30, area 150 ---
vhits = []
for a10 in range(10, 601):
    for b10 in range(10, 601):
        a_, b_ = a10 / 10, b10 / 10
        ae, bf = ae_bf(a_, b_)
        if abs(ae - 1) < 1e-9 and abs(bf - 27) < 1e-9:
            vhits.append((a_, b_))
assert vhits == [(10.0, 30.0)], vhits
A, B, C, D, E, F = build(10, 30)
assert abs(dist(E, D) - 3) < 1e-9 and abs(dist(E, C) - 9) < 1e-9 and abs(dist(C, F) - 3) < 1e-9
assert abs(dist(D, F) - 9) < 1e-9 and abs(dist(B, F) - 27) < 1e-9
assert Fr(1, 2) * 10 * 30 == 150

print("all checks pass: area 100 (choice D); variant area 150")
