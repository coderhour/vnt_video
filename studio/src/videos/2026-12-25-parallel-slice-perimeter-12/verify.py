"""Checks every number in the script. Run from anywhere: python3 verify.py"""
import json, math, random
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
CHOICES = [F(36, 25), F(12, 5), F(18, 5), F(27, 5), F(48, 5)]
near = lambda a, b, e=1e-6: abs(a - b) < e


def figure(ab, ac, bc):
    """B=(0,0), C=(bc,0), A above. The cut is built as the second horizontal tangent, from geometry only."""
    s = (ab + ac + bc) / 2
    ax = (ab**2 + bc**2 - ac**2) / (2 * bc)
    A, B, C = (ax, math.sqrt(ab**2 - ax**2)), (0, 0), (bc, 0)
    I = tuple((bc * A[i] + ac * B[i] + ab * C[i]) / (2 * s) for i in (0, 1))
    r = I[1]
    foot = lambda U, V: (lambda t: (U[0] + t * (V[0] - U[0]), U[1] + t * (V[1] - U[1])))(
        ((I[0] - U[0]) * (V[0] - U[0]) + (I[1] - U[1]) * (V[1] - U[1])) / math.dist(U, V) ** 2)
    K, L, M = foot(A, B), foot(A, C), foot(B, C)
    for t in (K, L, M):
        assert near(math.dist(I, t), r)
    y = 2 * r
    on = lambda V: (A[0] + (V[0] - A[0]) * (A[1] - y) / A[1], y)
    P, Q, T = on(B), on(C), (I[0], y)
    return dict(A=A, B=B, C=C, I=I, r=r, K=K, L=L, M=M, P=P, Q=Q, T=T, h=A[1])


def check(f, big, bc, small, cut):
    d = lambda u, v: math.dist(f[u], f[v])
    assert near(d('A', 'B') + d('B', 'C') + d('C', 'A'), big) and near(d('B', 'C'), bc)
    assert near(d('A', 'P') + d('P', 'Q') + d('Q', 'A'), small) and near(d('P', 'Q'), cut)
    # solution 1
    assert near(d('A', 'K'), small / 2) and near(d('A', 'L'), small / 2)
    assert near(d('P', 'T'), d('P', 'K')) and near(d('Q', 'T'), d('Q', 'L'))
    assert f['P'][0] < f['T'][0] < f['Q'][0] and d('A', 'P') < d('A', 'K') < d('A', 'B')
    assert near(d('K', 'B'), d('B', 'M')) and near(d('L', 'C'), d('C', 'M'))
    assert near(d('K', 'B') + bc + d('C', 'L'), 2 * bc)
    # solution 2: strip = 2r, BC * height = perimeter * r
    assert near(f['h'] * (1 - small / big), 2 * f['r']) and near(bc * f['h'], big * f['r'])


# Blind search: over many shapes with perimeter 30, find BC that makes the small perimeter 12.
random.seed(1)
seen = 0
while seen < 300:
    a = random.uniform(1, 14.9)
    b = random.uniform(15 - a, 15)
    c = 30 - a - b
    if max(a, b, c) > 14.95 or min(a, b, c) < .05:
        continue
    f = figure(c, b, a)
    small = sum(math.dist(f[u], f[v]) for u, v in ('AP', 'PQ', 'QA'))
    assert near(small, 30 - 2 * a)          # so 12 forces a = 9, whatever the shape
    seen += 1
for ab in (6.5, 8, 10, 10.5, 12, 14):       # BC = 9, AB + AC = 21: always 18/5
    check(figure(ab, 21 - ab, 9), 30, 9, 12, 3.6)

# exact arithmetic of both solutions
bc = F(30 - 12, 2); scale = F(12, 30)
assert bc == 9 and scale == F(2, 5) and bc * scale == F(18, 5)
part = F(2, 3); assert 5 * part == F(10, 3) and 30 / (5 * part) == 9

# bank
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c4-121': return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (r := find(v)): return r
assert CHOICES[2] == bc * scale
if BANK.exists():
    assert find(json.loads(BANK.read_text()))['correct_index'] == 2

# traps
assert CHOICES[0] == 9 * scale**2 and CHOICES[1] == 6 * scale and CHOICES[3] == 9 * F(3, 5) == 9 - F(18, 5)
wrong_bc = 30 - F(12, 2); assert wrong_bc == 24 and CHOICES[4] == 24 * scale and 30 - 24 == 6 < 24

# variant: perimeter 32, BC 12
assert 32 - 24 == 8 and F(8, 32) == F(1, 4) and 12 * F(1, 4) == 3 and 12 * F(32 - 12, 32) == F(15, 2)
for ab in (5, 9, 10, 13):
    check(figure(ab, 20 - ab, 12), 32, 12, 8, 3)

# figure coordinates used in brief.md
def coords(f, want):
    for k, (x, y) in want.items():
        assert near(f[k][0], x, .002) and near(f[k][1], y, .002), (k, f[k])
coords(figure(10, 11, 9), dict(A=(3.333, 9.428), I=(4, 2.828), K=(1.333, 3.771), L=(6.424, 4.285), M=(4, 0), P=(2, 5.657), Q=(5.6, 5.657), T=(4, 5.657)))
coords(figure(9, 11, 12), dict(A=(4.333, 7.888), I=(5, 2.958), K=(2.407, 4.382), L=(7.121, 5.020), M=(5, 0), P=(3.25, 5.916), Q=(6.25, 5.916), T=(5, 5.916)))

n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and max(map(len, lines)) <= 105
print('all checks pass,', len(lines), 'lines')
