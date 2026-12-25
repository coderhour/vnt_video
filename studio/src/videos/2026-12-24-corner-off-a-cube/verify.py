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
q = bank("amc_practice_amc8_geometry_template", "c1-530")
CH = [9*sqrt(3), 18*sqrt(2), 18*sqrt(3), 36*sqrt(3), 72*sqrt(3)]
assert q["choices"] == [r"\(9\sqrt{3}\)", r"\(18\sqrt{2}\)", r"\(18\sqrt{3}\)", r"\(36\sqrt{3}\)", r"\(72\sqrt{3}\)"]
def area(p, q_, r):
    c = (Matrix(q_) - Matrix(p)).cross(Matrix(r) - Matrix(p)); return sqrt(c.dot(c))/2
# O's neighbours, found by distance among the 8 corners
corners = [(x, y, z) for x in (0, 6) for y in (0, 6) for z in (0, 6)]
O = (0, 0, 0); R, Q, P = nb = [c for c in corners if dist(c, O) == 6]; assert len(nb) == 3
eq(area(P, Q, R), CH[2]); assert q["correct_index"] == 2
for a, b in combinations(nb, 2): assert dist(a, b)**2 == 72 == 36 + 36
assert F(72, 4) == 18
# solution 2
M = tuple(F(a+b, 2) for a, b in zip(P, Q))
eq(dist(P, Q), 6*sqrt(2)); eq(dist(O, M), 3*sqrt(2)); assert dist(R, M)**2 == 54 == 36 + 18 == 9*6; eq(dist(R, M), 3*sqrt(6))
assert (Matrix(R)-Matrix(O)).dot(Matrix(M)-Matrix(O)) == 0 and (Matrix(R)-Matrix(M)).dot(Matrix(P)-Matrix(Q)) == 0
eq(3*sqrt(2)*3*sqrt(6), 9*sqrt(12)); eq(9*sqrt(12), 18*sqrt(3))
# traps
eq(sqrt(3)/4*6**2, CH[0]); eq(F(1, 2)*6*sqrt(2)*6, CH[1]); eq(sqrt(3)/2*72, CH[3]); eq(sqrt(3)*72, CH[4])
# variant: edge 10, points 4 along the edges from O
v = [(4, 0, 0), (0, 4, 0), (0, 0, 4)]
for a, b in combinations(v, 2): assert dist(a, b)**2 == 32 == 16 + 16
eq(area(*v), 8*sqrt(3)); assert F(32, 4) == 8
said("It's 18√3.", "9√12", "That's choice C", "It's 8√3.")
print("ok")
