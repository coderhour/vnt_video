"""Checks every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
A, B, C, D, M = (0, 0), (4, 0), (4, 4), (0, 4), (2, 4)
SQ = [A, B, C, D]


def d2(p, q):
    return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2


def closer(poly, a, b):
    """Exact clip: the part of poly at least as close to a as to b."""
    g = lambda p: F(d2(p, b) - d2(p, a))
    out = []
    for p, q in zip(poly, poly[1:] + poly[:1]):
        if g(p) >= 0:
            out.append(p)
        if g(p) * g(q) < 0:
            t = g(p) / (g(p) - g(q))
            out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
    return out


def area(poly):
    return abs(sum(F(p[0]) * q[1] - F(q[0]) * p[1] for p, q in zip(poly, poly[1:] + poly[:1]))) / 2


def share(me, *rivals):
    poly = SQ
    for r in rivals:
        poly = closer(poly, me, r)
    return poly, area(poly) / 16


def grid(me, *rivals, n=800):  # independent check: cell centers, no clipping
    hit = 0
    for i in range(n):
        for j in range(n):
            p = (4 * (i + .5) / n, 4 * (j + .5) / n)
            hit += all(d2(p, me) < d2(p, r) for r in rivals)
    return hit / n / n


# Bank answer
poly, p = share(A, B, M)
assert p == F(1, 4) and abs(grid(A, B, M) - .25) < .003
assert set(poly) == {(0, 0), (2, 0), (2, F(3, 2)), (0, F(5, 2))}
CH = [F(3, 16), F(1, 4), F(5, 16), F(1, 3), F(3, 8)]


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-926":
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((x for x in map(find, o) if x), None)


if BANK.exists():
    q = find(json.loads(BANK.read_text()))
    assert q["correct_index"] == 1
    assert q["choices"] == [rf"\(\frac{{{c.numerator}}}{{{c.denominator}}}\)" for c in CH]

# Solution 1: crease through (1, 2), direction (2, -1) at a right angle to (1, 2)
crease = lambda x: 2 - F(x - 1, 2)
assert 1 * 2 + 2 * -1 == 0
for x in range(5):
    assert d2((x, crease(x)), A) == d2((x, crease(x)), M)
assert (crease(0), crease(2), crease(4)) == (F(5, 2), F(3, 2), F(1, 2))
assert d2((0, F(5, 2)), M) == 2 ** 2 + F(3, 2) ** 2 == F(5, 2) ** 2
assert (F(5, 2) + F(3, 2)) / 2 == 2 and area(poly) == 4

# Solution 2: a half turn about (1, 2) keeps the left half and swaps A and M (and the two pieces)
turn = lambda p: (2 - p[0], 4 - p[1])
left = closer(SQ, A, B)
assert set(left) == {(0, 0), (2, 0), (2, 4), (0, 4)} == {turn(p) for p in left}
assert turn(A) == M and {turn(p) for p in poly} == set(closer(left, M, A))

# Traps
assert share(A, M)[1] == F(3, 8) and area(share(A, M)[0]) == 6
assert share(B, A, M)[1] == F(1, 4) and share(M, A, B)[1] == F(1, 2)
assert 2 * F(5, 2) / 16 == F(5, 16) and 2 * F(3, 2) / 16 == F(3, 16)

# Variant: Cal at C
vp, v = share(A, B, C)
assert set(vp) == {(0, 0), (2, 0), (2, 2), (0, 4)}
assert area(vp) == 6 and v == F(3, 8) and abs(grid(A, B, C) - .375) < .003
assert all(d2((x, 4 - x), A) == d2((x, 4 - x), C) for x in range(5)) and C not in left

# Script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines) and len(set(lines)) == len(lines)
assert max(len(n["captions"].get(l, l)) for l in lines) <= 112
print("all checks pass,", len(lines), "lines")
