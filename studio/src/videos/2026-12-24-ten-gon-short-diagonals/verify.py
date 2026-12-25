"""Verify geometry c1-115: angle APB where AC and BD of a regular 10-gon cross (A, B, C, D in a row). Run: python3 verify.py"""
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


def solve(n):
    A, B, C, D = poly(n)[:4]
    return A, B, C, D, cross(A, C, B, D)


ch, ci = [18, 36, 54, 72, 144], 1
said(" ".join(f"Choice {l}: {w(c)}{' degrees' if l == 'A' else ''}." for l, c in zip("ABCDE", ch)), "question")
n = 10
A, B, C, D, P = solve(n)
x = ang(A, P, B)
assert near(x, ch[ci])
said(w(x) + " degrees! That's choice " + "ABCDE"[ci], "sol1-cross"); hidden(x, "Thirty-six degrees! That's choice B.")
co, base, bpc = ang(A, B, C), ang(P, C, B), ang(B, P, C)
assert near(co, corner(n)) and near(co, ang(B, C, D)) and near(dist(A, B), dist(B, C))
assert near(base, (180 - co) / 2) and near(base, ang(P, B, C)) and near(base, ang(C, A, B)) and near(bpc, 180 - 2 * base)
said(f"{w(n)} minus {w(2)}: {w(n-2)} triangles. {w(n-2)} triangles hold {w(n-2)} times {w(180)} degrees. that's {w((n-2)*180)}", "sol1-corner")
said(f"each corner is {w((n-2)*180/n)} degrees", "sol1-corner")
said(f"angle at b is {w(co)}. take that from {w(180)}", "sol1-iso"); said(f"two angles is {w(base)} degrees. so angle p c b is {w(ang(P,C,B))}", "sol1-iso")
said(f"with {w(ang(B,C,D))} at c. so angle p b c is {w(ang(P,B,C))} too", "sol1-iso")
said(f"take both {w(base)}s from {w(180)}. that leaves {w(bpc)} degrees for angle b p c", "sol1-cross"); said(f"{w(180)} minus {w(bpc)}", "sol1-cross")
said(f"{w(base)} plus {w(base)} is {w(2*base)} again", "sol2"); assert near(x, 2 * base)
# traps
said(f"Choice A, {w(ang(P,B,C))}, is angle p b c", "traps"); said(f"Choice E, {w(bpc)}, is angle b p c", "traps"); said(f"Choice D, {w(co/2)}, is", "traps")
assert near(ang(A, B, D) + ang(D, B, C), co)
said(f"cut a corner into {w(ang(D,B,C))} and {w(ang(A,B,D))}", "traps")
said(f"Choice C, {w(ch[2])}, doesn't fit. angle b p c would have to be {w(180-ch[2])}", "traps"); said(f"only {w(180-ch[2]+2*base)} degrees", "traps")
# variant: 12 sides
m = 12
A, B, C, D, P = solve(m)
v = ang(A, P, B); b2 = ang(P, C, B)
assert near(v, 30) and v not in ch
said(f"{w(m)} sides give you {w(m-2)} triangles. that's {w((m-2)*180)} degrees", "variant-answer"); said(f"each one is {w(corner(m))} degrees", "variant-answer")
said(f"leaves {w(b2)} each at a and c. in triangle b c d, it's {w(ang(P,B,C))} each at b and d", "variant-answer"); assert near(b2, ang(C, D, B))
said(f"{w(b2)} plus {w(b2)}. {w(v)} degrees!", "variant-answer")
A, B, C, D, P = solve(6); assert ang(A, P, B) > x and ang(A, P, B) > v   # "hexagon: watch the angle open up"
print("all checks pass: answer", round(x), "variant", round(v))
