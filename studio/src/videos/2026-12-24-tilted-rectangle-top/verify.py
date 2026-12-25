"""Verify c1-869: rectangle on the side (1,1)-(5,4), area 50, other corners above. Search over lattice points, plus exact checks."""
from fractions import Fraction as F
from math import isqrt


def search(P, Q, area, R=40):
    """All lattice P' with PP' at right angles to PQ and |PQ x PP'| = area, on the upper side."""
    ux, uy = Q[0]-P[0], Q[1]-P[1]
    out = [(x, y) for x in range(-R, R+1) for y in range(-R, R+1) if ux*x+uy*y == 0 and ux*y-uy*x == area]
    assert len(out) == 1 and out[0][1] > 0           # ux > 0: a positive cross product means above the side
    v = out[0]
    return v, (P[0]+v[0], P[1]+v[1]), (Q[0]+v[0], Q[1]+v[1])


choices = [8, 9, 10, 12, 13]
P, Q = (1, 1), (5, 4)
v, p2, q2 = search(P, Q, 50)
assert (Q[0]-P[0], Q[1]-P[1]) == (4, 3) and 4*4+3*3 == 25 and isqrt(25) == 5 and 50//5 == 10
assert v == (-6, 8) == (-2*3, 2*4) and v[0]**2+v[1]**2 == 10**2
assert p2 == (-5, 9) and q2 == (-1, 12)
top = max(y for _, y in (P, Q, p2, q2)); assert top == 12 == choices[3] == 4+8
xs, ys = zip(P, Q, q2, p2)                          # shoelace
assert abs(sum(xs[i]*ys[(i+1) % 4]-xs[(i+1) % 4]*ys[i] for i in range(4)))/2 == 50
# solution 2: two stacked squares
assert 5*5 == 25 and 50 == 2*25 and (4+4, 4+4+4) == (8, 12)
one = (-(Q[1]-P[1]), Q[0]-P[0])                      # quarter turn left: 3 left, 4 up
assert one == (-3, 4) and (2*one[0], 2*one[1]) == v and one[0]*4+one[1]*3 == 0
assert [(c[0]+one[0], c[1]+one[1]) for c in (P, Q)] == [(-2, 5), (2, 8)]
# traps
assert p2[1] == 1+8 == choices[1] and choices[2] == 10 and v[1] == 8 == choices[0] and Q[0]+v[1] == 13 == choices[4]
# variant
A, B = (2, 3), (8, 11)
w, a2, b2 = search(A, B, 150)
assert (B[0]-A[0], B[1]-A[1]) == (6, 8) and 36+64 == 100 and 150//10 == 15 and F(15, 10) == F(3, 2)
assert w == (-12, 9) and F(3, 2)*6 == 9 and max(A[1], B[1], a2[1], b2[1]) == b2[1] == 11+9 == 20
# sketch before the pause: other side drawn 1.4 times the known side (true: 2 times)
sk = 4 + F(14, 10)*4
assert min(choices, key=lambda c: abs(c-sk)) == 10 != 12
sv = 11 + F(9, 10)*6                               # variant sketch: 0.9 times (true: 1.5 times)
assert abs(sv-20) > 3
print('OK', top, b2[1], 'sketch corners', [(float(x-F(14, 10)*3), float(y+F(14, 10)*4)) for x, y in (P, Q)], [(float(x-F(9, 10)*8), float(y+F(9, 10)*6)) for x, y in (A, B)])
