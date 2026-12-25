"""Verify 2026-12-24-square-corner-at-e (amc_practice_amc8_geometry_template:c1-447). Exact coordinates; run: python3 verify.py"""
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


Q = find(BANK, "c1-447")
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

def fig(w, h, be):
    A, B, C, D, E = (0, 0), (w, 0), (w, h), (0, h), (w, be)
    hits = [f for n in range(0, 200 * w + 1) for f in [F(n, 200)] if -w * (f - w) + (-be) * (h - be) == 0]   # EA . EF = 0
    assert len(hits) == 1                                       # the right angle fixes F
    X = (hits[0], h)
    return A, B, C, D, E, X


d = lambda p, q: root((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2)
A, B, C, D, E, X = fig(16, 16, 12)
assert C[0] - X[0] == 3 and X[0] == 13 and C[1] - E[1] == 4
assert d(A, E) == 20 and d(E, X) == 5 and 16 ** 2 + 12 ** 2 == 400 and 4 ** 2 + 3 ** 2 == 25
assert area(A, E, X) == 50 == CH[Q["correct_index"]] == F(20 * 5, 2)
assert F(12, 16) == F(3, 4) and 4 * F(3, 4) == 3
assert area(A, B, E) == 96 and area(E, C, X) == 6 and area(A, D, X) == 104 and 96 + 6 + 104 == 206 and 256 - 206 == 50 and 16 * 16 == 256
# traps
assert F(20 * 5, 4) == 25 == CH[0] and area(A, B, E) == CH[2] and 20 * 5 == 100 == CH[3] and area(A, D, X) == CH[4]
# variant
A, B, C, D, E, X = fig(12, 17, 9)
assert C[1] - E[1] == 8 and C[0] - X[0] == 6 and d(A, E) == 15 and d(E, X) == 10 and area(A, E, X) == 75
assert F(9, 12) == F(3, 4) and 8 * F(3, 4) == 6 and 144 + 81 == 225 and 64 + 36 == 100

# brief coordinates (px, y down): right angle at E in every drawing
def px(A, B, C, E, X):
    dot = (A[0] - E[0]) * (X[0] - E[0]) + (A[1] - E[1]) * (X[1] - E[1])
    assert abs(dot) < 60                                        # rounding only
    return area(A, E, X) / ((B[0] - A[0]) * (B[1] - C[1]))


assert px((160, 800), (720, 800), (720, 240), (720, 380), (615, 240)) == F(50, 256)
r = px((160, 800), (720, 800), (720, 240), (720, 492), (F(5814, 10), 240))
assert near(256 * r) == 96 and near(r * F(12 * 560, 308) ** 2) == 104   # neither ruler (side 16, BE 12) lands on 50
assert px((200, 820), (608, 820), (608, 242), (608, 514), (404, 242)) == F(75, 12 * 17)
r = px((180, 800), (660, 800), (660, 280), (660, 488), (F(5248, 10), 280))
assert 55 < 204 * r < 60
print("ok: 50 (B), variant 75")
