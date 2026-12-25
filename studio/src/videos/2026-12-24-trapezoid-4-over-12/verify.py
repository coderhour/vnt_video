"""Verify 2026-12-24-trapezoid-4-over-12 (amc_practice_amc8_mock_test_template:c2-922).
AB = 4 || DC = 12, diagonals meet at P, ABP = 3. Trapezoid = 48."""
import random
from fractions import Fraction as F


def area(*p):
    return abs(sum(F(a[0]) * b[1] - F(b[0]) * a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2


def cut(A, B, C, D):
    """Crossing P of AC and BD (exact), and every area the script names."""
    d = (A[0] - C[0]) * (B[1] - D[1]) - (A[1] - C[1]) * (B[0] - D[0])
    t = F((A[0] - B[0]) * (B[1] - D[1]) - (A[1] - B[1]) * (B[0] - D[0])) / d
    P = (A[0] + t * (C[0] - A[0]), A[1] + t * (C[1] - A[1]))
    return P, dict(ABP=area(A, B, P), CDP=area(C, D, P), APD=area(A, P, D), BPC=area(B, P, C), ABD=area(A, B, D),
                   ABC=area(A, B, C), ACD=area(A, C, D), BCD=area(B, C, D), all=area(A, B, C, D))


def lengths(ab, dc, h):
    """Any slant gives the same areas: check 200 of them. Returns the areas and P's distance from AB."""
    out = set()
    for _ in range(200):
        s = F(random.randint(-90, 90), 7)
        P, T = cut((0, 0), (ab, 0), (s + dc, h), (s, h))
        out.add((tuple(T.items()), P[1]))
    assert len(out) == 1
    T, hp = out.pop()
    return dict(T), hp


def close(P, x, y):
    return abs(P[0] - x) < 0.06 and abs(P[1] - y) < 0.06


def off(ans, choices, readings):
    """No labelled quantity used as a ruler on the off-scale figure may point at the answer."""
    print('off-scale readings:', [round(float(r), 1) for r in readings])
    for r in readings:
        if choices: assert min(choices, key=lambda c: abs(c - r)) != ans, float(r)
        else: assert abs(r - ans) > F(ans, 10), float(r)


CHOICES = [36, 39, 42, 48, 60]
CORRECT_INDEX = 3
A_, B_, C_, D_, E_ = CHOICES


def build(ab, dc, abp):
    h = F(2 * abp, ab)                         # P's distance from AB
    H = h * (ab + dc) / ab
    T, hp = lengths(ab, dc, H)
    assert hp == h and T['ABP'] == abp
    return T, h, H


T, h, H = build(4, 12, 3)
assert T['all'] == CHOICES[CORRECT_INDEX] == 48
# solution 1
assert F(12, 4) == 3 and T['CDP'] == 3 * 3 * 3 == 27 and T['APD'] == T['BPC'] == 3 * 3 == 9
assert 3 + 9 + 9 + 27 == 48
# solution 2
assert F(4, 2) == 2 and h == F(3, 2) and 3 * h == F(9, 2) == H - h and H == 6
assert F(4 + 12, 2) == 8 and 8 * 6 == 48
# traps
assert A_ == F(12 * 6, 2) == T['ACD'] and T['all'] - T['ACD'] == T['ABC']
assert B_ == 3 + 9 + 27
assert C_ == 3 + (3 + 3) + (3 + 3) + 27
assert F(3 + 27, 2) == 15 and E_ == 3 + 15 + 15 + 27
# recap: small piece times 12/4 once, then twice
assert T['APD'] == T['ABP'] * F(12, 4) and T['CDP'] == T['ABP'] * F(12, 4) ** 2
# variant
V, vh, vH = build(2, 8, 2)
assert F(8, 2) == 4 and V['APD'] == V['BPC'] == 4 * 2 == 8 and V['CDP'] == 2 * 4 * 4 == 32
assert 2 + 8 + 8 + 32 == 50 == V['all']
assert (vh, vH - vh, vH) == (2, 8, 10) and F(2 + 8, 2) == 5 and 5 * 10 == 50

# figures, px, y down; AB is the TOP side here
A, B, C, D = (360, 300), (660, 300), (800, 700), (200, 700)     # off-scale, DC : AB = 2 : 1
P, O = cut(A, B, C, D)
assert close(P, 506.7, 433.3)
off(48, CHOICES, [3 * O['all'] / O['ABP'], O['all'] / F(300, 4) ** 2, O['all'] / F(600, 12) ** 2])
P, X = cut((360, 380), (600, 380), (870, 740), (150, 740))      # true, 60 px a unit
assert close(P, 487.5, 470) and {k: v / 3600 for k, v in X.items()} == T
P, O = cut((400, 340), (580, 340), (730, 760), (280, 760))      # variant off-scale
assert close(P, 494.3, 460)
off(50, None, [2 * O['all'] / O['ABP'], O['all'] / F(180, 2) ** 2, O['all'] / F(450, 8) ** 2])
P, X = cut((430, 280), (530, 280), (700, 780), (300, 780))      # variant true, 50 px a unit
assert close(P, 484, 380) and {k: v / 2500 for k, v in X.items()} == V
print('ok: 48 (D), variant 50')
