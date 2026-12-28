"""verify.py for amc_practice_amc10_geometry_template:c5-080 (2026-12-28-snip-corners-7-8-9).
Sides 7, 8, 9; three lines tangent to the incircle, one parallel to each side, cut off corner triangles.
Sum of the corner inradii = r = sqrt5 (choice C, index 2). Variant 9, 10, 11 -> 2 sqrt2."""
import json, math, random
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
near = lambda x, y: math.isclose(x, y, abs_tol=1e-9)
R5, R2 = math.sqrt(5), math.sqrt(2)

choices = [R5/3, R5/2, R5, 2*R5, 3*R5]
correct_index = 2


def incircle(A, B, C):
    a, b, c = math.dist(B, C), math.dist(C, A), math.dist(A, B)
    p = a + b + c
    area = abs((B[0]-A[0])*(C[1]-A[1]) - (C[0]-A[0])*(B[1]-A[1])) / 2
    return tuple((a*A[i] + b*B[i] + c*C[i]) / p for i in (0, 1)), 2*area/p


def meet(p, d, q, e):
    det = d[1]*e[0] - d[0]*e[1]
    t = ((q[1]-p[1])*e[0] - (q[0]-p[0])*e[1]) / det
    return p[0]+t*d[0], p[1]+t*d[1]


def corners(P):
    """Build each tangent line and intersect it with the two sides. Per corner: (cut points, center, radius, perimeter)."""
    I, r = incircle(*P)
    out = []
    for k in range(3):
        V, U, W = P[k], P[(k+1) % 3], P[(k+2) % 3]
        d = (W[0]-U[0], W[1]-U[1]); L = math.hypot(*d); n = (-d[1]/L, d[0]/L)
        if (V[0]-I[0])*n[0] + (V[1]-I[1])*n[1] < 0: n = (-n[0], -n[1])
        T = (I[0]+r*n[0], I[1]+r*n[1])
        X = meet(T, d, V, (U[0]-V[0], U[1]-V[1])); Y = meet(T, d, V, (W[0]-V[0], W[1]-V[1]))
        c, rk = incircle(V, X, Y)
        out.append(((X, Y), c, rk, math.dist(V, X) + math.dist(X, Y) + math.dist(Y, V)))
    return I, r, out


def tri(a, b, c):  # corner opposite a on top, B(0,0), C(a,0)
    x = (a*a + c*c - b*b) / (2*a)
    return [(x, math.sqrt(c*c - x*x)), (0, 0), (a, 0)]


# main question, by construction
P = tri(7, 8, 9)
A, B, C = P
assert near(math.dist(A, B), 9) and near(math.dist(A, C), 8) and near(math.dist(B, C), 7)
I, r, cs = corners(P)
total = sum(c[2] for c in cs)
assert near(total, R5) and near(r, R5) and near(total, choices[correct_index])
assert sum(near(total, c) for c in choices) == 1

# solution 1
assert 7 + 8 + 9 == 24 and 24 / 2 == 12
assert (12-7, 12-8, 12-9) == (5, 4, 3) and (5+4, 5+3, 4+3) == (9, 8, 7)
assert all(near(c[3], p) for c, p in zip(cs, (10, 8, 6))) and 10 + 8 + 6 == 24
assert F(10, 24) + F(8, 24) + F(6, 24) == 1
assert all(near(c[2], r*s/24) for c, s in zip(cs, (10, 8, 6)))
assert 12*5*4*3 == 720 == 144*5 and near(math.sqrt(720), 12*R5) and near(12*R5/12, R5)

# solution 2
h = A[1]
assert near(h, 2*12*R5/7) and near(h, 24*R5/7)
assert near(2*r, 2*R5) and near(2*R5, 14*R5/7)
assert near(h - 2*r, 10*R5/7) and near((h - 2*r)/h, 10/24) and F(10, 24) == F(5, 12)
for side, k in ((8, F(4, 12)), (9, F(3, 12))):  # the other two corners, same method
    hs = 2*12*R5/side
    assert near((hs - 2*r)/hs, float(k))
assert F(5, 12) + F(4, 12) + F(3, 12) == 1

# wrong choices
assert near(total/3, choices[0])                      # A: average
assert near(12*R5/24, choices[1])                     # B: area / whole perimeter
assert near(sum(2*c[2] for c in cs), choices[3])      # D: added the diameters
assert near(3*r, choices[4])                          # E: every small circle = the big one (bank note)
assert all(c[2] < r for c in cs)

# variant 9, 10, 11
_, rv, cv = corners(tri(9, 10, 11))
assert near(sum(c[2] for c in cv), 2*R2) and near(rv, 2*R2)
assert 9+10+11 == 30 and (15-9, 15-10, 15-11) == (6, 5, 4)
assert 15*6*5*4 == 1800 == 900*2 and near(math.sqrt(1800), 30*R2) and near(30*R2/15, 2*R2)
assert not any(near(2*R2, c) for c in choices) and not near(2*R2, 2)  # parent's variant answer is 2

# recap: true in every triangle
random.seed(1)
for _ in range(500):
    T = [(random.uniform(-5, 5), random.uniform(-5, 5)) for _ in range(3)]
    _, r0, c0 = corners(T)
    assert math.isclose(sum(c[2] for c in c0), r0, rel_tol=1e-6)

# script limits
n = json.loads((HERE / 'narration.json').read_text())
assert sum(len(s['lines']) for s in n['scenes']) <= 58
assert set(n['captions']) <= {l for s in n['scenes'] for l in s['lines']}, 'caption for a line that does not exist'

# figure px for brief.md: 72 px per unit, B at (200, 760), y down
px = lambda p: (round(200 + 72*p[0]), round(760 - 72*p[1]))
print('A, B, C', px(A), px(B), px(C), '| big center', px(I), 'r', round(72*r, 1))
for name, (cut, c, rk, _) in zip(('top', 'lower left', 'lower right'), cs):
    print(name, 'cut', px(cut[0]), px(cut[1]), 'small center', px(c), 'r', round(72*rk, 1))
Q = tri(9, 10, 11); Iv, rv, cv = corners(Q)
pv = lambda p: (round(200 + 60*p[0]), round(760 - 60*p[1]))
print('variant 60 px/unit', [pv(p) for p in Q], pv(Iv), round(60*rv, 1), [[pv(x) for x in c[0]] for c in cv])
print('ALL OK: sqrt5 (C), variant 2 sqrt2')
