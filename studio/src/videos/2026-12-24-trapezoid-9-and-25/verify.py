"""Verify 2026-12-24-trapezoid-9-and-25 (amc_practice_amc8_mixed_template:c1-724).
AB || DC, diagonals meet at P, DPC = 9, APB = 25. Trapezoid = 64."""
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


CHOICES = [34, 50, 60, 64, 68]
CORRECT_INDEX = 3
A_, B_, C_, D_, E_ = CHOICES


def build(top, bottom, ab, dc):
    T, hp = lengths(ab, dc, F(2 * top, dc) + F(2 * bottom, ab))
    assert T['CDP'] == top and T['ABP'] == bottom
    return T


T = build(9, 25, 5, 3)
assert T['all'] == CHOICES[CORRECT_INDEX] == 64
# the ratio DC : AB is forced: with any other one the two given areas can't both hold
for p in range(1, 12):
    for q in range(1, 12):
        if F(p, q) != F(3, 5):
            U, _ = lengths(q, p, F(18, p) + F(50, q))
            assert (U['CDP'], U['ABP']) != (9, 25)
# solution 1
assert F(25, 9) == F(5 * 5, 3 * 3) == F(5, 3) ** 2 and 9 * F(5, 3) == 15 == T['APD'] == T['BPC']
assert 9 + 15 + 15 + 25 == 64
# solution 2
assert T['ACD'] == T['BCD'] and T['ACD'] - T['CDP'] == T['APD'] and T['BCD'] - T['CDP'] == T['BPC']
S = [s for s in range(1, 226) if s * s == 9 * 25]
assert S == [15] and F(15, 9) == F(25, 15) and 9 * 25 == 3 * 3 * 5 * 5 and 3 * 5 == 15
# traps
assert A_ == 9 + 25
assert B_ == 2 * 25 and 9 + 15 + 15 == 39
assert C_ == 4 * 15
assert E_ == 2 * 34 and 15 + 15 == 30
# variant
V = build(16, 36, 3, 2)
assert F(36, 16) == F(6 * 6, 4 * 4) and F(6, 4) == F(3, 2) and 16 * F(3, 2) == 24 == V['APD'] == V['BPC']
assert 16 + 24 + 24 + 36 == 100 == V['all']

# figures, px, y down
A, B = (160, 780), (860, 780)
P, O = cut(A, B, (730, 230), (230, 230))       # off-scale, DC : AB = 5 : 7
assert close(P, 492.5, 459.2)
off(64, CHOICES, [9 * O['all'] / O['CDP'], 25 * O['all'] / O['ABP']])
P, X = cut(A, B, (660, 220), (240, 220))       # true, 3 : 5
assert close(P, 472.5, 430) and X['CDP'] / 9 == X['ABP'] / 25 == X['all'] / 64
B = (850, 780)
P, O = cut(A, B, (782, 240), (230, 240))       # variant off-scale, 4 : 5
assert close(P, 505.6, 480)
off(100, None, [16 * O['all'] / O['CDP'], 36 * O['all'] / O['ABP']])
P, X = cut(A, B, (720, 240), (260, 240))       # variant true, 2 : 3
assert close(P, 496, 456) and X['CDP'] / 16 == X['ABP'] / 36 == X['all'] / 100
print('ok: 64 (D), variant 100')
