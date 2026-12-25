"""Checks every number of 2026-12-25-diagonals-that-never-meet. `--figs` prints figure coordinates."""
import json, math, sys
from itertools import combinations
from pathlib import Path

HERE = Path(__file__).resolve().parent
r = math.sqrt
def eq(a, b, t=1e-9): assert abs(a - b) < t, (a, b)
def sub(p, q): return [a - b for a, b in zip(p, q)]
def dot(p, q): return sum(a * b for a, b in zip(p, q))
def cross(p, q): return [p[1]*q[2]-p[2]*q[1], p[2]*q[0]-p[0]*q[2], p[0]*q[1]-p[1]*q[0]]
def on(p, q, t): return [a + t * (b - a) for a, b in zip(p, q)]
def foot(p, a, b): d = sub(b, a); return on(a, b, dot(sub(p, a), d) / dot(d, d))
def box(s, h):
    A, B, C, D = [0,0,0], [s,0,0], [s,s,0], [0,s,0]
    return [A, B, C, D] + [[x, y, h] for x, y, _ in (A, B, C, D)]

def gap(s, h):
    A, B, C, D, E, F, G, H = box(s, h)
    n = cross(sub(G, A), sub(D, B))
    formula = abs(dot(sub(B, A), n)) / r(dot(n, n))
    # independent: grid search over both lines (going past the segments too), then refine
    lo1, hi1, lo2, hi2 = -1, 2, -1, 2
    for _ in range(40):
        best = min((math.dist(on(A, G, lo1 + (hi1-lo1)*i/20), on(B, D, lo2 + (hi2-lo2)*j/20)), i, j)
                   for i in range(21) for j in range(21))
        t, u = lo1 + (hi1-lo1)*best[1]/20, lo2 + (hi2-lo2)*best[2]/20
        w1, w2 = (hi1-lo1)*.3, (hi2-lo2)*.3
        lo1, hi1, lo2, hi2 = t-w1, t+w1, u-w2, u+w2
    eq(best[0], formula, 1e-6)
    return formula, t, u

# --- main question ---
A, B, C, D, E, F, G, H = box(12, 12)
d, t, u = gap(12, 12)
eq(d, 2*r(6)); eq(t, 1/3, 1e-5); eq(u, 1/2, 1e-5)
choices = [2*r(6), 6, 4*r(3), 6*r(2), 4*r(6)]
assert min(range(5), key=lambda i: abs(choices[i] - d)) == 0
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c5-110': return o
            o = list(o.values())
        return next((x for x in map(find, o) if x), None) if isinstance(o, list) else None
    assert find(json.loads(bank.read_text()))['correct_index'] == 0

# solution 1
M = on(A, C, .5); P = foot(M, A, G); Q = foot(C, A, G); N = on(A, G, .5)
eq(dot(sub(B, D), sub(A, C)), 0); eq(dot(sub(B, D), sub(C, G)), 0)
assert M == on(B, D, .5)
eq(math.dist(A, C)**2, 288); eq(math.dist(A, G)**2, 432); eq(r(288), 12*r(2)); eq(r(432), 12*r(3))
eq(math.dist(C, Q), 12*r(2)*12/(12*r(3))); eq(12*r(2)/r(3), 12*r(6)/3); eq(math.dist(C, Q), 4*r(6))
eq(math.dist(M, P), 2*r(6)); eq(math.dist(A, P)*2, math.dist(A, Q))
eq(dot(sub(M, P), sub(A, G)), 0); eq(dot(sub(M, P), sub(B, D)), 0)
for i in range(-10, 21):                       # sol1-why: XY^2 = XM^2 + MY^2
    for j in range(-10, 21):
        X, Y = on(B, D, i/10), on(A, G, j/10)
        eq(math.dist(X, Y)**2, math.dist(X, M)**2 + math.dist(M, Y)**2, 1e-6)
# solution 2
for p, q in combinations([B, D, E], 2): eq(math.dist(p, q), 12*r(2))
for p in (B, D, E): eq(math.dist(A, p), 12); eq(math.dist(G, p), 12*r(2)); eq(math.dist(P, p), 4*r(6))
for i in range(3): eq(P[i], (B[i] + D[i] + E[i]) / 3)
eq(math.dist(E, M)**2, 288 - 72); eq(r(216), 6*r(6)); eq(6*r(6)/3, 2*r(6))
# traps
eq(math.dist(M, N), 6); eq(math.dist(A, P), 4*r(3)); eq(math.dist(A, M), 6*r(2))
eq(math.dist(B, foot(B, A, G)), 4*r(6)); eq(math.dist(P, N)**2 + 24, 36)
assert abs(dot(sub(M, A), sub(G, A))) > 1 and abs(dot(sub(N, M), sub(G, A))) > 1
# variant
eq(gap(6, 3)[0], r(2)); eq(36+36+9, 81); eq(r(72)*3/9, 2*r(2))
VG = [6, 6, 3]; VM = [3, 3, 0]; VP = foot(VM, A, VG); eq(math.dist(A, VP), 4); eq(math.dist(VM, VP), r(2))

# script shape
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines) and max(map(len, n['captions'].values())) <= 112

# figures
def S(p): return 150 + 39*p[0] + 15.2*p[1], 790 - 8.775*p[1] - 39*p[2]
def V(p): return 150 + 80*p[0] + 40*p[1], 700 - 12*p[1] - 80*p[2]
def W(p, k=42): return 130 + k*math.hypot(p[0], p[1]), 770 - k*p[2]
f = [-1/r(3)]*3; up = [-1/r(6), -1/r(6), 2/r(6)]; right = cross(f, up)     # eye beyond G, looking to A
def L(p): q = sub(p, A); return 480 + 34*dot(q, right), 480 - 34*dot(q, up)
def crosses(p, q, a, b):
    s = lambda o, x, y: (x[0]-o[0])*(y[1]-o[1]) - (x[1]-o[1])*(y[0]-o[0])
    return s(p, q, a)*s(p, q, b) < 0 and s(a, b, p)*s(a, b, q) < 0
assert not crosses(S(A), S(G), S(B), S(D))
VB, VD = [6,0,0], [0,6,0]
assert not crosses(V(A), V(VG), V(VB), V(VD))
if '--figs' in sys.argv:
    pts = dict(A=A, B=B, C=C, D=D, E=E, F=F, G=G, H=H, M=M, N=N, P=P, Q=Q)
    for name, fn, ps in (('cube', S, pts), ('look', L, pts), ('wall', W, {k: pts[k] for k in 'ACGEMNPQ'}),
                         ('variant', V, dict(zip('ABCDEFGH', box(6, 3)), M=VM, P=VP)),
                         ('variant wall', lambda p: W(p, 84), dict(A=A, C=[6,6,0], G=VG, E=[0,0,3], M=VM, P=VP, Q=foot([6,6,0], A, VG)))):
        print(name, ' '.join(f'{k}({fn(p)[0]:.0f},{fn(p)[1]:.0f})' for k, p in ps.items()))
print('all checks pass:', len(lines), 'lines')
