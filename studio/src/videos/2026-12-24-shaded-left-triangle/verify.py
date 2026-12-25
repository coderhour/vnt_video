"""Verify c1-385: shaded triangle between the left side and two segments of a 4 by 4 square. Exact fractions."""
from fractions import Fraction as F


def cross_pt(p, q, r, s):
    d = (q[0]-p[0])*(s[1]-r[1]) - (q[1]-p[1])*(s[0]-r[0])
    u = F((r[0]-p[0])*(s[1]-r[1]) - (r[1]-p[1])*(s[0]-r[0]), d)
    return p[0]+u*(q[0]-p[0]), p[1]+u*(q[1]-p[1])


def area(*p):
    return abs(sum(p[i][0]*p[(i+1) % len(p)][1] - p[(i+1) % len(p)][0]*p[i][1] for i in range(len(p)))) / F(2)


def setup(n, h):
    P = cross_pt((0, 0), (n, h), (0, n), (n, 0))
    return P, area((0, 0), (0, n), P), area((0, 0), (n, 0), P)


choices = [F(1, 4), F(1, 3), F(3, 8), F(2, 5), F(1, 2)]
P, shaded, lower = setup(4, 2)
assert P == (F(8, 3), F(4, 3)) and P[0] == 2*P[1] and P[0]+P[1] == 4 and 3*P[1] == 4
assert shaded == F(16, 3) == F(4, 2)*F(8, 3) and shaded/16 == choices[1]
# the bank SVG shades exactly this triangle: (30,230) (163.3,163.3) (30,30), 50 px per unit
assert abs((163.3-30)/50 - P[0]) < .01 and abs((230-163.3)/50 - P[1]) < .01
# independent check: count cell centres of a fine grid
N = 600
c = sum(1 for i in range(N) for j in range(N) if (2*j+1)*2 > (2*i+1) and (2*i+1)+(2*j+1) < 2*N)
assert abs(c/N**2 - 1/3) < .002
# solution 2: the half is shaded + lower, 2 parts to 1
assert shaded + lower == 8 and shaded == 2*lower and F(2, 3)*F(1, 2) == F(1, 3)
assert area((0, 0), (0, 2), P) == area((0, 2), (0, 4), P) == lower       # three equal parts of the half (brief)
# traps
first = lambda x: F(x, 2)
other = lambda x: 4 - x
assert F(8, 16) == choices[4]
assert F(4*2, 2) == 4 and F(4, 16) == choices[0] and first(2) == 1 and other(2) == 2
assert F(4*3, 2) == 6 and F(6, 16) == choices[2] and first(3) > other(3)
assert choices[3]*16/2 == F(16, 5) > 3      # height needed for 2/5
# variant
Q, s2, l2 = setup(15, 10)
assert F(10, 15) == F(2, 3) and Q == (9, 6) and 15//5 == 3 and (3*3, 2*3) == Q
assert s2 + l2 == F(225, 2) and s2/l2 == F(3, 2) and s2/225 == F(3, 5)*F(1, 2) == F(3, 10)
assert s2/225 not in choices
print('OK', shaded/16, s2/225)
