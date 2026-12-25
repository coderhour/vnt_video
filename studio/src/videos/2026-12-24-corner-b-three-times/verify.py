# verify: 2026-12-24-corner-b-three-times (coordinates, not the angle rules, are the check)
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
CH, IDX = [40, 60, 70, 80, 100], 3
def tri(c):
    """AB = BD = DC with D on AC, built from angle C = c (y up)"""
    a = 2*c; A = (0, 0); B = pt(a); D = (2*cos(radians(a)), 0); C = (D[0] + 1, 0)
    assert abs(dist(B, D) - 1) < 1e-9 and on(D, A, C) and abs(ang(B, C, A) - c) < 1e-9
    return dict(A=A, B=B, C=C, D=D)
def m(P): return {n: ang(*(P[c] for c in n)) for n in ('BAC', 'ABC', 'ABD', 'DBC', 'BCD', 'ADB', 'BDC')}
def solve(k):
    """angle ABC = k times angle ABD, found on the drawing"""
    def f(c): q = m(tri(c)); return q['ABC'] - k*q['ABD']
    return {n: R(v) for n, v in m(tri(bisect(f, 1, 44.9))).items()}
T, V = solve(3), solve(2); ans = T['BAC']; x, y = T['ABD'], V['ABD']
assert ans == CH[IDX] and V['BAC'] == 72 and V['DBC'] == y
assert (T['ABC'], T['DBC'], T['BCD'], T['ADB'], T['BAC']) == (3*x, 2*x, 2*x, 4*x, 4*x) and 9*x == 180
assert (V['BCD'], V['ADB'], V['BAC']) == (y, 2*y, 2*y) and 5*y == 180
assert T['BCD'] == CH[0] and T['ABC'] == CH[1] and T['BDC'] == CH[4] == 180 - ans
S = {k: R(v) for k, v in m(tri(70 / 2)).items()}; assert S['BAC'] == CH[2] and S['ABC'] != 3*S['ABD']
said({('question', 5): CH, ('sol1-close', 2): [180, x], ('sol1-close', 3): [x], ('sol1-close', 4): [ans], ('sol2', 3): [180],
 ('sol2', 4): [x, T['BAC'], T['ABC'], T['BCD']], ('sol2', 5): [T['ABC'], x], ('traps', 1): [T['BCD']], ('traps', 2): [T['ABC']], ('traps', 3): [T['BDC'], 180, ans],
 ('traps', 4): [70, S['ADB'], S['ABD']], ('traps', 5): [70, S['BCD']], ('traps', 6): [S['ABD'], S['DBC'], S['ABC'], S['ABD'], 3*S['ABD']],
 ('variant-answer', 3): [180, y], ('variant-answer', 4): [y], ('variant-answer', 5): [2*y]})
F = m(tri(34)); assert nearest(F['BAC']) != ans
G = m(tri(33)); assert abs(G['BAC'] - 72) > 5
print('OK', ans, 'variant', V['BAC']); print('figure (C drawn 34)', px(tri(34)), F); print('variant figure (C drawn 33)', px(tri(33)), G)
