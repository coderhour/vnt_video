"""Checks every number in narration.json / brief.md. Runs from any directory."""
import json, os
from math import sqrt, isclose, hypot, acos, degrees

HERE = os.path.dirname(os.path.abspath(__file__))
ok = lambda a, b, t=1e-7: isclose(a, b, abs_tol=t)

def dline(p, a, b):
    return abs((b[0]-a[0])*(p[1]-a[1]) - (b[1]-a[1])*(p[0]-a[0])) / hypot(b[0]-a[0], b[1]-a[1])

def tri(c, b, a):
    """AB=c, AC=b, BC=a. B=(0,0), C=(a,0), A above."""
    x = (c*c + a*a - b*b) / (2*a)
    return (x, sqrt(c*c - x*x)), (0.0, 0.0), (float(a), 0.0)

def outside(c, b, a):
    """Blind solve, no area formula: a circle under BC touching it at (d, 0) with radius r.
    For each d, bisect r so it touches line AB; then bisect d so it touches line AC too."""
    A, B, C = tri(c, b, a)
    def r_for(d):
        lo, hi = 1e-9, 1e6            # distance to AB minus r goes from + to -
        for _ in range(200):
            m = (lo + hi) / 2
            lo, hi = (m, hi) if dline((d, -m), A, B) > m else (lo, m)
        return lo
    lo, hi = 1e-6, a - 1e-6
    for _ in range(200):
        d = (lo + hi) / 2; r = r_for(d)
        lo, hi = (d, hi) if dline((d, -r), A, C) > r else (lo, d)
    return d, r

# The question
d, r = outside(17, 28, 39)
assert ok(r, 70, 1e-5) and ok(d, 25, 1e-5), (d, r)
bank = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json'
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-286': return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            f = find(v)
            if f: return f
if os.path.exists(bank):
    q = find(json.load(open(bank)))
    assert [5, 15, 35, 70, 140].index(round(r)) == q['correct_index'] == 3
    assert '70' in q['choices'][3] and '17' in q['prompt'] and '39' in q['prompt']

# TRUE figure: touch points, both circles
A, B, C = tri(17, 28, 39)
P, I = (25, -70), (14, 5)
assert ok(A[0], 171/13) and ok(A[1], 140/13)
for p, rad in ((P, 70), (I, 5)):
    assert all(ok(dline(p, u, v), rad) for u, v in ((A, B), (B, C), (A, C)))
T = tuple(A[i] + 42/17*(B[i]-A[i]) for i in (0, 1))
U = tuple(A[i] + 42/28*(C[i]-A[i]) for i in (0, 1))
for q_ in (T, U): assert ok(hypot(q_[0]-P[0], q_[1]-P[1]), 70)
t1 = tuple(A[i] + 3/17*(B[i]-A[i]) for i in (0, 1))
u1 = tuple(A[i] + 3/28*(C[i]-A[i]) for i in (0, 1))
for q_ in (t1, u1): assert ok(hypot(q_[0]-I[0], q_[1]-I[1]), 5)
assert all(ok(P[i] - A[i], 14*(I[i] - A[i])) for i in (0, 1))      # zoom x14 from A
assert ok(hypot(T[0]-B[0], T[1]-B[1]), 25) and ok(hypot(U[0]-C[0], U[1]-C[1]), 14)

# Solution 1
assert 17 + 28 == 45 and 45 - 39 == 6 and 6/2 == 3
x, h = 8, 15
assert x*x + h*h == 17**2 == 289 and (28+x)**2 + h*h == 39**2 == 1521
assert 1521 - 289 == 1232 == 28**2 + 56*x and 1232 - 784 == 448 == 56*8
assert 28*15/2 == 210 == 3*70 and ok(39*A[1]/2, 210)
assert degrees(acos((17**2 + 28**2 - 39**2) / (2*17*28))) > 90
quad = [A, B, P, C]                                                  # A B P C is convex, area both ways
shoe = lambda ps: abs(sum(ps[i][0]*ps[(i+1) % len(ps)][1] - ps[(i+1) % len(ps)][0]*ps[i][1] for i in range(len(ps)))) / 2
turn = [(quad[(i+1) % 4][0]-quad[i][0])*(quad[(i+2) % 4][1]-quad[(i+1) % 4][1]) - (quad[(i+1) % 4][1]-quad[i][1])*(quad[(i+2) % 4][0]-quad[(i+1) % 4][0]) for i in range(4)]
assert all(v > 0 for v in turn) or all(v < 0 for v in turn)
assert ok(shoe(quad), 45*70/2) and ok(shoe(quad), 210 + 39*70/2)

# Solution 2
assert 17 + 28 + 39 == 84 == 2*42 and 45 - 2*3 == 39 and (17-3) + (28-3) == 39
assert 42/3 == 14 and 210/42 == 5 and 5*14 == 70

# Traps
assert (17 + 39 - 28)/2 == 14 and 210/14 == 15 and ok(outside(17, 39, 28)[1], 15, 1e-5)
assert all(ok(dline((25, -15), u, v), 15) for u, v in (((0, 0), (28, 0)), ((0, 0), (-8, 15)), ((28, 0), (-8, 15))))
assert 210/6 == 35 and 2*70 == 140 == 420/3

# Variant
assert ok(outside(11, 13, 20)[1], 33, 1e-5)
assert 11 + 13 - 20 == 4 and 5*5 + 12*12 == 13**2 == 169 and (11+5)**2 + 12**2 == 20**2 == 400
assert 400 - 169 == 231 == 121 + 22*5 and 11*12/2 == 66 == 2*33

# SKETCH figure (not to scale)
SA, SB, SC = tri(9, 12, 16)
sd, sr = outside(9, 12, 16)
print('TRUE A', A, 'T', T, 'U', U, 'small touch', t1, u1)
sT = tuple(18.5/9*(SB[i]-SA[i]) + SA[i] for i in (0, 1)); sU = tuple(18.5/12*(SC[i]-SA[i]) + SA[i] for i in (0, 1))
print('SKETCH A', SA, 'P', (sd, -sr), 'T', sT, 'U', sU)
assert ok(SA[0], 6.031, 1e-3) and ok(SA[1], 6.680, 1e-3) and ok(sd, 9.5, 1e-4) and ok(sr, 21.376, 1e-3)
VA, VB, VC = tri(11, 13, 20)
print('VARIANT A', VA, 'P', outside(11, 13, 20))

# VARIANT CROP touch points on the two extended sides
for V, L, want in ((VB, 11, (-8.8, -6.6)), (VC, 13, (27.754, -4.569))):
    q_ = tuple(VA[i] + 22/L*(V[i]-VA[i]) for i in (0, 1))
    assert ok(hypot(q_[0]-want[0], q_[1]-want[1]), 0, 1e-3) and ok(hypot(q_[0]-11, q_[1]+33), 33)

# Script shape
n = json.load(open(os.path.join(HERE, 'narration.json')))
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and max(map(len, lines)) <= 106, max(lines, key=len)
print('OK', len(lines), 'lines')
