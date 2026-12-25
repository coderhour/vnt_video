"""Checks every number in narration.json / brief.md. Prints figure pixels."""
import json
from math import acos, cos, sin, pi, sqrt, hypot, isclose, degrees
from pathlib import Path

HERE = Path(__file__).resolve().parent
NEAR = lambda a, b: isclose(a, b, abs_tol=1e-9)


def dist(p, q): return hypot(p[0] - q[0], p[1] - q[1])
def area(p, q, r): return abs((q[0]-p[0])*(r[1]-p[1]) - (r[0]-p[0])*(q[1]-p[1])) / 2


def ang(p, v, q):
    a, b = (p[0]-v[0], p[1]-v[1]), (q[0]-v[0], q[1]-v[1])
    return degrees(acos((a[0]*b[0] + a[1]*b[1]) / (hypot(*a) * hypot(*b))))


def foot(p, a, b):
    d = (b[0]-a[0], b[1]-a[1])
    t = ((p[0]-a[0])*d[0] + (p[1]-a[1])*d[1]) / (d[0]**2 + d[1]**2)
    return (a[0] + t*d[0], a[1] + t*d[1]), t


def cross(a, c, b, d):
    r, s = (c[0]-a[0], c[1]-a[1]), (d[0]-b[0], d[1]-b[1])
    t = ((b[0]-a[0])*s[1] - (b[1]-a[1])*s[0]) / (r[0]*s[1] - r[1]*s[0])
    return (a[0] + t*r[0], a[1] + t*r[1])


def quad(a, b, c, d, start=0.0):
    """The one inscribed quadrilateral with sides AB, BC, CD, DA: place by its arcs. Screen coords (y down), radius R."""
    assert 2 * max(a, b, c, d) < a + b + c + d
    ac2 = (a*a + b*b) - 2*a*b * (a*a + b*b - c*c - d*d) / (2 * (a*b + c*d))
    bcos = (a*a + b*b - ac2) / (2*a*b)
    R = sqrt(ac2) / (2 * sqrt(1 - bcos**2))
    P, t = [], start
    for s in (a, b, c, d):
        P.append((R*cos(t), -R*sin(t)))
        t += acos(1 - s*s / (2*R*R))  # arc of chord s (counterclockwise on screen: A left, B low, C right, D up)
    assert NEAR(t - start, 2*pi), 'the arcs must fill the circle (center inside)'
    A, B, C, D = P
    for got, want in zip((dist(A, B), dist(B, C), dist(C, D), dist(D, A)), (a, b, c, d)):
        assert NEAR(got, want)
    return A, B, C, D, R


def solve(a, b, c, cutter):
    """Independent numeric solve: scan DA until the midpoint condition holds; expect one root."""
    roots, prev, n = [], None, 20000
    top = a + b + c
    lo = max(0.0, 2*max(a, b, c) - top)

    def gap(d):  # BE - DE if AC cuts, AE - CE if BD cuts, from lengths only (law of cosines)
        ac2 = ((a*c + b*d) * (a*d + b*c)) / (a*b + c*d)
        bd2 = ((a*c + b*d) * (a*b + c*d)) / (a*d + b*c)
        p, q = sqrt(ac2), sqrt(bd2)
        # coordinates: A=(0,0), C=(p,0), B below, D above
        xb = (a*a + ac2 - b*b) / (2*p); yb = -sqrt(max(0, a*a - xb*xb))
        xd = (d*d + ac2 - c*c) / (2*p); yd = sqrt(max(0, d*d - xd*xd))
        E = cross((0, 0), (p, 0), (xb, yb), (xd, yd))
        return dist((xb, yb), E) - dist((xd, yd), E) if cutter == 'AC' else E[0] - (p - E[0])
    for i in range(1, n):
        d = lo + (top - lo) * i / n
        g = gap(d)
        if prev is not None and (prev[1] < 0) != (g < 0):
            u, v = prev[0], d
            for _ in range(80):
                m = (u + v) / 2
                if (gap(m) < 0) == (prev[1] < 0): u = m
                else: v = m
            roots.append(u)
        prev = (d, g)
    assert len(roots) == 1, roots
    return roots[0]


CHOICES = [2, 4, 6, 8, 12]
assert NEAR(solve(6, 4, 3, 'AC'), 8) and CHOICES[3] == 8       # main answer, choice D
assert NEAR(solve(6, 4, 3, 'BD'), 2)                           # choice A = the other diagonal cut in half
assert NEAR(solve(10, 8, 5, 'BD'), 4)                           # variant
assert NEAR(solve(10, 8, 5, 'AC'), 16)                          # variant slip
assert 4*3 == 12 and 6*4 == 24 == 3*8 and 10*4 == 40 == 8*5

A0 = pi + 0.3490  # A at the left, a little low, as in the bank figure


def report(name, sides, start, r_px, cx, cy):
    A, B, C, D, R = quad(*sides, start)
    k = r_px / R
    E = cross(A, C, B, D)
    pts = dict(A=A, B=B, C=C, D=D, E=E)
    if name == 'main':
        BE, CE, DE, AE = (dist(p, E) for p in (B, C, D, A))
        assert NEAR(BE, DE) and NEAR(BE, 2*CE) and NEAR(DE, 2*CE) and NEAR(AE, 4*CE) and NEAR(BE, sqrt(10))
        # similar pairs
        assert NEAR(ang(B, A, C), ang(B, D, C)) and NEAR(ang(A, D, B), ang(A, C, B))
        # solution 2
        H1, _ = foot(B, A, C); H2, _ = foot(D, A, C)
        assert NEAR(dist(B, H1), dist(D, H2)) and NEAR(area(A, B, C), area(A, D, C))
        F, t = foot(C, A, B); G, u = foot(C, D, A)
        assert t > 1 and 0 < u < 1                              # F is past B, G is on side DA
        assert NEAR(ang(A, B, C) + ang(C, D, A), 180) and NEAR(ang(C, B, F), ang(C, D, A))
        assert NEAR(dist(C, F) / dist(C, G), 4/3)
        assert NEAR(6*dist(C, F), 2*area(A, B, C)) and NEAR(8*dist(C, G), 2*area(A, D, C))
        pts.update(H1=H1, H2=H2, F=F, G=G)
    else:
        assert NEAR(dist(A, E), dist(C, E)) and NEAR(area(A, B, D), area(C, B, D))
        assert NEAR(ang(D, A, B) + ang(B, C, D), 180)
    print(name, f'R={R:.4f} px/unit={k:.2f} circle=({cx},{cy}) r={r_px}')
    for n, p in pts.items(): print(f'  {n}: ({cx + k*p[0]:.0f}, {cy + k*p[1]:.0f})')
    print('  angles A B C D', [round(x, 1) for x in (ang(D, A, B), ang(A, B, C), ang(B, C, D), ang(C, D, A))], 'at E (A-E-B)', round(ang(A, E, B), 1))


report('main', (6, 4, 3, 8), A0, 320, 470, 450)
report('variant', (10, 8, 5, 4), pi - 0.35, 320, 470, 450)

nar = HERE / 'narration.json'
if nar.exists():
    sc = json.loads(nar.read_text())['scenes']
    lines = [l for s in sc for l in s['lines']]
    assert len(lines) <= 60
    assert max(map(len, lines)) <= 105, max(lines, key=len)
    print(len(lines), 'lines;', max(len(l) for l in lines), 'longest;')
    est, ch = 0, []
    for s in sc:
        if 'chapter' in s: ch.append([s['chapter'], 0])
        ch[-1][1] += len(s['lines']) * 4.2 + s.get('hold', 0)
    print(ch)
    assert all(x[1] >= 10 for x in ch)
print('ALL OK')
