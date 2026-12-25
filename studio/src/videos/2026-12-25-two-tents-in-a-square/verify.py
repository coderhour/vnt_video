"""Checks for 2026-12-25-two-tents-in-a-square. Run from anywhere: python3 verify.py"""
import json
from math import sqrt, isclose, hypot
from pathlib import Path

r3 = sqrt(3)
HERE = Path(__file__).resolve().parent
near = lambda a, b: isclose(a, b, abs_tol=1e-9)
same = lambda p, q: near(p[0], q[0]) and near(p[1], q[1])
dist = lambda p, q: hypot(p[0] - q[0], p[1] - q[1])
dot = lambda o, p, q: (p[0]-o[0])*(q[0]-o[0]) + (p[1]-o[1])*(q[1]-o[1])


def area(ps):
    return abs(sum(a[0]*b[1] - b[0]*a[1] for a, b in zip(ps, ps[1:] + ps[:1]))) / 2


def cross(p, q, r, s):
    d = (q[0]-p[0])*(s[1]-r[1]) - (q[1]-p[1])*(s[0]-r[0])
    t = ((r[0]-p[0])*(s[1]-r[1]) - (r[1]-p[1])*(s[0]-r[0])) / d
    return (p[0] + t*(q[0]-p[0]), p[1] + t*(q[1]-p[1]))


def inside(p, tri):
    s = [(b[0]-a[0])*(p[1]-a[1]) - (b[1]-a[1])*(p[0]-a[0]) for a, b in zip(tri, tri[1:] + tri[:1])]
    return all(x >= 0 for x in s) or all(x <= 0 for x in s)


def figure(s):
    A, B, C, D = (0, 0), (s, 0), (s, s), (0, s)
    E, F = (s/2, s*r3/2), (s - s*r3/2, s/2)
    M, P, X = cross(A, E, B, F), cross(B, E, C, F), cross(A, E, C, F)
    return A, B, C, D, E, F, M, P, X


# brute force on a fine grid, knowing nothing about the solution
def grid(s, n=1200):
    A, B, C, D, E, F, *_ = figure(s)
    both = either = 0
    for i in range(n):
        for j in range(n):
            p = ((i + .5)*s/n, (j + .5)*s/n)
            a, b = inside(p, [A, B, E]), inside(p, [B, C, F])
            both += a and b
            either += a or b
    return both*(s/n)**2, either*(s/n)**2


ANS = (6 - 3*r3)/4
A, B, C, D, E, F, M, P, X = figure(1)
assert all(near(dist(*e), 1) for e in [(A, E), (B, E), (B, F), (C, F)])
assert abs(grid(1)[0] - ANS) < 5e-4
assert near(area([B, P, X, M]), ANS)

choices = [(r3-1)/4, (6-3*r3)/4, (3-r3)/6, r3/8, (2*r3-3)/2]
assert [i for i, c in enumerate(choices) if near(c, ANS)] == [1]
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c4-098': return o
            o = list(o.values())
        if isinstance(o, list):
            return next((f for f in map(find, o) if f), None)
    assert find(json.loads(bank.read_text()))['correct_index'] == 1

# Solution 1
assert same(M, ((A[0]+E[0])/2, (A[1]+E[1])/2)) and same(P, ((C[0]+F[0])/2, (C[1]+F[1])/2))
assert near(dot(M, B, X), 0) and near(dot(P, B, X), 0)      # right angles of the kite
assert near(dist(B, M), r3/2) and near(dist(B, P), r3/2) and near(dist(M, X), dist(P, X))
assert near(dist(M, E), .5) and near(dist(E, P), 1 - r3/2)
assert near(dot(P, E, X), 0) and near(dot(E, P, X)/dist(E, P)/dist(E, X), .5)  # 90 at P, 60 at E
assert near(dist(X, E), 2 - r3) and near(dist(M, X), r3 - 1.5)
assert near(dist(B, M)*dist(M, X), ANS) and near(3/2 - 3*r3/4, ANS)

# Solution 2
d, h = X
assert near(h, r3*d) and near(d + h, 1) and near(d*(1+r3), 1) and near((1+r3)*(r3-1), 2)
assert near(d, (r3-1)/2) and near(h, (3-r3)/2)
assert near(area([A, B, X]), (3-r3)/4) and near(area([A, B, M]), r3/8)
assert near((3-r3)/4 - r3/8, (6-3*r3)/8) and near(area([B, M, X]), (6-3*r3)/8)

# Traps
assert near(choices[0], area([A, D, X]))
W1, W2 = cross(B, F, A, D), cross(B, E, C, D)               # BF and BE stretched to the walls
assert same(W1, (0, r3/3)) and same(W2, (1 - r3/3, 1))
assert near(area([B, W1, D, W2]), 1 - r3/3) and near(choices[2], area([B, W1, D, W2])/2)
assert near(choices[2], area([B, W1, D]))
assert near(choices[3], area([A, B, E])/2) and choices[3] < 1/4 and ANS < 1/4
assert near(choices[4], dist(M, X))

# Variant: side 2, area covered by the two triangles together
A2, B2, C2, D2, E2, F2, M2, P2, X2 = figure(2)
assert near(area([A2, B2, E2]), r3) and near(dist(B2, M2), r3) and near(dist(E2, P2), 2 - r3)
assert near(dist(X2, E2), 4 - 2*r3) and near(dist(M2, E2), 1) and near(dist(M2, X2), 2*r3 - 3)
assert near(r3*(2*r3-3), 6 - 3*r3) and near(area([B2, P2, X2, M2]), 6 - 3*r3)
VAR = 5*r3 - 6
assert near(2*r3 - (6 - 3*r3), VAR) and abs(grid(2)[1] - VAR) < 2e-3

# Screen points in brief.md (560 px per unit, A at (160, 800))
pts = {'A': (A, 160, 800), 'B': (B, 720, 800), 'C': (C, 720, 240), 'D': (D, 160, 240), 'E': (E, 440, 315),
       'F': (F, 235, 520), 'M': (M, 300, 557.5), 'P': (P, 477.5, 380), 'X': (X, 365, 445),
       'W1': (W1, 160, 476.7), 'W2': (W2, 396.7, 240)}
for k, (p, x, y) in pts.items():
    assert abs(160 + 560*p[0] - x) < .3 and abs(800 - 560*p[1] - y) < .3, k

# Script
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines) and len(n['title']) <= 60
print('all ok:', round(ANS, 5), 'variant', round(VAR, 5), len(lines), 'lines')
