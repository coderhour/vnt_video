"""Verify c1-341: rhombus with diagonals 30 and 40, distance between opposite sides."""
from fractions import Fraction as F
from math import isqrt, sqrt, cos, sin, atan

CH = [12, 20, 24, 25, 30]
def rhombus(p, q):
    """corners, side, distance between opposite sides from coordinates (line-to-point), area by shoelace"""
    P = [(F(p, 2), F(0)), (F(0), F(q, 2)), (-F(p, 2), F(0)), (F(0), -F(q, 2))]
    s2 = {(P[i][0]-P[i-1][0])**2 + (P[i][1]-P[i-1][1])**2 for i in range(4)}
    assert len(s2) == 1
    s2 = s2.pop(); s = F(isqrt(s2.numerator), isqrt(s2.denominator)); assert s*s == s2
    (ax, ay), (bx, by), (cx, cy) = P[:3]
    d = abs((bx-ax)*(cy-ay) - (by-ay)*(cx-ax)) / s          # C to line AB; DC is parallel to AB
    area = abs(sum(P[i-1][0]*P[i][1] - P[i][0]*P[i-1][1] for i in range(4))) / 2
    return s, d, area
s, d, area = rhombus(30, 40)
assert (s, d, area) == (25, 24, 600) and d == CH[2]
# solution 1
assert (30//2, 40//2, 25) == tuple(5*x for x in (3, 4, 5)) and 30*40 == 1200 and 1200//2 == 600
assert 4*25 == 100 and 600//100 == 6 and 6*4 == 24
# the cut-and-slide needs the foot of the height to fall inside the side: overhang < side
assert 25**2 - 24**2 == 7**2 and 0 < 7 < 25
# box: each quarter triangle is half of a 15 x 20 rectangle, four rectangles fill the box
assert 4*(15*20) == 1200 and 4*F(15*20, 2) == area
# cut along x = 7 and slide the triangle 25 to the right: the rhombus lying on a side becomes a 25 x 24 rectangle
Q = [(0, 0), (25, 0), (32, 24), (7, 24)]
assert all((Q[i][0]-Q[i-1][0])**2 + (Q[i][1]-Q[i-1][1])**2 == 625 for i in range(4))
assert sorted([(32-0)**2 + 24**2, (25-7)**2 + 24**2]) == [30**2, 40**2]
assert {(x+25, y) for x, y in [(0, 0), (7, 0), (7, 24)]} == {(25, 0), (32, 0), (32, 24)} and (32-7)*24 == area
# solution 2
assert F(15*20, 2) == 150 and F(25*12, 2) == 150 and 25*12 == 300 and 12+12 == 24
# traps as spoken
assert d/2 == 12 == CH[0] and s == 25 == CH[3] and s > d and 30 == CH[4] and max(30, 40)//2 == 20 == CH[1]
# variant 10, 24
vs, vd, va = rhombus(10, 24)
assert 5**2 + 12**2 == 13**2
assert (vs, va, vd) == (13, 120, F(120, 13)) and 9 < vd < 10 and vd < 13 and (10//2, 24//2) == (5, 12)
# off-scale figure before the pause: half diagonals 220 x 400 px; both rulers land nearest a wrong choice
a, b = 220, 400; h = 2*a*b/sqrt(a*a+b*b)
near = [min(CH, key=lambda c: abs(c-r)) for r in (h/(2*a)*30, h/(2*b)*40)]
assert near == [25, 20], near
print('all checks pass: 24 (C), variant 120/13')
