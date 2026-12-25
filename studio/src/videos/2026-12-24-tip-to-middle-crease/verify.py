"""amc_practice_amc8_geometry_template:c1-518: equilateral triangle, side 12, A folded onto the midpoint of BC; crease length."""
import math
from fractions import Fraction as Fr
CHOICES = [3, 4, 6, 8, 12]; CORRECT = 2
def fold(s):
    """Crease = perpendicular bisector of AM, cut by AB and AC (coordinates; no midpoint fact used)."""
    A, B, C = (s/2, s*math.sqrt(3)/2), (0., 0.), (float(s), 0.); M = (s/2, 0.)
    f = lambda X: math.dist(X, A) - math.dist(X, M)                   # 0 exactly on the crease
    def hit(S):
        lo, hi = 0., 1.
        for _ in range(60):
            t = (lo+hi)/2; X = (A[0]+t*(S[0]-A[0]), A[1]+t*(S[1]-A[1]))
            lo, hi = (t, hi) if f(X) < 0 else (lo, t)
        return X
    P, Q = hit(B), hit(C); assert f(B) > 0 and f(C) > 0               # so the crease does not reach BC
    d = lambda X, Y: round(math.dist(X, Y), 9)
    # the flap P M Q stays inside P B C Q: M is on BC, P and Q are its own corners
    return dict(PQ=d(P,Q), PB=d(P,B), QC=d(Q,C), BC=d(B,C), AP=d(A,P), PM=d(P,M), BM=d(B,M))
q, v = fold(12), fold(20)
ANSWER, VANSWER = q["PQ"], v["PQ"] + v["PB"] + v["QC"] + v["BC"]
assert ANSWER == CHOICES[CORRECT] == 6 and VANSWER == 50 and VANSWER not in CHOICES
assert q["AP"] == q["PB"] == q["PM"] == q["BM"] == 6                  # four equal small equilateral triangles
wide = lambda part: part*12                                           # width of the triangle a given part of the way down
assert wide(Fr(1, 2)) == ANSWER and wide(Fr(2, 3)) == CHOICES[3] and wide(Fr(1, 3)) == CHOICES[1] and Fr(12, 2)/2 == CHOICES[0]
NUM = {
 "question:1": [12], "question:4": CHOICES, "sol1b:4": [12], "sol1b:5": [ANSWER], "sol2:0": [3], "sol2:1": [2, q["AP"], 60, q["PQ"]], "sol2:2": [4], "sol2:4": [ANSWER],
 "sol2:5": [2], "traps:0": [12], "traps:1": [8, Fr(2, 3), Fr(2, 3), 12, wide(Fr(2, 3))], "traps:2": [4, Fr(1, 3)], "traps:3": [3, 12],
 "variant:0": [20], "variant:1": [4], "variant-answer:0": [20, v["PQ"]], "variant-answer:1": [v["PB"]], "variant-answer:2": [v["BC"]],
 "variant-answer:3": [4, v["PQ"], v["PB"], v["QC"], v["BC"]], "variant-answer:4": [VANSWER]}
REVEAL, VREVEAL, CHOICE_LINE = ("sol1b", 5), ("variant-answer", 4), ("question", 4)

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
