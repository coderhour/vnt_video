"""Verify amc_practice_amc8_geometry_template:c1-030 (zigzag between parallel lines, bisectors meet at Q).

Run: python3 studio/src/videos/2026-11-29-zigzag-bend-bisectors/verify.py
Coordinates: screen px, y grows DOWN. Line m is on top, line n at the bottom; C and D lie to the RIGHT
of A and B. "top" = angle CAP, "bottom" = angle DBP.
"""
import math
import random

CHOICES = [21, 42, 48, 84, 96]
CORRECT_INDEX = 1


def ang(v, w):
    """Angle between vectors v and w in degrees (0..180)."""
    d = (v[0] * w[0] + v[1] * w[1]) / (math.hypot(*v) * math.hypot(*w))
    return math.degrees(math.acos(max(-1.0, min(1.0, d))))


def meet(p, d1, q, d2):
    """Intersection of ray p + t d1 and ray q + s d2 (returns point, t, s)."""
    det = d1[0] * (-d2[1]) - d1[1] * (-d2[0])
    rx, ry = q[0] - p[0], q[1] - p[1]
    t = (rx * (-d2[1]) - ry * (-d2[0])) / det
    s = (d1[0] * ry - d1[1] * rx) / det
    return (p[0] + t * d1[0], p[1] + t * d1[1]), t, s


def build(top, bottom, frac, ym=220.0, yn=700.0, ax=260.0, bx=330.0):
    """A on m, B on n. AP leaves A at `top` deg below m (toward C), BP leaves B at `bottom` deg above n.
    AQ, BQ make angles frac*top, frac*bottom with the parallels (frac = 1/2: bisectors)."""
    A, B = (ax, ym), (bx, yn)
    dir_down = lambda deg: (math.cos(math.radians(deg)), math.sin(math.radians(deg)))
    dir_up = lambda deg: (math.cos(math.radians(deg)), -math.sin(math.radians(deg)))
    P, t, s = meet(A, dir_down(top), B, dir_up(bottom))
    Q, t2, s2 = meet(A, dir_down(frac * top), B, dir_up(frac * bottom))
    assert t > 0 and s > 0 and t2 > 0 and s2 > 0
    assert ym < P[1] < yn and ym < Q[1] < yn, "P and Q must sit between the lines"
    return A, B, P, Q


def angle_at(V, X, Y):
    return ang((X[0] - V[0], X[1] - V[1]), (Y[0] - V[0], Y[1] - V[1]))


# ---- 1. Main answer: brute force over many splits of 84 ----
random.seed(1)
for _ in range(2000):
    top = random.uniform(5, 79)
    bottom = 84 - top
    A, B, P, Q = build(top, bottom, 0.5)
    C = (A[0] + 500, A[1])
    D = (B[0] + 500, B[1])
    assert abs(angle_at(P, A, B) - 84) < 1e-7
    # AQ really bisects CAP, BQ really bisects DBP
    assert abs(angle_at(A, C, Q) - angle_at(A, Q, P)) < 1e-7
    assert abs(angle_at(B, D, Q) - angle_at(B, Q, P)) < 1e-7
    x = angle_at(Q, A, B)
    assert abs(x - 42) < 1e-7, x
answer = 42
assert CHOICES[CORRECT_INDEX] == answer
print("answer x = 42 for every split of 84 (choice index 1) OK")

# Narration facts: helper line through P splits 84 into "upper piece" = top, "lower piece" = bottom
top, bottom = 33.0, 51.0
A, B, P, Q = build(top, bottom, 0.5)
upper = ang((A[0] - P[0], A[1] - P[1]), (-1, 0))  # angle between PA and the helper line pointing LEFT
lower = ang((B[0] - P[0], B[1] - P[1]), (-1, 0))
assert abs(upper - top) < 1e-7 and abs(lower - bottom) < 1e-7 and abs(upper + lower - 84) < 1e-7
uq = ang((A[0] - Q[0], A[1] - Q[1]), (-1, 0))
lq = ang((B[0] - Q[0], B[1] - Q[1]), (-1, 0))
assert abs(uq - top / 2) < 1e-7 and abs(lq - bottom / 2) < 1e-7
assert 84 / 2 == 42
print("helper-line pieces equal top / bottom angles; at Q the pieces are the halves OK")

# ---- 2. Solution 2: extend AP to hit n at E; E lies on ray BD (right of B); exterior angle ----
for _ in range(2000):
    top = random.uniform(5, 79)
    bottom = 84 - top
    A, B, P, Q = build(top, bottom, 0.5)
    d = (P[0] - A[0], P[1] - A[1])
    tE = (B[1] - A[1]) / d[1]
    E = (A[0] + tE * d[0], B[1])
    assert E[0] > B[0], "E must be on ray BD so that angle PBE = bottom angle"
    assert tE > 1  # P lies between A and E
    assert abs(angle_at(E, A, B) - top) < 1e-7  # angle AEB = top (Z shape)
    assert abs(angle_at(B, P, E) - bottom) < 1e-7  # angle PBE = bottom
    inner_P = angle_at(P, B, E)
    assert abs(inner_P - 96) < 1e-7  # 180 - 84 inside triangle PBE
    assert abs(top + bottom + inner_P - 180) < 1e-7
print("solution 2: E on ray BD, angle AEB = top, outside angle 84 = top + bottom OK")

# ---- 3. Traps as spoken ----
assert 84 == 84                       # copy the bend at P (choice 84)
assert 180 - 84 == 96                 # 84 taken away from 180 (choice 96)
assert 84 / 2 == 42 and 42 / 2 == 21  # halving twice (choice 21)
assert (180 - 84) / 2 == 48           # take 84 from 180, ninety-six, then halve (choice 48)
for v in (21, 48, 84, 96):
    assert v in CHOICES and v != answer
print("traps 84, 96, 21, 48 OK")

# ---- 4. Variant: bend at P = 105, AQ and BQ take one third (angle CAQ = 1/3 CAP, angle DBQ = 1/3 DBP) ----
for _ in range(2000):
    top = random.uniform(10, 80)
    bottom = 105 - top
    A, B, P, Q = build(top, bottom, 1 / 3)
    assert abs(angle_at(P, A, B) - 105) < 1e-7
    x = angle_at(Q, A, B)
    assert abs(x - 35) < 1e-7, x
assert 105 / 3 == 35
print("variant x = 35 OK")

# ---- 5. Figure coordinates (stage px), drawn OFF-scale ----
def nearest(v, opts):
    return min(opts, key=lambda o: abs(o - v))

# Main figure: drawn top 40, bottom 62 -> drawn bend 102 (labelled 84), drawn x 51.
A, B, P, Q = build(40, 62, 0.5)
drawn_P = angle_at(P, A, B)
drawn_x = angle_at(Q, A, B)
print(f"MAIN  A={A} B={B} P=({P[0]:.1f},{P[1]:.1f}) Q=({Q[0]:.1f},{Q[1]:.1f}) drawn bend {drawn_P:.1f} drawn x {drawn_x:.1f}")
assert nearest(drawn_x, CHOICES) != answer, "drawn x must not look like the answer"
assert abs(drawn_P - 84) > 10
assert abs(40 - 62) > 15  # top and bottom angles visibly different (no false symmetry)
# E for solution 2 on this figure
d = (P[0] - A[0], P[1] - A[1])
tE = (B[1] - A[1]) / d[1]
E = (A[0] + tE * d[0], B[1])
print(f"MAIN  E=({E[0]:.1f},{E[1]:.1f})")
assert E[0] < 1500
# no accidental right angle at P or Q
assert abs(drawn_P - 90) > 8 and abs(drawn_x - 90) > 8

# Variant figure: drawn top 60, bottom 75 -> drawn bend 135, thirds -> drawn x 45 (answer 35).
A2, B2, P2, Q2 = build(60, 75, 1 / 3)
dx2 = angle_at(Q2, A2, B2)
print(f"VAR   A={A2} B={B2} P=({P2[0]:.1f},{P2[1]:.1f}) Q=({Q2[0]:.1f},{Q2[1]:.1f}) drawn bend {angle_at(P2, A2, B2):.1f} drawn x {dx2:.1f}")
assert abs(dx2 - 35) >= 10
assert abs(angle_at(P2, A2, B2) - 105) > 15
print("figure checks OK")
