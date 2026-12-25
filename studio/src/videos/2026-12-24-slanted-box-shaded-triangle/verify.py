"""Verify 2026-12-24-slanted-box-shaded-triangle (amc_practice_amc8_geometry_template:c1-350). Exact coordinates; run: python3 verify.py"""
import json
from fractions import Fraction as F
from math import isqrt

BANK = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json"))


def find(o, i):
    if isinstance(o, dict):
        if o.get("id") == i and "prompt" in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v, i)
            if r:
                return r


Q = find(BANK, "c1-350")
CH = [int(c.strip("\\()")) for c in Q["choices"]]


def area(*p):
    return abs(sum(F(a[0]) * b[1] - F(b[0]) * a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2


def meet(p, q, r, s):
    d = F((p[0] - q[0]) * (r[1] - s[1]) - (p[1] - q[1]) * (r[0] - s[0]))
    t = ((p[0] - r[0]) * (r[1] - s[1]) - (p[1] - r[1]) * (r[0] - s[0])) / d
    return p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])


def on(p, q, t):
    return p[0] + F(t) * (q[0] - p[0]), p[1] + F(t) * (q[1] - p[1])


def root(n):
    r = isqrt(int(n))
    assert r * r == n
    return r


near = lambda v: min(CH, key=lambda c: abs(c - v))

def fig(whole, be, df, slant=0, w=10):
    h = F(whole, w)
    A, B, C, D = (F(0), F(0)), (F(w), F(0)), (F(w) + slant, h), (F(slant), h)
    return A, B, C, D, on(B, C, be), on(D, C, df)


for sl in (0, 3, F(-7, 2)):                                     # any slant
    for w in (6, 10):
        A, B, C, D, E, X = fig(60, F(2, 3), F(1, 2), sl, w)
        assert area(A, B, C, D) == 60 and area(A, E, X) == 20 == CH[Q["correct_index"]]
        assert area(A, B, C) == area(A, C, D) == area(B, C, D) == 30
        assert area(A, E, C) == 10 and area(A, C, X) == 15 and area(A, E, C, X) == 25
        assert area(D, E, C) == 10 and area(E, C, X) == 5 and 25 - 5 == 20
        assert area(A, B, E) == 20 and area(A, D, X) == 15 and 20 + 15 + 5 == 40 and 60 - 40 == 20
        # traps
        assert area(A, B, E) + area(A, D, X) + area(E, C, X) == 40 == CH[4]
        assert F(60, 2) == 30 == CH[3] == area(A, B, X)          # E at B gives exactly half
        assert F(60, 4) == 15 == CH[0] == area(A, D, X)
        assert 60 - CH[2] == 36 and CH[2] == 24 and 20 + 15 == 35 and 35 + 5 != 36
        V = A, B, C, D, E, X = fig(160, F(3, 4), F(1, 2), sl, w)
        assert area(A, B, C) == 80 and area(A, E, C) == 20 and area(A, C, X) == 40 and area(D, E, C) == 20
        assert area(E, C, X) == 10 and area(A, E, X) == 50 == 20 + 40 - 10

# brief coordinates (px): A(120,780) B(760,780) C(920,300) D(280,300)
def px(E, X):
    A, B, C, D = (120, 780), (760, 780), (920, 300), (280, 300)
    assert (E[0] - 760) * 480 == (780 - E[1]) * 160                # E on BC
    return area(A, E, X) / area(A, B, C, D)


assert px((F(2600, 3), 460), (600, 300)) == F(1, 3)
assert px((848, 516), (536, 300)) == F(39, 100) and near(60 * F(39, 100)) == 24
assert px((880, 420), (600, 300)) == F(5, 16)
assert px((856, 492), (536, 300)) == F(38, 100) and 160 * F(38, 100) > 60
print("ok: 20 (B), variant 50")
