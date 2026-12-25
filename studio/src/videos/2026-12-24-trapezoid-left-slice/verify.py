"""Verify c1-351: AB = 10 || DC = 6, height 8, diagonals meet at E, area AED. Exact coordinates, any slant."""
import json, random
from fractions import Fraction as F

BANK = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json'


def area(*p):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))) / F(2)


def cross(A, C, B, D):
    """Where line AC meets line BD, and the fraction of the way from A to C."""
    d = (A[0] - C[0]) * (B[1] - D[1]) - (A[1] - C[1]) * (B[0] - D[0])
    t = F((A[0] - B[0]) * (B[1] - D[1]) - (A[1] - B[1]) * (B[0] - D[0])) / d
    return (A[0] + t * (C[0] - A[0]), A[1] + t * (C[1] - A[1])), t


near = lambda v, ch: min(ch, key=lambda c: abs(c - v))

CH, IDX = [9, 12, 15, 16, 25], 2

try:                                        # the bank still says what we solved
    d = json.load(open(BANK)); qs = d['questions'] if isinstance(d, dict) else d
    q = next(x for x in qs if x['id'] == 'c1-351')
    assert q['correct_index'] == IDX, q['correct_index']
except FileNotFoundError:
    pass


def solve(ab, dc, h, s):
    A, B, C, D = (F(0), F(0)), (F(ab), F(0)), (s + dc, F(h)), (s, F(h))
    E, t = cross(A, C, B, D)
    return dict(E=E[1], t=t, ABD=area(A, B, D), ABE=area(A, B, E), CDE=area(C, D, E), AED=area(A, E, D), BEC=area(B, E, C),
                ACD=area(A, C, D), all=area(A, B, C, D))


random.seed(1)
for _ in range(200):
    s = F(random.randint(-60, 60), 7)
    T = solve(10, 6, 8, s)
    assert T['AED'] == CH[IDX] == 15
    assert (T['ABD'], T['E'], T['ABE'], T['ACD'], T['CDE'], T['BEC'], T['all']) == (40, 5, 25, 24, 9, 15, 64)
    assert T['t'] == F(5, 8)                                       # AE : EC = 5 : 3
    V = solve(12, 8, 10, s)
    assert (V['E'], V['ABD'], V['ABE'], V['AED'], V['BEC']) == (6, 60, 36, 24, 24)
assert F(10, 6) == F(5, 3) and 5 + 3 == 8 and 40 - 25 == 15 and F(24, 8) * 5 == 15
assert F(12, 8) == F(3, 2) and 6 + 4 == 10 and F(6, 4) == F(3, 2)
assert F(10 + 6, 2) == 8 and 8 * 8 == 64 == T['ABE'] + T['CDE'] + T['AED'] + T['BEC']      # whole area as spoken
# the true figure has a right angle at E, so D's height onto AC is DE itself (brief, sol2:3)
assert (720 - 160) * (300 - 860) + (780 - 220) ** 2 == 0
# traps: top piece, E in the middle of AC, four equal pieces, bottom piece
assert [T['CDE'], T['ACD'] / 2, T['all'] / 4, T['ABE']] == [CH[0], CH[1], CH[3], CH[4]]

# figures in the brief (px): true, off-scale (before the pause), variant true, variant off-scale
def px(A, B, C, D):
    E, t = cross(A, C, B, D)
    return tuple(round(float(v), 1) for v in E), area(A, E, D), area(A, B, C, D), B[0] - A[0], C[0] - D[0], A[1] - D[1]
E, a, tot, ab, dc, h = px((160, 780), (860, 780), (720, 220), (300, 220))
assert E == (510, 430) and (ab, dc, h) == (700, 420, 560) and a / 70 ** 2 == 15
E, a, tot, ab, dc, h = px((160, 780), (860, 780), (545, 280), (300, 280))
assert E == (445.2, 409.6)
reads = [a / F(ab, 10) ** 2, a / F(dc, 6) ** 2, a / F(h, 8) ** 2, a / (F(ab, 10) * F(h, 8)), a / (F(dc, 6) * F(h, 8)), 64 * a / tot]
assert all(near(r, CH) != 15 for r in reads), [float(r) for r in reads]
E, a, tot, ab, dc, h = px((160, 780), (832, 780), (698, 220), (250, 220))
assert E == (482.8, 444) and (ab, dc, h) == (672, 448, 560) and a / 56 ** 2 == 24
E, a, tot, ab, dc, h = px((160, 780), (832, 780), (540, 340), (300, 340))
reads = [a / F(ab, 12) ** 2, a / F(dc, 8) ** 2, a / F(h, 10) ** 2, 100 * a / tot]
assert all(abs(r - 24) > 2 for r in reads), [float(r) for r in reads]
print('ok: 15 (C), variant 24')
