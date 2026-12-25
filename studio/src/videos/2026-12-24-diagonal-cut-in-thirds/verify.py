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
q = bank("amc_practice_amc8_geometry_template", "c1-522")
CH = [2*sqrt(2), 3*sqrt(2), 2*sqrt(5), 4*sqrt(2), 2*sqrt(10)]
assert q["choices"] == [r"\(2\sqrt{2}\)", r"\(3\sqrt{2}\)", r"\(2\sqrt{5}\)", r"\(4\sqrt{2}\)", r"\(2\sqrt{10}\)"]
def cut(s, n, k=1): return (s - F(s*k, n), F(s*k, n))  # k-th of n equal cuts, from B (s,0) toward D (0,s)
A, B, D = (0, 0), (6, 0), (0, 6)
P, Q, M = cut(6, 3), cut(6, 3, 2), (F(3), F(3))
assert P == (4, 2) and Q == (2, 4)
eq(dist(B, P), dist(P, Q)); eq(dist(P, Q), dist(Q, D)); assert dist(B, P) < dist(D, P)
eq(dist(A, P), CH[2]); assert q["correct_index"] == 2; assert dist(A, P)**2 == 20 == 4*5
# solution 2
eq(dist(B, D), 6*sqrt(2)); assert dist(B, D)**2 == 72 == 36*2
eq(dist(A, M), 3*sqrt(2)); eq(dist(B, M), 3*sqrt(2)); eq(dist(P, M), sqrt(2))
assert (P[0]-M[0])*(A[0]-M[0]) + (P[1]-M[1])*(A[1]-M[1]) == 0
assert dist(A, M)**2 == 18 and dist(P, M)**2 == 2
# traps
eq(dist(B, P), CH[0]); eq(dist(A, M), CH[1]); eq(dist(D, P), CH[3]); eq(sqrt(6**2 + P[1]**2), CH[4])
# recap: Q is just as far from A
eq(dist(A, Q), dist(A, P))
# variant
V = cut(12, 4); assert V == (9, 3); assert dist(A, V)**2 == 90 == 9*10; eq(dist(A, V), 3*sqrt(10))
said("(4, 2)", "It's 2√5.", "(9, 3)", "It's 3√10.", "That's choice C")
# figure before the pause: 6 wide, 5 tall. AP measured with the "6" (bottom side) must not land on the answer
drawn = sqrt(4**2 + (2*F(5, 6))**2)
assert nearest(drawn, CH) == 1 and nearest(drawn*F(6, 5), CH) != 2
print("ok")
