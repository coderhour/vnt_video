"""Verify geometry c1-077: angle ABC from central angles 110 and 130. Run: python3 verify.py"""
import json, math, os
from math import pi, cos, sin, radians, hypot, isclose

HERE = os.path.dirname(os.path.abspath(__file__))
SC = {s["id"]: " ".join(s["lines"]).lower() for s in json.load(open(HERE + "/narration.json"))["scenes"]}
TEXT = " ".join(SC.values())
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(x):
    """Number -> spoken words."""
    n = round(x)
    assert isclose(n, x, abs_tol=1e-6), x
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    return w(n // 100) + " hundred" + (" " + w(n % 100) if n % 100 else "")


def said(s, scene=None):
    """The narration really says this (numbers in s are computed)."""
    assert s.lower() in (SC[scene] if scene else TEXT), "not in narration: " + s


def ang(p, v, q):
    a = math.atan2(p[1] - v[1], p[0] - v[0]) - math.atan2(q[1] - v[1], q[0] - v[0])
    a = abs(math.degrees(a)) % 360
    return min(a, 360 - a)


def dist(p, q): return hypot(p[0] - q[0], p[1] - q[1])


def spoken_choices(ch): said(" ".join(f"Choice {l}: {w(c)}." for l, c in zip("ABCDE", ch)), "question")


def nearest(x, ch): return min(ch, key=lambda c: abs(c - x))


def fig(aob, boc):
    O = (0, 0); P = lambda d: (cos(radians(d)), sin(radians(d)))
    A, B, C = P(aob), P(0), P(-boc)
    # center strictly inside the triangle: every central angle < 180
    assert max(aob, boc, 360 - aob - boc) < 180
    return dict(B=ang(A, B, C), A=ang(B, A, C), C=ang(A, C, B), p1=ang(A, B, O), p1a=ang(O, A, B), p2=ang(O, B, C), p2c=ang(O, C, B), aoc=ang(A, O, C))


ch, ci = [25, 35, 55, 60, 120], 3
spoken_choices(ch)
f = fig(110, 130)
assert isclose(f["B"], ch[ci]); said(w(f["B"]) + " degrees! That's choice D", "sol1-add")
assert isclose(f["p1"], f["p1a"]) and isclose(f["p2"], f["p2c"]) and isclose(f["p1"] + f["p2"], f["B"])
said(f"take away {w(110)}, and {w(180-110)} is left"); said(f"each one is {w(f['p1'])} degrees")
said(f"minus {w(130)} is {w(50)}"); said(f"each angle is {w(f['p2'])} degrees")
said(f"one piece is {w(f['p1'])}, and the other is {w(f['p2'])}")
said(f"{w(110)} plus {w(130)} is {w(240)}. so angle a o c is {w(f['aoc'])}"); said(f"half of {w(f['aoc'])} is {w(f['B'])} again")
# inscribed angle: every point of the longer arc AC sees half the center's angle
for k in range(1, 240):
    t = 110 - k  # from A through B to C, the long way (240 degrees)
    P = lambda d: (cos(radians(d)), sin(radians(d)))
    assert isclose(ang(P(110), P(t), P(-130)), f["aoc"] / 2, abs_tol=1e-6)
# traps
assert isclose(ch[0], f["p2"]) and isclose(ch[1], f["p1"]) and isclose(ch[2], 110 / 2) and isclose(ch[2], f["C"]) and isclose(ch[4], f["aoc"])
said(f"choice c, {w(110/2)}, is what you'd get if you cut angle a o b in half"); said("it's angle a c b")
said(f"choice e, {w(f['aoc'])}, is angle a o c")
# variant
v = fig(100, 120)
assert isclose(v["B"], 70) and v["B"] not in ch
said(f"minus {w(100)} is {w(80)}. so each equal angle is {w(v['p1'])}"); said(f"minus {w(120)} is {w(60)}. so each one is {w(v['p2'])}")
said(w(v["B"]) + " degrees!", "variant-answer"); said(f"the third center angle is {w(v['aoc'])}, and half of that is {w(v['aoc']/2)}")
# before the pause the figure is drawn with 122 and 134 (labels 110, 130): a protractor on B lands nearest a wrong choice
d = fig(122, 134); assert isclose(d["B"], 52) and nearest(d["B"], ch) == 55
print("all checks pass: answer 60, variant 70")
