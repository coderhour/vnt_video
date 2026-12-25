"""Verify 2026-12-24-trapezoid-12-6-nine-apart (amc_practice_amc8_mock_test_template:c2-448).
AB = 12 || DC = 6, 9 apart, diagonals meet at P. APD = 18."""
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


CHOICES = [9, 12, 18, 24, 27]
CORRECT_INDEX = 2
A_, B_, C_, D_, E_ = CHOICES


T, hp = lengths(12, 6, 9)
assert T['APD'] == CHOICES[CORRECT_INDEX] == 18
# solution 1
assert T['ABD'] == F(12 * 9, 2) == 54 and T['ABD'] == T['APD'] + T['ABP'] and 12 == 2 * 6
assert (hp, 9 - hp) == (6, 3) and hp == 2 * (9 - hp) and T['ABP'] == F(12 * 6, 2) == 36 and 54 - 36 == 18
# solution 2: AP : PC = hp : 9 - hp
assert T['ACD'] == F(6 * 9, 2) == 27 and T['ACD'] == T['APD'] + T['CDP'] and F(27, 3) == 9 and 2 * 9 == 18
# traps
assert A_ == T['CDP'] == F(6 * 3, 2)
assert B_ == T['ABP'] / 3 and T['APD'] == T['ABP'] / 2
assert D_ + 36 == 60 != 54
assert E_ == T['ABD'] / 2
# variant
V, vh = lengths(20, 15, 14)
assert F(20, 15) == F(4, 3) == F(8, 6) and (vh, 14 - vh) == (8, 6)
assert V['ABD'] == F(20 * 14, 2) == 140 and V['ABP'] == F(20 * 8, 2) == 80 and 140 - 80 == 60 == V['APD']
assert T['BPC'] == T['APD'] and V['BPC'] == V['APD']           # recap: triangle BPC matches

# figures, px, y down
A, B = (160, 780), (860, 780)
P, O = cut(A, B, (775, 280), (250, 280))       # off-scale, DC : AB = 3 : 4
assert close(P, 511.4, 494.3)
off(18, CHOICES, [O['APD'] / F(700, 12) ** 2, O['APD'] / F(525, 6) ** 2, O['APD'] / F(500, 9) ** 2])
B = (880, 780)
P, X = cut(A, B, (700, 240), (340, 240))       # true, 60 px a unit
assert close(P, 520, 420) and {k: v / 3600 for k, v in X.items()} == T
P, O = cut(A, B, (660, 330), (300, 330))       # variant off-scale
assert close(P, 493.3, 480)
off(60, None, [O['APD'] / F(720, 20) ** 2, O['APD'] / F(360, 15) ** 2, O['APD'] / F(450, 14) ** 2])
P, X = cut(A, B, (790, 276), (250, 276))       # variant true, 36 px a unit
assert close(P, 520, 492) and {k: v / 1296 for k, v in X.items()} == V
print('ok: 18 (C), variant 60')
