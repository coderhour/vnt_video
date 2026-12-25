"""amc_practice_amc8_geometry_template:c1-435: rectangle AB=16, AD=20, fold along AF, D -> E on BC; DF = ?"""
import math
from fractions import Fraction as Fr
CHOICES = [6, 8, 10, 12, 16]; CORRECT = 2
def fold(w, h):
    """A(0,0) B(w,0) C(w,h) D(0,h). E = (w,e) with AE = AD; F = (x,h) on CD with FD = FE."""
    e = next(k for k in range(h) if k*k + w*w == h*h); ec = h - e
    x = Fr(ec*ec + w*w, 2*w); assert 0 < x < w and (w-x)**2 + ec**2 == x**2
    # reflect D in line AF and check that it really is E
    t = Fr(h*h) / (x*x + h*h); assert (2*t*x, 2*t*h - h) == (w, e)
    return dict(BE=e, EC=ec, x=x, FC=w-x)
q, v = fold(16, 20), fold(9, 15)
ANSWER, VANSWER = q["x"], v["x"]
assert ANSWER == CHOICES[CORRECT] == 10 and VANSWER == 5 and VANSWER not in CHOICES
BE, EC, FC = q["BE"], q["EC"], q["FC"]
assert [FC, EC, BE, 16] == [CHOICES[0], CHOICES[1], CHOICES[3], CHOICES[4]]
# areas: ABE + ADF + AEF + ECF fill the sheet, for the real x; and the x coefficients
S, abe = 16*20, Fr(16*BE, 2); c0, c1 = Fr(EC*16, 2), Fr(EC, 2)        # ECF = c0 - c1 x
assert abe + 2*Fr(20, 2)*ANSWER + (c0 - c1*ANSWER) == S and abe + c0 == 160 and 20 - c1 == 16 and (S - 160)/16 == ANSWER
NUM = {
 "question:1": [16, 20], "question:4": CHOICES, "sol1:0": [20, 20], "sol1:1": [16, 20], "sol1:2": [2], "sol1:3": [20, 16, 20**2, 16**2],
 "sol1:4": [20**2 - 16**2, BE, BE], "sol1:5": [20, 20, BE, EC], "sol1b:0": [16], "sol1b:1": [EC, 16], "sol1b:2": [16, 16**2, 2*16], "sol1b:3": [2*16],
 "sol1b:4": [32, EC**2, 16**2, EC**2 + 16**2, 32], "sol1b:5": [Fr(EC**2 + 16**2, 32)], "sol2:0": [4], "sol2:1": [16, 20, S], "sol2:2": [16, BE, abe],
 "sol2:3": [20, Fr(20, 2), Fr(20, 2)], "sol2:4": [EC, 16, c0, c1], "sol2:5": [abe, c0, abe + c0], "sol2:6": [10, 10, c1, 20 - c1], "sol2:7": [abe + c0, 20 - c1, S, ANSWER],
 "traps:0": [BE], "traps:1": [EC], "traps:2": [FC, 16, ANSWER], "traps:3": [16, EC, 16],
 "variant:0": [9, 15], "variant-answer:0": [15, 15, 9, 15**2, 9**2], "variant-answer:1": [15**2 - 9**2, v["BE"], 15, v["BE"], v["EC"]],
 "variant-answer:2": [v["EC"], 9], "variant-answer:3": [2*9, v["EC"]**2, 9**2, v["EC"]**2 + 81, 18], "variant-answer:4": [Fr(90, 18)],
 "variant-answer:5": [9, v["x"], v["FC"], v["EC"], v["FC"], v["x"]]}
REVEAL, VREVEAL, CHOICE_LINE = ("sol1b", 5), ("variant-answer", 4), ("question", 4)
for k in range(17):                                                   # expansions and the ECF area, as spoken
    assert (16-k)**2 == 256 - 32*k + k*k and (9-k)**2 == 81 - 18*k + k*k and Fr(8*(16-k), 2) == 64 - 4*k == c0 - c1*k
# figure before the pause: a real fold of a sheet 0.93 wide and 1 tall; labels 16 and 20 used as rulers do not land on 10
w = .93; e = math.sqrt(1 - w*w); x = ((1-e)**2 + w*w)/(2*w)
for unit in (16/w, 20):
    m = x*unit; assert min(CHOICES, key=lambda c: abs(c - m)) != ANSWER, m
print(f"drawn figure (height 1, y up): A(0,0) B({w},0) C({w},1) D(0,1) E({w},{e:.4f}) F({x:.4f},1)")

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
