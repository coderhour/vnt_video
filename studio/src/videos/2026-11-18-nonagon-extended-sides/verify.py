"""Verify 2026-11-18-nonagon-extended-sides (amc_practice_amc8_mixed_template:c1-667)."""
import math

CHOICES = [40, 60, 80, 100, 140]
CORRECT_INDEX = 1


def angle_bpd(n):
    """Regular n-gon A,B,C,...; extend AB past B and ED past D; return angle BPD (deg)."""
    V = [(math.cos(2 * math.pi * k / n), math.sin(2 * math.pi * k / n)) for k in range(n)]
    A, B, C, D, E = V[:5]
    # P = B + t(B-A) = D + s(D-E), need t>0, s>0 (past B, past D)
    ux, uy = B[0] - A[0], B[1] - A[1]
    vx, vy = D[0] - E[0], D[1] - E[1]
    det = ux * (-vy) - (-vx) * uy
    rx, ry = D[0] - B[0], D[1] - B[1]
    t = (rx * (-vy) - (-vx) * ry) / det
    s = (ux * ry - uy * rx) / det
    assert t > 0 and s > 0, "lines must meet past B and past D"
    P = (B[0] + t * ux, B[1] + t * uy)
    a = (B[0] - P[0], B[1] - P[1]); b = (D[0] - P[0], D[1] - P[1])
    cosang = (a[0] * b[0] + a[1] * b[1]) / (math.hypot(*a) * math.hypot(*b))
    # also check C is inside triangle BPD (quadrilateral PBCD caves in at C)
    return math.degrees(math.acos(cosang)), P, V


ang, P, V = angle_bpd(9)
print("nonagon angle BPD =", round(ang, 9))
assert abs(ang - 60) < 1e-9
assert CHOICES[CORRECT_INDEX] == 60

# Solution 1: interior angle, exterior angle, isosceles triangle BCD, equilateral BPD
triangles = 9 - 2
total = triangles * 180
interior = total / 9
exterior = 180 - interior
base = (180 - interior) / 2
pbd = exterior + base
p = 180 - pbd - pbd
assert (triangles, total, interior, exterior, base, pbd, p) == (7, 1260, 140, 40, 20, 60, 60)
# BP = BD = DP numerically (equilateral)
B, D = V[1], V[3]
d = lambda X, Y: math.hypot(X[0] - Y[0], X[1] - Y[1])
assert abs(d(B, P) - d(B, D)) < 1e-9 and abs(d(D, P) - d(B, D)) < 1e-9
print("sol1:", triangles, total, interior, exterior, base, pbd, p, "BPD equilateral")

# Solution 2: turning
turn = 360 / 9
turns = 3 * turn
assert (turn, turns, 180 - turns) == (40, 120, 60)
print("sol2: turn", turn, "three turns", turns, "angle", 180 - turns)

# C lies inside triangle BPD, so shape PBCD caves in at C
Cv = V[2]
cr = lambda O, X, Y: (X[0]-O[0])*(Y[1]-O[1]) - (X[1]-O[1])*(Y[0]-O[0])
signs = [cr(B, P, Cv), cr(P, D, Cv), cr(D, B, Cv)]
assert all(x > 0 for x in signs) or all(x < 0 for x in signs), signs
print("C inside triangle BPD: PBCD caves in at C")

# Quadrilateral PBCD check: caves in at C, angle 360-140=220
reflex_c = 360 - interior
assert reflex_c == 220 and 360 - 40 - 40 - reflex_c == 60

# Traps
traps = {
    0: 180 - interior,              # A: the outside angle PBC itself = 40
    2: exterior + exterior,         # C: just the two 40s at B and D = 80
    3: 180 - 2 * turn,              # D: only two of three turns = 100
    4: 360 - 40 - 40 - interior,    # E: quad PBCD with 140 at C instead of 220 = 140
}
for i, v in traps.items():
    assert v == CHOICES[i], (i, v)
print("traps:", traps)

# Variant: regular 10-gon, same sides
vang, _, _ = angle_bpd(10)
vturn = 360 / 10
vint = 180 - vturn
vbase = (180 - vint) / 2
assert abs(vang - 72) < 1e-9
assert (vturn, 3 * vturn, 180 - 3 * vturn) == (36, 108, 72)
assert (vint, vbase, vturn + vbase, 2 * (vturn + vbase), 180 - 2 * (vturn + vbase)) == (144, 18, 54, 108, 72)
print("variant 10-gon angle BPD =", round(vang, 9))
print("ALL OK")
