"""Verify c1-532: trapezoid, angles A = 45, B = 60, DC = 4, height 6. Numeric coordinates plus exact a + b root 3."""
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
from math import tan, radians, sqrt, isclose

R = sqrt(3)
val = lambda p: p[0] + p[1] * R
CH, IDX = [(42, 6), (48, 12), (42, 18), (84, 12), (84, 36)], 0

try:                                        # the bank still says what we solved
    d = json.load(open(BANK)); qs = d['questions'] if isinstance(d, dict) else d
    q = next(x for x in qs if x['id'] == 'c1-532')
    assert q['correct_index'] == IDX, q['correct_index']
except FileNotFoundError:
    pass


def pieces(a, b, dc, h):
    l, r = h / tan(radians(a)), h / tan(radians(b))
    P = [(0, 0), (l + dc + r, 0), (l + dc, h), (l, h)]
    shoe = abs(sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(P, P[1:] + P[:1]))) / 2
    return l, r, l * h / 2, dc * h, r * h / 2, shoe


l, r, t1, rect, t2, S = pieces(45, 60, 4, 6)
assert isclose(l, 6) and isclose(r, 2 * R) and isclose(r, 6 / R) and isclose(t1, 18) and rect == 24 and isclose(t2, 6 * R)
assert isclose(S, val(CH[IDX])) and sum(isclose(S, val(c)) for c in CH) == 1
assert isclose((2 * r) ** 2 - r ** 2, 36) and isclose(l + 4 + r + 4, 14 + 2 * R) and isclose(3 * (14 + 2 * R), 42 + 6 * R)
assert 1 < R < 2 and 42 + 6 * 1 == 48 and 42 + 6 * 2 == 54 and all(a + b * 1 >= 60 for a, b in CH[1:]) and 48 < S < 54   # b*R > b
assert [a + b for a, b in CH[1:]] == [60, 60, 96, 120]                  # the 'bigger than sixty' line
# traps
assert isclose(6 * (4 + 6 + 4 + 6 * R) / 2, val(CH[2]))                 # C: offset 6 root 3
assert r < 6 < 6 * R
assert isclose(6 * (14 + 2 * R), val(CH[3])) and CH[3] == (2 * 42, 2 * 6)   # D: no one half
assert CH[4] == (2 * CH[2][0], 2 * CH[2][1])                            # E: both slips
assert CH[1][1] == 12 != 6                                              # B: root part is not the right-hand triangle's
# variant 45, 30, DC 5, height 4
l, r, t1, rect, t2, SV = pieces(45, 30, 5, 4)
assert isclose(l, 4) and isclose(r, 4 * R) and isclose(t1, 8) and rect == 20 and isclose(t2, 8 * R) and isclose(SV, 28 + 8 * R)

# figures in the brief (px)
A, D, C, B = (140, 760), (590, 310), (890, 310), (1149.8, 760)          # true, 75 px a unit
assert D[0] - A[0] == A[1] - D[1] == 6 * 75 and C[0] - D[0] == 4 * 75 and isclose(B[0] - C[0], 2 * R * 75, abs_tol=.1)
def poly(*P): return abs(sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(P, P[1:] + P[:1]))) / 2
def reads(P, dc, h, extra=0):
    a = poly(*P); u, v = (P[2][0] - P[3][0]) / dc, (P[0][1] - P[3][1]) / h
    return [a / u ** 2, a / v ** 2, a / (u * v)]
O = [(140, 700), (1050, 700), (760, 400), (560, 400)]                   # off-scale: no ruler lands on choice A
assert all(near(x, [val(c) for c in CH]) != val(CH[0]) for x in reads(O, 4, 6)), reads(O, 4, 6)
VT = [(140, 720), (1159.4, 720), (716, 464), (396, 464)]                # variant true, 64 px a unit
assert all(isclose(x, SV, rel_tol=1e-3) for x in reads(VT, 5, 4))
VO = [(140, 720), (1040, 720), (660, 420), (400, 420)]                  # variant off-scale
assert all(abs(x - SV) > 2 for x in reads(VO, 5, 4)), reads(VO, 5, 4)
print('ok: 42 + 6 root 3 (A), variant 28 + 8 root 3')
