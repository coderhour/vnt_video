"""amc_practice_amc8_geometry_template:c1-938: rectangle AB=10, AD=8, fold along DE, C -> F on AB; perimeter of BEF."""
import math
from fractions import Fraction as Fr
CHOICES = [10, 12, 14, 16, 18]; CORRECT = 1
def fold(w, h):
    """A(0,0) B(w,0) C(w,h) D(0,h). F = (f,0) with DF = DC; E = (w,e) on BC with EF = EC. Exact, by coordinates."""
    f = next(k for k in range(w + 1) if k*k + h*h == w*w)
    e = Fr((w-f)**2 - h*h, -2*h)                                      # (w-f)^2 + e^2 = (h-e)^2
    assert 0 < f < w and 0 < e < h and (w-f)**2 + e*e == (h-e)**2
    # reflect C in line DE and check that it really is F
    dx, dy = Fr(w), e - h; t = (w*dx) / (dx*dx + dy*dy)               # foot of C-D = (w, 0) on direction DE
    assert (2*t*dx - w, h + 2*t*dy) == (f, 0)
    return dict(AF=f, FB=w-f, BE=e, EF=h-e, P=(w-f) + e + (h-e))
q, v = fold(10, 8), fold(13, 12)
ANSWER, VANSWER = q["P"], v["P"]
assert ANSWER == CHOICES[CORRECT] == 12 and VANSWER == 20 and VANSWER not in CHOICES
AF, FB, y = q["AF"], q["FB"], q["BE"]
assert q["FB"] + 8 == ANSWER
t14, t18 = AF + 8, 10 + 8; assert [t14, t18] == [CHOICES[2], CHOICES[4]] and CHOICES[0] == 10   # DF = DC = 10
need = 16 - 8; assert need != FB
NUM = {
 "question:1": [10, 8], "question:4": CHOICES, "asked:1": [3], "sol1:1": [10, 10], "sol1:2": [8, 10], "sol1:3": [2], "sol1:4": [10, 8, 10**2, 8**2, 10**2 - 8**2, AF],
 "sol1:5": [10, 10, AF, FB], "sol1b:2": [8], "sol1b:3": [FB, 8], "sol1b:4": [ANSWER],
 "sol2:1": [8, 8], "sol2:2": [FB, 8], "sol2:3": [8, 8**2, 2*8], "sol2:4": [FB, FB**2, 16, 64, FB**2, 64 - FB**2, y],
 "sol2:5": [y, FB, 8, y, q["EF"], y + FB + q["EF"]],
 "traps:0": [t14, AF, 8, t14], "traps:1": [t18, 10, 8, t18], "traps:2": [10], "traps:3": [16, need, AF, 10, FB],
 "variant:0": [13, 12], "variant-answer:0": [13, 13, 12, 13**2, 12**2], "variant-answer:1": [13**2 - 12**2, v["AF"], 13, v["AF"], v["FB"]],
 "variant-answer:2": [2, 12, v["FB"], 12], "variant-answer:3": [v["P"]]}
assert 16*y == 48
for k in range(9): assert (8 - k)**2 == 64 - 16*k + k*k             # the expansion spoken in sol2:3
assert y*y + FB**2 == (8 - y)**2 and [k for k in range(9) if k*k + 16 == (8 - k)**2] == [y]
REVEAL, VREVEAL, CHOICE_LINE = ("sol1b", 4), ("variant-answer", 3), ("question", 4)
# figure before the pause: a real fold of a sheet 1 wide and 0.92 tall, labels 10 and 8 used as rulers do not land on 12
h = .92; f = math.sqrt(1 - h*h); e = (h*h - (1-f)**2)/(2*h); per = (1-f) + h
for unit in (10, 8/h):
    m = per*unit; assert min(CHOICES, key=lambda c: abs(c - m)) != ANSWER, m
# the DRAWN fold: F on AB, E on BC, and C mirrored in line DE is F (the flap turns about DE, so this closes the animation)
k = 1 / (1 + (e - h)**2); assert 0 < f < 1 and 0 < e < h and abs(2*k - 1 - f) < 1e-12 and abs(h + 2*k*(e - h)) < 1e-12
print(f"drawn figure (width 1, y up): A(0,0) B(1,0) C(1,{h}) D(0,{h}) E(1,{e:.4f}) F({f:.4f},0)")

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
