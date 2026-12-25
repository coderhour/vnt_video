"""Checks amc_practice_amc8_geometry_template:c1-598: answer, variant and every number the narration states."""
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
            if o.get("id") == "c1-598" and "prompt" in o: return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                r = find(v)
                if r: return r
    q = find(json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json")))
    return [int(c.strip("\\()")) for c in q["choices"]], q["correct_index"]
CH, CI = bank()
near = lambda r: min(CH, key=lambda c: abs(c - r))   # choice an on-screen ruler reading would suggest

def cross(a, b, d):
    """Wires (0,a)-(d,0) and (0,0)-(d,b): intersect the two lines exactly."""
    x = F(a*d, a+b); h = a - F(a, d)*x; assert h == F(b, d)*x and 0 < x < d
    assert [k for k in range(0, d*10+1) if a - F(a, d)*F(k, 10) == F(b, d)*F(k, 10)] == [10*x]
    return x, h
a, b, d = 4, 12, 20
x, h = cross(a, b, d); assert x == 5 == CH[CI] and CI == 1 and h == 3
said("{} meters apart. One is {} meters tall, and the other is {} meters", d, a, b)
said("Is it {}, {}, {}, {}, or {}?", *CH)
said("{} is {} times {}", b, F(b, a), a); said("one part and {} parts. that's {} equal parts", F(b, a), 1+F(b, a)); said("whole {} meters", d)
said("{} divided by {}", d, 1+F(b, a)); said("{} meters from the shorter pole! That's choice B", x)
said("{} is one of the choices, so let's try steps of {} meters. {} meters across is {} steps", x, x, d, F(d, x)); assert x in CH
said("drops {} meter each step", F(a, d)*x); said("climbs to {}. So it goes up {} meters each step", b, F(b, d)*x)
said("{} minus {}, {} meters", a, F(a, d)*x, h)
said("choice A, {}, is how high", h); said("choice C, {}, is halfway", d//2); said("choice D, {}, is the distance from", d-x); said("choice E, {}, is {} minus {}", d-a, d, a)
assert CH == [h, x, d//2, d-x, d-a]
assert all((cross(p, q, 20)[0] == 10) == (p == q) for p in range(1, 15) for q in range(1, 15) if (20*p*10) % (p+q) == 0)
a, b, d = 6, 9, 30
v, _ = cross(a, b, d); assert v == 12 and F(a, b) == F(2, 3)
said("{} meters apart. One is {} meters tall, and the other is {}.", d, a, b)
said("sides {} and {}, and that's the ratio two to three", a, b); said("{} divided by {} is {} meters for each part", d, 5, F(d, 5))
said("{} meters from the shorter pole! The other side gets three parts, {} meters. {} plus {} is {}", v, d-v, v, d-v, d)
for (h1, h2, g_), (l1, l2, l3), ans, ch in [((180, 280, 900), (4, 12, 20), 5, CH), ((350, 380, 900), (6, 9, 30), 12, None)]:   # OFF-scale figures
    X = g_*h1/(h1+h2); r = [X*l1/h1, X*l2/h2, X*l3/g_]; print("crossing at", round(X), "rulers", r)
    assert all(abs(t-ans) > 1 and (ch is None or near(t) != ans) for t in r)
print("ok", CH[CI])
