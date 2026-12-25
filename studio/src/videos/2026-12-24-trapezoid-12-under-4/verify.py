"""Verify 2026-12-24-trapezoid-12-under-4 (amc_practice_amc8_mixed_template:c1-711).
AB = 12 || DC = 4, height 8, diagonals meet at P. APD = 12."""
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


CHOICES = [8, 10, 12, 16, 18]
CORRECT_INDEX = 2
A_, B_, C_, D_, E_ = CHOICES


T, hp = lengths(12, 4, 8)
assert T['APD'] == CHOICES[CORRECT_INDEX] == 12
# solution 1: BP : PD = hp : 8 - hp
assert T['ABD'] == F(12 * 8, 2) == 48 and T['ABD'] == T['APD'] + T['ABP']
assert F(12, 4) == 3 == hp / (8 - hp) and F(48, 3 + 1) == 12
# four thin triangles: cut BD at quarters, join to A
A, B, D = (0, 0), (12, 0), (3, 8)
q = [(B[0] + F(i, 4) * (D[0] - B[0]), F(i, 4) * D[1]) for i in range(5)]
assert [area(A, q[i], q[i + 1]) for i in range(4)] == [12] * 4 and q[3][1] == hp
# solution 2
assert F(12 + 4, 2) == 8 and 8 * 8 == 64 == T['all'] and (hp, 8 - hp) == (6, 2)
assert T['ABP'] == F(12 * 6, 2) == 36 and T['CDP'] == F(4 * 2, 2) == 4 and 64 - 36 - 4 == 24 and F(24, 2) == 12
assert T['ABD'] == T['ABC'] and T['APD'] == T['BPC']
# traps
assert T['ACD'] == F(4 * 8, 2) == 16 and A_ == T['ACD'] / 2 and hp / (8 - hp) == 3                      # P taken as the middle of AC
assert B_ == 10 and 4 * 10 == 40 != 48
assert D_ == F(48, 3)
assert E_ == T['ABP'] / 2 and T['APD'] == T['ABP'] / 3
# variant
V, vh = lengths(20, 5, 15)
assert V['ABD'] == F(20 * 15, 2) == 150 and F(20, 5) == 4 == vh / (15 - vh) and F(150, 4 + 1) == 30 == V['APD']

# figures, px, y down
A, B = (160, 780), (860, 780)
P, O = cut(A, B, (650, 300), (300, 300))       # off-scale, DC : AB = 1 : 2
assert close(P, 486.7, 460)
off(12, CHOICES, [O['APD'] / F(700, 12) ** 2, O['APD'] / F(350, 4) ** 2, O['APD'] / F(480, 8) ** 2])
P, X = cut(A, (880, 780), (640, 300), (400, 300))               # true, 60 px a unit
assert close(P, 520, 420) and {k: v / 3600 for k, v in X.items()} == T
B = (880, 780)
P, O = cut(A, B, (700, 340), (340, 340))       # variant off-scale
assert close(P, 520, 486.7)
off(30, None, [O['APD'] / F(720, 20) ** 2, O['APD'] / F(360, 5) ** 2, O['APD'] / F(440, 15) ** 2])
P, X = cut(A, B, (520, 240), (340, 240))       # variant true, 36 px a unit
assert close(P, 448, 348) and {k: v / 1296 for k, v in X.items()} == V
print('ok: 12 (C), variant 30')
