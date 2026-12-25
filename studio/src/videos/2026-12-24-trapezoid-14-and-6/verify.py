"""Verify c1-352: isosceles trapezoid, AB = 14 || DC = 6, perpendicular diagonals, area. Height solved from the right angle."""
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

CH, IDX = [50, 60, 100, 140, 200], 2

try:                                        # the bank still says what we solved
    d = json.load(open(BANK)); qs = d['questions'] if isinstance(d, dict) else d
    q = next(x for x in qs if x['id'] == 'c1-352')
    assert q['correct_index'] == IDX, q['correct_index']
except FileNotFoundError:
    pass


def solve(ab, dc):
    """Isosceles, centred on x = 0; scan every height in quarters for AC . BD = 0."""
    hits = []
    for k in range(1, 400):
        h = F(k, 4)
        A, B, C, D = (F(-ab, 2), F(0)), (F(ab, 2), F(0)), (F(dc, 2), h), (F(-dc, 2), h)
        if (C[0] - A[0]) * (D[0] - B[0]) + h * h == 0:
            hits.append((h, A, B, C, D))
    assert len(hits) == 1                    # h*h = ((ab+dc)/2)^2 has one positive root
    h, A, B, C, D = hits[0]
    E, _ = cross(A, C, B, D)
    assert E[0] == 0 and E[1] == F(ab, 2) and h - E[1] == F(dc, 2)     # E on the mirror line; the two heights are half the bases
    return h, area(A, B, C, D), (A, B, C, D, E)


h, S, (A, B, C, D, E) = solve(14, 6)
assert h == 10 and S == CH[IDX] == 100 and E[1] == 7 and h - E[1] == 3 and F(14 + 6, 2) == 10
# solution 2: slide DB by 6
Fp = (B[0] + 6, B[1])
dot = (A[0] - C[0]) * (Fp[0] - C[0]) + (A[1] - C[1]) * (Fp[1] - C[1])
d2 = lambda P, Q: (P[0] - Q[0]) ** 2 + (P[1] - Q[1]) ** 2
assert (Fp[0] - C[0], Fp[1] - C[1]) == (B[0] - D[0], B[1] - D[1]) and Fp[0] - A[0] == 20 and dot == 0
assert d2(A, C) == d2(C, Fp) == d2(B, D) and area(A, C, Fp) == S and area(A, D, C) == area(B, Fp, C) == 30
assert 20 * 20 == 400 == 4 * S
# traps
assert [10 * 5, 6 * 10, 14 * 10, 10 * (14 + 6)] == [CH[0], CH[1], CH[3], CH[4]]
# variant
hv, SV, (_, _, _, _, Ev) = solve(16, 8)
assert (hv, SV, Ev[1], hv - Ev[1]) == (12, 144, 8, 4) and F(16 + 8, 2) == 12

# figures in the brief (px)
A, B, C, D = (160, 780), (860, 780), (660, 280), (360, 280)
assert cross(A, C, B, D)[0] == (510, 430) and area(A, B, C, D) / 50 ** 2 == 100
C, D = (660, 390), (360, 390)                # off-scale, before the pause
assert B[0] - A[0] == 14 * 50 and C[0] - D[0] == 6 * 50 and near(area(A, B, C, D) / 50 ** 2, CH) == 60
assert cross(A, C, B, D)[0] == (510, 507)
A, B, C, D = (160, 780), (800, 780), (640, 300), (320, 300)
assert cross(A, C, B, D)[0] == (480, 460) and area(A, B, C, D) / 40 ** 2 == 144
assert area(A, B, (640, 420), (320, 420)) / 40 ** 2 == 108   # variant off-scale reads 108, not 144
print('ok: 100 (C), variant 144')
