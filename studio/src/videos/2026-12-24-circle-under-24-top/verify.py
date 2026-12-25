"""Solves the question by search and checks every number the narration speaks."""
import itertools, json, os
from fractions import Fraction as F
T = [l for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"] for l in s["lines"]]
U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
D = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    n = int(n) if n == int(n) else 1 / 0
    if n < 20: return U[n]
    if n < 100: return D[n // 10] + ("-" + U[n % 10] if n % 10 else "")
    if n < 1000: return U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return U[n // 1000] + " thousand" + (" " + w(n % 1000) if n % 1000 else "")
def said(*parts):
    """some narration line holds this text; numbers are the DERIVED ones, spelled out"""
    t = "".join(p if isinstance(p, str) else w(p) for p in parts).lower()
    assert any(t in l.lower() for l in T), "not in narration: " + t
def near(x, opts): return min(opts, key=lambda o: abs(o - x))

from math import isqrt, sqrt
C = [9, 12, 13, 15, 18]
said("Is it ", C[0], ", ", C[1], ", ", C[2], ", ", C[3], ", or ", C[4], "?")
def radius(W, H):
    hits = [F(n, 4) for n in range(1, 4 * (W + H)) if F(n, 4) ** 2 == F(W, 2) ** 2 + (H - F(n, 4)) ** 2]
    assert len(hits) == 1; return hits[0]
r = radius(24, 18); assert C[2] == r
said("legs ", 12, " and ", 18, " minus r"); said("squared: ", 18 ** 2, ", minus two times ", 18, " r, plus r squared"); said("Two times ", 18, " r is ", 2 * 18, " r")
assert all((18 - x) ** 2 == 18 ** 2 - 2 * 18 * x + x ** 2 for x in range(-5, 6))   # two quadratics equal at 11 points are the same
s = 12 ** 2 + 18 ** 2; said("So ", 36, " r is ", 12 ** 2, " plus ", 18 ** 2, ": ", s); assert s == 36 * r
said(r, " units!"); said("the center is ", 18 - r, " above the bottom side"); assert 5 ** 2 + 12 ** 2 == 13 ** 2 and 18 - r == 5
dist = lambda g: sqrt(12 ** 2 + (18 - g) ** 2)       # corner distance if the center is g below the top
said("Try ", 15, ". The center is ", 18 - 15, " above the bottom. Then the corner is only about ", round(dist(15)), " away"); assert dist(15) < 15
said("Try ", r, ". The center is ", 18 - r); assert [g for g in C if dist(g) == g] == [r]
# traps
assert C[0] == F(18, 2) and dist(9) == 15; said("a bottom corner is ", 15, " away"); assert C[3] == 15 and 18 - 9 == 9
assert C[1] == F(24, 2); said("only reaches ", 12, " high"); assert 12 < 18            # center on the bottom side, radius 12
assert C[4] == 18 and dist(18) == 12; said("only ", 12, " from a corner")
# variant
v = radius(48, 32); said("Half the width is ", 24); assert 48 / 2 == 24
said("So ", 64, " r is ", 24 ** 2, " plus ", 32 ** 2); assert 24 ** 2 + 32 ** 2 == 1600 == 64 * v and 2 * 32 == 64
said("Divide by ", 64); said(v, " units!")
# OFF-scale figures: rectangle w x h px, the circle really passes through both corners and touches the top
def rpx(wp, hp): return (wp ** 2 / 4 + hp ** 2) / (2 * hp)
q = rpx(600, 360); e = (q * 24 / 600, q * 18 / 360); print("main px radius", q, "estimates", e); assert all(near(x, C) != r for x in e)
q = rpx(480, 420); e = (q * 48 / 480, q * 32 / 420); print("variant px radius", round(q, 2), "estimates", e); assert all(abs(x - v) > 2 for x in e)
print("ALL OK", r, "variant", v)
