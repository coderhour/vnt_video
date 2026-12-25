import json, os
from itertools import combinations
from sympy import sqrt, Rational as F, simplify, expand, Matrix, cos, sin, pi, symbols, solve
BANK = "/home/brad/code/vnt/priv/quiz_banks/%s.json"
def bank(name, qid):
    def walk(o):
        if isinstance(o, dict):
            if o.get("id") == qid and "choices" in o: yield o
            for v in o.values(): yield from walk(v)
        elif isinstance(o, list):
            for v in o: yield from walk(v)
    return next(walk(json.load(open(BANK % name))))
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
SAID = " ".join(N["captions"].get(l, l) for s in N["scenes"] for l in s["lines"])
def said(*xs):
    for x in xs: assert x in SAID, x
def eq(a, b): assert simplify(expand(a - b)) == 0, (a, b)
def dist(p, q): return sqrt(sum((a - b) ** 2 for a, b in zip(p, q)))
def nearest(x, vals): return min(range(len(vals)), key=lambda i: abs(float(vals[i]) - float(x)))
q = bank("amc_practice_amc8_geometry_template", "c1-529")
CH = [1+sqrt(3), 2+sqrt(2), 2+sqrt(3), sqrt(2)+sqrt(6), 2+2*sqrt(3)]
assert q["choices"] == [r"\(1+\sqrt{3}\)", r"\(2+\sqrt{2}\)", r"\(2+\sqrt{3}\)", r"\(\sqrt{2}+\sqrt{6}\)", r"\(2+2\sqrt{3}\)"]
A, B, C, D, O = (-1, -1), (1, -1), (1, 1), (-1, 1), (0, 0)
h = sqrt(2**2 - 1**2); eq(h, sqrt(3))
P, Q = (0, -1 - h), (1 + h, 0)
for t, a, b in ((P, A, B), (Q, B, C)): eq(dist(t, a), 2); eq(dist(t, b), 2)
assert P[0] == O[0] and Q[1] == O[1]  # straight below / straight right of the center
eq(dist(O, P), 1+sqrt(3)); eq(dist(O, Q), 1+sqrt(3))
eq(dist(P, Q)**2, CH[3]**2); assert q["correct_index"] == 3
assert [abs(float(dist(P, Q) - c)) < 1e-12 for c in CH] == [False, False, False, True, False]
eq(sqrt(2)*(1+sqrt(3)), CH[3])
# solution 2: angle PBQ = 150, so 30 outside; foot F of the drop from Q onto line PB
assert 360 - 90 - 60 - 60 == 150 and 180 - 150 == 30
u = Matrix([P[0]-B[0], P[1]-B[1]]); v = Matrix([Q[0]-B[0], Q[1]-B[1]])
eq(u.dot(v)/4, cos(5*pi/6)); said(f"angle PBQ is {360-90-60-60}°", f"so {180-150}° are left")
stretch = -u.dot(v)/2; drop2 = 4 - stretch**2
eq(stretch, sqrt(3)); eq(drop2, 1)
eq((2+stretch)**2, 4 + 4*sqrt(3) + 3); eq((2+stretch)**2 + drop2, 8 + 4*sqrt(3)); eq(CH[3]**2, 2 + 6 + 2*sqrt(12)); eq(sqrt(12), 2*sqrt(3))
eq(CH[3]**2, 8 + 4*sqrt(3))
# traps
eq(dist(O, P), CH[0]); eq(dist(O, P) + dist(O, Q), CH[4]); eq(1 - P[1], CH[2]); eq(sqrt(2)*(1+sqrt(2)), CH[1])
# variant
H = sqrt(13**2 - 5**2); assert H == 12 and 13**2 - 5**2 == 169 - 25 == 144
g = 5 + H; assert g == 17; eq(dist((0, -g), (g, 0)), 17*sqrt(2))
said("It's √2 + √6.", "8 + 4√3", "That's choice D", "It's 17√2.")
# figure before the pause: tips drawn 1.45 out (true: 1.73) on a side of 2
assert nearest(sqrt(2)*(1 + F(145, 100)), CH) == 1
print("ok")
