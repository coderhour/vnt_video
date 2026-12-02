"""Verify amc_practice_amc8_geometry_template:c1-491 (bee: A(4,7) -> y-axis -> x-axis -> B(5,5))."""
from math import hypot, sqrt, isclose
from fractions import Fraction as F

CHOICES = [12, 13, 15, 16, 21]
CORRECT_INDEX = 2


def flight(A, B, p, q):
    """A -> (0,p) on the y-axis -> (q,0) on the x-axis -> B."""
    P, Q = (0, p), (q, 0)
    return hypot(A[0]-P[0], A[1]-P[1]) + hypot(P[0]-Q[0], P[1]-Q[1]) + hypot(Q[0]-B[0], Q[1]-B[1])


def brute(A, B):
    """Coarse grid search over both touch points, then local refinement."""
    best = (1e9, 0, 0)
    for i in range(-400, 1001):
        p = i / 50
        for j in range(-400, 1001, 2):
            q = j / 50
            d = flight(A, B, p, q)
            if d < best[0]:
                best = (d, p, q)
    d, p, q = best
    step = 0.02
    while step > 1e-9:
        improved = False
        for dp, dq in ((step, 0), (-step, 0), (0, step), (0, -step)):
            nd = flight(A, B, p+dp, q+dq)
            if nd < d - 1e-15:
                d, p, q, improved = nd, p+dp, q+dq, True
        if not improved:
            step /= 2
    return d, p, q


A, B = (4, 7), (5, 5)
A1 = (-4, 7)      # A flipped across the y-axis
B1 = (5, -5)      # B flipped across the x-axis
across, down = B1[0]-A1[0], A1[1]-B1[1]
assert (across, down) == (9, 12)
assert 9**2 == 81 and 12**2 == 144 and 81 + 144 == 225 and 15**2 == 225
best = hypot(across, down)
assert best == 15

d, p, q = brute(A, B)
print("brute force min:", d, "at P=(0,%.4f) Q=(%.4f,0)" % (p, q))
assert isclose(d, 15, abs_tol=1e-6)
assert CHOICES[CORRECT_INDEX] == 15

# the straight line A1->B1 crosses the y-axis first (above the origin), then the x-axis (right of the origin)
slope = F(B1[1]-A1[1], B1[0]-A1[0])          # -4/3
yP = A1[1] + slope*(0-A1[0])                 # 5/3
xQ = A1[0] + (0-A1[1])/slope                 # 5/4
assert yP == F(5, 3) and xQ == F(5, 4) and yP > 0 and xQ > 0
assert isclose(p, 5/3, abs_tol=1e-4) and isclose(q, 5/4, abs_tol=1e-4)
assert isclose(flight(A, B, float(yP), float(xQ)), 15)
# along the line, from A1 (x=-4) we hit x=0 before y=0 (x = 5/4): y-axis first, then x-axis
assert 0 < 5/4 and -4 < 0 < float(xQ)
# 9, 12, 15 = 3, 4, 5 times three
assert (9, 12, 15) == (3*3, 4*3, 5*3)

# mirror facts: any P on y-axis is as far from A as from A1; any Q on x-axis as far from B as from B1
for t in range(-10, 11):
    assert isclose(hypot(A[0]-0, A[1]-t), hypot(A1[0]-0, A1[1]-t))
    assert isclose(hypot(B[0]-t, B[1]-0), hypot(B1[0]-t, B1[1]-0))

# Solution 2: flip A twice -> (-4,-7); straight to B(5,5): 9 across, 12 up -> 15
A2 = (-4, -7)
assert (B[0]-A2[0], B[1]-A2[1]) == (9, 12) and hypot(9, 12) == 15
# the unfolded path A2 -> (0,-p) -> (q,0) -> B has the same length as the real flight, for any p, q
for pp in (-2, 0.5, 3, 6):
    for qq in (-1, 1, 2.5, 7):
        unf = hypot(A2[0], A2[1]+pp) + hypot(qq, pp) + hypot(B[0]-qq, B[1])
        assert isclose(unf, flight(A, B, pp, qq))

# Traps as spoken
assert 7 - (-5) == 12                                   # 12: only the drop from 7 to -5
assert (0 - (-5)) == 5 and hypot(5 - 0, 7 - (-5)) == 13  # 13: A slid onto the y-axis at (0,7), to B1: 5 across, 12 down
assert 4 + 7 + 5 + 5 == 21                              # 21: all four coordinates
walk = 4 + 7 + 5 + 5                                    # grid-line walk: left 4, down 7, right 5, up 5
assert walk == 21
corner = sqrt(65) + sqrt(50)                            # through the corner (0,0)
assert isclose(corner, flight(A, B, 0, 0)) and 4**2 + 7**2 == 65 and 5**2 + 5**2 == 50
assert 15 < corner < 15.2
print("corner route:", corner)
assert 16 > 15 and 12 < 15 and 13 < 15

# Pre-pause figure: the sample (non-optimal) dashed bee path drawn in intro/question/try1
SAMPLE = (8, 7)    # P=(0,8), Q=(7,0): an obviously roundabout guess
s = flight(A, B, *SAMPLE)
nearest = min(CHOICES, key=lambda c: abs(c - s))
print("sample path length:", s, "nearest choice:", nearest)
assert nearest != 15

# Variant: hummingbird A(2,7) -> y-axis -> x-axis -> B(3,5)
VA, VB = (2, 7), (3, 5)
VA1, VB1 = (-2, 7), (3, -5)
assert (VB1[0]-VA1[0], VA1[1]-VB1[1]) == (5, 12)
assert 25 + 144 == 169 and hypot(5, 12) == 13
vd, vp, vq = brute(VA, VB)
print("variant brute min:", vd, vp, vq)
assert isclose(vd, 13, abs_tol=1e-6)
vs = F(-12, 5)
assert 7 + vs*2 == F(11, 5) > 0 and -2 + 7/(-vs) == F(11, 12) > 0   # line crosses y-axis (y=11/5) then x-axis (x=11/12)
print("all checks pass: answer 15 (choice C), variant 13")
