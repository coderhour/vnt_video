"""Verify 2026-12-24-diamond-in-18-by-12 (amc_practice_amc8_geometry_template:c1-359). Exact coordinates; run: python3 verify.py"""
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


Q = find(BANK, "c1-359")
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

def rhombus(w, h):
    """AE = x with AE = EC: x^2 = (w - x)^2 + h^2 has one root (the x^2 terms cancel)."""
    x = F(w * w + h * h, 2 * w)
    A, B, C, D, E, X = (0, 0), (w, 0), (w, h), (0, h), (x, 0), (w - x, h)
    d2 = lambda p, q: (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2
    assert d2(A, E) == d2(E, C) == d2(C, X) == d2(X, A) and 0 < x < w
    return x, area(A, E, C, X), area(E, B, C), area(X, D, A)


x, s, c1, c2 = rhombus(18, 12)
assert (x, s) == (13, 156) and s == CH[Q["correct_index"]] == 13 * 12
assert 18 * 18 == 324 and 2 * 18 == 36 and 12 * 12 == 144 and 324 + 144 == 468 and F(468, 36) == 13
assert F(144, 18) == 8 and 13 + 5 == 18 and 13 - 5 == 8 and c1 == c2 == 30 == F(5 * 12, 2)
assert 18 * 12 == 216 and 216 - 60 == 156
# traps
assert CH == [108, 144, 156, 169, 216]
assert F(216, 2) == 108 == 9 * 12 and root(9 * 9 + 12 * 12) == 15      # A: E halfway, then EC = 15
assert 12 * 12 == 144 and x > 12                                        # B
assert 13 * 13 == 169                                                   # D
# variant
x, s, c1, c2 = rhombus(25, 15)
assert (x, s) == (17, 255) and 15 * 15 == 225 and F(225, 25) == 9 and 17 + 8 == 25 and 17 - 8 == 9 and 17 * 15 == 255

# brief coordinates (px): (width, height, AE) of each drawing
for w, h, ae, true in [(810, 540, 585, True), (800, 400, 500, False), (800, 480, 544, True), (800, 360, 481, False)]:
    assert abs(rhombus(w, h)[0] - ae) < F(1, 2)
assert near(18 * F(500, 800) * 12) == 144 and near(12 * F(500, 400) * 12) == 169 and near(216 * F(500, 800)) == 144
assert round(375 * 481 / 800) == 225                                    # variant, off-scale
print("ok: 156 (C), variant 255")
