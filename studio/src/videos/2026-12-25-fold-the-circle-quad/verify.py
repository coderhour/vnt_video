"""Checks every number in narration.json / brief.md for amc10_geometry c1-608."""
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
A, B, C, D, P, Ft, O, r, E, bd = figure(6, 4, 7)
assert eq(bd, 8)
assert eq(ang(A, D, B), ang(B, D, C))                       # sol1-angles, sol2-second
assert eq(ang(B, A, C), ang(B, C, A)) and eq(ang(B, C, A), ang(B, D, A))   # sol2-first
assert eq(ang(D, A, C), ang(D, B, C))                       # sol2-second
assert eq(dist(A, P), 3) and eq(dist(A, Ft), 1.5) and eq(dist(D, Ft), 5.5)
assert F(11, 2) + F(3, 2) == 7 and F(11, 2) - F(3, 2) == 4
assert 36 + F(11, 2)**2 - F(3, 2)**2 == 36 + 28 == 64
assert eq(dist(B, E), 4.5) and eq(dist(D, E), 3.5)
assert eq(dist(B, E)*bd, 36) and eq(dist(D, E)*bd, 28)
# nothing is a right angle, diagonals are not perpendicular
for a in (ang(D, A, B), ang(A, B, C), ang(B, C, D), ang(C, D, A), ang(A, E, B)):
    assert abs(a - 90) > 3
assert eq(ang(D, A, B) + ang(B, C, D), 180)
# traps
assert 6*6 + 7*7 == 85 and 6*6 + 4*4 == 52 == 4*13 and 6*6 + 6*6 == 72 == 36*2 and 36 + 6*4 == 60 == 4*15
# variant
v = figure(7, 4, 8)
assert eq(v[9], 9) and eq(dist(v[0], v[4]), 4) and eq(dist(v[3], v[5]), 6) and 49 - 4 == 45 and 45 + 36 == 81
# base view pixels in brief.md
px = lambda q: (round(195 + 70*q[0]), round(594 - 70*q[1]))
assert [px(q) for q in (A, B, C, D, P, Ft, E)] == [(195, 594), (300, 187), (700, 314), (685, 594), (405, 594), (300, 594), (517, 416)]
assert px(O) == (440, 440) and round(70*r) == 289
pv = lambda q: (round(160 + 62*q[0]), round(612 - 62*q[1]))
assert [pv(q) for q in (*v[:6], v[6])] == [(160, 612), (284, 196), (684, 366), (656, 612), (408, 612), (284, 612), (408, 460)]
assert round(62*v[7]) == 291

# bank answer + script limits
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
def find(x):
    if isinstance(x, dict):
        if x.get('id') == 'c1-608' and 'prompt' in x: return x
        x = list(x.values())
    if isinstance(x, list):
        for y in x:
            if (hit := find(y)): return hit
if bank.exists():
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 2 and q['choices'][2] == r'\(8\)'
lines = [l for s in json.loads((HERE/'narration.json').read_text())['scenes'] for l in s['lines']]
assert len(lines) <= 60
for l in lines:
    assert len(re.sub('<.*?> ?', '', l)) <= 108, l
meta = json.loads((ROOT/'videos'/HERE.name/'meta.json').read_text())
assert len(meta['title']) <= 60 and '\n0:00 The question\n' in meta['description']
print('all checks passed;', len(lines), 'lines,', sum(len(l.split()) for l in lines), 'words')
