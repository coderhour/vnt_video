"""Checks every number and coordinate used by narration.json / brief.md. Exact fractions, any triangle."""
import json, os
from fractions import Fraction as Fr

HERE = os.path.dirname(os.path.abspath(__file__))

def area(*p):
    return abs(sum(p[i][0]*p[(i+1) % len(p)][1] - p[(i+1) % len(p)][0]*p[i][1] for i in range(len(p)))) / Fr(2)

def at(p, q, t):
    return tuple(Fr(a) + (Fr(b) - a) * Fr(t) for a, b in zip(p, q))

def meet(p, q, r, s):
    d1, d2 = (q[0]-p[0], q[1]-p[1]), (s[0]-r[0], s[1]-r[1])
    t = Fr((r[0]-p[0])*d2[1] - (r[1]-p[1])*d2[0]) / (d1[0]*d2[1] - d1[1]*d2[0])
    return at(p, q, t)

def build(A, B, C, d, e):
    D, E, F = at(B, C, d), at(B, C, e), at(A, C, Fr(1, 2))
    return D, E, F, meet(B, F, A, D), meet(B, F, A, E)

# Independent of the triangle's shape
for A, B, C in [((260, 220), (120, 780), (1020, 780)), ((0, 9), (-3, 0), (17, 2)), ((5, 31), (0, 0), (8, -3))]:
    T = area(A, B, C)
    D, E, F, P, Q = build(A, B, C, Fr(1, 3), Fr(2, 3))
    S = lambda *p: area(*p) * 60 / T
    assert S(A, P, Q) == 9
    # Solution 1
    assert (S(A, B, F), S(A, B, E), S(A, E, C)) == (30, 40, 20)
    assert S(Q, B, E) == 2 * S(Q, E, C) and S(A, B, Q) == 2 * S(A, C, Q) == 24
    assert S(A, Q, F) == S(C, Q, F) == 6
    assert S(A, B, D) * 2 == S(A, D, C) and S(P, B, D) * 2 == S(P, D, C)
    assert S(A, C, P) == 2 * S(A, B, P) == 30 and S(A, P, F) == S(C, P, F) == S(A, B, P) == 15
    # Solution 2: FE is the midline of ADC and DP the midline of BEF; units FE = 2, PD = 1, AD = 4, AP = 3
    v = lambda p, q: (q[0]-p[0], q[1]-p[1])
    k = lambda u, w: next(Fr(a) / b for a, b in zip(u, w) if b)
    par = lambda u, w: u[0]*w[1] == u[1]*w[0]
    assert E == at(D, C, Fr(1, 2)) and D == at(B, E, Fr(1, 2)) and P == at(B, F, Fr(1, 2))
    assert all(par(v(A, D), w) for w in (v(F, E), v(P, D), v(A, P)))
    assert (k(v(A, D), v(F, E)), k(v(F, E), v(P, D)), k(v(A, P), v(P, D))) == (2, 2, 3)
    assert k(v(P, Q), v(Q, F)) == Fr(3, 2) and S(A, P, F) * Fr(3, 5) == 9
    # Traps: 6 = AQF, 8 = 24/3, 10 = 30/3, 12 = 24/2 (true fractions along BF: 1/2, 3/10, 1/5)
    assert (S(A, Q, F), S(A, B, Q) / 3, S(A, B, F) / 3, S(A, B, Q) / 2) == (6, 8, 10, 12)
    # Variant: area 70, four equal base parts, D = first mark, E = third mark
    D, E, F, P, Q = build(A, B, C, Fr(1, 4), Fr(3, 4))
    W = lambda *p: area(*p) * 70 / T
    assert (W(A, B, F), W(A, Q, F), W(A, C, Q), W(A, B, Q)) == (35, 5, 10, 30)
    assert (W(A, B, P), W(A, P, F), W(A, C, P), W(A, P, Q)) == (14, 21, 42, 16)

# Screen coordinates in brief.md
A, B, C = (260, 220), (120, 780), (1020, 780)
assert build(A, B, C, Fr(1, 3), Fr(2, 3)) == ((420, 780), (720, 780), (640, 500), (380, 640), (536, 556))
D, E, F, P, Q = build(A, B, C, Fr(1, 4), Fr(3, 4))
assert (D, E, F, P) == ((345, 780), (795, 780), (640, 500), (328, 668)) and [round(c) for c in Q] == [566, 540]

# Bank answer (only where the bank is present)
bank = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json'
if os.path.exists(bank):
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c1-247': return o
            o = list(o.values())
        return next(filter(None, map(find, o)), None) if isinstance(o, list) else None
    q = find(json.load(open(bank)))
    assert q['choices'][q['correct_index']] == r'\(9\)'

n = json.load(open(os.path.join(HERE, 'narration.json')))
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60, len(lines)
assert set(n.get('captions', {})) <= set(lines)
print('ok: answer 9, variant 16,', len(lines), 'lines')
