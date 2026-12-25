"""Verify geometry c1-855: area of the midpoint shape of the plot (0,0), (10,0), (8,6), (2,8). Run: python3 verify.py"""
import json, math, os
from math import pi, cos, sin, hypot, isclose

HERE = os.path.dirname(os.path.abspath(__file__))
SCN = json.load(open(HERE + "/narration.json"))["scenes"]
SC = {s["id"]: " ".join(s["lines"]).lower() for s in SCN}
TEXT = " ".join(SC.values())
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(x):
    """Number -> spoken words."""
    n = round(x)
    assert isclose(n, x, abs_tol=1e-6), x
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    if n < 1000: return w(n // 100) + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")


def said(s, scene):
    """The narration really says this in that scene (numbers in s are computed)."""
    assert s.lower() in SC[scene], f"not in {scene}: {s}"


def hidden(x, reveal):
    """The number is not spoken (as a number of its own) before the reveal line, except in the choices."""
    import re
    for s in SCN:
        for l in s["lines"]:
            if l == reveal: return
            if s["id"] != "question":
                assert not re.search(r"(?<![a-z-])(?<!hundred )" + w(x) + r"(?![a-z-]| hundred| thousand)", l.lower()), l
    raise AssertionError("reveal line missing")


def near(a, b): return isclose(a, b, abs_tol=1e-7)


def ang(p, v, q):
    a = math.atan2(p[1] - v[1], p[0] - v[0]) - math.atan2(q[1] - v[1], q[0] - v[0])
    a = abs(math.degrees(a)) % 360
    return min(a, 360 - a)


def dist(p, q): return hypot(p[0] - q[0], p[1] - q[1])


def poly(n): return [(cos(2 * pi * k / n), sin(2 * pi * k / n)) for k in range(n)]


def cross(a, b, c, d):
    """Crossing point of segments ab and cd (must be strictly inside both)."""
    r, s = (b[0] - a[0], b[1] - a[1]), (d[0] - c[0], d[1] - c[1])
    k = r[0] * s[1] - r[1] * s[0]
    t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / k
    u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / k
    assert 0 < t < 1 and 0 < u < 1
    return (a[0] + t * r[0], a[1] + t * r[1])


def corner(n): return 180 * (n - 2) / n


from fractions import Fraction as Fr
import random


def area(p):
    return abs(sum(Fr(a[0]) * b[1] - Fr(b[0]) * a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2


def mids(p): return [(Fr(a[0] + b[0], 2), Fr(a[1] + b[1], 2)) for a, b in zip(p, p[1:] + p[:1])]


def convex(p):
    k = len(p); t = [(p[(i+1) % k][0]-p[i][0])*(p[(i+2) % k][1]-p[(i+1) % k][1])-(p[(i+1) % k][1]-p[i][1])*(p[(i+2) % k][0]-p[(i+1) % k][0]) for i in range(k)]
    return all(x > 0 for x in t) or all(x < 0 for x in t)


def sp(pt): return w(pt[0]) + " " + w(pt[1])


ch, ci = [14, 28, 42, 56, 112], 1
said(" ".join(f"Choice {l}: {w(c)}." for l, c in zip("ABCDE", ch)), "question")
Q = [(0, 0), (10, 0), (8, 6), (2, 8)]; assert convex(Q)
said("corners at " + ", ".join(map(sp, Q[:3])) + ", and " + sp(Q[3]), "question")
M = mids(Q); x = area(M); assert x == ch[ci] and M == [(5, 0), (9, 3), (5, 7), (1, 4)]
hidden(x, "Twenty-eight! That's choice B."); said(w(x) + "! that's choice " + "ABCDE"[ci], "sol1-cut")
# solution 1
m = "sol1-mid"
said(f"from {sp(Q[0])} to {sp(Q[1])}, halfway is {sp(M[0])}", m); said(f"next, {sp(Q[1])} to {sp(Q[2])}. halfway from {w(Q[1][0])} to {w(Q[2][0])} is {w(M[1][0])}, and halfway from {w(Q[1][1])} to {w(Q[2][1])} is {w(M[1][1])}", m)
said(f"second midpoint is {sp(M[1])}. from {sp(Q[2])} to {sp(Q[3])}, it's {sp(M[2])}", m); said(f"from {sp(Q[3])} back to {sp(Q[0])}, it's {sp(M[3])}", m)
assert M[0][0] == M[2][0] == 5; cut = M[2][1] - M[0][1]; lw, rw = M[0][0] - M[3][0], M[1][0] - M[0][0]
said(f"both {w(M[0][0])} across: {sp(M[0])} and {sp(M[2])}", "sol1-cut"); said(f"it's {w(cut)} long", "sol1-cut")
tl, tr = area([M[0], M[2], M[3]]), area([M[0], M[1], M[2]]); assert tl == cut * lw / 2 and tr == cut * rw / 2 and tl + tr == x
said(f"from {w(M[0][0])} across back to {w(M[3][0])} across. that's {w(lw)} wide", "sol1-cut"); said(f"half of {w(cut)} times {w(lw)}, which is {w(tl)}", "sol1-cut"); said(f"from {w(M[0][0])} across out to {w(M[1][0])}. {w(rw)} wide again, so {w(tr)} again", "sol1-cut")
# solution 2: each clipped corner is a quarter of its half-plot triangle, opposite corners make a quarter of the plot
S = area(Q); clip = [area([M[i - 1], Q[i], M[i]]) for i in range(4)]
for i in range(4): assert clip[i] * 4 == area([Q[i - 1], Q[i], Q[(i + 1) % 4]])
assert clip[0] + clip[2] == clip[1] + clip[3] == S / 4 and S - sum(clip) == x == S / 2
W, H = max(p[0] for p in Q), max(p[1] for p in Q); said(f"{w(W)} wide and {w(H)} tall. that's {w(W*H)}", "sol2-box")
out = [area([(0, 0), (0, 8), (2, 8)]), area([(2, 8), (8, 8), (8, 6)]), area([(8, 6), (10, 6), (10, 0)]), area([(8, 6), (10, 6), (10, 8), (8, 8)])]
assert out[1] == out[2] and W * H - sum(out) == S
assert out[0] == Fr(2 * 8, 2) and out[1] == Fr(6 * 2, 2) and out[3] == 2 * 2
said(f"a triangle {w(2)} wide and {w(8)} tall. its area is {w(out[0])}", "sol2-box"); said(f"each {w(2)} by {w(6)}, have area {w(out[1])} each. a {w(2)} by {w(2)} square is {w(out[3])}. {w(sum(out))} in all", "sol2-box"); said(f"{w(W*H)} minus {w(sum(out))} is {w(S)}. and half of {w(S)} is {w(S/2)} again", "sol2-box")
# traps
said(f"Choice D, {w(S)}, is the whole plot", "traps"); said(f"Choice A, {w(S/4)}, is half of {w(S)}, cut in half once more", "traps"); assert tl == S / 4
said(f"Choice C, {w(S-S/4)}, is", "traps"); said(f"{w(S)} minus {w(clip[0]+clip[2])}", "traps"); said(f"Choice E, {w(2*S)}, is", "traps"); assert [S/4, S/2, S*3/4, S, 2*S] == ch
# "any four-sided shape": random simple quadrilaterals, dented ones too
rnd = random.Random(1); dented = 0


def simple(p):
    o = lambda a, b, c: (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    hit = lambda a, b, c, d: o(a, b, c) * o(a, b, d) <= 0 and o(c, d, a) * o(c, d, b) <= 0
    return not hit(p[0], p[1], p[2], p[3]) and not hit(p[1], p[2], p[3], p[0]) and all(o(p[i-2], p[i-1], p[i]) for i in range(4))


for _ in range(5000):
    p = [(rnd.randrange(30), rnd.randrange(30)) for _ in range(4)]
    if simple(p): assert area(mids(p)) * 2 == area(p); dented += not convex(p)
assert dented > 100
# variant
R = [(0, 0), (12, 0), (10, 8), (2, 10)]; assert convex(R); N = mids(R); v = area(N); assert v == 45 and v not in ch and 2 * v == area(R)
said("corners at " + ", ".join(map(sp, R[:3])) + ", and " + sp(R[3]), "variant"); a = "variant-answer"
said("the midpoints are " + ", ".join(map(sp, N[:3])) + ", and " + sp(N[3]), a); assert N[0][0] == N[2][0]
h = N[2][1] - N[0][1]; said(f"{sp(N[0])} and {sp(N[2])} line up. so cut straight up between them: {w(h)} long", a)
wl, wr = N[0][0] - N[3][0], N[1][0] - N[0][0]; assert wl == wr and h * wl == v
said(f"reach out to {w(N[3][0])} and to {w(N[1][0])}, so each is {w(wl)} wide", a); said(f"it's {w(h)} times {w(wl)}. {w(v)}!", a)
print("all checks pass: answer", x, "variant", v)
