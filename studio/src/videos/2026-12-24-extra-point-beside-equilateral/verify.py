# verify: 2026-12-24-extra-point-beside-equilateral (coordinates, not the angle rules, are the check)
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
CH, IDX = [20, 30, 40, 60, 70], 1
def tri(a, t):
    """AB = AC = AD, angle BAC = a, D across line AC from B with angle CAD = t (y up; A bottom left, B right of it)"""
    return dict(A=(0, 0), B=(1, 0), C=pt(a), D=pt(a + t))
def m(P): return {n: ang(*(P[c] for c in n)) for n in ('BDC', 'ADC', 'ACD', 'ADB', 'ABD', 'BAD', 'CBD', 'BAC', 'ABC')}
T = {k: R(v) for k, v in m(tri(60, 40)).items()}; V = {k: R(v) for k, v in m(tri(70, 50)).items()}
assert abs(dist(tri(60, 40)['B'], tri(60, 40)['C']) - 1) < 1e-9
ans = T['BDC']; assert ans == CH[IDX] and V['BDC'] == 35
for t in range(1, 120):                                            # solution 2, every whole t below 120
    q = m(tri(60, t)); assert abs(q['ADC'] - (180-t)/2) < 1e-6 and abs(q['ADB'] - (180-t-60)/2) < 1e-6 and abs(q['BDC'] - 30) < 1e-6
assert T['ADB'] == T['ABD'] == 40 and V['ADB'] == V['ABD'] and T['BAC'] + 120 == 180   # t < 120: at t = 120, D, A, B line up
assert T['ADB'] == CH[2] and T['ADC'] == CH[4] and T['CBD'] == CH[0] == T['ABC'] - T['ABD'] and T['ABD'] == 40
assert T['ADC'] == T['ADB'] + T['BDC'] and V['ADC'] == V['ADB'] + V['BDC']   # DB runs between DA and DC
r, q = 180 - 40, 180 - T['BAD']; rv, qv = 180 - 50, 180 - V['BAD']
said({('question', 4): [40], ('question', 5): CH, ('sol1-acd', 4): [180, 40, r, r//2], ('sol1-acd', 5): [T['ADC']],
 ('sol1-abd', 2): [T['BAC'], 40, T['BAD'], T['BAC']], ('sol1-abd', 3): [180, T['BAD'], q, q//2, T['ADB']], ('sol1-close', 1): [T['ADC'], T['ADB']],
 ('sol1-close', 2): [T['ADC'], T['ADB']], ('sol1-close', 3): [ans], ('sol2', 1): [40, 180 - 60], ('sol2', 2): [180], ('sol2', 3): [60], ('sol2', 4): [60, 60//2, 40],
 ('traps', 1): [T['ADB']], ('traps', 2): [T['ADC']], ('traps', 3): [T['CBD'], T['ABC'], T['ABD']], ('traps', 4): [T['ABC']], ('traps', 5): [T['ABC']],
 ('variant', 1): [70], ('variant', 2): [50], ('variant-answer', 1): [180, 50, rv, V['ADC']], ('variant-answer', 2): [70, 50, V['BAD']],
 ('variant-answer', 3): [qv, V['ADB'], V['ADB']], ('variant-answer', 4): [V['ADC'], V['ADB']], ('variant-answer', 5): [V['BDC']]})
F = m(tri(74, 40)); assert nearest(F['BDC']) != ans
G = m(tri(58, 60)); assert abs(G['BDC'] - 35) > 5
print('OK', ans, 'variant', V['BDC']); print('figure (BAC drawn 74, CAD 40)', px(tri(74, 40)), F); print('variant figure (BAC drawn 58, CAD 60)', px(tri(58, 60)), G)
