"""Checks every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
QID = "c5-123"


def total(p, a, b):
    return sum(abs(p[i] - a[i]) + abs(p[i] - b[i]) for i in (0, 1))


def shoelace(v):
    return abs(sum(v[i][0] * v[(i + 1) % len(v)][1] - v[(i + 1) % len(v)][0] * v[i][1] for i in range(len(v)))) / F(2)


def exact_area(a, b, limit):
    """Independent of the pieces: integrate the slice width over y. The width is linear between integer y."""
    def width(y):
        spare = limit - abs(y - a[1]) - abs(y - b[1]) - (b[0] - a[0])  # what is left after the needed across part
        return b[0] - a[0] + spare if spare >= 0 else None  # None = no point at this height
    w = [width(y) for y in range(-30, 31)]
    return sum(F(p + q, 2) for p, q in zip(w, w[1:]) if None not in (p, q))


def grid_area(a, b, limit, n=20):
    """Brute force: midpoints of 1/n cells (each boundary cell on a slanted edge is counted half)."""
    s = F(0)
    for i in range(-10 * n, 15 * n):
        for j in range(-10 * n, 15 * n):
            t = total((F(2 * i + 1, 2 * n), F(2 * j + 1, 2 * n)), a, b)
            s += 1 if t < limit else F(1, 2) if t == limit else 0
    return s / n**2


# main question
A, B = (0, 0), (4, 2)
octagon = [(0, -2), (4, -2), (6, 0), (6, 2), (4, 4), (0, 4), (-2, 2), (-2, 0)]
assert all(total(p, A, B) == 10 for p in octagon)
assert shoelace(octagon) == exact_area(A, B, 10) == grid_area(A, B, 10) == 40
q = F(1, 4)
assert all(total((i * q, j * q), A, B) == 6 for i in range(17) for j in range(9))  # constant inside
assert total((5, 1), A, B) == 8 and (5 + 1, 1 + 1) == (6, 2)  # the example point: 6 from A, 2 from B
assert total((F(9, 2), 1), A, B) == 7  # half a step costs 1
assert [total(p, A, B) for p in [(6, 2), (5, 3), (4, 4)]] == [10] * 3
assert 4 * 2 + 2 * 4 * 2 + 2 * 2 * 2 == 32 and 32 + 4 * 2 == 40
assert 8 * 6 - 4 * 2 == 40
assert total((6, 4), A, B) == 14 == 10 + 4  # box corner
# wrong choices
assert 8 + 16 == 24 and 8 + 16 + 8 == 32 and 32 + 4 * 4 == 48 == 8 * 6
diamond = [(7, 1), (2, 6), (-3, 1), (2, -4)]
assert shoelace(diamond) == 50 and total((7, 1), A, B) == 8 + 4 == 12
assert all(total(p, A, B) > 10 for p in diamond)

# variant
VA, VB = (1, 1), (4, 3)
voct = [(1, -2), (4, -2), (7, 1), (7, 3), (4, 6), (1, 6), (-2, 3), (-2, 1)]
assert all(total(p, VA, VB) == 11 for p in voct) and total((2, 2), VA, VB) == 5
assert shoelace(voct) == exact_area(VA, VB, 11) == grid_area(VA, VB, 11) == 54
assert 2 * 9 + 2 * 6 == 30 and 4 * F(9, 2) == 18 and 6 + 30 + 18 == 54 == 9 * 8 - 18

# screen frames in brief.md: (origin, unit, plane x range, plane y range)
for (ox, oy), u, xs, ys in [((380, 560), 90, (-3, 7), (-3, 5)), ((380, 520), 66, (-3, 7), (-4, 6)), ((340, 640), 80, (-3, 8), (-2, 6))]:
    assert ox + u * xs[0] >= 60 and ox + u * xs[1] <= 1020 and oy - u * ys[1] >= 110 and oy - u * ys[0] <= 850

# the bank's answer
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == QID:
                return o
            o = list(o.values())
        return next((r for v in o if isinstance(v, (dict, list)) and (r := find(v))), None)
    bq = find(json.loads(bank.read_text()))
    assert "40" in bq["choices"][bq["correct_index"]]

# script shape
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 100 for l in lines), [l for l in lines if len(n["captions"].get(l, l)) > 100]
print("ok:", len(lines), "lines; answer 40, variant 54")
