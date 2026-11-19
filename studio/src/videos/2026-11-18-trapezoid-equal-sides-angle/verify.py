"""Verify c1-037: trapezoid ABCD, AB || DC, AD = DC = CB, AC perpendicular to CB. Find x = angle ABC.

Run: python3 verify.py
"""
import math

CORRECT_INDEX = 3
CHOICES = [30, 45, 54, 60, 72]
EPS = 1e-6


def ang(V, P, Q):
    """Angle PVQ in degrees."""
    a = (P[0] - V[0], P[1] - V[1])
    b = (Q[0] - V[0], Q[1] - V[1])
    c = (a[0] * b[0] + a[1] * b[1]) / (math.hypot(*a) * math.hypot(*b))
    return math.degrees(math.acos(max(-1.0, min(1.0, c))))


def shapes(theta):
    """All quadrilaterals with A=(0,0), AB on the x-axis (B to the right), AD = DC = CB = 1, DC || AB,
    D above A at base angle theta. B is found from |CB| = 1 (two choices: trapezoid or parallelogram)."""
    t = math.radians(theta)
    A = (0.0, 0.0)
    D = (math.cos(t), math.sin(t))
    C = (D[0] + 1.0, D[1])
    out = []
    if C[1] > 1:
        return out
    dx = math.sqrt(1 - C[1] ** 2)
    for bx in (C[0] + dx, C[0] - dx):
        if bx > 1e-9:
            out.append((A, (bx, 0.0), C, D))
    return out


def solve(target_acb):
    """Brute-force scan of the base angle at A: return every x = angle ABC with angle ACB = target."""
    found = []
    prev = {}
    N = 180000
    for i in range(1, N):
        theta = 180.0 * i / N
        for k, (A, B, C, D) in enumerate(shapes(theta)):
            f = ang(C, A, B) - target_acb
            if k in prev and prev[k][1] * f <= 0:
                found.append(round(ang(B, A, C), 3))
            prev[k] = (theta, f)
    return sorted(set(found))


# --- main answer: brute force ---
xs = solve(90.0)
print("x values with angle ACB = 90:", xs)
assert len(xs) == 1 and abs(xs[0] - 60) < 0.01, xs
assert CHOICES[CORRECT_INDEX] == 60
print("answer 60 = choice", "ABCDE"[CORRECT_INDEX], "OK")

# the exact shape: base angle 60, AB = 2 (three unit sides on top/legs)
A, B, C, D = [s for s in shapes(60.0) if s[1][0] > 1.5][0]
assert abs(B[0] - 2) < EPS
y = ang(A, C, B)                       # angle CAB
assert abs(y - 30) < EPS
assert abs(ang(C, D, A) - 30) < EPS    # angle DCA = y (Z / alternate angles)
assert abs(ang(A, D, C) - 30) < EPS    # angle DAC = y (isosceles ADC)
assert abs(ang(A, D, B) - 60) < EPS    # angle DAB = 2y
assert abs(ang(B, A, C) - ang(A, D, B)) < EPS  # mirror symmetry: angle B = angle A
assert abs(ang(C, A, B) - 90) < EPS
assert abs(y + 90 + 2 * y - 180) < EPS
print("Solution 1: y = 30, angle A = angle B = 60, 30 + 90 + 60 = 180 OK")

# --- solution 2: three equilateral triangles (half hexagon) ---
M = (1.0, 0.0)  # midpoint of AB
for tri in [(A, M, D), (M, C, D), (M, B, C)]:
    p, q, r = tri
    sides = [math.dist(p, q), math.dist(q, r), math.dist(r, p)]
    assert all(abs(s - 1) < EPS for s in sides), sides
assert abs(ang(C, D, B) - 120) < EPS   # corner C = 60 + 60
assert abs(ang(D, A, C) - 120) < EPS   # corner D = 60 + 60
assert abs((180 - 120) / 2 - 30) < EPS
assert abs(ang(C, D, A) - 30) < EPS
assert abs(120 - 30 - 90) < EPS
print("Solution 2: corner C = 120, angle DCA = 30, angle ACB = 90; x = 60 OK")

# steeper (bigger base angle) -> angle ACB shrinks; flatter -> grows  (trapezoid branch)
prev_acb = None
for th10 in range(300, 890):
    th = th10 / 10
    trap = [s for s in shapes(th) if s[1][0] > s[2][0]]  # B to the right of C: legs lean inward
    A_, B_, C_, D_ = trap[0]
    acb = ang(C_, A_, B_)
    assert abs(ang(B_, A_, C_) - th) < 1e-6  # symmetric: angle B = angle A
    if prev_acb is not None:
        assert acb < prev_acb
    prev_acb = acb
print("Steeper sides -> smaller angle ACB (monotonic) OK")

# (the brute-force scan in solve() tries both B positions, trapezoid and parallelogram: only one x is found)

# --- traps ---
# A: stop at y
assert abs(y - 30) < EPS and CHOICES[0] == 30
# B: think x = y: y + 90 + y = 180
yb = (180 - 90) / 2
assert yb == 45 == CHOICES[1]
# C: measure y in the first picture (base angle 72 -> y = 36), then 180 - 90 - 36 = 54; fails the check: half 27, 27 + 90 + 54 = 171
A72, B72, C72, D72 = [s for s in shapes(72.0) if s[1][0] > s[2][0]][0]
assert abs(ang(A72, C72, B72) - 36) < 0.5 and 180 - 90 - 36 == 54 == CHOICES[2]
assert 54 / 2 == 27 and 27 + 90 + 54 == 171
# E: measuring the off-scale picture (three equal sides, base angle 72) gives 72; check: 36 + 90 + 72 = 198
A_, B_, C_, D_ = [s for s in shapes(72.0) if s[1][0] > s[2][0]][0]
assert abs(ang(B_, A_, C_) - 72) < EPS
assert abs(math.dist(A_, D_) - 1) < EPS and abs(math.dist(D_, C_) - 1) < EPS and abs(math.dist(C_, B_) - 1) < EPS
print("off-scale picture: base angle 72, its real angle ACB =", round(ang(C_, A_, B_), 3), "(not 90)")
assert 72 / 2 == 36 and 36 + 90 + 72 == 198 and CHOICES[4] == 72
print("Traps 30, 45, 54 (171), 72 (198) OK")

# --- variant: angle ACB = 120 ---
xv = solve(120.0)
print("variant x values with angle ACB = 120:", xv)
assert len(xv) == 1 and abs(xv[0] - 40) < 0.01
yv = (180 - 120) / 3
assert yv == 20 and 2 * yv == 40
print("Variant: 3y = 60, y = 20, x = 40 OK")
print("ALL CHECKS PASSED")
