"""amc_practice_amc8_geometry_template:c1-092: equilateral ABC folded along PQ, A -> D on BC, angle BPD = 50; x = angle DQC."""
import math
CHOICES = [50, 60, 65, 70, 80]; CORRECT = 3
def ang(p, q, r):
    """angle pqr in degrees"""
    a = math.atan2(p[1]-q[1], p[0]-q[0]) - math.atan2(r[1]-q[1], r[0]-q[0])
    a = abs(math.degrees(a)) % 360
    return min(a, 360 - a)
def fold(bpd):
    """Build the fold by coordinates: slide D along BC until angle BPD is right (no angle chasing used)."""
    A, B, C = (.5, math.sqrt(3)/2), (0., 0.), (1., 0.)
    def at(d):
        D = (d, 0.); M = ((A[0]+d)/2, A[1]/2); u = (d-A[0], -A[1])   # crease: points X with (X-M).u = 0
        def hit(S):
            f = lambda X: (X[0]-M[0])*u[0] + (X[1]-M[1])*u[1]
            t = f(A)/(f(A)-f(S)); return (A[0]+t*(S[0]-A[0]), A[1]+t*(S[1]-A[1])), t
        P, tp = hit(B); Q, tq = hit(C); return D, P, Q, tp, tq
    sols = []; g = lambda d: ang(B, at(d)[1], at(d)[0]) - bpd
    for k in range(1, 2000):                                          # every D on BC
        lo, hi = k/2001, (k+1)/2001
        if g(lo)*g(hi) <= 0:
            for _ in range(60):
                mid = (lo+hi)/2
                if g(lo)*g(mid) <= 0: hi = mid
                else: lo = mid
            sols.append(lo)
    assert len(sols) == 1, sols                                       # exactly one landing spot
    D, P, Q, tp, tq = at(sols[0]); assert 0 < tp < 1 and 0 < tq < 1   # P on AB, Q on AC
    a = dict(BPD=ang(B,P,D), APD=ang(A,P,D), APQ=ang(A,P,Q), AQP=ang(A,Q,P), PQD=ang(P,Q,D), x=ang(D,Q,C), BDP=ang(B,D,P), PDQ=ang(P,D,Q), QDC=ang(Q,D,C), A=ang(P,A,Q))
    r = {k: round(v) for k, v in a.items()}; assert all(abs(a[k]-r[k]) < 1e-6 for k in a)
    return r, (A, B, C, D, P, Q)
q, _ = fold(50); v, _ = fold(42)
ANSWER, VANSWER = q["x"], v["x"]
assert ANSWER == CHOICES[CORRECT] == 70 and VANSWER == 78 and VANSWER not in CHOICES
assert q["APQ"] == CHOICES[2] and q["QDC"] == CHOICES[0] and q["PDQ"] == CHOICES[1]
eighty = 180 - 50 - 50; assert eighty == CHOICES[4]                   # 50 used at C as well as at D
assert sorted([q["BPD"], 60, q["BDP"]]) == sorted([q["QDC"], 60, q["x"]]) and sorted([42, 60, v["BDP"]]) == sorted([v["QDC"], 60, v["x"]])
NUM = {
 "question:1": [3], "question:3": [50], "question:4": CHOICES, "sol1:1": [180], "sol1:2": [q["BPD"], q["APD"]], "sol1:3": [q["APQ"]],
 "sol1b:1": [q["A"]], "sol1b:2": [180, q["A"], q["APQ"], q["AQP"]], "sol1b:3": [q["PQD"]], "sol1b:4": [180, q["AQP"], q["PQD"]], "sol1b:5": [q["x"]],
 "sol2:1": [60, q["BPD"], q["BDP"]], "sol2:2": [q["PDQ"]], "sol2:3": [180, q["BDP"], q["PDQ"], q["QDC"]], "sol2:4": [60, q["QDC"], q["x"]],
 "sol2:5": [2, 3] + sorted([q["BPD"], 60, q["BDP"]]), "traps:0": [q["QDC"]], "traps:1": [q["PDQ"]], "traps:2": [q["APQ"]], "traps:3": [eighty, 50, 2, 60],
 "variant:1": [42], "variant-answer:0": [180, 42, v["APD"]], "variant-answer:1": [v["APQ"], 180, 60, v["APQ"], v["AQP"]],
 "variant-answer:2": [v["PQD"], 180, 2, v["AQP"]], "variant-answer:3": [180 - 2*v["AQP"]], "variant-answer:4": [60, 42, v["BDP"]]}
REVEAL, VREVEAL, CHOICE_LINE = ("sol1b", 5), ("variant-answer", 3), ("question", 4)
# figure before the pause: a real fold, drawn with other angles, so a protractor on x does not give the answer
f, pts = fold(40)
assert f["x"] == 80 == CHOICES[4]
print("drawn figure (side 1, y up) A B C D P Q:", [tuple(round(c, 3) for c in p) for p in pts], f)

# --- every number in every caption is derived above (NUM: scene:line -> values, in spoken order) ---
import json, os, re, sys
from fractions import Fraction
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(here, "../../../../.claude/skills/math-explainer/scripts"))
import tts
n = json.load(open(os.path.join(here, "narration.json")))
order = [(s["id"], i, n["captions"].get(l) or tts.caption(l, True)) for s in n["scenes"] for i, l in enumerate(s["lines"])]
toks = lambda c: [Fraction(t) for t in re.findall(r"\d+/\d+|\d+", c)]
for sid, i, c in order:
    want = [Fraction(v) for v in NUM.pop(f"{sid}:{i}", [])]
    assert toks(c) == want, (sid, i, c, [str(w) for w in want])
assert not NUM, NUM
# --- the answer is not said before its reveal line (only the list of choices may contain it) ---
ids = [(s, i) for s, i, _ in order]
for start, reveal, value, skip in ((("intro", 0), REVEAL, ANSWER, CHOICE_LINE), (("variant", 0), VREVEAL, VANSWER, None)):
    a, b = ids.index(start), ids.index(reveal)
    assert toks(order[b][2]) == [value]
    for s, i, c in order[a:b]:
        assert (s, i) == skip or value not in toks(c), (s, i, c)
print("all checks pass; answer", ANSWER, "variant", VANSWER)
