"""Verify c1-631: regular pentagon ABCDE, F inside with ABF equilateral; angle CFD = 84.
Also checks every number the narration says, the trap stories, the variant (square, angle CED = 150)
and the off-scale figure used before the pause."""
from math import cos, sin, radians, degrees, atan2, sqrt, isclose

def P(x, y): return (x, y)
def sub(p, q): return (p[0]-q[0], p[1]-q[1])
def ang(at, p, q):
    """angle p-at-q in degrees (0..180)"""
    a, b = sub(p, at), sub(q, at)
    d = degrees(atan2(b[1], b[0]) - atan2(a[1], a[0])) % 360
    return min(d, 360 - d)
def dist(p, q): return sqrt((p[0]-q[0])**2 + (p[1]-q[1])**2)
def close(a, b, tol=1e-9): return abs(a - b) < tol

# --- regular pentagon, side 1, AB at the bottom, going counterclockwise A,B,C,D,E (y up)
pts = [P(0, 0)]
heading = 0.0
for _ in range(4):
    x, y = pts[-1]
    pts.append(P(x + cos(radians(heading)), y + sin(radians(heading))))
    heading += 72
A, B, C, D, E = pts
assert close(dist(E, A), 1)
F = P(0.5, sqrt(3) / 2)            # equilateral ABF, apex up
# F is inside the pentagon (below line CD and DE, above AB)
def left_of(p, q, r):  # r is left of directed p->q
    return (q[0]-p[0])*(r[1]-p[1]) - (q[1]-p[1])*(r[0]-p[0]) > 0
for p, q in [(A, B), (B, C), (C, D), (D, E), (E, A)]:
    assert left_of(p, q, F)

# exterior angle route: 360/5 = 72, 180 - 72 = 108
assert 360 / 5 == 72 and 180 - 72 == 108
for X, Y, Z in [(E, A, B), (A, B, C), (B, C, D), (C, D, E), (D, E, A)]:
    assert close(ang(Y, X, Z), 108)

# solution 1 (angles around F + mirror)
assert close(ang(B, A, F), 60) and 108 - 60 == 48 and close(ang(B, F, C), 48)
assert close(dist(B, F), dist(B, C))               # BF = BA = BC
assert 180 - 48 == 132 and 132 / 2 == 66
assert close(ang(F, B, C), 66) and close(ang(C, B, F), 66)  # BFC = BCF = 66
assert close(ang(F, A, E), 66)                     # mirror image
assert close(ang(F, A, B), 60)
assert 60 + 66 + 66 == 192 and 360 - 192 == 168 and 168 / 2 == 84
assert close(ang(F, C, D), ang(F, D, E))           # mirror line through D and F
assert close(D[0], 0.5) and close(F[0], 0.5)       # D and F both on the mirror line x = 0.5
x = ang(F, C, D)
assert close(x, 84)
# whole turn at F
assert close(ang(F, A, B) + ang(F, B, C) + ang(F, C, D) + ang(F, D, E) + ang(F, E, A), 360)

# solution 2 (triangle FCD): angle FCD = 108 - 66 = 42, angle FDC = 108 / 2 = 54
assert close(ang(C, F, D), 42) and 108 - 66 == 42
assert close(ang(D, C, F), 54) and 108 / 2 == 54
assert 42 + 54 == 96 and 180 - 96 == 84

# hook: angle CFD vs a square corner: smaller, by 6 degrees
assert x < 90 and 90 - 84 == 6

choices = [66, 72, 78, 84, 96]
correct_index = 3
assert choices[correct_index] == round(x)

# --- trap stories AS SPOKEN
# 66: angle BFC (bank note)
assert close(ang(F, B, C), 66)
# 72: what you'd get if F were the pentagon's center: 360 / 5 = 72
O = P(sum(p[0] for p in pts) / 5, sum(p[1] for p in pts) / 5)
assert close(ang(O, C, D), 72) and not close(dist(O, F), 0, 1e-3)
assert dist(O, F) > 0.05 and F[1] > O[1]   # F sits higher than the center (closer to C and D)
assert ang(F, C, D) > ang(O, C, D)          # so the angle opens wider than 72
# 78: what you'd get if the angle at C were 48 (copying angle FBC): 180 - 48 - 54 = 78
assert 180 - 48 - 54 == 78 and not close(ang(C, F, D), 48)
# 96: what you'd get if FC equalled FD (base angles both 42): 180 - 42 - 42 = 96
assert 180 - 42 - 42 == 96 and abs(dist(F, C) - dist(F, D)) > 0.1
assert dist(F, D) < dist(F, C) and ang(D, C, F) > ang(C, F, D)  # FD shorter -> angle at D (54) bigger than at C (42)
assert 360 - 60 - 75 - 75 == 150
# also 96 = 42 + 54 (sum of the two base angles, stopping one step early) - same number, not voiced separately
print("FC =", round(dist(F, C), 3), "FD =", round(dist(F, D), 3))

# --- variant: square ABCD (side 1), E inside, ABE equilateral. Angle CED?
a, b, c, d = P(0, 0), P(1, 0), P(1, 1), P(0, 1)
e = P(0.5, sqrt(3) / 2)
assert 0 < e[1] < 1
assert 90 - 60 == 30 and close(ang(b, e, c), 30)
assert close(dist(b, e), dist(b, c))
assert 180 - 30 == 150 and 150 / 2 == 75
assert close(ang(e, b, c), 75) and close(ang(e, a, d), 75)
assert 60 + 75 + 75 == 210 and 360 - 210 == 150
assert close(ang(e, c, d), 150)
print("variant angle CED =", round(ang(e, c, d), 6))

# --- off-scale figure for the pre-pause scenes: same regular pentagon, F lowered on the mirror line
# so the drawn angle CFD measures nearest a WRONG choice (not 84) and AFB doesn't look exact.
def drawn(h):
    Fh = P(0.5, h)
    return ang(Fh, C, D), ang(Fh, A, B), ang(Fh, B, C)
h_draw = 0.78
cfd, afb, bfc = drawn(h_draw)
nearest = min(choices, key=lambda v: abs(v - cfd))
print(f"drawn F height {h_draw}: CFD {cfd:.1f} (nearest {nearest}), AFB {afb:.1f}, BFC {bfc:.1f}")
assert nearest != 84
assert abs(cfd - 90) > 8 and abs(afb - 90) > 8   # no accidental right angles
print("true F height", round(sqrt(3) / 2, 4))
print("ALL OK: angle CFD =", round(x, 6))
