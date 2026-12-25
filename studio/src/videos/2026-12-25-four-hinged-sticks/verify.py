"""Checks every number in the script of this video. Run from anywhere: python3 verify.py"""
import json
import math
from math import cos, dist, radians, sin
from pathlib import Path

HERE = Path(__file__).resolve().parent
QID = "amc_practice_amc10_mixed_template:c2-012"


def near(a, b):
    return abs(a - b) < 1e-6


def blind(sides):
    """AC, BD of the convex cyclic quadrilateral, from its radius only (no right angle or Ptolemy used)."""
    lo, hi = max(sides) / 2, sum(sides)
    long = max(sides)
    arcs = lambda r: [2 * math.asin(min(1, s / (2 * r))) for s in sides]
    # center inside: arcs add to 2 pi; center outside: the longest side's arc equals the other three
    inside = sum(arcs(lo)) >= 2 * math.pi
    f = (lambda r: sum(arcs(r)) - 2 * math.pi) if inside else (lambda r: 2 * arcs(r)[sides.index(long)] - sum(arcs(r)))
    for _ in range(200):
        mid = (lo + hi) / 2
        if f(mid) > 0:
            lo = mid
        else:
            hi = mid
    a = arcs(lo)
    if not inside:
        a[sides.index(long)] = 2 * math.pi - a[sides.index(long)]
    pts, t = [], 0
    for x in a:
        pts.append((lo * cos(t), lo * sin(t)))
        t += x
    assert all(near(dist(pts[i], pts[(i + 1) % 4]), sides[i]) for i in range(4))
    return dist(pts[0], pts[2]), dist(pts[1], pts[3])


ac, bd = blind([25, 60, 63, 16])
assert near(ac, 65) and near(bd, 39)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")
if bank.exists():
    def walk(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-012":
                yield o
            for v in o.values():
                yield from walk(v)
        elif isinstance(o, list):
            for v in o:
                yield from walk(v)
    q = next(walk(json.loads(bank.read_text())))
    assert q["choices"][q["correct_index"]] == r"\(39\)"

# key step: equal square sums; the seesaw has its only balance at 90 degrees
assert 25**2 + 60**2 == 63**2 + 16**2 == 4225 == 65**2
acB = lambda b: math.sqrt(25**2 + 60**2 - 2 * 25 * 60 * cos(radians(b)))
acD = lambda d: math.sqrt(63**2 + 16**2 - 2 * 63 * 16 * cos(radians(d)))
for b in range(1, 180):
    if b < 90:
        assert acB(b) < 65 < acD(180 - b)
    if b > 90:
        assert acB(b) > 65 > acD(180 - b)
print("seesaw frame B=70, D=110:", round(acB(70), 2), round(acD(110), 2))

# solution 1: the box (y up)
P = dict(D=(0, 0), A=(16, 0), F=(36, 0), B=(36, 15), G=(36, 63), C=(0, 63))
A, B, C, D, F, G = (P[k] for k in "ABCDFG")
O, R = (8, 31.5), 32.5
assert [dist(A, B), dist(B, C), dist(C, D), dist(D, A), dist(A, C), dist(B, D)] == [25, 60, 63, 16, 65, 39]
assert all(near(dist(O, X), R) for X in (A, B, C, D))
x, y = 4, 3
assert (dist(A, F), dist(B, G), dist(F, B), dist(G, C)) == (5 * x, 12 * x, 5 * y, 12 * y) == (20, 48, 15, 36)
assert 25 * 12 == 60 * 5
assert 16 + 5 * x == 12 * y and 5 * y + 12 * x == 63
assert 80 + 25 * x == 60 * y and 60 * y + 144 * x == 756 and 80 + 169 * x == 756 and 169 * x == 676 and 12 * y == 16 + 20
assert 36**2 == 1296 and 15**2 == 225 and 1296 + 225 == 1521 == 39**2

# solution 2
assert 25 * 63 == 1575 and 60 * 16 == 960 and 1575 + 960 == 2535 == 65 * 39

# traps
assert 36 + 16 == 52 and 63 - 25 == 38 and 38**2 == 1444 and 25 + 16 == 41
assert 39 < 41 < 52 < 65

# variant: the diameter is now BD, and AC is asked
V = dict(A=(0, 0), B=(7, 0), C=(16, 12), D=(0, 24))
ac, bd = blind([7, 15, 20, 24])
assert near(ac, 20) and near(bd, 25)
assert [dist(V[a], V[b]) for a, b in ("AB", "BC", "CD", "DA", "AC", "BD")] == [7, 15, 20, 24, 20, 25]
assert 7**2 + 24**2 == 15**2 + 20**2 == 625 and 7**2 + 15**2 == 274 and 20**2 + 24**2 == 976
assert 7 * 20 + 15 * 24 == 140 + 360 == 500 == 25 * 20
OV = (3.5, 12)
assert all(near(dist(OV, X), 12.5) for X in V.values())

# script + meta
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
m = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert m["question_id"] == QID and len(m["title"]) <= 60 and "0:00 The question" in m["description"]
assert "39" not in m["title"] + m["description"]

# pixels (screen y down)
box = {k: (400 + 9.5 * u, 770 - 9.5 * v) for k, (u, v) in P.items()}
print("upright view", box, "O", (400 + 9.5 * O[0], 770 - 9.5 * O[1]), "r", 9.5 * R)
T = radians(35)  # tilted view: the upright view turned 35 degrees counterclockwise on screen about O
tilt = {}
for k in "ABCD":
    u, v = P[k][0] - O[0], P[k][1] - O[1]
    tilt[k] = (round(476 + 9.5 * (u * cos(T) - v * sin(T)), 1), round(470.75 - 9.5 * (u * sin(T) + v * cos(T)), 1))
print("tilted view", tilt)
var = {k: (290 + 24 * u, 758 - 24 * v) for k, (u, v) in V.items()}
print("variant view", var, "O", (374, 470), "r", 300)
for view in (box, tilt, var):
    assert all(80 <= u <= 900 and 150 <= v <= 800 for u, v in view.values())
print("all checks pass:", len(lines), "lines")
