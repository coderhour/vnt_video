# verify: 2026-12-24-top-cut-three-to-one (coordinates, not the angle rules, are the check)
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
CH, IDX = [90, 100, 108, 120, 135], 3
def tri(b):
    """AB = AC with base angle b, D on BC with AD = BD (y up)"""
    B, C = (0, 0), (2*cos(radians(b)), 0); A = pt(b); D = (1 / (2*cos(radians(b))), 0)
    assert abs(dist(A, D) - dist(B, D)) < 1e-9 and abs(dist(A, B) - dist(A, C)) < 1e-9 and on(D, B, C)
    return dict(A=A, B=B, C=C, D=D)
def m(P): return {n: ang(*(P[c] for c in n)) for n in ('BAC', 'BAD', 'DAC', 'ABC', 'ACB')}
def solve(k):
    """base angle where angle DAC = k times angle BAD, found on the drawing"""
    return {n: R(v) for n, v in m(tri(bisect(lambda b: k * m(tri(b))['BAD'] - m(tri(b))['DAC'], 1, 44.9))).items()}
T, V = solve(3), solve(7); ans = T['BAC']; x, y = T['BAD'], V['BAD']
assert ans == CH[IDX] and V['BAC'] == 144 and V['DAC'] == 7*y and T['BAC'] == 4*x and x == T['ABC'] == T['ACB'] and 6*x == 180 and 10*y == 180
assert T['DAC'] == 3*x == CH[0]                                    # choice A
w = 180 // 5; assert 3*w == CH[2]                                  # choice C: top called 3x, x + x + 3x
part = 180 // 3; assert part == 2*x and 2*part == ans
passes = [c for c in CH if c == 2*(180 - c)]; assert passes == [ans]  # quick test
said({('question', 5): CH, ('sol1-close', 2): [180], ('sol1-close', 3): [x], ('sol1-close', 4): [x], ('sol1-close', 5): [ans],
 ('sol1-check', 1): [x, x, ans, x + x + ans], ('sol1-check', 2): [T['BAD'], T['DAC']], ('sol2', 3): [180, part], ('sol2', 4): [2*part],
 ('traps', 1): [T['DAC']], ('traps', 2): [3*w], ('traps', 3): [180, w, 3*w], ('traps', 5): [100, 180 - 100, 180 - 100, 2*(180 - 100)],
 ('traps', 6): [135, 180 - 135, 180 - 135, 2*(180 - 135)], ('variant-answer', 3): [180, y], ('variant-answer', 4): [y], ('variant-answer', 5): [8*y], ('recap', 2): [180]})
F = m(tri(25)); assert nearest(F['BAC']) != ans
G = m(tri(24)); assert abs(G['BAC'] - 144) > 10
print('OK', ans, 'variant', V['BAC']); print('figure (B drawn 25)', px(tri(25)), F); print('variant figure (B drawn 24)', px(tri(24)), G)
