"""Checks every number in narration.json / brief.md for amc10_geometry c1-620."""
import json, re
from fractions import Fraction as F
from math import acos, degrees, dist, hypot, isclose, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
eq = lambda a, b: isclose(a, b, abs_tol=1e-9)


def ang(p, v, q):
    a, b = (p[0]-v[0], p[1]-v[1]), (q[0]-v[0], q[1]-v[1])
    return degrees(acos((a[0]*b[0]+a[1]*b[1]) / hypot(*a) / hypot(*b)))


def blind_bd(ab, bc, cd, da):
    """No use of AB = BC: bisect on BD until opposite angles add to 180 degrees."""
    cosine = lambda p, q, r: (p*p + q*q - r*r) / (2*p*q)
    lo, hi = max(abs(ab-da), abs(bc-cd)), min(ab+da, bc+cd)
    for _ in range(200):
        x = (lo+hi)/2
        # angle A + angle C grows with x; the sum is 180 when the cosines cancel
        if cosine(ab, da, x) + cosine(bc, cd, x) > 0: lo = x
        else: hi = x
    return lo


def figure(s, c, d):
    """AB = BC = s, CD = c, DA = d; A = (0,0), D = (d,0), y up."""
    bd = sqrt(s*s + c*d)
    A, D, P, Ft = (0, 0), (d, 0), (d-c, 0), ((d-c)/2, 0)
    B = (Ft[0], sqrt(s*s - Ft[0]**2))
    u = ((B[0]-d)/bd, B[1]/bd)
    C = (d - 2*c*u[0]*u[0] + c, -2*c*u[0]*u[1])   # P reflected over line BD
    O = (d/2, (B[0]**2 + B[1]**2 - d*B[0]) / (2*B[1]))
    r = dist(O, A)
    assert all(eq(dist(O, X), r) for X in (A, B, C, D))
    assert eq(dist(A, B), s) and eq(dist(B, C), s) and eq(dist(C, D), c) and eq(dist(B, P), s)
    assert eq(dist(B, D), bd) and eq(blind_bd(s, s, c, d), bd)
    k = c*d / (bd*bd)                              # DE / DB
    E = (d + k*(B[0]-d), k*B[1])
    assert abs((C[0]-A[0])*(E[1]-A[1]) - (C[1]-A[1])*(E[0]-A[0])) < 1e-9   # E on AC
    return A, B, C, D, P, Ft, O, r, E, bd


# main problem
A, B, C, D, P, Ft, O, r, E, bd = figure(8, 4, 9)
ac = dist(A, C)
M = ((A[0]+C[0])/2, (A[1]+C[1])/2)
assert eq(bd, 10) and eq(ac, 52/5) and eq(blind_bd(8, 4, 9, 8), ac)     # blind: AC from B, C, D, A with no key idea
assert eq(ang(A, D, B), ang(B, D, C))                       # sol1-angles, sol2-why
assert eq(ang(B, A, C), ang(B, C, A)) and eq(ang(B, C, A), ang(B, D, A))   # sol1-match
assert eq(dist(A, P), 5) and eq(dist(A, Ft), 2.5) and eq(dist(D, Ft), 6.5)
assert F(13, 2) + F(5, 2) == 9 and F(13, 2) - F(5, 2) == 4
assert 64 + F(13, 2)**2 - F(5, 2)**2 == 64 + 36 == 100
# similar right triangles BAM and BDF
assert eq(ang(A, M, B), 90) and eq(ang(D, Ft, B), 90) and eq(ang(B, A, M), ang(B, D, Ft))
assert eq(dist(A, M)/dist(A, B), dist(D, Ft)/bd) and eq(dist(A, M), 5.2)
assert 8*F(13, 2) == 52 and 2*F(52, 10) == F(52, 5) == F(104, 10)
# Ptolemy and its proof here
assert 8*4 == 32 and 8*9 == 72 and 32 + 72 == 104 and eq(ac*bd, 104)
assert eq(ang(D, A, E), ang(D, B, C)) and eq(ang(D, C, E), ang(D, B, A)) and eq(ang(C, D, E), ang(B, D, A))
assert eq(dist(A, E)/dist(B, C), dist(D, A)/bd) and eq(dist(C, E)/dist(A, B), dist(C, D)/bd)
assert eq(dist(A, E)*bd, 72) and eq(dist(C, E)*bd, 32) and eq(dist(A, E) + dist(C, E), ac)
# nothing is a right angle, diagonals are not perpendicular
for a in (ang(D, A, B), ang(A, B, C), ang(B, C, D), ang(C, D, A), ang(A, E, B)):
    assert abs(a - 90) > 3, a
# traps, in choice order A B D E
half = lambda f: 2 * 8 * (4 + f) / F(10)                    # solution 1 with AF = f and BD still 10
assert F(1, 2)*F(52, 5) == F(52, 10) == F(26, 5)
assert half(F(5, 2)) == F(52, 5) and half(2) == F(48, 5) and half(3) == F(56, 5)
assert F(104, 10//2) == F(104, 5) and F(104, 5) > 8 + 8
# variant
v = figure(6, 5, 9)
assert eq(v[9], 9) and eq(dist(v[0], v[4]), 4) and eq(dist(v[3], v[5]), 7) and 36 - 4 == 32 and 32 + 49 == 81
assert 6*5 + 6*9 == 30 + 54 == 84 and F(84, 9) == F(28, 3) and eq(dist(v[0], v[2]), 28/3)
for a in (ang(v[3], v[0], v[1]), ang(v[0], v[1], v[2]), ang(v[1], v[2], v[3]), ang(v[2], v[3], v[0])): assert abs(a - 90) > 3
# pixels in brief.md
px = lambda q: (round(192 + 55*q[0]), round(590 - 55*q[1]))
pv = lambda q: (round(178 + 58*q[0]), round(532 - 58*q[1]))
PX = {'A': (192, 590), 'B': (330, 172), 'C': (721, 373), 'D': (687, 590), 'P': (467, 590), 'F': (330, 590), 'E': (558, 440), 'M': (457, 481), 'O': (440, 440)}
PV = {'A': (178, 532), 'B': (294, 204), 'C': (639, 248), 'D': (700, 532), 'P': (410, 532), 'F': (294, 532), 'E': (474, 350), 'O': (439, 440)}
assert {k: px(q) for k, q in zip('ABCDPFEMO', (A, B, C, D, P, Ft, E, M, O))} == PX, 1
assert {k: pv(q) for k, q in zip('ABCDPFEO', (*v[:6], v[8], v[6]))} == PV, 2
assert round(55*r) == 289 and round(58*v[7]) == 277

# bank answer + script limits
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
def find(x):
    if isinstance(x, dict):
        if x.get('id') == 'c1-620' and 'prompt' in x: return x
        x = list(x.values())
    if isinstance(x, list):
        for y in x:
            if (hit := find(y)): return hit
if bank.exists():
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 2 and q['choices'][2] == r'\(\frac{52}{5}\)'
nar = json.loads((HERE/'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert set(nar['captions']) <= set(lines)
assert len(lines) <= 58
for l in lines:
    assert len(re.sub('<.*?> ?', '', nar['captions'].get(l, l))) <= 97, l
meta = json.loads((ROOT/'videos'/HERE.name/'meta.json').read_text())
assert len(meta['title']) <= 60 and re.search(r'\n(CHAPTERS|0:00 The question)\n', meta['description'])
print('all checks passed;', len(lines), 'lines,', sum(len(l.split()) for l in lines), 'words')
