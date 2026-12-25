# verify: 2026-12-24-two-ticked-corners-x (coordinates, not the angle rules, are the check)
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
CH, IDX = [40, 55, 60, 65, 70], 4
def tri(b, c, f):
    """angles B = b and C = c, BC = 1, BD = f; BE = BD on AB, CF = CD on AC (y up)"""
    B, C, D = (0, 0), (1, 0), (f, 0); r = sin(radians(c)) / sin(radians(b + c)); A = pt(b, r)
    E, F = pt(b, f), pt(180 - c, 1 - f, C); assert on(E, A, B) and on(F, A, C)
    return dict(A=A, B=B, C=C, D=D, E=E, F=F)
def m(P): return {n: ang(*(P[c] for c in n)) for n in ('EDF', 'BDE', 'CDF', 'BED', 'CFD', 'BAC', 'ABC', 'BCA')}
def every(b, c):
    """same angles wherever D is, as long as E and F stay on their sides"""
    out = []
    for i in range(1, 100):
        try: out.append({k: R(v) for k, v in m(tri(b, c, i/100)).items()})
        except AssertionError: pass
    assert len(out) > 20 and all(o == out[0] for o in out); return out[0]
b = bisect(lambda b: 40 - (180 - 2*b), 45, 89)
T, V = every(R(b), R(b)), every(50, 64); ans = T['EDF']; assert ans == CH[IDX] and T['BAC'] == 40 and V['EDF'] == 57
s, t = 180 - 40, 180 - T['ABC']; d = T['BDE'] + T['CDF']; dv = V['BDE'] + V['CDF']
assert T['BAC'] == CH[0] and T['BDE'] == T['BED'] == CH[1] and T['CDF'] == T['CFD']
g = tri(R(b), R(b), .4); assert abs(dist(g['D'], g['E']) - dist(g['D'], g['F'])) > .1   # DE and DF really differ: no equilateral DEF
said({('question', 3): [40], ('question', 6): CH, ('sol1-big', 2): [180, 40, s, s//2], ('sol1-small', 2): [180, T['ABC'], t, t//2], ('sol1-small', 3): [T['BDE']],
 ('sol1-small', 4): [T['BCA']], ('sol1-small', 5): [T['CDF']], ('sol1-line', 1): [180], ('sol1-line', 2): [T['BDE'], T['CDF'], 180], ('sol1-line', 3): [T['BDE'], T['CDF'], d, 180, d],
 ('sol1-line', 5): [ans], ('sol2', 1): [360], ('sol2', 2): [s, 360 - s], ('sol2', 3): [(360 - s)//2], ('sol2', 4): [180, (360 - s)//2, ans],
 ('traps', 1): [T['BAC']], ('traps', 2): [T['BDE']], ('traps', 3): [180//3], ('traps', 5): [65, 180 - 65, d], ('variant', 1): [50, 64],
 ('variant-answer', 1): [180, 50, 180 - 50, V['BDE']], ('variant-answer', 2): [180, 64, 180 - 64, V['CDF']], ('variant-answer', 3): [V['BDE'], V['CDF'], dv, 180],
 ('variant-answer', 5): [180 - dv], ('recap', 1): [180]})
F = m(tri(64, 64, .4)); assert nearest(F['EDF']) != ans
G = m(tri(40, 52, .45)); assert abs(G['EDF'] - 57) > 8
print('OK', ans, 'variant', V['EDF']); print('figure (B, C drawn 64)', px(tri(64, 64, .4)), F); print('variant figure (B 40, C 52)', px(tri(40, 52, .45)), G)
