"""Verify 2026-12-24-line-to-top-midpoint (amc_practice_amc8_geometry_template:c1-306). Exact coordinates; run: python3 verify.py"""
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


Q = find(BANK, "c1-306")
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

def fig(w, h, ec):
    A, B, C, D = (F(0), F(0)), (F(w), F(0)), (F(w), F(h)), (F(0), F(h))
    E = on(C, D, ec)
    return A, B, C, D, E, meet(B, E, A, C)


for w, h in [(8, 6), (12, 4), (F(48, 7), 7), (3, 16)]:          # any rectangle of area 48
    A, B, C, D, E, X = fig(w, h, F(1, 2))
    assert area(A, B, C, D) == 48 and area(A, B, X) == 16 == CH[Q["correct_index"]]
    assert X[1] == F(2, 3) * h and w * h == 48 and F(2, 3) * 48 == 32 and F(32, 2) == 16
    # solution 2: pieces of four
    one = area(C, E, X)
    assert area(D, E, X) == one == 4 and area(B, C, X) == area(D, C, X) == 2 * one == 8
    assert area(B, C, E) == 12 == 3 * one and area(A, B, C) == 24 == area(A, B, X) + area(B, C, X)
    # traps
    assert area(A, B, E) == 24 == CH[4]                                            # E
    assert F(1, 2) * F(1, 2) * 48 == 12 == CH[0] and meet(A, C, B, D)[1] == F(h, 2)  # A
    assert F(1, 2) * F(3, 4) * 48 == 18 == CH[2]                                    # C
    assert area(A, B, C) - one == 20 == CH[3]                                       # D
    assert E[1] - A[1] > (E[0] - A[0]) * F(h) / F(w)                                # E is above line AC: CEF is outside ABC
for w, h in [(10, 10), (20, 5)]:                                # variant
    A, B, C, D, E, X = fig(w, h, F(1, 4))
    assert X[1] == F(4, 5) * h and area(A, B, X) == 40 and F(4, 5) * 100 == 80

# brief coordinates (px): rectangle A(160,780) B(880,780) C(880,240) D(160,240)
def px(ec):
    A, B, C, D = (160, 780), (880, 780), (880, 240), (160, 240)
    E = on(C, D, F(ec, 720))
    X = meet(B, E, A, C)
    return E, X, area(A, B, X) / area(A, B, C, D)


assert px(360) == ((520, 240), (640, 420), F(1, 3))
E, X, r = px(250)
assert E == (630, 240) and [round(float(v), 1) for v in X] == [694.4, 379.2] and near(48 * r) == 18
assert px(180) == ((700, 240), (736, 348), F(2, 5))
E, X, r = px(300)
assert E == (580, 240) and [round(float(v), 1) for v in X] == [668.2, 398.8] and 35 < float(100 * r) < 36
# solution 2 draws a flatter rectangle, so B's distance to AC stays clear of BF; still a true figure
A, B, C, D, E = (160, 690), (880, 690), (880, 330), (160, 330), (520, 330)
X = meet(B, E, A, C)
assert X == (640, 450) and area(A, B, X) / area(A, B, C, D) == F(1, 3)
for p, foot in [(B, (736, 402)), (D, (304, 618))]:              # feet of the perpendiculars: on AC, square, equally far
    assert area(A, C, foot) == 0 and (foot[0] - p[0]) * (C[0] - A[0]) + (foot[1] - p[1]) * (C[1] - A[1]) == 0
    assert (foot[0] - p[0]) ** 2 + (foot[1] - p[1]) ** 2 == 144 ** 2 + 288 ** 2
print("ok: 16 (B), variant 40")
