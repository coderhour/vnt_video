"""Verify c2-363: 8 by 6 rectangle, random P, P(area ABP > 2 area CDP). Fine grid of cell centres plus exact strip."""
import json, random
from fractions import Fraction as F

BANK = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json'


def area(*p):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))) / F(2)


def cross(A, C, B, D):
    """Where line AC meets line BD, and the fraction of the way from A to C."""
    d = (A[0] - C[0]) * (B[1] - D[1]) - (A[1] - C[1]) * (B[0] - D[0])
    t = F((A[0] - B[0]) * (B[1] - D[1]) - (A[1] - B[1]) * (B[0] - D[0])) / d
    return (A[0] + t * (C[0] - A[0]), A[1] + t * (C[1] - A[1])), t


near = lambda v, ch: min(ch, key=lambda c: abs(c - v))

CH, IDX = [F(1, 3), F(1, 2), F(2, 3), F(3, 4), F(5, 6)], 0

try:                                        # the bank still says what we solved
    d = json.load(open(BANK)); qs = d['questions'] if isinstance(d, dict) else d
    q = next(x for x in qs if x['id'] == 'c2-363')
    assert q['correct_index'] == IDX, q['correct_index']
except FileNotFoundError:
    pass


def two(w, h, x, y):
    A, B, C, D, P = (0, 0), (w, 0), (w, h), (0, h), (x, y)
    return area(A, B, P), area(C, D, P)


def chance(w, h, k, n=24):
    """Cell centres of an n-per-side grid (n divisible by k+1, so the strip edge lies on cell edges: exact)."""
    pts = [(F(w * (2 * i + 1), 2 * n), F(h * (2 * j + 1), 2 * n)) for i in range(n) for j in range(n)]
    return F(sum(a > k * b for a, b in (two(w, h, *p) for p in pts)), n * n)


assert chance(8, 6, 2) == CH[IDX] == F(1, 3)
for j in range(1, 60):                       # areas as spoken, every height and several x
    y = F(j, 10)
    for x in (F(1, 3), F(4), F(15, 2)):
        a, b = two(8, 6, x, y)
        assert a == 4 * y and b == 4 * (6 - y) and a + b == 24 == F(8 * 6, 2)
        assert 2 * (6 - y) == 12 - 2 * y
        assert (a > 2 * b) == (y > 4) and (y > 12 - 2 * y) == (y > 4)
        if y < 3: assert a < b                # below the middle ABP is the smaller one
assert two(8, 6, 1, 4) == (16, 8) and 24 / 3 == 8 and F(6 - 4, 6) == F(1, 3)
# traps
assert chance(8, 6, 1) == CH[1]              # B: just bigger
assert 1 - CH[0] == CH[2]                    # C: the strip below the line
assert CH[3] > CH[2] > F(1, 2) and CH[4] > CH[3]
# variant and the recap's four times
assert chance(10, 8, 3) == F(1, 4) and two(10, 8, 1, 6) == (30, 10) and F(8 - 6, 8) == F(1, 4) and 8 / 4 == 2
assert chance(8, 6, 4, 20) == F(1, 5)
# figures in the brief (px)
assert (880 - 160, 780 - 240) == (8 * 90, 6 * 90) and 780 - 4 * 90 == 420 and (780 - 564) / 90 < 3
assert (820 - 160, 780 - 252) == (10 * 66, 8 * 66) and 780 - 6 * 66 == 384
print('ok: 1/3 (A), variant 1/4')
