"""Verify 2026-11-19-triangle-45-60-side (amc_practice_amc8_geometry_template:c1-525).

Triangle ABC, angle B = 45, angle C = 60, AC = 8. Find AB.
Choices 4√2, 4√3, 4√6, 8√2, 8√3; correct_index = 2 (4√6).
Coordinates: maths y up, B at the origin, BC along the x-axis, D = foot of the height from A.
"""
from math import sqrt, sin, cos, radians, hypot, isclose, degrees, acos

R2, R3, R6 = sqrt(2), sqrt(3), sqrt(6)
CHOICES = [4 * R2, 4 * R3, 4 * R6, 8 * R2, 8 * R3]
NAMES = ["4√2", "4√3", "4√6", "8√2", "8√3"]
CORRECT_INDEX = 2


def angle(p, q, r):
    """Angle at q, in degrees."""
    a = (p[0] - q[0], p[1] - q[1]); b = (r[0] - q[0], r[1] - q[1])
    return degrees(acos((a[0] * b[0] + a[1] * b[1]) / (hypot(*a) * hypot(*b))))


def dist(p, q):
    return hypot(p[0] - q[0], p[1] - q[1])


# ---------- the question: build the triangle from its angles and AC = 8 ----------
B = (0.0, 0.0)
h = 8 * sin(radians(60))           # height from A
DC = 8 * cos(radians(60))
BD = h / 1.0                        # 45 degrees at B: BD = height
D = (BD, 0.0); C = (BD + DC, 0.0); A = (BD, h)
assert isclose(angle(A, B, C), 45) and isclose(angle(A, C, B), 60) and isclose(dist(A, C), 8)
assert isclose(angle(B, A, C), 75)                       # 180 - 45 - 60
AB = dist(A, B)
# law of sines cross-check (independent of the height construction)
assert isclose(AB, 8 * sin(radians(60)) / sin(radians(45)))
best = min(range(5), key=lambda i: abs(CHOICES[i] - AB))
assert isclose(AB, CHOICES[best]) and best == CORRECT_INDEX, (AB, best)
print(f"AB = {AB:.4f} = 4√6 -> choice {'ABCDE'[best]} ({NAMES[best]})")

# ---------- Solution 1: half an equilateral triangle + Pythagoras ----------
assert 60 + 90 + 30 == 180 and 180 - 60 - 90 == 30          # angle DAC = 30
assert 30 + 30 == 60                                       # top angle of the flipped triangle
Cmirror = (BD - DC, 0.0)                                  # flip C over AD
assert isclose(dist(A, Cmirror), 8) and isclose(dist(C, Cmirror), 8)   # equilateral, side 8
assert isclose(angle(A, Cmirror, C), 60) and isclose(angle(Cmirror, A, C), 60)
assert isclose(DC, 4) and 8 / 2 == 4
assert 8**2 - 4**2 == 48 and isclose(h * h, 48)
assert 48 == 16 * 3 and isclose(sqrt(48), 4 * R3) and isclose(h, 4 * R3)
assert 45 + 90 + 45 == 180                                # angle BAD = 45
assert isclose(BD, 4 * R3)                                # equal angles -> equal sides
assert 48 + 48 == 96 and 96 == 16 * 6 and isclose(sqrt(96), 4 * R6)
assert isclose(AB * AB, 96)
assert 45 + 30 == 75                                       # the two parts of angle A

# ---------- Solution 2: side ratios ----------
# 30-60-90: 1 : √3 : 2, and ADC = 4 times it
assert isclose(DC / 4, 1) and isclose(h / 4, R3) and isclose(8 / 4, 2)
# 45-45-90: 1 : 1 : √2, since 1² + 1² = 2
assert 1**2 + 1**2 == 2 and isclose(AB / BD, R2)
assert isclose(8 * R3 / 2, 4 * R3)                         # height = 8 × √3/2
assert isclose(R3 * R2, R6) and isclose(4 * R3 * R2, 4 * R6)

# ---------- Traps (each story AS SPOKEN) ----------
# B: stop at the height AD
assert isclose(h, CHOICES[1])
# D: use AC = 8 as the height, times √2
assert isclose(8 * R2, CHOICES[3])
assert h < 8                                               # the real height is shorter than AC
# A: treat AC as the long side of a 45-45-90: 8 over √2; check 4√2 × √2 = 8
assert isclose(8 / R2, CHOICES[0]) and isclose(4 * R2 * R2, 8)
# E: double AD as if ADB were 30-60-90: 2 × 4√3
assert isclose(2 * 4 * R3, CHOICES[4])

# ---------- Variant: angle B = 45, angle C = 30, AB = 6. Find AC. ----------
vh = 6 / R2                                                 # legs of 45-45-90 with long side 6
assert isclose(2 * vh * vh, 36) and isclose(vh * vh, 18) and isclose(sqrt(18), 3 * R2)
vB = (0.0, 0.0); vD = (vh, 0.0); vA = (vh, vh)
vC = (vh + vh * R3, 0.0)                                    # DC = √3 × AD in the 30-60-90
assert isclose(angle(vA, vB, vC), 45) and isclose(angle(vA, vC, vB), 30) and isclose(dist(vA, vB), 6)
vAC = dist(vA, vC)
assert isclose(vAC, 2 * vh) and isclose(vAC, 6 * R2)       # side across from 30 = half the longest
assert isclose(vAC, 6 * sin(radians(45)) / sin(radians(30)))   # law of sines cross-check
print(f"variant AC = {vAC:.4f} = 6√2")

# ---------- Off-scale figures (drawn before each pause) ----------
# Question: drawn with angle B = 38 deg, angle C = 70 deg (labels still say 45 and 60, AC = 8).
dB, dC = 38, 70
dAB = 8 * sin(radians(dC)) / sin(radians(dB))
dBC = 8 * sin(radians(180 - dB - dC)) / sin(radians(dB))
qA = (dAB * cos(radians(dB)), dAB * sin(radians(dB))); qC = (dBC, 0.0)
assert isclose(dist(qA, qC), 8)
near = min(range(5), key=lambda i: abs(CHOICES[i] - dAB))
assert near != CORRECT_INDEX, near
print(f"off-scale question figure (units, y up): B(0,0) C({dBC:.3f},0) A({qA[0]:.3f},{qA[1]:.3f}); "
      f"AB measures {dAB:.2f} using the 8 ruler -> nearest {NAMES[near]}, not 4√6 ({4*R6:.2f})")
# The only labelled length is AC, so there is no pair/total ruler to check.

# Variant: drawn with angle B = 55, angle C = 45 (labels 45, 30, AB = 6).
vdB, vdC = 55, 45
vdAC = 6 * sin(radians(vdB)) / sin(radians(vdC))           # law of sines, AB drawn = 6 units
vdBC = 6 * sin(radians(180 - vdB - vdC)) / sin(radians(vdC))
vqA = (6 * cos(radians(vdB)), 6 * sin(radians(vdB)))
assert isclose(dist(vqA, (vdBC, 0)), vdAC)
assert abs(vdAC - 6 * R2) > 1.0
print(f"off-scale variant figure: B(0,0) C({vdBC:.3f},0) A({vqA[0]:.3f},{vqA[1]:.3f}); "
      f"AC measures {vdAC:.2f}, true 6√2 = {6*R2:.2f}")

# True-scale coordinates for the builder
print(f"true question: B(0,0) D({BD:.3f},0) C({C[0]:.3f},0) A({A[0]:.3f},{A[1]:.3f}); C' (mirror) ({Cmirror[0]:.3f},0)")
print(f"true variant: B(0,0) D({vh:.3f},0) C({vC[0]:.3f},0) A({vA[0]:.3f},{vA[1]:.3f})")
print("all checks pass")
