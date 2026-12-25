"""Checks every number in the script and brief. Run: python3 verify.py"""
import json, math
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def cross(u, v): return (u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0])
def sub(u, v): return tuple(a-b for a, b in zip(u, v))
def dot(u, v): return sum(a*b for a, b in zip(u, v))
def area2(p, q, r):  # squared area
    n = cross(sub(q, p), sub(r, p)); return F(dot(n, n), 4)


def brute_radius(a, b, c):
    """Largest ball in the solid: maximise the distance to the nearest face. Uses no volume or area formula."""
    n = cross((-a, b, 0), (-a, 0, c)); ln = math.sqrt(dot(n, n)); d = n[0]*a
    f = lambda p: min(*p, (d - dot(n, p)) / ln)
    best, p, step = -9, (a/5, b/5, c/5), a/4
    while step > 1e-9:
        cand = [(p[0]+i*step, p[1]+j*step, p[2]+k*step) for i in range(-2, 3) for j in range(-2, 3) for k in range(-2, 3)]
        q = max(cand, key=f)
        if f(q) > best + 1e-13: best, p = f(q), q
        else: step /= 2
    return best, p


def solve(a, b, c):
    O, A, B, C = (0, 0, 0), (a, 0, 0), (0, b, 0), (0, 0, c)
    faces = [math.isqrt(int(area2(*t))) for t in ((O, A, B), (O, A, C), (O, B, C), (A, B, C))]
    assert [x*x for x in faces] == [area2(*t) for t in ((O, A, B), (O, A, C), (O, B, C), (A, B, C))]
    assert faces[3]**2 == sum(x*x for x in faces[:3])
    V = F(a*b*c, 6)
    return V, faces, 3*V/sum(faces)


# main question
V, faces, r = solve(2, 4, 6)
assert (V, faces, sum(faces), r) == (8, [4, 6, 12, 14], 36, F(2, 3))
got, p = brute_radius(2, 4, 6)
assert abs(got - 2/3) < 1e-6 and all(abs(x - 2/3) < 1e-5 for x in p)

# bank
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
if bank.exists():
    def walk(o):
        if isinstance(o, dict):
            if o.get('id') == 'c2-054' and 'prompt' in o: yield o
            for v in o.values(): yield from walk(v)
        elif isinstance(o, list):
            for v in o: yield from walk(v)
    q = next(walk(json.loads(bank.read_text())))
    assert 'OA=2' in q['prompt'] and q['correct_index'] == 1 and 'frac{2}{3}' in q['choices'][1]

# Solution 1: slanted face. P = foot from O on AB
P = (F(8, 5), F(4, 5), 0); A, B, C = (2, 0, 0), (0, 4, 0), (0, 0, 6)
AB = sub(B, A)
assert dot(P, AB) == 0 and dot(sub(P, C), AB) == 0 and 2*P[0] + P[1] == 4  # on AB
AB2, OP2, CP2 = dot(AB, AB), dot(P, P), dot(sub(P, C), sub(P, C))
assert (AB2, OP2, CP2) == (20, F(16, 5), OP2 + 36)
assert F(AB2, 4)*OP2 == 16 == 4**2 and F(AB2, 4)*36 == 180 == 6**2 + 12**2
assert F(AB2, 4)*CP2 == 196 == 14**2
s = sorted(dot(sub(u, v), sub(u, v)) for u, v in ((A, B), (B, C), (C, A)))
assert s == [20, 40, 52] and s[0] + s[1] > s[2]  # no right angle in ABC

# Solution 2: score 6x + 3y + 2z
w = (6, 3, 2)
assert all(dot(w, X) == 12 for X in (A, B, C)) and sum(w) == 11
assert dot(w, AB) == 0 and dot(w, sub(C, B)) == 0
assert F(3, 6) * F(4, -2) == -1 and F(2, 3) * F(6, -4) == -1  # slopes on the floor / big wall
assert dot(w, w) == 49 == 7**2 and 11*r + 7*r == 12
T = tuple(r + r*F(x, 7) for x in w)  # touching point on the slanted face
assert dot(w, T) == 12 and T == (F(26, 21), F(20, 21), F(6, 7))

# traps
assert 3*V/(22 + 22) == F(6, 11) and 3*V/22 == F(12, 11)
assert 3*F(48, 3)/36 == F(4, 3) and 3*F(48, 2)/36 == 2 and F(48, 6) == 8
assert 2*r < 2 and min(F(12, 11), F(4, 3), 2) >= 1 > F(6, 11)

# variant 2, 2, 4
V2, f2, r2 = solve(2, 2, 4)
assert (V2, f2, sum(f2), r2) == (F(8, 3), [2, 4, 4, 6], 16, F(1, 2))
assert abs(brute_radius(2, 2, 4)[0] - 0.5) < 1e-6

# 3D view (true orthographic, so the ball is a true circle): azimuth 35, elevation 22 degrees
def proj(p, az=35, el=22):
    t, f = math.radians(az), math.radians(el); x, y, z = map(float, p)
    return (round(-x*math.sin(t) + y*math.cos(t), 3),
            round(-math.sin(f)*(x*math.cos(t) + y*math.sin(t)) + z*math.cos(f), 3))
view = {k: proj(v) for k, v in dict(O=(0, 0, 0), A=A, B=B, C=C, P=P, ctr=(r, r, r), T=T,
                                  floor=(r, r, 0), wallOAC=(r, 0, r), wallOBC=(0, r, r), arrow_end=w).items()}
view2 = {k: proj(v) for k, v in dict(A=(2, 0, 0), B=(0, 2, 0), C=(0, 0, 4), ctr=(.5, .5, .5)).items()}
def inside(c, rad, tri):
    for i in range(3):
        (x1, y1), (x2, y2) = tri[i], tri[(i+1) % 3]
        if abs((x2-x1)*(y1-c[1]) - (x1-c[0])*(y2-y1)) / math.hypot(x2-x1, y2-y1) < rad: return False
    return True
assert inside(view['ctr'], 2/3, [view[k] for k in 'ABC']) and inside(view2['ctr'], .5, [view2[k] for k in 'ABC'])

# contract
n = json.loads((HERE/'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and len(set(lines)) == len(lines) and set(n['captions']) <= set(lines)
meta = json.loads((ROOT/'videos'/HERE.name/'meta.json').read_text())
assert len(meta['title']) <= 60 and meta['question_id'].endswith(':c2-054')

if __name__ == '__main__':
    print('all checks pass; lines', len(lines), 'words', sum(len(l.split()) for l in lines), 'title', len(meta['title']))
    print(view); print(view2)
