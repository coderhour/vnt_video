"""Checks every number in narration.json / brief.md. Runs from any directory."""
import json, os
from math import sqrt, isclose, acos, degrees, hypot, cos, sin, pi

HERE = os.path.dirname(os.path.abspath(__file__))
R3 = sqrt(3)
near = lambda a, b: isclose(a, b, abs_tol=1e-9)
dist = lambda p, q: hypot(p[0] - q[0], p[1] - q[1])
cross = lambda o, p, q: (p[0]-o[0])*(q[1]-o[1]) - (p[1]-o[1])*(q[0]-o[0])

def tri(m, n, ang=60):
    """Blind solve: bisect the tangent length x until the angle at C is `ang`. A=(0,0), B=(m+n,0)."""
    c = m + n
    def angle(x):
        a, b = n + x, m + x
        return degrees(acos((a*a + b*b - c*c) / (2*a*b)))
    lo, hi = 1e-6, 1000.0            # angle at C falls from 180 to 0 as x grows
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if angle(mid) > ang else (lo, mid)
    x = lo
    a, b = n + x, m + x
    cx = (b*b + c*c - a*a) / (2*c)
    C = (cx, sqrt(b*b - cx*cx))
    area = c * C[1] / 2
    r = area / (c + x)
    I = (m, r)                       # incenter sits above D = (m, 0)
    for P, Q in (((0, 0), C), ((c, 0), C)):   # the circle really touches the other two sides
        assert isclose(abs(cross(P, Q, I)) / dist(P, Q), r, rel_tol=1e-7)
    return x, area, C, r

x, area, C, r = tri(5, 3)
assert isclose(area, 15*R3, rel_tol=1e-9)
vals = [15*R3/2, 15, 15*R3, 16*R3, 30]
bank = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json'
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c5-091': return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            f = find(v)
            if f: return f
if os.path.exists(bank):
    q = find(json.load(open(bank)))
    assert [i for i, v in enumerate(vals) if isclose(v, area)] == [q['correct_index']] == [2]

# Solution 1: lay CB flat, C=(0,0), height AH
assert isclose(x, sqrt(61) - 4, rel_tol=1e-7)
AH, CH, HB = (5+x)*R3/2, (5+x)/2, (1+x)/2
assert near(CH + HB, 3 + x) and isclose(AH**2 + HB**2, 64, rel_tol=1e-7)
for t in (0, 1, 2, 3.5):             # identities (quadratics agreeing at 4 points)
    assert near(3*(5+t)**2 + (1+t)**2, 4*t*t + 32*t + 76)
    assert near((3+t)*(5+t), t*t + 8*t + 15)
assert 256/4 - 76/4 == 45 and 45 + 15 == 60 and isclose(x*x + 8*x, 45, rel_tol=1e-7)
assert near(R3/4*60, 15*R3)

# Solution 2: six copies turned about O make a regular hexagon ring
def ring(m, n):
    _, ar, c0, _ = tri(m, n)
    s = m + n
    O = (s/2, s*R3/2)
    rot = lambda p, k: (O[0] + (p[0]-O[0])*cos(k*pi/3) - (p[1]-O[1])*sin(k*pi/3),
                        O[1] + (p[0]-O[0])*sin(k*pi/3) + (p[1]-O[1])*cos(k*pi/3))
    T = [[rot(p, k) for p in ((0, 0), (s, 0), c0)] for k in range(6)]
    for k in range(6):
        A1, B1, C1 = T[k]; A2, B2, C2 = T[(k+1) % 6]
        assert dist(B1, A2) < 1e-9                       # corner A of the copy meets corner B
        assert abs(cross(B1, C1, C2)) < 1e-6             # short and long side share one seam line
        assert isclose(dist(C1, C2), m - n, rel_tol=1e-7)  # long side sticks out by m - n
        assert isclose(dist(C1, O), m - n, rel_tol=1e-7) # so the hole is a regular hexagon
    hexa = lambda t: 6 * R3/4 * t*t
    assert isclose(6*ar, hexa(s) - hexa(m-n), rel_tol=1e-9)  # areas fill the ring exactly
    # no overlaps: every grid point of the big hexagon is in exactly one copy, or in the hole
    inside = lambda P, poly: min(cross(poly[i], poly[(i+1) % len(poly)], P) for i in range(len(poly)))
    outer, hole = [t[0] for t in T], [t[2] for t in T]
    N = 90
    for i in range(N):
        for j in range(N):
            P = (O[0] + s*(2*i/N - 1 + .0037), O[1] + s*(2*j/N - 1 + .0041))
            if inside(P, outer) <= 1e-6: continue
            ds = [inside(P, t) for t in T] + [inside(P, hole)]
            if min(map(abs, ds)) < 1e-6: continue
            assert sum(d > 0 for d in ds) == 1
    return O, T
O, T = ring(5, 3)
assert near(R3/4*64, 16*R3) and near(R3/4*4, R3)

# Traps
assert isclose(tri(4, 4)[1], 16*R3) and isclose(tri(4, 4)[0], 4, rel_tol=1e-6)      # D: equilateral touches at 4 and 4
x9, a9, *_ = tri(5, 3, 90)
assert isclose(a9, 15) and isclose((5+x9)*(3+x9), 30)       # B, and E without the half
for g in range(20, 170, 10):                                # area = 5*3 only at a right angle
    assert isclose(tri(5, 3, g)[1], 15, rel_tol=1e-6) == (g == 90)

# Variant and the sixty-degree rule
xv, av, Cv, rv = tri(6, 4)
assert isclose(av, 24*R3) and isclose(av, 25*R3 - R3)
ring(6, 4)
for m in range(1, 12):
    for n in range(1, 12):
        assert (m+n)**2 - (m-n)**2 == 4*m*n
        assert isclose(tri(m, n)[1], R3*m*n, rel_tol=1e-7)

nar = json.load(open(os.path.join(HERE, 'narration.json')))
L = [l for s in nar['scenes'] for l in s['lines']]
assert len(L) <= 60
print('lines', len(L), 'too long:', [l for l in L if len(l) > 105])
f = lambda p: tuple(round(v, 3) for v in p)
print('main: x', round(x, 3), 'C', f(C), 'r', round(r, 3), 'O', f(O))
print('angles A, B', round(degrees(acos(C[0]/(5+x))), 1), round(degrees(acos((8-C[0])/(3+x))), 1))
print('touch CA', f([5*v/(5+x) for v in C]), 'touch CB', f([8+3*(C[0]-8)/(3+x), 3*C[1]/(3+x)]))
print('flat: B', round(3+x, 3), 'A', f((CH, AH)), 'H', round(CH, 3))
for t in T: print('copy', [f(p) for p in t])
print('variant: x', round(xv, 3), 'C', f(Cv), 'r', round(rv, 3))
print('all checks passed')
