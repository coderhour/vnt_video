"""Verify 2026-12-24-trapezoid-30-and-18 (amc_practice_amc8_geometry_template:c1-293).
AB || DC, diagonals meet at P, ABC = 30, ABP = 18. APD = 12."""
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


CHOICES = [6, 9, 12, 18, 30]
CORRECT_INDEX = 2
A_, B_, C_, D_, E_ = CHOICES


def build(abc, abp, ab):
    """Lengths from the two areas: AB = ab, height from ABC, P's height from ABP; DC then follows and P is recomputed."""
    H, h = F(2 * abc, ab), F(2 * abp, ab)
    dc = ab * (H - h) / h                      # matching triangles CDP : ABP
    T, hp = lengths(ab, dc, H)
    assert hp == h and T['ABC'] == abc and T['ABP'] == abp
    return T, dc


for ab in (1, 5, 9, 14):                       # the length of AB doesn't matter
    T, dc = build(30, 18, ab)
    assert T['APD'] == CHOICES[CORRECT_INDEX] == 12 and F(dc) / ab == F(2, 3)
    V, vdc = build(45, 25, ab)
    assert V['APD'] == 20 and F(vdc) / ab == F(4, 5)
# solution 1
assert T['ABD'] == T['ABC'] == 30 and T['ABD'] == T['ABP'] + T['APD'] and 30 - 18 == 12
# solution 2: AP : PC = ABP : BPC (tip B), BP : PD = ABP : APD (tip A)
assert T['BPC'] == 30 - 18 == 12 and F(18, 12) == F(3, 2) and T['ABP'] / T['APD'] == F(3, 2)
assert F(18, 3) == 6 and 2 * 6 == 12
assert T['CDP'] == T['BPC'] * F(2, 3) == T['APD'] * F(2, 3) == 8 and T['CDP'] / T['ABP'] == F(2, 3) ** 2   # sol2 also gives the top one
# traps
assert A_ == F(30 - 18, 2)
assert B_ == T['ABP'] / 2 and T['APD'] / T['ABP'] == F(2, 3)   # PD is two thirds of BP
assert D_ == T['ABP'] and E_ == T['ABD']
# variant
assert V['ABD'] == V['ABC'] == 45 and 45 - 25 == 20

# figures, px, y down
A, B = (160, 780), (850, 780)
P, O = cut(A, B, (635, 230), (290, 230))       # off-scale, DC : AB = 1 : 2
assert close(P, 476.7, 413.3)
off(12, CHOICES, [18 * O['APD'] / O['ABP'], 30 * O['APD'] / O['ABC']])
P, X = cut(A, B, (720, 230), (260, 230))       # true, 2 : 3
assert close(P, 496, 450) and X['APD'] / 12 == X['ABP'] / 18 == X['ABC'] / 30
B = (860, 780)
P, O = cut(A, B, (720, 240), (300, 240))       # variant off-scale
assert close(P, 510, 442.5)
off(20, None, [25 * O['APD'] / O['ABP'], 45 * O['APD'] / O['ABC']])
P, X = cut(A, B, (790, 240), (230, 240))       # variant true, 4 : 5
assert close(P, 510, 480) and X['APD'] / 20 == X['ABP'] / 25 == X['ABC'] / 45
print('ok: 12 (C), variant 20')
