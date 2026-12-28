"""Checks every number of 2026-12-28-cube-lines-shortest-bridge. `--figs` prints figure coordinates."""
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
    base = [[0,0,0], [s,0,0], [s,s,0], [0,s,0]]
    return base + [[x, y, h] for x, y, _ in base]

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
A, B, C, D, E, F, G, H = box(6, 6)
d, t, u = gap(6, 6)
eq(d, r(6)); eq(t, 1/3, 1e-5); eq(u, 1/2, 1e-5)
choices = [r(2), r(3), 2, r(6), 3]
assert [i for i in range(5) if abs(choices[i] - d) < 1e-9] == [3]
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c1-948': return o
            o = list(o.values())
        return next((x for x in map(find, o) if x), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 3 and r'edge length \(6\)' in q['prompt']
    assert q['choices'] == [r'\(\sqrt{2}\)', r'\(\sqrt{3}\)', r'\(2\)', r'\(\sqrt{6}\)', r'\(3\)']

# solution 1
M = on(A, C, .5); P = foot(M, A, G); Q = foot(C, A, G); N = on(A, G, .5)
eq(dot(sub(B, D), sub(A, C)), 0); eq(dot(sub(B, D), sub(C, G)), 0)
assert M == on(B, D, .5)
eq(math.dist(A, C)**2, 36 + 36); eq(math.dist(A, G)**2, 72 + 36); eq(r(72), 6*r(2)); eq(r(108), 6*r(3))
eq(math.dist(C, Q), 6*r(2)*6/(6*r(3))); eq(6*r(2)/r(3), 6*r(6)/3); eq(math.dist(C, Q), 2*r(6))
eq(math.dist(M, P), r(6)); eq(math.dist(A, P)*2, math.dist(A, Q))
eq(dot(sub(M, P), sub(A, G)), 0); eq(dot(sub(M, P), sub(B, D)), 0)
for i in range(-10, 21):                       # sol1-why: XY^2 = XM^2 + MY^2
    for j in range(-10, 21):
        X, Y = on(B, D, i/10), on(A, G, j/10)
        eq(math.dist(X, Y)**2, math.dist(X, M)**2 + math.dist(M, Y)**2, 1e-6)
# solution 2
for p, q in combinations([B, D, E], 2): eq(math.dist(p, q), 6*r(2))
for p in (B, D, E): eq(math.dist(A, p), 6); eq(math.dist(G, p), 6*r(2)); eq(math.dist(P, p), 2*r(6))
for i in range(3): eq(P[i], (B[i] + D[i] + E[i]) / 3)
eq(math.dist(B, M), 3*r(2)); eq((3*r(2))**2, 18); eq(math.dist(E, M)**2, 72 - 18); eq(r(54), 3*r(6)); eq(3*r(6)/3, r(6))
# traps: R = the floor point straight below P
R = [P[0], P[1], 0]
eq(math.dist(M, N), 3); assert N[:2] == M[:2] and N == [3, 3, 3]     # E: straight up from M to the cube's center
assert abs(dot(sub(N, M), sub(G, A))) > 1                            # ... meets AG at a slant
eq(math.dist(P, N), r(3)); eq(math.dist(foot(P, B, D), P), r(6)); assert math.dist(N, M) > 1 and math.dist(P, M) > 1   # B
eq(math.dist(P, R), 2); eq(R[0], R[1]); assert abs(R[0] + R[1] - 6) > 1    # C: on AC (y = x), not on BD (x + y = 6)
eq(math.dist(R, M), r(2)); assert R[0] > 1 and M[0] > 1                    # A: on the floor, away from A (AG's only floor point)
eq(2**2 + r(2)**2, 6); eq(6 + r(3)**2, 3**2)                               # the two right triangles on the trap card
# variant: 6 x 6 bottom, height 12
eq(gap(6, 12)[0], 2*r(3)); eq(72 + 144, 216); eq(r(216), 6*r(6)); eq(6*r(2)*12/(6*r(6)), 12/r(3)); eq(12/r(3), 12*r(3)/3); eq(12*r(3)/3, 4*r(3))
VG, VM = [6, 6, 12], [3, 3, 0]; VP, VQ = foot(VM, A, VG), foot([6, 6, 0], A, VG)
eq(math.dist(VM, VP), 2*r(3)); eq(math.dist([6, 6, 0], VQ), 4*r(3)); eq(VP[2], 2)
assert abs(2*r(3) - r(2)) > 1 and abs(2*r(3) - r(6)) > 1       # not the parent's variant, not this question's answer

# script shape
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines)
assert max(len(n['captions'].get(l, l)) for l in lines) <= 100

# figures (same pixels as the parent: half the edge, twice the px per unit)
def S(p): return 150 + 78*p[0] + 30.4*p[1], 790 - 17.55*p[1] - 78*p[2]
def V(p): return 230 + 46*p[0] + 22*p[1], 800 - 11*p[1] - 46*p[2]
def W(p): return 130 + 84*math.hypot(p[0], p[1]), 770 - 84*p[2]
def VW(p): return 250 + 50*math.hypot(p[0], p[1]), 800 - 50*p[2]
f = [-1/r(3)]*3; up = [-1/r(6), -1/r(6), 2/r(6)]; right = cross(f, up)     # eye beyond G, looking to A
def L(p): q = sub(p, A); return 480 + 68*dot(q, right), 480 - 68*dot(q, up)
def crosses(p, q, a, b):
    s = lambda o, x, y: (x[0]-o[0])*(y[1]-o[1]) - (x[1]-o[1])*(y[0]-o[0])
    return s(p, q, a)*s(p, q, b) < 0 and s(a, b, p)*s(a, b, q) < 0
assert not crosses(S(A), S(G), S(B), S(D))
assert not crosses(V(A), V(VG), V(B), V(D))
if '--figs' in sys.argv:
    pts = dict(A=A, B=B, C=C, D=D, E=E, F=F, G=G, H=H, M=M, N=N, P=P, Q=Q, R=R)
    for name, fn, ps in (('cube', S, pts), ('look', L, {k: pts[k] for k in 'ABCDEFGHMNP'}), ('wall', W, {k: pts[k] for k in 'ACGEMNPQR'}),
                         ('variant', V, dict(zip('ABCDEFGH', box(6, 12)), M=VM, P=VP)),
                         ('variant wall', VW, dict(A=A, C=C, G=VG, E=[0,0,12], M=VM, P=VP, Q=VQ))):
        print(name, ' '.join(f'{k}({fn(p)[0]:.0f},{fn(p)[1]:.0f})' for k, p in ps.items()))
print('all checks pass:', len(lines), 'lines')
