"""Verify 2026-11-19-two-circles-right-triangle (amc_practice_amc8_geometry_template:c1-814).

A right triangle has a circle through its three corners with area 169 pi and a circle inside it,
touching all three sides, with area 16 pi. What is the area of the triangle?
Choices: A 60, B 104, C 120, D 136, E 240.  Answer C = 120.
"""
import json
import math
from fractions import Fraction as F

BANK = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json"
CHOICES = [60, 104, 120, 136, 240]
LETTERS = "ABCDE"


def nearest(x):
    return min(CHOICES, key=lambda c: abs(c - x))


# --- bank check ---
q = next(q for q in json.load(open(BANK))["questions"] if q["id"] == "c1-814")
assert q["correct_index"] == 2 and "120" in q["choices"][2], q["choices"]
assert [int(c.strip("\\()")) for c in q["choices"]] == CHOICES

# --- brute force: every right triangle with whole legs, R = 13 and r = 4 ---
def tri(a, b):
    c = math.hypot(a, b)
    return c / 2, (a + b - c) / 2, a * b / 2   # circumradius, inradius, area

found = [(a, b) for a in range(1, 100) for b in range(a, 100)
         if abs(tri(a, b)[0] - 13) < 1e-9 and abs(tri(a, b)[1] - 4) < 1e-9]
assert found == [(10, 24)], found
# and without assuming whole legs: legs are roots of t^2 - 34t + 240 = 0
s_legs, prod = 34, 240
disc = s_legs ** 2 - 4 * prod
assert disc == 196 and ((34 - 14) // 2, (34 + 14) // 2) == (10, 24)
assert tri(10, 24)[2] == 120
print("answer: 120 (choice C); the triangle is 10-24-26")

# --- Solution 1: circles -> lengths -> three slices ---
assert 13 * 13 == 169 and 4 * 4 == 16                 # radii 13 and 4
hyp = 2 * 13
assert hyp == 26 and math.hypot(10, 24) == 26
# spun copy makes a rectangle 24 x 10; diagonals cross at the midpoint M = (12, 5)
C, B, A = (0, 0), (24, 0), (0, 10)
M = ((A[0] + B[0]) / 2, (A[1] + B[1]) / 2)
assert M == (12, 5)
for P in (A, B, C):
    assert abs(math.dist(M, P) - 13) < 1e-12           # M is equally far from all three corners
# tangent pieces: incenter (4, 4); x from A, y from B, 4 at C
I = (4, 4)
x, y = 30 - 24, 30 - 10                                  # semiperimeter minus opposite side
assert (x, y) == (6, 20) and x + y == 26
assert (x + 4, y + 4) == (10, 24)                        # legs
T = (A[0] + F(x, 26) * (B[0] - A[0]), A[1] + F(x, 26) * (B[1] - A[1]))  # touch point on AB
assert (T[0] - I[0]) ** 2 + (T[1] - I[1]) ** 2 == 16    # really on the small circle
assert (I[0] - 0) == 4 and (I[1] - 0) == 4               # touch points (4,0), (0,4): 4x4 square at C
assert 26 + 8 == 34 and 34 + 26 == 60                    # legs' sum, perimeter
slices = [F(1, 2) * 4 * side for side in (10, 24, 26)]
assert all(sl == 2 * side for sl, side in zip(slices, (10, 24, 26)))  # each slice = 2 x base
assert sum(slices) == 2 * 60 == 120
print("sol1: R 13, r 4, long side 26, x+y=26, legs sum 34, perimeter 60, area 2*60 = 120")

# --- Solution 2: four copies in a 34 x 34 square around a 26 x 26 hole ---
inner = [(24, 0), (34, 24), (10, 34), (0, 10)]
for i in range(4):
    assert math.dist(inner[i], inner[(i + 1) % 4]) == 26
assert 34 * 34 == 1156 and 26 * 26 == 676 and 1156 - 676 == 480 and 480 // 4 == 120
print("sol2: 34^2 - 26^2 = 1156 - 676 = 480, / 4 = 120")

# --- traps: every wrong choice, from the story told for it ---
assert 4 * 60 == 240 == CHOICES[4]         # E: radius x whole perimeter (forgot the one half)
assert 2 * 120 == 240                       # "forget the half, and you double the area"
assert 4 * 26 == 104 == CHOICES[1]         # B: radius x long side only
assert 4 * 34 == 136 == CHOICES[3]         # D: radius x the two legs only
assert 60 == CHOICES[0] == 10 + 24 + 26    # A: the perimeter itself
# extra slip: long side 13 (radius, not diameter) -> not a valid answer path
assert 13 != hyp
print("traps: E 4*60=240, B 4*26=104, D 4*34=136, A perimeter 60")

# --- off-scale figures before the pause ---
# main question figure: legs in ratio 3 : 2 (C=(0,0), B=(3,0), A=(0,2)), circles drawn true to that shape.
def measured(leg_h, leg_v, R_label=None, r_label=None):
    _, r1, area1 = tri(leg_h, leg_v)
    R1 = math.hypot(leg_h, leg_v) / 2
    out = []
    if r_label is not None:
        out.append(area1 * (r_label / r1) ** 2)   # scale so the small circle is radius r_label
    if R_label is not None:
        out.append(area1 * (R_label / R1) ** 2)   # scale so the big circle is radius R_label
    return out

m = measured(3, 2, R_label=13, r_label=4)
print("off-scale main figure (3:2): measured areas", [round(v, 1) for v in m], "-> nearest", [nearest(v) for v in m])
assert all(nearest(v) != 120 for v in m)
# both shapes would draw r/R differently from the true 4/13
assert abs(tri(3, 2)[1] / (math.hypot(3, 2) / 2) - 4 / 13) > 0.05

# --- variant: big circle area 100 pi, small circle area 16 pi ---
R2, r2 = 10, 4
assert R2 * R2 == 100 and r2 * r2 == 16
hyp2 = 2 * R2
legs2 = hyp2 + 2 * r2
per2 = legs2 + hyp2
area2 = 2 * per2                      # one half x 4 x perimeter
assert (hyp2, legs2, per2, area2) == (20, 28, 48, 96)
found2 = [(a, b) for a in range(1, 100) for b in range(a, 100)
          if abs(tri(a, b)[0] - 10) < 1e-9 and abs(tri(a, b)[1] - 4) < 1e-9]
assert found2 == [(12, 16)] and tri(12, 16)[2] == 96
assert 28 * 28 == 784 and 20 * 20 == 400 and 784 - 400 == 384 and 384 // 4 == 96
# variant figure before its pause is drawn in the 24:10 shape (off-scale for 12-16-20)
mv = measured(24, 10, R_label=10, r_label=4)
print("off-scale variant figure (24:10): measured", [round(v, 1) for v in mv])
assert all(abs(v - 96) > 15 for v in mv)
print("variant: R 10, long side 20, legs 28, perimeter 48, area 96 (12-16-20)")
print("all checks pass")
