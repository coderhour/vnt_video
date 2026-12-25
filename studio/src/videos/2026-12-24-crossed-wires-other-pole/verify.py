"""Checks amc_practice_amc8_geometry_template:c1-617: answer, variant and every number the narration states."""
import json, math, os
from fractions import Fraction as F
HERE = os.path.dirname(os.path.abspath(__file__))
TEXT = " ".join(t for s in json.load(open(HERE + "/narration.json"))["scenes"] for t in s["lines"]).replace("-", " ").lower()
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "- - twenty thirty forty fifty sixty seventy eighty ninety".split()
def W(n):
    n = int(n) if n == int(n) else 1 / 0
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("" if n % 10 == 0 else " " + ONES[n % 10])
    return ONES[n // 100] + " hundred" + ("" if n % 100 == 0 else " " + W(n % 100))
def said(t, *nums):
    """The phrase, with each {} filled by a computed number in words, is really in the narration."""
    p = t.format(*map(W, nums)).replace("-", " ").lower(); assert p in TEXT, p
def bank():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-617" and "prompt" in o: return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                r = find(v)
                if r: return r
    q = find(json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json")))
    return [int(c.strip("\\()")) for c in q["choices"]], q["correct_index"]
CH, CI = bank()
near = lambda r: min(CH, key=lambda c: abs(c - r))   # choice an on-screen ruler reading would suggest

FR = {F(1, 3): "one third", F(2, 3): "two thirds", F(2, 5): "two fifths", F(3, 5): "three fifths", F(1, 5): "one fifth"}
def height(a, h, gap):
    """Crossing height and position (from pole a) of wires (0,a)-(gap,0) and (0,0)-(gap,h)."""
    x = F(a*gap, a+h); y = a - F(a, gap)*x; assert y == F(h, gap)*x
    return y, x/gap
def solve(a, c):
    hits = {h for h in (F(k, 10) for k in range(1, 1001)) for gap in (1, 7, 20) if height(a, h, gap)[0] == c}   # the gap never matters
    assert len(hits) == 1; h = hits.pop(); assert F(1, a) + F(1, h) == F(1, c) and F(c, a) + F(c)/h == 1
    return h, height(a, h, 7)[1]
a, c = 12, 4
h, pos = solve(a, c); assert h == 6 == CH[CI] and CI == 1 and pos == F(2, 3)
said("Is it {}, {}, {}, {}, or {}?", *CH); said("{} is " + FR[F(c, a)] + " of {}", c, a)
said(FR[pos] + " of the way across, measured from the {}", a); said(FR[pos] + " of the missing pole is {} meters. then " + FR[pos/2] + " is {} meters", c, pos/2*h)
said("{} meters tall! That's choice B", h)
said("four over h is two thirds, the same as four over {}. So h is {}", h, h); assert 1 - F(c, a) == F(2, 3) == F(4, 6)
said("choice A, {}, is the height", c); said("choice C, {}, is {} minus {}. And choice E, {}, is {} plus {}", a-c, a, c, a+c, a, c)
assert CH == [c, h, a-c, 9, a+c]
assert 5 < pos*8 < 6 and pos*16 > pos*8 and pos*9 == 6; said("two thirds of {} is {}, not {}", 9, pos*9, c)
a, c = 15, 6
v, pos = solve(a, c); assert v == 10 and F(c, a) == F(2, 5) and pos == F(3, 5)
said("{} out of {} meters. That's " + FR[F(c, a)], c, a); said(FR[pos] + " of the missing pole is {} meters. " + FR[pos/3] + " is {} meters", c, pos/3*v)
said("{} meters tall! check", v); assert F(1, 15) + F(1, 10) == F(5, 30) == F(1, 6)
for (H, h_), (l, cl), ans, ch in [((500, 400), (12, 4), 6, CH), ((500, 450), (15, 6), 10, None)]:   # OFF-scale figures
    C = H*h_/(H+h_); r = [h_*l/H, h_*cl/C]; print("crossing", round(C, 1), "rulers", r)
    assert all(abs(t-ans) > 1 and (ch is None or near(t) != ans) for t in r)
print("ok", CH[CI])
