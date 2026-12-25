"""Verify 2026-12-24-trapezoid-16-and-49 (amc_practice_amc8_geometry_template:c1-353).
AB || DC, diagonals meet at E, area DCE = 16, ABE = 49. correct_index 2 (121). Exact coordinates."""
import random
from fractions import Fraction as F

CHOICES = [65, 93, 121, 130, 163]
CORRECT_INDEX = 2


def area(*p):
    return abs(sum(F(a[0]) * b[1] - F(b[0]) * a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2


def pieces(A, B, C, D):
    d = (A[0] - C[0]) * (B[1] - D[1]) - (A[1] - C[1]) * (B[0] - D[0])
    t = F((A[0] - B[0]) * (B[1] - D[1]) - (A[1] - B[1]) * (B[0] - D[0])) / d
    E = (A[0] + t * (C[0] - A[0]), A[1] + t * (C[1] - A[1]))
    return E, dict(DCE=area(D, C, E), ABE=area(A, B, E), AED=area(A, E, D), BEC=area(B, E, C), all=area(A, B, C, D))


def build(top, bottom, p, q, slant):
    """DC = p on top, AB = q; the heights below and above E come from the two given areas. pieces() then finds E itself."""
    h1 = F(2 * top, p)                     # E below DC
    h2 = F(2 * bottom, q)                  # E above AB
    H = h1 + h2
    return pieces((0, 0), (q, 0), (slant + p, H), (slant, H))


random.seed(1)
for _ in range(200):                       # any slant gives the same areas
    s = F(random.randint(-50, 50), 7)
    P = build(16, 49, 4, 7, s)[1]
    assert P == dict(DCE=16, ABE=49, AED=28, BEC=28, all=121), P
    V = build(9, 25, 3, 5, s)[1]
    assert V == dict(DCE=9, ABE=25, AED=15, BEC=15, all=64), V
assert CHOICES[CORRECT_INDEX] == 121

# Solution 1
assert F(49, 16) == F(7 * 7, 4 * 4) == F(7, 4) ** 2 and 16 * F(7, 4) == 28 and 28 + 28 == 56
assert 16 + 28 + 28 + 49 == 121
# Solution 2
assert F(28, 16) == F(49, 28) == F(7, 4) and 28 * 28 == 16 * 49 == 4 * 4 * 7 * 7 and 4 * 7 == 28
assert [4 * 4, 4 * 7, 7 * 4, 7 * 7] == [16, 28, 28, 49] and 4 + 7 == 11 and 11 * 11 == 121

# traps
assert 16 + 49 == CHOICES[0]                       # A
assert 65 + 28 == CHOICES[1]                       # B
assert 2 * 65 == CHOICES[3] and 28 + 28 != 65      # D
assert 16 + 49 + 49 + 49 == CHOICES[4]             # E

E, T0 = build(16, 49, 4, 7, F(3))                   # E's last trap line: DE shorter than EB, so AED smaller than ABE
assert E[1] * 11 == 7 * (F(32, 4) + F(98, 7)) and T0['AED'] < T0['ABE']   # E is 7/11 of the way up: BE : ED = 7 : 4

# variant
assert F(25, 9) == F(5 * 5, 3 * 3) and 9 * F(5, 3) == 15 and 9 + 15 + 15 + 25 == 64 == (3 + 5) ** 2

# brief coordinates (the true figure's diagonals must not look perpendicular) (px, y down): true figure and the off-scale one shown before the pause
E, T = pieces((160, 780), (860, 780), (660, 340), (260, 340))
assert E[1] == 500 and round(float(E[0]), 1) == 478.2 and T['DCE'] / 16 == T['ABE'] / 49 == T['all'] / 121 == 2000
E, O = pieces((160, 780), (860, 780), (730, 230), (230, 230))
assert round(float(E[0]), 1) == 492.5 and round(float(E[1]), 1) == 459.2
near = lambda v: min(CHOICES, key=lambda c: abs(c - v))
assert near(16 * O['all'] / O['DCE']) == 93 and near(49 * O['all'] / O['ABE']) == 130   # neither ruler lands on 121
E, W = pieces((160, 780), (860, 780), (740, 330), (240, 330))    # variant, off-scale: neither reads 64
assert round(float(9 * W['all'] / W['DCE'])) == 52 and round(float(25 * W['all'] / W['ABE'])) == 73
E, X = pieces((160, 780), (860, 780), (660, 330), (240, 330))    # variant, true
assert X['DCE'] / 9 == X['ABE'] / 25 == X['all'] / 64 and round(float(E[0]), 1) == 472.5 and round(float(E[1]), 1) == 498.8
print("ok: 121 (C), variant 64")
