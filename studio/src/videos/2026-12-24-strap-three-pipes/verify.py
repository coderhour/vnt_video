"""c1-709: tight band around three circles of radius 2 with centers 6-8-10. Lengths are (a, b) meaning a + b*pi."""
import json
from math import pi, cos, sin, hypot, acos, degrees, isclose
BANK = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json'
d = json.load(open(BANK)); q = next(x for x in (d['questions'] if isinstance(d, dict) else d) if x['id'] == 'c1-709')
CH = [(24, 2), (24, 4), (36, 4), (24, 8), (48, 4)]
assert q['choices'] == [f'\\({a} + {b}\\pi\\)' for a, b in CH]
val = lambda p: p[0] + p[1] * pi


def hull(P):
    P = sorted(set(P)); H = []
    for seq in (P, P[::-1]):
        h = []
        for p in seq:
            while len(h) > 1 and (h[-1][0]-h[-2][0])*(p[1]-h[-2][1]) - (h[-1][1]-h[-2][1])*(p[0]-h[-2][0]) <= 0: h.pop()
            h.append(p)
        H += h[:-1]
    return H


def band(C, r, n=20000):
    """brute force: convex hull of many points on the circles"""
    H = hull([(x + r*cos(2*pi*i/n), y + r*sin(2*pi*i/n)) for x, y in C for i in range(n)])
    return sum(hypot(a[0]-b[0], a[1]-b[1]) for a, b in zip(H, H[1:] + H[:1]))


def tri(a, b, c):
    """corners with sides: 0-1 = c, 0-2 = b, 1-2 = a"""
    x = (b*b + c*c - a*a) / (2*c); return [(0, 0), (c, 0), (x, (b*b - x*x) ** .5)]


def arcs(s):
    a, b, c = s
    return [180 - degrees(acos((v*v + w*w - u*u) / (2*v*w))) for u, v, w in ((a, b, c), (b, a, c), (c, a, b))]


# question
S = (6, 8, 10); r = 2
assert min(S) >= 2*r                               # pipes do not overlap
L = band(tri(*S), r)
assert [i for i, c in enumerate(CH) if isclose(val(c), L, abs_tol=1e-4)] == [q['correct_index']] == [1]
assert sum(S) == 24 and 2 * r == 4
A = arcs(S); print('arc angles', A)
assert isclose(sum(A), 360) and isclose(A[2], 90) and 3*180 == 540 and 540 - 180 == 360 and 90 + 90 == 180
# traps as spoken
assert (sum(S), 2*1) == CH[0]                      # radius 1 for the bends
assert (sum(S), 2*4) == CH[3] and 2*r == 4         # diameter as radius
assert (2*sum(S), 2*r) == CH[4]                    # straight parts twice
assert (sum(s + 2*r for s in S), 2*r) == CH[2] and 3*2*r == 12   # a radius added at both ends of each side
# variant 9-10-11, r = 3
V = (9, 10, 11); assert min(V) >= 6 and isclose(band(tri(*V), 3), 30 + 6*pi, abs_tol=1e-4) and sum(V) == 30 and 2*3 == 6
assert 9*9 + 10*10 != 11*11 and isclose(sum(arcs(V)), 360)      # no square corner
# off-scale figure before the pause: 8-leg 360 px, 6-leg 520 px, r 90 px. No label used as a ruler lands nearest the answer
w, h, R = 360, 520, 90; px = band([(0, 0), (w, 0), (0, h)], R)
for ruler in (w/8, h/6, hypot(w, h)/10, R/2):
    e = px / ruler; n = min(range(5), key=lambda i: abs(val(CH[i]) - e)); print('ruler gives', round(e, 1), 'nearest', 'ABCDE'[n]); assert n != 1
print('ok')
