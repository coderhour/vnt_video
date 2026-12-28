"""Verify: regular hexagon ABCDEF, P,Q,R,S,T,U on CD,DE,EF,FA,AB,BC, each splitting its side 2:1 (CP:PD = 2:1 ...).
Segments AP,BQ,CR,DS,ET,FU enclose a small hexagon. Fraction of the area?
Bank: amc_practice_amc10_geometry_template:c2-016, correct_index 1 = 1/31. Exact (sympy); asserts everything the video says.
"""
import json
import random
from pathlib import Path
from sympy import Rational as Q, Matrix, simplify, sqrt

R3 = sqrt(3)
HERE = Path(__file__).resolve().parent


def hexagon(s):  # y up, centre O, A at the right, then counter-clockwise
    s = Q(s)
    h = s * R3 / 2
    return [(s, Q(0)), (s / 2, h), (-s / 2, h), (-s, Q(0)), (-s / 2, -h), (s / 2, -h)]


def split(p, q, m, n):
    """X on pq with pX : Xq = m : n."""
    return tuple(simplify((n * a + m * b) / (m + n)) for a, b in zip(p, q))


def eq(a, b):
    return simplify(a - b) == 0


def cross(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])


def dist(p, q):
    return simplify(sqrt((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2))


def area(poly):
    n = len(poly)
    return simplify(abs(sum(cross((0, 0), poly[i], poly[(i + 1) % n]) for i in range(n))) / 2)


def inter(a, b, c, d):
    t, u = Matrix([[b[0] - a[0], c[0] - d[0]], [b[1] - a[1], c[1] - d[1]]]).LUsolve(Matrix([c[0] - a[0], c[1] - a[1]]))
    t, u = simplify(t), simplify(u)
    return t, u, tuple(simplify(x + t * (y - x)) for x, y in zip(a, b))


def monte(V, segs, n=200000):
    """Fraction of the big hexagon on the centre's side of all six segments."""
    f = lambda p: (float(p[0]), float(p[1]))
    side = lambda p, a, b: (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
    W, S = [f(v) for v in V], [(f(a), f(b)) for a, b in segs]
    sg = [side((0, 0), a, b) > 0 for a, b in S]
    r = random.Random(1)
    hits = tot = 0
    while tot < n:
        p = (r.uniform(-3, 3), r.uniform(-3, 3))
        if any(side(p, W[i], W[(i + 1) % 6]) < 0 for i in range(6)):
            continue
        tot += 1
        hits += all((side(p, a, b) > 0) == s for (a, b), s in zip(S, sg))
    return hits / tot


def inner(steps, m, n, side=3):
    """Corner k joined to the m:n point of the side `steps` ahead. Returns V, segs, corners, exact fraction."""
    V = hexagon(side)
    segs = [(V[k], split(V[(k + steps) % 6], V[(k + steps + 1) % 6], m, n)) for k in range(6)]
    pts = []
    for k in range(6):
        t, u, p = inter(*segs[k], *segs[(k + 1) % 6])
        assert 0 < t < 1 and 0 < u < 1          # the crossing is on both segments
        pts.append(p)
    s = [dist(pts[i], pts[(i + 1) % 6]) for i in range(6)]
    rad = [dist(p, (0, 0)) for p in pts]
    assert all(eq(x, s[0]) for x in s) and all(eq(x, rad[0]) for x in rad)  # regular
    assert eq(s[0], rad[0])
    return V, segs, pts, simplify(area(pts) / area(V))


# ---------- main question, side 3 ----------
V, segs, H, frac = inner(2, 2, 1)
A, B, C, D, E, F = V
P, Qp, Rp, Sp, Tp, U = [s[1] for s in segs]
assert frac == Q(1, 31)
assert abs(monte(V, segs) - 1 / 31) < 0.002
assert A == (3, 0) and D == (-3, 0) and C == (Q(-3, 2), 3 * R3 / 2)
assert P == (Q(-5, 2), R3 / 2) and Sp == (Q(5, 2), -R3 / 2)
assert Qp == (-2, -R3) and U == (Q(-1, 2), 3 * R3 / 2)
assert eq(dist(C, P), 2 * dist(P, D)) and eq(dist(D, P), Q(1, 3) * dist(D, C))     # P: a third of the way from D to C
for (x, y), i in zip((P, Qp, Rp, Sp, Tp, U), range(6)):                             # every side is 2:1 in the prompt's order
    assert eq(dist(V[(i + 2) % 6], (x, y)), 2) and eq(dist((x, y), V[(i + 3) % 6]), 1)
# across 11/2, up root3/2 -> 121/4 + 3/4 = 124/4 = 31
assert A[0] - P[0] == Q(11, 2) and Q(121, 4) + Q(3, 4) == Q(124, 4) == 31 and eq(dist(A, P), sqrt(31))
# Solution 1: x = 3 - 11t/2, Y = t/2 (heights = root3 * Y)
X, Y = lambda t: 3 - Q(11, 2) * t, lambda t: t / 2
assert X(1) == P[0] and eq(R3 * Y(1), P[1])
fu, bq = lambda x: 3 * (1 - 2 * x) / 4, lambda x: (5 * x + 3) / 7
for f, pts in ((fu, (F, U)), (bq, (B, Qp))):
    assert all(eq(R3 * f(x), y) for x, y in pts)
assert eq(F[1], -3 * R3 / 2) and eq(U[1], 3 * R3 / 2)
for t in (Q(0), Q(1), Q(2, 7)):                                                     # rows on screen are identities in t
    assert 1 - 2 * X(t) == 11 * t - 5 and 4 * fu(X(t)) == 33 * t - 15 and 4 * Y(t) == 2 * t
    assert 2 * (5 * X(t) + 3) == 36 - 55 * t and 14 * Y(t) == 7 * t
t1, t2 = Q(15, 31), Q(18, 31)
assert 2 * t1 == 33 * t1 - 15 and 7 * t2 == 36 - 55 * t2
assert inter(A, P, F, U)[0] == t1 and inter(A, P, B, Qp)[0] == t2 and t2 - t1 == Q(3, 31)
P1, P2 = inter(A, P, F, U)[2], inter(A, P, B, Qp)[2]
small = dist(P1, P2)
assert eq(small, 3 / sqrt(31)) and eq(small, Q(3, 31) * sqrt(31)) and eq(small, dist(H[0], H[1]))
assert eq(small / 3, 1 / sqrt(31)) and eq((small / 3) ** 2, frac)
# Solution 2: the strip
assert eq(cross((0, 0), (P[0] - A[0], P[1] - A[1]), (Sp[0] - D[0], Sp[1] - D[1])), 0)
para, bigh = area([A, P, D, Sp]), B[1] - F[1]
assert eq(bigh, 3 * R3) and eq(para, 3 * R3) and dist(A, D) == 6 and eq(area([A, P, D]), Q(1, 2) * 6 * R3 / 2)
gap = simplify(para / dist(A, P))
assert eq(gap, 2 * abs(cross(A, P, (0, 0))) / dist(A, P)) and eq(gap, R3 * small) and eq(gap, bigh / sqrt(31))

# ---------- choices and traps ----------
choices = [Q(1, 57), Q(1, 31), Q(1, 13), Q(1, 7), Q(9, 49)]
assert choices.index(frac) == 1
assert inner(2, 3, 1)[3] == choices[0]      # A: 3:1, P a fourth of the way from D
assert inner(2, 1, 1)[3] == choices[2]      # C: midpoints
assert inner(2, 1, 2)[3] == choices[3]      # D: ratio read backwards, 1:2, P closer to C
assert inner(2, 1, 3)[3] == choices[4]      # E: 1:3, backwards and in fourths

# ---------- variant: same points, corner -> point on the NEXT side (A->U, B->P, ...) ----------
V2, segs2, H2, frac2 = inner(1, 2, 1)
assert segs2[0] == (A, U) and segs2[1] == (B, P) and segs2[3] == (D, Rp)
assert frac2 == Q(9, 19) and frac2 not in choices + [Q(4, 7)]
assert abs(monte(V2, segs2) - 9 / 19) < 0.005
assert A[0] - U[0] == Q(7, 2) and Q(49, 4) + Q(27, 4) == Q(76, 4) == 19 and eq(dist(A, U), sqrt(19))
para2 = area([A, U, D, Rp])
assert eq(para2, 2 * Q(1, 2) * 6 * 3 * R3 / 2) and eq(para2, 9 * R3) and eq(para2, 3 * bigh)
assert eq(para2 / dist(A, U), 3 / sqrt(19) * bigh) and eq((3 / sqrt(19)) ** 2, frac2)

# ---------- narration shape ----------
f = HERE / 'narration.json'
if f.exists():
    n = json.loads(f.read_text())
    lines = [l for s in n['scenes'] for l in s['lines']]
    assert len(lines) <= 58 and set(n['captions']) <= set(lines), set(n['captions']) - set(lines)
    long = [c for c in (n['captions'].get(l, l) for l in lines) if len(c) > 95]
    assert not long, long
    print(len(lines), 'lines')
show = lambda ps: ', '.join(f'({float(x):.4f}, {float(y):.4f})' for x, y in ps)
print('main', frac, '| points P..U', show([P, Qp, Rp, Sp, Tp, U]), '\n small hexagon', show(H), '\n crossings on AP', show([P1, P2]))
print('variant', frac2, '| small hexagon', show(H2))
print('all checks passed')
