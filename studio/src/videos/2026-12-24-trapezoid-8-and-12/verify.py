"""Verify 2026-12-24-trapezoid-8-and-12 (amc_practice_amc8_geometry_template:c1-354). Exact coordinates; run: python3 verify.py"""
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


Q = find(BANK, "c1-354")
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

def pieces(A, B, C, D):
    E = meet(A, C, B, D)
    return dict(ABE=area(A, B, E), ADE=area(A, D, E), BCE=area(B, C, E), CDE=area(C, D, E), all=area(A, B, C, D), E=E)


def solve(top, side, slant):
    """AB = 1 on top; find DC and the height that give the two known areas (areas determine both)."""
    r = F(side, top)                                            # BE : ED = AB : DC
    A, B, D, C = (F(0), F(0)), (F(1), F(0)), (F(slant), F(1)), (F(slant) + r, F(1))
    k = top / pieces(A, B, C, D)["ABE"]
    return pieces(A, B, (C[0], k), (D[0], k)), (A, B, (C[0], k), (D[0], k))


for sl in (F(-1, 4), F(-2), F(3, 5)):
    p, (A, B, C, D) = solve(8, 12, sl)
    assert (p["ABE"], p["ADE"], p["BCE"], p["CDE"], p["all"]) == (8, 12, 12, 18, 50) and CH[Q["correct_index"]] == 50
    assert area(A, B, D) == area(A, B, C) == 20 and area(B, C, D) == 30 and C[0] - D[0] == F(3, 2)
    assert (D[0] - p["E"][0]) == F(3, 2) * (p["E"][0] - B[0])     # ED = 3/2 BE
    v, _ = solve(5, 10, sl)
    assert (v["ABE"], v["ADE"], v["BCE"], v["CDE"], v["all"]) == (5, 10, 10, 20, 45)
# the ratio DC : AB is forced: any other ratio breaks one of the two given areas
for n in range(1, 60):
    r = F(n, 10)
    q = pieces((0, 0), (1, 0), (r, 1), (0, 1))
    assert (q["ADE"] / q["ABE"] == F(12, 8)) == (r == F(3, 2))

# traps
assert 8 + 12 + 12 == 32 == CH[0]
assert 12 * F(2, 3) == 8 and 8 + 12 + 12 + 8 == 40 == CH[1]
assert CH[3] - 32 == 24 == 2 * 12 and CH[4] - 32 == 28 > 24 and (CH[3], CH[4]) == (56, 60)

# brief coordinates (px, y down): D(140,780) C(860,780)
D, C = (140, 780), (860, 780)
t = pieces((200, 230), (680, 230), C, D)
assert t["E"] == (464, 450) and t["all"] / t["ABE"] == F(50, 8) and t["ADE"] / t["ABE"] == F(12, 8)
o = pieces((240, 230), (580, 230), C, D)
assert [round(float(x), 1) for x in o["E"]] == [438.9, 406.4]
assert near(8 * o["all"] / o["ABE"]) == 60 and near(12 * o["all"] / o["ADE"]) == 56
v = pieces((260, 230), (620, 230), C, D)
assert v["all"] / v["ABE"] == 9 and [round(float(x), 1) for x in v["E"]] == [460.0, 413.3]
w = pieces((200, 230), (710, 230), C, D)
assert [round(float(x), 1) for x in w["E"]] == [473.7, 458.0]
assert 5 * w["all"] / w["ABE"] < 30 and 10 * w["all"] / w["ADE"] < 42
print("ok: 50 (C), variant 45")
