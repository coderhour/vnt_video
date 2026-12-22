"""Checks for 2026-12-22-closer-to-hypotenuse (amc_practice_amc10_counting_template:c1-935)."""
from fractions import Fraction as F
import math, json, subprocess

# Figure (math coords, y up): C=(0,0), B=(4,0), A=(0,3)
A, B, C = (F(0), F(3)), (F(4), F(0)), (F(0), F(0))

def area(P, Q, R):
    return abs((Q[0]-P[0])*(R[1]-P[1]) - (R[0]-P[0])*(Q[1]-P[1])) / 2

def dists(x, y):
    # distance to CA (x=0), CB (y=0), AB (3x+4y=12)
    return x, y, (12 - 3*x - 4*y) / 5

# ---- bank check
bank = json.loads(subprocess.run(
    ["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
     "amc_practice_amc10_counting_template:c1-935"], capture_output=True, text=True).stdout)
choices = [F(1, 4), F(1, 3), F(5, 12), F(1, 2), F(7, 12)]
assert bank["correct_index"] == 2

# ---- brute force: fine grid of cell centres inside the triangle
N = 1200
inside = near_ab = near_ca = near_cb = 0
for i in range(N):
    x = (i + 0.5) * 4 / N
    for j in range(N):
        y = (j + 0.5) * 3 / N
        if 3*x + 4*y >= 12:
            continue
        inside += 1
        dca, dcb, dab = dists(x, y)
        if dab < dca and dab < dcb: near_ab += 1
        elif dca < dcb: near_ca += 1
        else: near_cb += 1
p = near_ab / inside
print("brute force P(nearest AB) =", p, " 5/12 =", 5/12)
assert abs(p - 5/12) < 2e-3
assert abs(near_ca/inside - 1/4) < 2e-3 and abs(near_cb/inside - 1/3) < 2e-3

# ---- solution 1: incenter, r from tangent lengths
total = area(A, B, C)
assert total == 6                                  # 3*4/2
r = F(3 + 4 - 5, 2)                                # (3-r)+(4-r)=5
assert (3 - r) + (4 - r) == 5 and r == 1
I = (r, r)
assert dists(*I) == (1, 1, 1)                      # I is r=1 from every side
# tangent points
TA, TB, TAB = (F(0), F(1)), (F(1), F(0)), (F(8, 5), F(9, 5))
assert dists(*TAB)[2] == 0 and (TAB[0]-1)**2 + (TAB[1]-1)**2 == 1
assert math.dist(A, TAB) == 2 == 3 - r and math.dist(B, TAB) == 3 == 4 - r
# bisectors: A->(3/2,0) and B->(0,4/3) both pass through I; C's bisector y=x
D, E = (F(3, 2), F(0)), (F(0), F(4, 3))
t = F(2, 3); assert (A[0]+t*(D[0]-A[0]), A[1]+t*(D[1]-A[1])) == I
t = F(3, 4); assert (B[0]+t*(E[0]-B[0]), B[1]+t*(E[1]-B[1])) == I
assert area(A, B, I) == F(5, 2) == F(5) * r / 2
ans = area(A, B, I) / total
assert ans == F(5, 12) == choices[bank["correct_index"]]

# ---- solution 2: three slices, same height r, areas 5:4:3
sAB, sBC, sCA = area(A, B, I), area(B, C, I), area(C, A, I)
assert (sAB, sBC, sCA) == (F(5, 2), F(2), F(3, 2))
assert sAB + sBC + sCA == 6 == r * 12 / 2
assert F(5, 5 + 4 + 3) == F(5, 12)

# ---- traps
assert 1 - ans == F(7, 12) == choices[4]           # rest of triangle
assert sCA / total == F(1, 4) == choices[0]        # slice nearest CA
assert sBC / total == F(1, 3) == choices[1]        # slice nearest CB
G = (F(4, 3), F(1))                                # centroid (medians)
assert area(A, B, G) / total == F(1, 3)            # medians: 3 equal slices
assert dists(*G) != (1, 1, 1) and dists(*G) == (F(4, 3), 1, F(4, 5))
assert F(5, 12) < F(1, 2)                          # 1/2 = "long side wins half"

# ---- variant: legs 5, 12, hyp 13; nearest the leg of length 12
a, b, c = 5, 12, 13
assert a*a + b*b == c*c
rv = F(a + b - c, 2); assert rv == 2
tot = F(a * b, 2); assert tot == 30 and a + b + c == 30
slice12 = F(12) * rv / 2; assert slice12 == 12
assert slice12 / tot == F(12, 30) == F(2, 5)
# brute force the variant: C=(0,0), leg 12 along x, leg 5 along y; hyp 5x+12y=60
N = 1500; ins = hit = 0
for i in range(N):
    x = (i + 0.5) * 12 / N
    for j in range(N // 3):
        y = (j + 0.5) * 5 / (N // 3)
        if 5*x + 12*y >= 60: continue
        ins += 1
        d_leg12, d_leg5, d_h = y, x, (60 - 5*x - 12*y) / 13
        if d_leg12 < d_leg5 and d_leg12 < d_h: hit += 1
print("variant brute force =", hit / ins, " 2/5 = 0.4")
assert abs(hit / ins - 0.4) < 3e-3
print("all checks pass")
