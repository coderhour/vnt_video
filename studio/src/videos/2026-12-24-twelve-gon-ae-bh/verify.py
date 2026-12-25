"""Verify mock c2-401: angle APB where diagonals AE and BH of a regular 12-gon cross. Run: python3 verify.py"""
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


L12 = "ABCDEFGHIJKL"


def solve(n):
    V = poly(n)
    return V, cross(V[0], V[4], V[1], V[7])   # AE and BH


ch, ci = [30, 45, 60, 75, 90], 2
said(" ".join(f"Choice {l}: {w(c)}{' degrees' if l == 'A' else ''}." for l, c in zip("ABCDE", ch)), "question")
n = 12; O = (0, 0)
V, P = solve(n); A, B, C, D, E, F, G, H, I, J, K, L = V
x = ang(A, P, B); assert near(x, ch[ci])
said(w(x) + " degrees! That's choice " + "ABCDE"[ci], "sol1-p"); hidden(x, "Sixty degrees! That's choice C.")
# solution 1
c = 360 / n
said(f"shared by {w(n)} sides, that's {w(c)} degrees per side at o", "sol1")
assert (7 - 1) % n == (1 - 7) % n == 6; said(f"{w(6)} times {w(c)} is {w(6*c)}. so b h goes straight through o", "sol1"); assert near(dist(B, O) + dist(O, H), dist(B, H))
base = ang(A, B, O); assert near(base, (180 - c) / 2) and near(base, ang(B, A, O)) and near(base, ang(A, B, P))
said(f"{w(180)} minus {w(c)}: {w(180-c)}. that's {w(base)} degrees each. p sits on b o, so angle a b p is {w(ang(A,B,P))}", "sol1-b")
assert near(dist(B, P) + dist(P, O), dist(B, O))
aoe = ang(A, O, E); eao = ang(E, A, O); bae = ang(B, A, E)
said(f"angle a o e is {w(4)} times {w(c)}: {w(aoe)}", "sol1-a"); said(f"take {w(aoe)} from {w(180)}, and split the rest in half. that's {w((180-aoe)/2)} degrees each", "sol1-a"); assert near(eao, (180 - aoe) / 2)
assert near(bae, base - eao); said(f"b a o is {w(base)}, from triangle a o b. take away angle e a o, which is {w(eao)}. so angle b a e is {w(bae)}", "sol1-a")
said(f"{w(180)}, minus {w(bae)}, minus {w(base)}", "sol1-p"); assert near(180 - bae - base, x)
# solution 2
cor = ang(L, A, B); assert near(cor, 2 * base) and near(cor, corner(n)); slices = [ang(V[k], A, V[k + 1]) for k in range(1, n - 1)]
assert len(slices) == n - 2 and all(near(t, slices[0]) for t in slices)
said(f"that's {w(cor)} degrees. lines from a cut it into {w(len(slices))} slices", "sol2"); said(f"each slice is {w(slices[0])} degrees", "sol2")
s1 = slices[0]; assert near(ang(B, E, A), s1) and near(ang(E, B, H), 3 * s1) and near(s1 + 3 * s1, x)
said(f"looks across side a b: {w(s1)}", "sol2-cross"); said(f"looks across {', '.join(L12[4:8])}. that's {w(3)} sides: {w(ang(E,B,H))}", "sol2-cross"); said(f"{w(4)} sides, at {w(s1)} degrees each. {w(4*s1)} again", "sol2-cross")
# traps
said(f"Choice A, {w(c)}, is one side seen from the center: {w(360)} divided by {w(n)}", "traps"); assert dist(P, O) > .1
said(f"Choice B, {w(bae)}, is angle b a e", "traps"); said(f"Choice D, {w(base)}, is angle a b p", "traps"); said(f"Choice E, {w(ch[4])}, is", "traps"); assert ch[4] == 90
# variant: nine sides, same letters
m = 9; V, P = solve(m); A, B, H = V[0], V[1], V[7]
v = ang(A, P, B); assert near(v, 80) and v not in ch
cs = 360 / m; said(f"{w(360)} over {w(m)} is {w(cs)} degrees per side", "variant-sol"); said(f"half of that is {w(cs/2)} per side from a corner, just like {w(s1)} was half of {w(c)}", "variant-sol")
a1, b1 = ang(B, A, V[4]), ang(A, B, H)
said(f"looks across b, c, d, e: {w(3)} sides. {w(3)} times {w(cs/2)} is {w(a1)}", "variant-sol"); said(f"looks across a, i, h: {w(2)} sides. {w(2)} times {w(cs/2)} is {w(b1)}", "variant-sol")
assert near(a1, 3 * cs / 2) and near(b1, 2 * cs / 2)
said(f"take {w(a1)} and {w(b1)} from {w(180)}. {w(v)} degrees!", "variant-sol")
said(f"with {w(n)} sides, that's {w(s1)} degrees", "recap")
print("all checks pass: answer", round(x), "variant", round(v))
