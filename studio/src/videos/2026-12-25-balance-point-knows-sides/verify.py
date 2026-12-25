"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from math import sqrt, hypot, isclose, acos, degrees
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def tri(ab, bc, ca):
    x = (ab**2 + bc**2 - ca**2) / (2 * bc)
    return (x, sqrt(ab**2 - x * x)), (0.0, 0.0), (bc, 0.0)


def cen(*p):
    return tuple(sum(c) / 3 for c in zip(*p))


def d2(p, q):
    return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2


# Independent solve: B on the x-axis at distance 5 from G, scan C's angle, A = -(B+C), bisect GA = 4.
from math import cos, sin, pi
lo, hi = 0.0, pi  # |B+C| falls from 11 to 1
for _ in range(200):
    th = (lo + hi) / 2
    a = hypot(5 + 6 * cos(th), 6 * sin(th))
    lo, hi = (th, hi) if a > 4 else (lo, th)
B, C = (5, 0), (6 * cos(lo), 6 * sin(lo))
A = (-B[0] - C[0], -B[1] - C[1])
assert isclose(hypot(*A), 4)
assert isclose(d2(A, B), 46) and isclose(d2(B, C), 106) and isclose(d2(C, A), 79)
total = d2(A, B) + d2(B, C) + d2(C, A)
assert isclose(total, 231)

# Solution 1
assert (2*25 + 2*36 - 16, 2*16 + 2*36 - 25, 2*16 + 2*25 - 36) == (106, 79, 46)
assert 106 + 79 + 46 == 231 == 3 * 77 and 16 + 25 + 36 == 77
# the lemma, on many (m, d, h)
for m in range(1, 9):
    for d in range(-12, 13):
        for h in range(1, 9):
            assert (m-d)**2 + h*h + (m+d)**2 + h*h == 2*m*m + 2*(d*d + h*h)
# Solution 2 identity whenever r+s+t = 0
for r in range(-9, 10):
    for s in range(-9, 10):
        t = -r - s
        assert (r-s)**2 + (s-t)**2 + (t-r)**2 == 3 * (r*r + s*s + t*t)
        assert (r-s)**2 + (s-t)**2 + (t-r)**2 == 2*(r*r+s*s+t*t) - 2*r*s - 2*s*t - 2*t*r

# Figure in brief.md
A, B, C = tri(sqrt(46), sqrt(106), sqrt(79))
G = cen(A, B, C)
M, N = (C[0] / 2, 0), ((A[0] + C[0]) / 2, A[1] / 2)
near = lambda p, q: all(abs(u - v) < 6e-4 for u, v in zip(p, q))
assert near(A, (3.545, 5.782)) and near(C, (10.296, 0)) and near(G, (4.614, 1.927))
assert near(M, (5.148, 0)) and near(N, (6.920, 2.891))
assert [round(d2(G, p), 6) for p in (A, B, C, M)] == [16, 25, 36, 4]
ac = [(p[0] - G[0], p[1] - G[1]) for p in (A, B, C)]
assert near(ac[0], (-1.069, 3.855)) and near(ac[1], (-4.614, -1.927)) and near(ac[2], (5.682, -1.927))
ang = [degrees(acos((x + y - z) / (2 * sqrt(x * y)))) for x, y, z in ((16, 25, 46), (25, 36, 106), (36, 16, 79))]
assert isclose(sum(ang), 360) and [round(v, 1) for v in ang] == [97.2, 138.6, 124.2]

# Traps
assert (16+25) + (25+36) + (36+16) == 154 == 41 + 61 + 52
assert 2*61 + 2*52 + 2*41 == 308 == 122 + 104 + 82
assert 3 * 3 * 77 == 693
assert 46 < 81 and 106 < 121 and 79 < 100 and 81 + 100 + 121 == 302 < 308

# Variant: AB = 7, BC = 11, CA = 10
VA, VB, VC = tri(7, 11, 10)
VG = cen(VA, VB, VC)
assert 49 + 121 + 100 == 270 and isclose(sum(d2(VG, p) for p in (VA, VB, VC)), 90)
assert near(VA, (3.182, 6.235)) and near(VG, (4.727, 2.078))

# Bank and script
bank = json.loads(Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json').read_text())
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-429':
            return o
        o = o.values()
    elif not isinstance(o, list):
        return None
    return next((r for r in map(find, o) if r), None)
q = find(bank)
assert '231' in q['choices'][q['correct_index']]
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60, len(lines)
assert all(len(l) <= 105 for l in lines), [l for l in lines if len(l) > 105]
meta = json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())
assert len(meta['title']) <= 60 and '0:00 The question' in meta['description']
print('ok', len(lines), 'lines; title', len(meta['title']), 'chars; answer 231, variant 90')
