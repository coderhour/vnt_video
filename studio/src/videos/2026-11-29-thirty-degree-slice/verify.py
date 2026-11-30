"""Verify 2026-11-29-thirty-degree-slice (amc_practice_amc8_geometry_template:c1-539)."""
import json, math, subprocess
r = math.sqrt(3)
close = lambda a, b: abs(a - b) < 1e-9

q = json.loads(subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
    "amc_practice_amc8_geometry_template:c1-539"], capture_output=True, text=True).stdout)
choices = [6, 12, 18, 24, 48]
assert [c.strip("\\()") for c in q["choices"]] == [str(c) for c in choices]
assert q["correct_index"] == 1

def shoelace(P):
    return abs(sum(P[i][0]*P[(i+1) % len(P)][1] - P[(i+1) % len(P)][0]*P[i][1] for i in range(len(P)))) / 2

def figure(side, deg):
    """A=(0,0), B=(side,0), C=(side,side), D=(0,side); angle BAE = angle DAF = deg."""
    t = math.tan(math.radians(deg))
    return (0, 0), (side, side*t), (side*t, side)   # A, E (on BC), F (on CD)

# --- brute force (coordinates + shoelace)
A, E, F = figure(6, 30)
area = shoelace([A, E, F])
assert close(area, 12) and choices[q["correct_index"]] == 12
# E really is on BC, F on CD, and the angles are 30
assert 0 < E[1] < 6 and 0 < F[0] < 6
assert close(math.degrees(math.atan2(E[1], E[0])), 30) and close(90 - math.degrees(math.atan2(F[1], F[0])), 30)
print("answer", area, "= choice B")

# --- Solution 1: cut off the corners (as spoken)
assert 6*6 == 36
# 30-60-90: half an equilateral -> longest = 2*short; 2^2 - 1^2 = 3 -> long = root3 * short
assert 2**2 - 1**2 == 3
BE = E[1]; DF = F[0]
assert close(BE, 6/r) and close(6/r, 2*r) and close(2*r*r, 6) and close(DF, 2*r)
ABE = 0.5*6*BE; ADF = 0.5*6*DF
assert close(ABE, 6*r) and close(ADF, 6*r)
CE = 6 - BE; CF = 6 - DF
assert close(CE, 6 - 2*r) and close(CF, 6 - 2*r)
# (6 - 2root3)^2 = 6^2 - 2*6*2root3 + (2root3)^2 = 36 - 24root3 + 12 = 48 - 24root3
assert close((6 - 2*r)**2, 36 - 2*6*2*r + (2*r)**2) and close((2*r)**2, 12) and close(2*6*2*r, 24*r)
assert close((6 - 2*r)**2, 48 - 24*r)
ECF = 0.5*CE*CF
assert close(ECF, 24 - 12*r)
# 36 - 12root3 - 24 + 12root3 = 12
assert close(6*r + 6*r, 12*r)
assert close(36 - 12*r - 24 + 12*r, 12) and close(36 - ABE - ADF - ECF, 12) and 36 - 24 == 12

# --- Solution 2: thirty-degree height
EAF = 90 - 30 - 30
assert EAF == 30
AE = math.dist(A, E); AF = math.dist(A, F)
assert close(AE, 2*(2*r)) and close(AE, 4*r) and close(AF, 4*r)
# height from F to line AE
ux, uy = E[0]/AE, E[1]/AE
h = abs(F[0]*uy - F[1]*ux)
assert close(h, AF/2) and close(4*r/2, 2*r) and close(h, 2*r)
assert close(4*r*2*r, 24) and 4*2 == 8 and 8*3 == 24 and close(0.5*4*r*2*r, 12)

# --- Traps (as spoken)
# D 24: the 1/2 left out (bank's choice note); base x height fills a rectangle, triangle is half of it
assert close(AE*h, 24) and choices[3] == 24
# E 48: what you'd get from 4root3 x 4root3 (two slanted sides, no 1/2)
assert close(AE*AF, 48) and choices[4] == 48
# C 18: what you'd get if the triangle filled half the square; ours is one third
assert 36/2 == 18 and close(area/36, 1/3)
# A 6: what you'd get from 1/2 x 2root3 x 2root3; but AE is 4root3
assert close(0.5*(2*r)*(2*r), 6) and not close(AE, 2*r)

# --- Variant: side 9, same 30 degree angles
A9, E9, F9 = figure(9, 30)
v = shoelace([A9, E9, F9])
assert close(v, 27)
assert close(9/r, 3*r) and close(3*r*r, 9) and close(E9[1], 3*r)
assert close(math.dist(A9, E9), 6*r) and close(math.dist(A9, F9)/2, 3*r)
assert close(6*r*3*r, 54) and 54/2 == 27
# corner check for the variant too
assert close(81 - 2*(0.5*9*3*r) - 0.5*(9 - 3*r)**2, 27)
print("variant", v)

# --- Off-scale pre-pause figure: draw the 30-degree angles at 37 degrees.
# Measured against the labelled side 6, the drawn triangle's area must NOT land nearest 12.
def nearest(x): return min(choices, key=lambda c: abs(c - x))
assert nearest(area) == 12                          # true scale would give it away
A_, E_, F_ = figure(6, 37)
drawn = shoelace([A_, E_, F_])
print("off-scale drawn area (ruler = side 6):", round(drawn, 2), "-> nearest", nearest(drawn))
assert nearest(drawn) == 6 and abs(drawn - 12) > 3.5
# drawn angle EAF
print("off-scale drawn EAF:", 90 - 2*37, "deg; drawn BE/side:", round(math.tan(math.radians(37)), 3))
# pixel coordinates for a 480 px square, bottom-left A at (720, 780)
for name, deg in (("off-scale 37deg", 37), ("true 30deg", 30)):
    t = math.tan(math.radians(deg)) * 480
    print(name, "A(720,780) B(1200,780) C(1200,300) D(720,300) E(1200,%.1f) F(%.1f,300)" % (780 - t, 720 + t))
print("all checks pass")
