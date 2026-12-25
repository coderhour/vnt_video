"""Checks every number in narration.json / brief.md. Runs from any directory."""
import importlib.util, json, os
from math import isclose, sqrt, hypot

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '../../../..'))
SLUG = os.path.basename(HERE)
near = lambda a, b: isclose(a, b, abs_tol=1e-9)
heron2_16 = lambda a, b, c: (a+b+c)*(-a+b+c)*(a-b+c)*(a+b-c)      # 16 * area^2, exact

def hits(step, r):
    """Exact brute force: r = 2*area/perimeter, so 16*area^2 = 4*(r*perimeter)^2."""
    return [(n-step, n, n+step) for n in range(2*step+1, 5000)
            if heron2_16(n-step, n, n+step) == 4*(r*3*n)**2]

assert hits(1, 15) == [(51, 52, 53)]
assert hits(2, 8) == [(26, 28, 30)]  # variant
choices = [135, 147, 150, 153, 156]
bank = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json'
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-296': return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            f = find(v)
            if f: return f
if os.path.exists(bank):
    q = find(json.load(open(bank)))
    assert choices.index(51+52+53) == q['correct_index'] == 4
    assert [int(c.strip('\\()')) for c in q['choices']] == choices

# Solution 1 and 2 identities, for any m > 2 (acute triangle, foot inside the base)
for m in [2.5, 3, 7, 22.5, 24.5, 25, 25.5, 26, 97]:
    a, b, c = 2*m-1, 2*m, 2*m+1
    area = sqrt(heron2_16(a, b, c)) / 4
    r, h = area / (3*m), area / m
    assert near(a+b+c, 6*m) and near(h, 3*r)                       # height = three radii
    p, qq = m-2, m+2
    assert near(c*c - a*a, 8*m) and near(qq*qq - p*p, 8*m) and near(p+qq, b)
    assert isclose(p*p + h*h, a*a) and isclose(qq*qq + h*h, c*c)
    assert (3*m-c, 3*m-b, 3*m-a) == (m-1, m, m+1)                  # leftovers
    assert isclose(area**2, 3*m*(m-1)*m*(m+1)) and isclose(3*r*r, m*m-1)
m = 26
assert 45**2 == 2025 and 2025+4-1 == 2028 == 3*m*m and m*m == 676 and 2025//3 == 675 == (m-1)*(m+1)
assert 45**2 + (m-2)**2 == (2*m-1)**2 and 24**2+45**2 == 51**2 and 28**2+45**2 == 53**2

# Traps: how each one arises, and its circle is too small
assert [3*45, 3*(45+4), 10*15, 3*51] == choices[:4]
for P in choices[:4]:
    r = sqrt(((P/6)**2 - 1)/3)
    assert r < 15
    print('perimeter', P, 'sides', P//3-1, P//3, P//3+1, 'r', round(r, 2))

# Variant
m = 14
assert 8*3*m == 24*m and 24**2 == 576 and 576//3 == 192 == m*m-4 and m*m == 196 and 6*m == 84
assert [3*m-(2*m+2), 3*m-2*m, 3*m-(2*m-2)] == [m-2, m, m+2] and (24*m)**2 == 3*m*(m-2)*m*(m+2)

# Figures in brief.md: base AB on the x-axis, C on top, center I, touch points
def fig(C, base, I, r):
    A, B = (0, 0), (base, 0)
    out = []
    for P, Q in ((A, B), (A, C), (B, C)):
        L = hypot(Q[0]-P[0], Q[1]-P[1]); u = ((Q[0]-P[0])/L, (Q[1]-P[1])/L)
        t = (I[0]-P[0])*u[0] + (I[1]-P[1])*u[1]
        T = (P[0]+t*u[0], P[1]+t*u[1])
        assert 0 < t < L and near(hypot(T[0]-I[0], T[1]-I[1]), r)
        out.append((L, tuple(round(v, 3) for v in T)))
    return out
for args in (((5, 12), 14, (6, 4), 4), ((24, 45), 52, (25, 15), 15), ((10, 24), 28, (12, 8), 8)):
    print('figure', args, fig(*args))

# Script and meta
nar = json.load(open(os.path.join(HERE, 'narration.json')))
L = [l for s in nar['scenes'] for l in s['lines']]
assert len(L) <= 60 and sum('Vantee' in l for l in L) == 1 and L.count("Hi, I'm Vantee.") == 1
meta = json.load(open(os.path.join(ROOT, 'videos', SLUG, 'meta.json')))
assert len(meta['title']) <= 60 and '156' not in meta['title'] + meta['description']
assert set(nar['captions']) <= set(L)
print('lines', len(L), 'title', len(meta['title']))
if __name__ == '__main__' and os.environ.get('CAPTIONS'):
    sp = importlib.util.spec_from_file_location('tts', os.path.join(ROOT, '.claude/skills/math-explainer/scripts/tts.py'))
    t = importlib.util.module_from_spec(sp); sp.loader.exec_module(t)
    for l in L: c = nar.get('captions', {}).get(l) or t.caption(l, True); print(len(c), c)
print('all checks passed')
