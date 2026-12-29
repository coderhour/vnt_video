"""Checks amc_practice_amc8_geometry_template:c1-484: answer, variant and every number the narration states."""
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
            if o.get("id") == "c1-484" and "prompt" in o: return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                r = find(v)
                if r: return r
    q = find(json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json")))
    return [int(c.strip("\\()")) for c in q["choices"]], q["correct_index"]
CH, CI = bank()
near = lambda r: min(CH, key=lambda c: abs(c - r))   # choice an on-screen ruler reading would suggest

def root(n):
    r = math.isqrt(int(n)); assert r*r == n; return r
def ladder(foot, fence, back):
    """Foot (0,0), over (foot, fence), wall at foot+back: wall distance, wall height, length, lower and upper piece."""
    X = foot + back; Y = F(fence, foot)*X
    L, lo, up = root(X*X + Y*Y), root(foot**2 + fence**2), root(back**2 + (Y-fence)**2); assert lo + up == L
    return X, Y, L, lo, up
f, h, w = 6, 8, 6
X, Y, L, lo, up = ladder(f, h, w); assert L == 20 == CH[CI] and CI == 2 and Y - h == h
said("a fence {} feet tall stands {} feet from a wall", h, w); said("on the ground, {} feet from the fence", f)
said("Is it {}, {}, {}, {}, or {}?", *CH)
said("the wall is {} feet away. That's {} groups of {}, so the ladder rises {} groups of {}. {} times {} is {}", X, F(X, f), f, F(X, f), h, F(X, f), h, Y)
said("{} across, {} up. The ladder", X, Y); said("{} squared is {}. {} squared is {}. add them up. that's {}", X, X*X, Y, Y*Y, L*L)
said("{}! The ladder is {} feet long, choice C", L, L)
said("{} plus {} is {}, so it's {} feet long", f*f, h*h, f*f+h*h, lo); said("{} plus {} is {}. It matches", lo, up, L)
said("choice A, {}, is just", lo); said("choice B, {}, is how high", Y); said("choice D, {}, doubles the {} feet", 2*X, X); said("choice E, {}, adds {} feet across and {} feet up", X+Y, X, Y)
assert CH == [lo, Y, L, 2*X, X+Y]
f, h, w = 4, 3, 8
X, Y, V, lo, up = ladder(f, h, w); assert V == 15
said("fence is {} feet tall, and it stands {} feet from a wall", h, w); said("foot is {} feet from the fence", f)
said("{} plus {}, {} feet from the ladder's foot. That's {} groups of {}", f, w, X, F(X, f), f); said("{} groups of {}, {} feet up", F(X, f), h, Y)
said("{} squared is {}, and {} squared is {}. That's {}", X, X*X, Y, Y*Y, V*V); said("{}! This ladder is {} feet long", V, V)
said("{} feet below the top of the fence, {} feet above. {} plus {} is {}", lo, up, lo, up, V)
for (a, b, k), (la, lb, lk), ans, ch in [((270, 270, 281), (6, 6, 8), 20, CH), ((210, 420, 110), (4, 8, 3), 15, None)]:   # OFF-scale figures
    D = (a+b)/a*math.hypot(a, k); r = [D*la/a, D*lb/b, D*lk/k]; print("ladder", round(D), "wall height", k*(a+b)/a, "rulers", r)
    px = sorted(zip((la, lb, lk), (a, b, k))); assert all(p[1] <= q[1] for p, q in zip(px, px[1:]))   # a longer given length is never drawn shorter
    assert all(abs(t-ans) > 1 and (ch is None or near(t) != ans) for t in r)
print("ok", CH[CI])
