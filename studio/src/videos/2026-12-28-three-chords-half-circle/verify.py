"""Verification for amc_practice_amc10_geometry_template:c5-124.
ABCD on a circle, AB a diameter, BC = CD = a, DA = c. Find AB.
Run: python3 verify.py  (from any directory; asserts everything)."""
import json
import math
import re
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
near = lambda x, y, e=1e-9: abs(x - y) < e
sub = lambda p, q: (p[0] - q[0], p[1] - q[1])
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
cross = lambda u, v: u[0] * v[1] - u[1] * v[0]
mid = lambda p, q: ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)


def place(r, a):
    """A = (-r,0), B = (r,0); walk chords BC = CD = a along the upper arc."""
    th = 2 * math.asin(a / (2 * r))
    return (-r, 0.0), (r, 0.0), (r * math.cos(th), r * math.sin(th)), (r * math.cos(2 * th), r * math.sin(2 * th))


def solve(a, c):
    """All diameters with DA = c, found from coordinates alone (scan + bisection).
    D stays on the upper arc while 4*asin(a/2r) <= pi, i.e. r >= a/sqrt(2)."""
    f = lambda r: math.dist(place(r, a)[3], place(r, a)[0]) - c
    lo0, out = a / math.sqrt(2), []
    rs = [lo0 + k * 0.001 for k in range(60000)]
    for lo, hi in zip(rs, rs[1:]):
        if f(lo) * f(hi) <= 0:
            for _ in range(70):
                m = (lo + hi) / 2
                lo, hi = (lo, m) if f(lo) * f(m) <= 0 else (m, hi)
            out.append(lo + hi)
    return out


# ---- the question ----
sols = solve(2, 7)
assert len(sols) == 1 and near(sols[0], 8, 1e-6), sols
choices = [4, 8, math.sqrt(65), 9, 11]
assert [i for i, c in enumerate(choices) if near(c, sols[0], 1e-6)] == [1]
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c5-124':
                return o
            o = list(o.values())
        if isinstance(o, list):
            for x in o:
                if (y := find(x)):
                    return y
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 1 and q['choices'] == ['\\(4\\)', '\\(8\\)', '\\(\\sqrt{65}\\)', '\\(9\\)', '\\(11\\)']


def facts(A, B, C, D, O):
    """Everything drawn that must hold in ANY such figure (true shape or not to scale)."""
    M, r = mid(B, D), math.dist(O, A)
    e = 1e-3 * r
    for p in (B, C, D):
        assert near(math.dist(O, p), r, e)
    assert near(math.dist(B, C), math.dist(C, D), e)
    assert near(dot(sub(A, D), sub(B, D)) / r, 0, e) and near(dot(sub(A, C), sub(B, C)) / r, 0, e)   # right angles at D, C
    assert near(cross(sub(M, O), sub(C, O)) / r, 0, e) and near(dot(sub(C, O), sub(D, B)) / r, 0, e)  # O, M, C on a line, perpendicular to BD
    assert near(cross(sub(M, O), sub(D, A)) / r, 0, e) and near(math.dist(O, M), math.dist(D, A) / 2, e)
    assert near(math.dist(O, M) + math.dist(M, C), r, e)                                               # M is between O and C
    return M


# ---- solution 1 (true shape, r = 4) ----
A, B, C, D = place(4, 2)
M = facts(A, B, C, D, (0, 0))
assert near(math.dist(B, C), 2) and near(math.dist(C, D), 2) and near(math.dist(D, A), 7)
assert near(math.dist(C, M), 0.5) and near(math.dist(B, M) ** 2, 16 - 49 / 4)
assert near(math.dist(B, M) ** 2 + math.dist(C, M) ** 2, 4)
for r in [F(k, 7) for k in range(-50, 80)]:
    assert (r * r - F(49, 4)) + (r * r - 7 * r + F(49, 4)) - 4 == 2 * r * r - 7 * r - 4 == (2 * r + 1) * (r - 4)

# ---- solution 2, Ptolemy: AC*BD = AB*CD + BC*DA ----
AC, BD = math.dist(A, C), math.dist(B, D)
assert near(BD, math.sqrt(15)) and near(AC, math.sqrt(60)) and near(AC * BD, 30) and 2 * 7 + 2 * 8 == 30
for d in [F(k, 3) for k in range(-40, 60)]:
    left, right = (d - 7) * (d * d - 4), 4 * (d + 7)
    assert (d * d - 49) * (d * d - 4) - (14 + 2 * d) ** 2 == (d + 7) * (left - right)
    assert left == d**3 - 7 * d * d - 4 * d + 28
    assert left - right == d * (d * d - 7 * d - 8) == d * (d - 8) * (d + 1)

# ---- traps ----
assert choices[0] * 2 == 8                                   # A: the radius
assert 7**2 + (2 + 2) ** 2 == 65 and BD < 4                  # C: BD = 4 only if B, C, D were on one line
assert 7 + 2 == 9                                            # D
assert round(math.sqrt((81 - 49) * (81 - 4))) == 50 and 14 + 2 * 9 == 32
assert 2 + 2 + 7 == 11 > 8                                   # E

# ---- variant: 6, 6, 14 -> 18 (parent's was 3, 3, 17) ----
sv = solve(6, 14)
assert len(sv) == 1 and near(sv[0], 18, 1e-6), sv
Mv = facts(*place(9, 6), (0, 0))
assert F(14, 6) not in (F(7, 2), F(17, 3))                   # not a scaled copy of the question or the parent's variant
for r in range(-20, 30):
    assert (r * r - 49) + (r - 7) ** 2 == 2 * r * r - 14 * r
    assert 2 * r * r - 14 * r - 36 == 2 * (r * r - 7 * r - 18) == 2 * (r - 9) * (r + 2)
VC, VD = place(9, 6)[2:]
for p, w in ((VC, (7, 5.657)), (VD, (1.889, 8.800)), (Mv, (5.444, 4.400))):
    assert math.dist(p, w) < 0.002

# ---- figure in the brief = the bank SVG, x2.8, centre (520, 470); NOT to scale, but every drawn fact holds ----
sA, sB, sC, sD = [(520 + (x - 120) * 2.8, 470 + (y - 120) * 2.8) for x, y in ((0, 120), (240, 120), (188.8, 21.7), (79, 7.2))]
sM = facts(sA, sB, sC, sD, (520, 470))
for p, w in ((sA, (184, 470)), (sB, (856, 470)), (sC, (712.6, 194.8)), (sD, (405.2, 154.2)), (sM, (630.6, 312.1))):
    assert math.dist(p, w) < 0.1, (p, w)

# ---- script shape ----
scenes = json.loads((HERE / 'narration.json').read_text())['scenes']
lines = [re.sub(r'<[^>]+>\s*', '', l) for s in scenes for l in s['lines']]
assert len(lines) <= 58 and max(map(len, lines)) <= 95, (len(lines), max(lines, key=len))
print('all checks passed: AB = 8 (choice B), variant 18,', len(lines), 'lines')
