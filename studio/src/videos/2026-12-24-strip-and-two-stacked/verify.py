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

C = [48, 60, 72, 84, 96]
said(C[0], ", ", C[1], ", ", C[2], ", ", C[3], ", or ", C[4], "?")
def solve(left, top, k, step=F(1, 4)):
    """k pieces: a full-height strip `left` wide + k-1 stacked pieces, the top one `top` tall. Search W, H, cuts."""
    out = set()
    for hi in range(1, 121):
        H = hi * step
        for wi in range(1, 121):
            r = wi * step                       # width of the right part
            if left * H != r * top: continue    # strip = top right piece
            hs = [left * H / r] * (k - 1)       # height every stacked piece needs for the same area
            if sum(hs) == H: out.add((left + r, H, left * H, (left + r) * H))
    assert len(out) == 1, out
    return out.pop()
W, H, piece, area = solve(4, 3, 3)
assert C[2] == area
said(3, " plus ", 3, " is ", H); said("area of ", piece); said("three times ", piece); said(area, " square units!")
said("so the whole width is ", W); said(W, " times ", H, " is ", area, " again"); assert F(4) / W == F(1, 3)
# traps: every other total forces a different height for the bottom right piece
def bottom(total):
    h = F(total, 3) / 4
    return F(total, 3), h, h - 3
for t in C: assert (bottom(t)[2] == 3) == (t == area)
said(2 * piece, ", counts only two"); assert C[0] == 2 * piece
said(4 * piece, ", counts four pieces of ", piece); assert C[4] == 4 * piece
p, h, b = bottom(60); said("would make each piece ", p, ". Then the left piece, four wide, is ", h, " tall"); said("leaves only ", b, " for the bottom")
p, h, b = bottom(84); said("would make each piece ", p, ". Then the left piece is ", h, " tall"); said("bottom right piece is ", b, " tall")
# variant
W2, H2, p2, a2 = solve(5, 2, 4)
said("two plus two plus two makes ", H2); said("five by ", H2, ", which is ", p2); said("four times ", p2); said(a2, " square units!")
# OFF-scale figure (px): strip 170 of 600, top right 140 of 320
FW, FH, a, b = 600, 320, 170, 140
est = [FW * FH * (4 / a) ** 2, FW * FH * (3 / b) ** 2, FW * (4 / a) * FH * (3 / b)]
print("ruler estimates", [round(e, 1) for e in est]); assert all(near(e, C) != area for e in est)
FW, FH, a, b = 600, 330, 170, 140
est = [FW * FH * (5 / a) ** 2, FW * FH * (2 / b) ** 2, FW * (5 / a) * FH * (2 / b)]
print("variant estimates", [round(e, 1) for e in est]); assert all(abs(e - a2) > 15 for e in est)
print("ALL OK", area, "variant", a2)
