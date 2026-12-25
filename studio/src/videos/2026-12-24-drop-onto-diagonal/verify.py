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
q = bank("amc_practice_amc8_mock_test_template", "c2-929")
CH = [F(36, 10), F(48, 10), F(54, 10), F(64, 10), F(72, 10)]
assert q["choices"] == [rf"\({float(c)}\)" for c in CH]
def foot(w, h):  # A (0,0), B (w,0), C (w,h): AE, EC, BE for the foot E of the drop from B onto AC
    t = F(w*w, w*w + h*h); E = (t*w, t*h); A, B, C = (0, 0), (w, 0), (w, h)
    assert (E[0]-w)*w + E[1]*h == 0
    return dist(A, E), dist(E, C), dist(B, E), dist(A, C)
AE, EC, BE, AC = foot(8, 6)
assert AC == 10 and AE == CH[3] == F(8, 10)*8 and q["correct_index"] == 3
# solution 2
x = symbols("x")
eq((10-x)**2, 100 - 20*x + x**2); eq(36 - (10-x)**2, 20*x - 64 - x**2)
assert solve((64 - x**2) - (36 - (10-x)**2), x) == [F(64, 10)] and 64 + 64 == 128 and 20*AE == 128
assert 64 - AE**2 == BE**2 == 36 - EC**2
# recap: both pieces are copies of the whole triangle (short : middle : long = 6 : 8 : 10)
for t in ((BE, AE, 8), (EC, BE, 6)): assert [z*10/t[2] for z in t] == [6, 8, 10]
# traps
assert EC == CH[0] == F(6*6, 10) and BE == CH[1]
assert 10*AE == 64 and 10*CH[2] == 54 and 10*CH[4] == 72
# variant
a, c, b, d = foot(20, 15); assert d == 25 and d**2 == 625 == 400 + 225 and F(20, 25) == F(4, 5) and a == 16
said("6.4 it is.", "That's choice D", "Sixteen units long.", "gives 54", "gives 72")
# figure before the pause: 8 wide, 4.6 tall (right angle at E true); neither label works as a ruler
dr = foot(8, F(46, 10))[0]
assert nearest(dr, CH) == 4 and nearest(dr*6/F(46, 10), CH) == 4
print("ok")
