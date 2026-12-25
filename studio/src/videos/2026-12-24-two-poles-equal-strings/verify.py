"""Checks amc_practice_amc8_geometry_template:c1-439: answer, variant and every number the narration states."""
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
            if o.get("id") == "c1-439" and "prompt" in o: return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                r = find(v)
                if r: return r
    q = find(json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json")))
    return [int(c.strip("\\()")) for c in q["choices"]], q["correct_index"]
CH, CI = bank()
near = lambda r: min(CH, key=lambda c: abs(c - r))   # choice an on-screen ruler reading would suggest

def solve(a, b, d):
    """Tall pole a, short pole b, gap d: distance x of P from a, and string squared. x is the only solution (linear equation)."""
    x = F(d*d + b*b - a*a, 2*d); assert 0 < x < d and x*x + a*a == (d-x)**2 + b*b
    return x, x*x + a*a
a, b, d = 12, 5, 17
x, s2 = solve(a, b, d); s = math.isqrt(int(s2)); assert s*s == s2 and s == CH[CI] and CI == 2
# brute force: one matching spot between the poles, one string grows while the other shrinks
grid = [F(k, 100)*d for k in range(101)]
assert all(grid[i]**2 < grid[i+1]**2 and (d-grid[i])**2 > (d-grid[i+1])**2 for i in range(100))
assert [k for k in range(0, 1701) if (F(k,100))**2 + a*a == (d-F(k,100))**2 + b*b] == [500]
said("Is it {}, {}, {}, {}, or {}?", *CH)
said("two hundred eighty-nine, minus thirty-four x"); assert (d*d, 2*d) == (289, 34)
said("{} plus {}, minus {} x", d*d, b*b, 2*d); said("on the left, {} squared is {}. On the right", a, a*a); said("only spot. And {} squared plus {} squared is {}, so {} again", x, a, s2, s)
said("that's {} minus {} x. so {} x is {}, and x is {}", d*d+b*b, 2*d, 2*d, d*d+b*b-a*a, x)
said("{} squared plus {} squared, {}", x, a, s2); said("{} feet! That's choice C", s); said("{} times {} is {}", s, s, s2)
said("{} plus {} is {}, exactly the gap", a, b, d); assert (x, d-x) == (b, a)
said("choice A, {}, is how far P", x); said("choice B, {}, is the tall pole", a); said("choice D, {}, is the distance", d); said("choice E, {}, is what", 2*s)
assert CH == [x, a, s, d, 2*s] and s > a
a, b, d = 8, 6, 14
x, v2 = solve(a, b, d); assert v2 == 100 and (x, d-x) == (6, 8)
said("{} plus {} is {}, exactly", a, b, d); said("point {} feet from the tall pole. That leaves {} feet", x, d-x)
said("{} plus {} is {}, so each", x*x, a*a, v2); said("{} feet!", 10)
def offscale(H1, H2, D, l1, l2, l3):
    X = (D*D + H2*H2 - H1*H1)/(2*D); L = math.hypot(X, H1); assert abs(L - math.hypot(D-X, H2)) < 1e-6
    return X, L, [L*l1/H1, L*l2/H2, L*l3/D]
X, L_, r = offscale(420, 300, 900, 12, 5, 17); assert all(near(t) != s for t in r) and round(X) == 402; print("rulers", r)
X, L_, r = offscale(300, 240, 800, 8, 6, 14); assert all(abs(t-10) > 1 for t in r) and round(X) == 380; print("variant rulers", r)
print("ok", CH[CI])
