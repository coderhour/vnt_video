"""amc_practice_amc8_mock_test_template:c2-451: [ABC]=60, D mid AB, F mid BC, AE:EC = 1:2; [DEF] = ?"""
import random
from fractions import Fraction as Fr
CHOICES = [10, 12, 15, 20, 30]; CORRECT = 2
area = lambda p, q, r: abs((q[0]-p[0])*(r[1]-p[1]) - (r[0]-p[0])*(q[1]-p[1]))/2
lerp = lambda p, q, t: (p[0]+t*(q[0]-p[0]), p[1]+t*(q[1]-p[1]))
random.seed(1)
def solve(ad, ae, bf, total):
    """areas by coordinates on 100 random triangles: always the same shares"""
    seen = set()
    while len(seen) == 0 or solve.k % 100:
        T = [(Fr(random.randint(-30, 30)), Fr(random.randint(-30, 30))) for _ in range(3)]; W = area(*T)
        if not W: continue
        solve.k += 1; A, B, C = T; D, E, F = lerp(A, B, ad), lerp(A, C, ae), lerp(B, C, bf); k = Fr(total)/W
        seen.add(tuple(k*z for z in (area(A,D,E), area(B,D,F), area(C,E,F), area(D,E,F), area(A,D,C), area(D,B,C), area(A,F,C), area(D,F,C))))
        assert area(D, E, F) == W - area(A,D,E) - area(B,D,F) - area(C,E,F)
    assert len(seen) == 1
    return dict(zip("a b c m ADC DBC AFC DFC".split(), seen.pop()))
solve.k = 0
h, t = Fr(1, 2), Fr(1, 3)
q, v = solve(h, t, h, 60), solve(h, t, t, 72)
ANSWER, VANSWER = q["m"], v["m"]
assert ANSWER == CHOICES[CORRECT] == 15 and VANSWER == 16 and VANSWER not in CHOICES
for k in range(0, 21): assert solve(h, Fr(k, 20), h, 60)["m"] == 15   # E anywhere on AC: same area
a, b, c = q["a"]/60, q["b"]/60, q["c"]/60
assert q["ADC"] == q["DBC"] == q["AFC"] == 30 and q["DFC"] == 15 and [q["a"], q["b"], q["c"]] == [10, 15, 20]
assert [q["a"], q["c"], q["DBC"]] == [CHOICES[0], CHOICES[3], CHOICES[4]]
two = 1 - t; va, vb, vc = v["a"]/72, v["b"]/72, v["c"]/72
assert (a, b, c) == (h*t, h*h, two*h) and (va, vb, vc) == (h*t, h*t, two*two)
NUM = {
 "question:1": [60], "question:3": [1, 2], "question:5": CHOICES, "asked:0": [t], "sol1:0": [3], "sol1:1": [2], "sol1:3": [t, t, a],
 "sol1b:1": [b], "sol1b:3": [two, two, c], "sol1b:4": [2, two, h, c], "sol1c:0": [a, b, c, a+b+c, Fr(3, 4)], "sol1c:1": [1-a-b-c, 60],
 "sol1c:2": [(1-a-b-c)*60], "sol2:3": [60, q["DBC"], q["DBC"], q["DFC"]], "sol2:4": [1, 2], "sol2:5": [2, 3],
 "traps:0": [q["a"], a, 60], "traps:1": [q["c"], c, 60], "traps:2": [q["DBC"]], "traps:3": [12, 60-12, q["a"], q["b"], q["c"], 60-q["m"]],
 "variant:0": [72], "variant:1": [1, 2, 1, 2], "variant-answer:0": [h, t, va, 72, v["a"]], "variant-answer:1": [h, t, v["b"]],
 "variant-answer:2": [two, two, vc, 72, v["c"]], "variant-answer:3": [v["a"]+v["b"]+v["c"], 72, v["a"]+v["b"]+v["c"]], "variant-answer:4": [v["m"]], "recap:0": [2]}
assert Fr(3, 4) == a + b + c and [12*a, 12*b, 12*c] == [2, 3, 4]
REVEAL, VREVEAL, CHOICE_LINE = ("sol1c", 2), ("variant-answer", 4), ("question", 5)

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
