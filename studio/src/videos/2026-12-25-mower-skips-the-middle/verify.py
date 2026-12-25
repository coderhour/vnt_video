"""Checks for 2026-12-25-mower-skips-the-middle. Run from anywhere."""
import json
from fractions import Fraction as F
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def clip(poly, a, b, c):
    """Part of a convex polygon with a*x + b*y <= c (exact)."""
    out = []
    for p, q in zip(poly, poly[1:] + poly[:1]):
        fp, fq = a * p[0] + b * p[1] - c, a * q[0] + b * q[1] - c
        if fp <= 0:
            out.append(p)
        if fp * fq < 0:
            t = fp / (fp - fq)
            out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
    return out


def area(p):
    return abs(sum(a[0] * b[1] - a[1] * b[0] for a, b in zip(p, p[1:] + p[:1]))) / 2 if len(p) > 2 else F(0)


def region(r, k, sign, signed=False):
    """Area of |x|+|y| <= r, |x|+|y| <= k|x + sign*y| per quadrant (exact). signed: drop the absolute value."""
    res = {}
    for sx, sy in product((1, -1), repeat=2):
        tri = [(F(0), F(0)), (F(sx * r), F(0)), (F(0), F(sy * r))]
        tot = F(0)
        for s in (1, -1):  # s = sign of x + sign*y
            half = clip(tri, -s, -s * sign, 0)
            m = k if signed else k * s
            tot += area(clip(half, sx - m, sy - m * sign, 0))
        res[(sx, sy)] = tot
    return res


def grid(r, k, sign, n=900):
    """Independent check: count midpoints of small cells."""
    h = 2 * r / n
    c = 0
    for i in range(n):
        x = -r + (i + .5) * h
        for j in range(n):
            y = -r + (j + .5) * h
            s = abs(x) + abs(y)
            c += s <= r and s <= k * abs(x + sign * y)
    return c * h * h


# main question
m = region(6, 2, -1)
assert m == {(1, 1): 9, (-1, -1): 9, (1, -1): 18, (-1, 1): 18}, m
assert sum(m.values()) == 54
assert abs(grid(6, 2, -1) - 54) < .3
# wedge corners: x = 3y and y = 3x meet x + y = 6
for x, y in [(F(9, 2), F(3, 2)), (F(3, 2), F(9, 2))]:
    assert x + y == 6 == 2 * abs(x - y) and max(x, y) == 3 * min(x, y)
assert area([(F(0), F(0)), (F(9, 2), F(3, 2)), (F(3, 2), F(9, 2))]) == 9
# sample points used in the script
assert abs(-2) + abs(3) == 5 == abs(-2 - 3)
# opposite signs: |x - y| = |x| + |y|; scaling keeps the rule's truth
rule = lambda x, y: abs(x) + abs(y) <= 2 * abs(x - y)
for x, y in product(range(-12, 13), repeat=2):
    if x * y <= 0:
        assert abs(x - y) == abs(x) + abs(y) and rule(x, y)
    assert rule(x, y) == rule(2 * x, 2 * y) == rule(-x, -y) == rule(y, x)
    if x > 0 and y > 0 and x >= y:
        assert rule(x, y) == (3 * y <= x)
    if x < y:
        assert not abs(x) + abs(y) <= 2 * (x - y)  # dropped absolute value kills everything above y = x

# traps
assert 72 - 54 == 18                                          # A
assert sum(region(6, 2, -1, signed=True).values()) == 27      # B
assert 72 - 2 * 18 == 36                                      # C
assert 72 - F(72, 3) == 48                                    # D

# variant: |x|+|y| <= 8 and |x|+|y| <= 4|x + y|
v = region(8, 4, 1)
assert v == {(1, 1): 32, (-1, -1): 32, (1, -1): 24, (-1, 1): 24}, v
assert sum(v.values()) == 112
assert abs(grid(8, 4, 1) - 112) < .5
for x, y in [(-3, 5), (-5, 3), (3, -5), (5, -3)]:
    assert abs(x) + abs(y) == 8 == 4 * abs(x + y)

# bank
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-621" and "prompt" in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            if (r := find(x)):
                return r


if bank.exists():
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(54\)"

# narration and meta
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 115, (len(lines), max(lines, key=len))
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "0:00 The question" in meta["description"] and meta["mp4"] == "pending"
print("all checks pass;", len(lines), "lines; title", len(meta["title"]), "chars")
