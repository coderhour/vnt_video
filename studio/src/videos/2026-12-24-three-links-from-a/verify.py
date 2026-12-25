# verify: 2026-12-24-three-links-from-a (coordinates, not the angle rules, are the check)
import json, os, re
from math import cos, sin, radians, degrees, acos, hypot
HERE = os.path.dirname(os.path.abspath(__file__))
N = json.load(open(HERE + '/narration.json'))
LINES = {(s['id'], i + 1): l for s in N['scenes'] for i, l in enumerate(s['lines'])}
W = {w: i for i, w in enumerate('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split())}
W |= {w: 10 * i for i, w in enumerate('twenty thirty forty fifty sixty seventy eighty ninety'.split(), 2)}
def nums(t):
    """every number of 11 or more spoken in a line, in order"""
    out, cur = [], None
    for w in re.findall(r"[a-z]+|[.,:;?!…]", t.lower().replace('-', ' ')):
        if w == 'hundred': cur = (cur or 1) * 100
        elif w in W:
            v = W[w]
            if cur is None: cur = v
            elif cur % 100 == 0 and cur or (20 <= cur % 100 and cur % 10 == 0 and v < 10): cur += v
            else: out.append(cur); cur = v
        else:
            if cur is not None: out.append(cur)
            cur = None
    if cur is not None: out.append(cur)
    return [n for n in out if n > 10]
def pt(a, r=1, o=(0, 0)): return (o[0] + r * cos(radians(a)), o[1] + r * sin(radians(a)))
def ang(p, q, r):
    """angle PQR measured from coordinates"""
    u = (p[0]-q[0], p[1]-q[1]); v = (r[0]-q[0], r[1]-q[1])
    return degrees(acos(max(-1, min(1, (u[0]*v[0]+u[1]*v[1]) / hypot(*u) / hypot(*v)))))
def dist(p, q): return hypot(p[0]-q[0], p[1]-q[1])
def on(p, a, b): return abs(dist(a, p) + dist(p, b) - dist(a, b)) < 1e-9 and dist(a, p) > 1e-6 and dist(p, b) > 1e-6
def R(x):
    assert abs(x - round(x)) < 1e-6, x
    return round(x)
def bisect(f, lo, hi):
    """root of an increasing f"""
    for _ in range(100):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if f(m) < 0 else (lo, m)
    return lo
def px(P, box=(140, 240, 960, 760)):
    """fit points (y up) into the px box (y down)"""
    xs = [p[0] for p in P.values()]; ys = [p[1] for p in P.values()]
    k = min((box[2]-box[0]) / (max(xs)-min(xs)), (box[3]-box[1]) / (max(ys)-min(ys)))
    ox = (box[0]+box[2]) / 2 - k * (max(xs)+min(xs)) / 2; oy = (box[1]+box[3]) / 2 + k * (max(ys)+min(ys)) / 2
    return {n: (round(ox + k*p[0]), round(oy - k*p[1])) for n, p in P.items()}
def nearest(v): return min(CH, key=lambda c: abs(c - v))
def said(want):
    """the derived numbers must be exactly what each line speaks, and no line may be left out"""
    for k, t in LINES.items():
        assert nums(t) == list(want.get(k, [])), (k, t, nums(t), want.get(k))
    assert set(want) <= set(LINES)
CH, IDX = [52, 58, 64, 76, 84], 4
def tri(a):
    """AD = DB = BC with D on AC, built from angle A = a (y up)"""
    A, D = (0, 0), (1, 0); B = pt(2*a, 1, D); C = (1 + 2*cos(radians(2*a)), 0)
    assert abs(dist(D, B) - 1) < 1e-9 and abs(dist(B, C) - 1) < 1e-9 and on(D, A, C) and abs(ang(B, A, D) - a) < 1e-9
    return dict(A=A, B=B, C=C, D=D)
def m(P): return {n: ang(*(P[c] for c in n)) for n in ('ABC', 'ABD', 'BDC', 'DBC', 'BCD', 'ADB', 'BAD')}
T = {k: R(v) for k, v in m(tri(32)).items()}
ans = T['ABC']; assert ans == CH[IDX]
# variant: angle C = 50 given, find A by bisection on the drawing, then read angle ABC
a = R(bisect(lambda a: m(tri(a))['BCD'] - 50, 1, 44.9)); V = {k: R(v) for k, v in m(tri(a)).items()}
assert V['ABC'] == 105 and V['ABD'] == V['BAD'] == a
# rule used by solution 2: C = 2A for every A that gives a triangle
for t in range(1, 45): assert abs(m(tri(t))['BCD'] - 2*t) < 1e-6
b58 = 90 - T['BAD']; assert b58 == CH[1] and T['DBC'] == CH[0] and T['BDC'] == T['BCD'] == CH[2]
c76 = 180 - 32 - CH[3]; assert c76 != T['BCD']
two = 2 * T['BCD']; s2 = T['BAD'] + T['BCD']; sv = V['BAD'] + V['BCD']
said({('question', 4): [32], ('question', 5): CH, ('sol1-abd', 3): [T['ABD']], ('sol1-outside', 2): [32, T['ABD'], T['BDC']],
 ('sol1-outside', 3): [T['ADB'] + T['BDC']], ('sol1-dbc', 1): [T['BCD']], ('sol1-dbc', 2): [T['BDC'], T['BCD'], two], ('sol1-dbc', 3): [180, two, 180 - two],
 ('sol1-close', 2): [T['ABD'], T['DBC']], ('sol1-close', 3): [ans], ('sol2', 2): [32, T['BCD']], ('sol2', 3): [s2, 180], ('sol2', 4): [180, s2, ans],
 ('traps', 1): [T['DBC']], ('traps', 2): [T['BDC']], ('traps', 3): [b58, 90, 32], ('traps', 4): [T['BDC'], 90], ('traps', 5): [CH[3], c76, T['BCD']],
 ('variant', 2): [50], ('variant-answer', 1): [V['BDC']], ('variant-answer', 2): [V['BAD']], ('variant-answer', 3): [V['BAD'], V['BCD'], sv], ('variant-answer', 4): [180 - sv]})
F = m(tri(38)); assert nearest(F['ABC']) != ans
G = m(tri(33)); assert abs(G['ABC'] - 105) > 10
print('OK', ans, 'variant', V['ABC']); print('figure (A drawn 38)', px(tri(38)), F); print('variant figure (A drawn 33)', px(tri(33)), G)
