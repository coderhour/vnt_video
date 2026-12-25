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

C = [16, 24, 28, 32, 38]
said(C[0], ", ", C[1], ", ", C[2], ", ", C[3], ", or ", C[4], "?")
per = lambda h, w_: 2 * (h + w_)
def solve(P, p1, p2):
    """opposite corner pieces p1, p2 (own row + column); every split in half units gives one middle perimeter"""
    out = set(); half = [F(k, 2) for k in range(1, P)]
    for h1 in half:
        w1 = F(p1, 2) - h1
        if w1 <= 0: break
        for h3 in half:
            w3 = F(p2, 2) - h3
            if w3 <= 0: break
            for h2 in half:
                w2 = F(P, 2) - h1 - h2 - h3 - w1 - w3
                if w2 <= 0: break
                assert per(h1 + h2 + h3, w1 + w2 + w3) == P; out.add(per(h2, w2))
    assert len(out) == 1, out; return out.pop()
m = solve(60, 10, 22); assert C[2] == m
said("half of sixty, which is ", 30); said("half of ten. That's ", F(10, 2)); said("half of twenty-two. That's ", F(22, 2))
said("use ", 5, " plus ", 11, ". That's ", 5 + 11, " of the ", 30); said(30, " minus ", 16, " is ", 14); said(m, " units!"); assert 2 * 14 == m
for hs, ws in (((3, 5, 6), (2, 9, 5)), ((4, 6, 8), (1, 8, 3))):
    said("heights ", hs[0], ", ", hs[1], " and ", hs[2], ", with widths ", ws[0], ", ", ws[1], " and ", ws[2])
    assert per(sum(hs), sum(ws)) == 60 and per(hs[0], ws[0]) == 10 and per(hs[2], ws[2]) == 22 and per(hs[1], ws[1]) == m
said("five by nine. Five plus nine is ", 14); said("Six plus eight: ", 6 + 8)
said(60, " minus ", 10, " minus ", 22, " is ", 60 - 10 - 22, " again"); assert 60 - 32 == m
assert 10 + m + 22 == 60   # the three outlines rebuild the border
# traps
assert C[0] == 5 + 11 and C[3] == 2 * 16 and C[4] == 2 * (30 - 11) and 10 + C[1] + 22 != 60
said("makes only ", 10 + 24 + 22, ", not ", 60)
# variant: the other two corners (mirror image, same equations)
v = solve(50, 12, 18); said(50, " minus ", 12, " minus ", 18); said(v, " units!"); assert v == 50 - 12 - 18
# OFF-scale figures (px)
Hs = (110, 90, 140)
for Ws, P, a, b, opts, ans in (((130, 190, 240), 60, 10, 22, C, m), ((240, 190, 130), 50, 12, 18, None, v)):
    mid = Hs[1] + Ws[1]; c1 = Hs[0] + (Ws[0] if opts else Ws[2]); c2 = Hs[2] + (Ws[2] if opts else Ws[0])
    e = [P * mid / (sum(Hs) + sum(Ws)), a * mid / c1, b * mid / c2]; print("estimates", [round(x, 1) for x in e])
    assert all(near(x, opts) != ans for x in e) if opts else all(abs(x - ans) > 3 for x in e)
print("ALL OK", m, "variant", v)
