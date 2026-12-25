"""Verify amc_practice_amc8_geometry_template:c1-960 and its variant. Run: python3 verify.py
Barycentric coordinates (exact); x = (1,0,0) etc. are the corners, area measured as a fraction of the triangle."""
from fractions import Fraction as F
CH = [F(1, 3), F(1, 2), F(5, 9), F(2, 3), F(7, 9)]; IDX = 3
E = [(F(1), F(0), F(0)), (F(0), F(1), F(0)), (F(0), F(0), F(1))]
mix = lambda p, q, t: tuple(a + (b - a)*t for a, b in zip(p, q))
def area(P):
    P = list(P); return abs(sum(det(P[0], P[i], P[i + 1]) for i in range(1, len(P) - 1)))
def det(a, b, c): return a[0]*(b[1]*c[2] - b[2]*c[1]) - a[1]*(b[0]*c[2] - b[2]*c[0]) + a[2]*(b[0]*c[1] - b[1]*c[0])
def d2(p, q):                                # squared distance for side 1
    x, y, z = (a - b for a, b in zip(p, q)); return -(y*z + z*x + x*y)

def fold(t):
    """each corner folds to the point t of the way to the middle of the opposite side -> (hexagon area, one corner's area, crease depth, flaps)"""
    hexa, flaps, piece = [], [], None
    for i in range(3):
        A, B, C = E[i], E[(i + 1) % 3], E[(i + 2) % 3]
        T = mix(A, mix(B, C, F(1, 2)), t)
        # crease = points equally far from A and T; find it on AB and AC by solving the (linear) difference
        def cross(Q):
            f = lambda s: d2(mix(A, Q, s), A) - d2(mix(A, Q, s), T)
            s = f(F(0))/(f(F(0)) - f(F(1))); assert f(s) == 0 and 0 < s < 1; return s
        s, u = cross(B), cross(C); assert s == u
        P, Q = mix(A, B, s), mix(A, C, u); piece = area((A, P, Q)); flaps.append((T, P, Q))
        assert area((T, P, Q)) == piece
        hexa += [Q, P]                       # walk round: AC side point, then AB side point
    H = area(hexa); assert H == 1 - 3*piece
    for T, P, Q in flaps:                    # each flap lies on what is left: no corner coordinate above 1 - s
        assert all(0 <= c <= 1 - s for X in (T, P, Q) for c in X)
    return H, piece, s

G = (F(1, 3),)*3
assert mix(E[0], mix(E[1], E[2], F(1, 2)), F(2, 3)) == G         # center is 2/3 of the way down
assert area((G, E[1], E[2])) == F(1, 3)
H, piece, s = fold(F(2, 3))
assert H == CH[IDX] == F(2, 3) and piece == F(1, 9) and s == F(1, 3) == F(1, 2)*F(2, 3)
# nine small triangles
rows = [2*i + 1 for i in range(3)]; assert rows == [1, 3, 5] and sum(rows) == 9 and F(9 - 3, 9) == H
# traps
assert 3*piece == CH[0] and 1 - 2*piece == CH[4] and 3*piece/H == CH[1] and F(5, 9) == CH[2] and 9 - 3 == 6 != 5
# variant
V, p, s = fold(F(1, 2))
assert V == F(13, 16) and p == F(1, 16) and s == F(1, 4)
print('OK: 2/3 (D), variant 13/16')
