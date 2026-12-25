"""Checks amc_practice_amc8_geometry_template:c1-623: answer, variant and every number the narration states."""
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
            if o.get("id") == "c1-623" and "prompt" in o: return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                r = find(v)
                if r: return r
    q = find(json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json")))
    return [int(c.strip("\\()")) for c in q["choices"]], q["correct_index"]
CH, CI = bank()
near = lambda r: min(CH, key=lambda c: abs(c - r))   # choice an on-screen ruler reading would suggest

rope = lambda a, b, d, x: math.hypot(a, x) + math.hypot(b, d-x)
def solve(a, b, d):
    x = F(a*d, a+b)
    best = min(range(0, d*100+1), key=lambda k: rope(a, b, d, k/100))   # brute force, every 1/100 foot
    assert F(best, 100) == x
    assert abs(rope(a, b, d, float(x)) - math.hypot(d, a+b)) < 1e-9      # = straight line from the flipped top
    return x
a, b, d = 6, 14, 20
x = solve(a, b, d); assert x == 6 == CH[CI] and CI == 1
said("Is it {}, {}, {}, {}, or {}?", *CH)
said("lands {} feet under the ground", a); said("one is {} feet deep, and the other is {} feet tall", a, b)
g = math.gcd(a, b); p, q = a//g, b//g; said("split {} to {}", a, b); said("that's {} to {}", p, q)
part = F(d, p+q); said("{} parts plus {} parts is {} parts. {} feet over {} is {} feet for each part", p, q, p+q, d, p+q, part)
said("gets {} of those parts", p); assert p*part == x; said("{} feet from the short pole! That's choice B", x)
said("a climb of {} feet", a+b); said("goes {} feet across", d); assert F(a+b, d) == 1
line = lambda t: F(a+b, d)*t - a                                         # height of the straight line above the ground
said("after {} feet across, our line has climbed only {} feet", CH[0], F(a+b, d)*CH[0]); said("still one foot under")
assert line(x) == 0 and line(5) == -1 and line(d) == b
said("choice D, {}, puts", d//2); assert all((solve(h, k, 20) == 10) == (h == k) for h, k in [(6, 6), (6, 14), (5, 15), (9, 9), (8, 12)])
said("choice C, {}, comes from the difference of the heights, {} minus {}", b-a, b, a)
said("choice E, {}, is how far the stake is from the tall", d-x)
assert CH == [5, x, b-a, d//2, d-x]
a, b, d = 5, 10, 24
v = solve(a, b, d); assert v == 8; said("{} feet apart. One is {} feet tall, and the other is {}", d, a, b)
said("{} over {} gives each part", d, 3); assert F(a, b) == F(1, 2) and F(d, 3) == v
said("{} feet from the short pole! That leaves {} feet to the tall pole. {} to {} is one to two", v, d-v, v, d-v)
# OFF-scale figures (px): stake drawn too far along
for (h1, h2, g_, X), (l1, l2, l3), ans, bad in [((270, 630, 900, 405), (6, 14, 20), 6, CH), ((188, 375, 900, 520), (5, 10, 24), 8, None)]:
    r = [X*l1/h1, X*l2/h2, X*l3/g_]; print("rulers", r)
    assert all(abs(t-ans) > 1 and (bad is None or near(t) != ans) for t in r)
print("ok", CH[CI])
