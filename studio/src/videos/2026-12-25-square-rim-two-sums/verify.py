"""Checks for amc_practice_amc10_geometry_template:c1-621 (square on a circle, PA + PB = 12, PC + PD = ?)."""
import json, math, re
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[3]
r2 = math.sqrt(2)
near = lambda x, y: math.isclose(x, y, abs_tol=1e-9)
pt = lambda deg, R=1.0: (R * math.cos(math.radians(deg)), R * math.sin(math.radians(deg)))


def turn(p, c, deg):  # counterclockwise turn (y up) of p around c
    a = math.radians(deg)
    x, y = p[0] - c[0], p[1] - c[1]
    return (c[0] + x * math.cos(a) - y * math.sin(a), c[1] + x * math.sin(a) + y * math.cos(a))


def angle(p, v, q):
    a = math.atan2(p[1] - v[1], p[0] - v[0]) - math.atan2(q[1] - v[1], q[0] - v[0])
    return abs(math.degrees(math.atan2(math.sin(a), math.cos(a))))


A, B, C, D = pt(135), pt(45), pt(315), pt(225)
d = math.dist
ANS = 12 * r2 - 12

# Brute force: every P on the open arc CD, scaled so PA + PB = 12.
for i in range(1, 900):
    P = pt(225 + i / 10)
    a, b, c, e = (d(P, X) for X in (A, B, C, D))
    assert near(12 / (a + b) * (c + e), ANS)
    assert min(a, b) > max(c, e)                       # "the two long lengths"
    assert near(a, c + r2 * e) and near(b, e + r2 * c)  # the two rules
    # Solution 1: quarter turn around C, B -> D, P -> Q; D, P, Q straight in that order
    Q = turn(P, C, 90)
    assert d(turn(B, C, 90), D) < 1e-9
    assert near(d(D, Q), b) and near(d(P, Q), r2 * c) and near(d(D, P) + d(P, Q), d(D, Q))
    assert near(angle(C, B, P), angle(C, D, P)) and near(angle(C, B, P), (90 - i / 10) / 2)
    # twin: quarter turn the other way around D, A -> C, P -> Q2; C, P, Q2 straight
    Q2 = turn(P, D, -90)
    assert d(turn(A, D, -90), C) < 1e-9
    assert near(d(C, Q2), a) and near(d(P, Q2), r2 * e) and near(d(C, P) + d(P, Q2), d(C, Q2))
    # Solution 2: Ptolemy on ADPC and BCPD
    assert near(d(A, P) * d(D, C), d(A, D) * d(P, C) + d(D, P) * d(C, A))
    assert near(d(B, P) * d(C, D), d(B, C) * d(P, D) + d(C, P) * d(D, B))

assert near((1 + r2) * (r2 - 1), 1) and near(12 / (1 + r2), ANS)
# quick check, P at C: 0, side, side, diagonal
side = 12 / (1 + r2)
assert near(side + r2 * side, 12) and near(0 + side, ANS)

# Bank
bank = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json"))
def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-621":
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)
q = find(bank)
choices = [6 * r2 - 6, 12 - 6 * r2, ANS, 6, 6 * r2]
assert q["correct_index"] == 2 and q["choices"][2] == r"\(12\sqrt{2} - 12\)"

# Traps
P = pt(270)
assert near(12 / (d(P, A) + d(P, B)) * d(P, C), choices[0])  # A: P in the middle, one short length
assert near(choices[0], ANS / 2)
P = pt(255)
tot = sum(d(P, X) for X in (A, B, C, D))
assert near(12 / tot * (d(P, C) + d(P, D)), choices[1]) and near(12 / (2 + r2), choices[1])  # B: all four = 12
assert near(12 / 2, choices[3]) and near(12 / r2, choices[4])  # D, E

# Variant: PC = 3, PD = 4 root 2 -> PA = 11 (PB = 7 root 2)
Rv = math.sqrt(65 / 2)
th = 315 - 2 * math.degrees(math.asin(3 / (2 * Rv)))
Pv = pt(th, Rv)
AV, BV, CV, DV = (pt(t, Rv) for t in (135, 45, 315, 225))
assert 225 < th < 315
for X, v in ((CV, 3), (DV, 4 * r2), (AV, 11), (BV, 7 * r2)):
    assert near(d(Pv, X), v)

# Figure numbers for the brief
P = pt(255)
fig = {"A": A, "B": B, "C": C, "D": D, "P": P, "Q": turn(P, C, 90), "Q2": turn(P, D, -90)}
for k, (x, y) in fig.items():
    sx, sy = 430 + 240 * x, 360 - 240 * y
    assert 100 < sx < 930 and 110 < sy < 800
    print(f"{k:3} unit ({x:.4f}, {y:.4f})  turn view ({sx:.0f}, {sy:.0f})")
print(f"variant P angle {th:.3f}, unit ({Pv[0]/Rv:.4f}, {Pv[1]/Rv:.4f}), R {Rv:.4f}")

# Script contract
n = json.load(open(HERE / "narration.json"))
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 105, max(lines, key=len)
assert sum("Vantee" in l for l in lines) == 1 and "Hi, I'm Vantee." in lines
for s in n["scenes"]:
    if s.get("kind") == "pause":
        assert s["hold"] == 5
m = json.load(open(REPO / "videos" / HERE.name / "meta.json"))
assert len(m["title"]) <= 60 and "\n0:00 The question" in m["description"]
print(len(lines), "lines; answer 12√2 − 12 (C); variant 11. all ok")
P1 = tuple(x / Rv for x in turn(Pv, DV, -90))
assert math.dist(P1, (-0.9682, -1.6646)) < 1e-3, P1
