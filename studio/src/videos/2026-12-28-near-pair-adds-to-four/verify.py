"""Checks for amc_practice_amc10_geometry_template:c1-672 (square on a circle, P on short arc AB, PA + PB = 4, PC + PD = ?)."""
import json, math
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[3]
r2 = math.sqrt(2)
d = math.dist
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
ANS = 4 + 4 * r2

# Brute force: every P on the open short arc AB, scaled so PA + PB = 4.
for i in range(1, 900):
    P = pt(135 - i / 10)
    a, b, c, e = (d(P, X) for X in (A, B, C, D))
    assert near(4 / (a + b) * (c + e), ANS)
    assert max(a, b) < min(c, e)                        # PA, PB are the two short ones
    assert near(e, b + r2 * a) and near(c, a + r2 * b)  # the two rules
    # Solution 1: quarter turn around A, D -> B, P -> Q; B, P, Q straight in that order
    Q = turn(P, A, 90)
    assert d(turn(D, A, 90), B) < 1e-9
    assert near(d(B, Q), e) and near(d(P, Q), r2 * a) and near(d(B, P) + d(P, Q), d(B, Q))
    assert near(angle(A, D, P), angle(A, B, P)) and near(angle(A, D, P), i / 20)  # half of arc AP
    # twin: quarter turn the other way around B, C -> A, P -> Q2; A, P, Q2 straight
    Q2 = turn(P, B, -90)
    assert d(turn(C, B, -90), A) < 1e-9
    assert near(d(A, Q2), c) and near(d(P, Q2), r2 * b) and near(d(A, P) + d(P, Q2), d(A, Q2))
    # Solution 2: Ptolemy on APBD and APBC
    assert near(d(P, D) * d(A, B), d(P, B) * d(D, A) + d(A, P) * d(B, D))
    assert near(d(P, C) * d(A, B), d(A, P) * d(B, C) + d(P, B) * d(C, A))

assert ANS > 8 and 4 * r2 > 4                             # the opening guess
# quick check, P at A: PA = 0, side = PB = 4
k = 4 / d(A, B)
assert near(k * d(A, D), 4) and near(k * d(A, C), 4 * r2) and near(k * (d(A, D) + d(A, C)), ANS)

# Bank
bank = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json"))
def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-672":
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)
q = find(bank)
assert q["correct_index"] == 1 and q["choices"] == [
    rf"\({x}\)" for x in (r"2 + 2\sqrt{2}", r"4 + 4\sqrt{2}", r"6 + 4\sqrt{2}", r"8 + 4\sqrt{2}", r"8 + 8\sqrt{2}")]
choices = [2 + 2 * r2, ANS, 6 + 4 * r2, 8 + 4 * r2, 8 + 8 * r2]

# Traps
M = pt(90)  # P in the middle
a, b, c, e = (4 / (d(M, A) + d(M, B)) * d(M, X) for X in (A, B, C, D))
assert near(a, 2) and near(b, 2) and near(c, e)
assert near(c, choices[0]) and near(2 * choices[0], ANS)  # A: one long length
assert near(c + e + a, choices[2])                        # C: both long and one short
assert near(4 + ANS, choices[3])                          # D: all four (any P)
assert near((1 + r2) * (4 + 4), choices[4])               # E: PA = PB = 4

# Variant: PC = 13, PB = 4 root 2 -> PA = 5 (PD = 9 root 2)
assert near(13 - r2 * 4 * r2, 5)
Rv = math.sqrt(5 ** 2 + 13 ** 2) / 2                      # AC is a diameter
th = 135 - 2 * math.degrees(math.asin(5 / (2 * Rv)))
Pv = pt(th, Rv)
assert 45 < th < 135
for t, v in ((135, 5), (45, 4 * r2), (315, 13), (225, 9 * r2)):
    assert near(d(Pv, pt(t, Rv)), v)

# Figure numbers for the brief
P = pt(100)
fig = {"A": A, "B": B, "C": C, "D": D, "P": P, "Q": turn(P, A, 90), "Q2": turn(P, B, -90)}
Pu = pt(th)
fig |= {"Pv": Pu, "Q2v": turn(Pu, B, -90)}
for k, (x, y) in fig.items():
    sx, sy = 450 + 240 * x, 560 - 240 * y
    assert 100 < sx < 930 and 110 < sy < 810, k
    print(f"{k:3} unit ({x:.4f}, {y:.4f})  turn view ({sx:.0f}, {sy:.0f})")
low = lambda p, c, s: min(560 - 240 * turn(p, c, s * t)[1] for t in range(91))
print("variant P angle %.3f; highest point during turns: %.0f %.0f %.0f" % (th, low(P, A, 1), low(P, B, -1), low(Pu, B, -1)))

# Script contract
n = json.load(open(HERE / "narration.json"))
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and max(map(len, lines)) <= 95, max(lines, key=len)
assert sum("Vantee" in l for l in lines) == 1 and "Hi, I'm Vantee." in lines
assert all(s["hold"] == 5 for s in n["scenes"] if s.get("kind") == "pause")
m = json.load(open(REPO / "videos" / HERE.name / "meta.json"))
assert len(m["title"]) <= 60 and ("\nCHAPTERS\n" in m["description"] or "\n0:00 The question" in m["description"])
print(len(lines), "lines; answer 4 + 4√2 (B); variant 5. all ok")
