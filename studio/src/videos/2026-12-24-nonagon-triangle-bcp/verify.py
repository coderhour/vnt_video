"""Verify mixed c1-650: angle BCP, equilateral triangle ABP inside a regular 9-gon. Run: python3 verify.py"""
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


def solve(n, side=1):
    V = poly(n); A, B, C = V[:3]
    out = []
    for t in (pi / 3, -pi / 3):   # both apexes; the inner one is nearer the center
        dx, dy = B[0] - A[0], B[1] - A[1]
        out.append((A[0] + dx * cos(t) - dy * sin(t), A[1] + dx * sin(t) + dy * cos(t)))
    out.sort(key=lambda p: hypot(*p))
    return A, B, C, out[0 if side == 1 else 1]


ch, ci = [40, 45, 50, 55, 80], 2
said("is it " + ", ".join(w(c) for c in ch[:4]) + ", or " + w(ch[4]) + "?", "question")
n = 9; A, B, C, P = solve(n)
assert hypot(*P) < cos(pi / n)   # P is inside the polygon
x = ang(B, C, P); assert near(x, ch[ci])
said(w(x) + " degrees! That's choice " + "ABCDE"[ci], "sol1-iso"); hidden(x, "Fifty degrees! That's choice C.")
co, pbc = ang(A, B, C), ang(P, B, C); assert near(co, corner(n)) and near(ang(A, B, P), 60) and near(pbc, co - 60)
said(f"{w(n)} minus {w(2)}: {w(n-2)} triangles. {w(n-2)} triangles hold {w(n-2)} times {w(180)}. that's {w((n-2)*180)} degrees", "sol1-corner")
said(f"{w((n-2)*180)} divided by {w(n)} is {w(co)}", "sol1-corner"); said(f"splits its {w(co)} degrees", "sol1-split"); said(f"p b c: {w(co)} minus {w(60)}, which is {w(pbc)} degrees", "sol1-split")
assert near(dist(B, P), dist(A, B)) and near(dist(A, B), dist(B, C)) and near(ang(B, P, C), x) and near((180 - pbc) / 2, x)
said(f"share {w(180)} minus {w(pbc)}. that's {w(180-pbc)} degrees", "sol1-iso")
# solution 2: circle centered at B through A, P, C
acp, bca = ang(A, C, P), ang(B, C, A)
assert near(acp, 60 / 2) and near(bca, (180 - co) / 2) and near(bca + acp, x) and ang(A, B, C) > 60 and near(ang(A, B, P) + pbc, co)   # C is outside the short arc AP
said(f"half of that: {w(acp)} degrees", "sol2-circle"); said(f"{w(180)} minus {w(co)} is {w(180-co)}. split in half, each base angle is {w(bca)}", "sol2-add"); said(f"{w(bca)} plus {w(acp)} is {w(x)} again", "sol2-add")
# traps
said(f"Choice E, {w(pbc)}, is angle p b c", "traps"); said(f"Choice A, {w(pbc/2)}, is what you'd get if you just took half of that {w(pbc)}", "traps")
assert near((180 - co / 2) / 2, ch[3]); said(f"Choice D, {w(ch[3])}, is", "traps"); said(f"exactly in half: {w(co/2)} and {w(co/2)}", "traps")
said(f"leaves {w(180-co/2)} for the two equal angles, and half of that is {w((180-co/2)/2)}", "traps")
assert near(180 - 2 * ch[1], 90); said(f"Choice B, {w(ch[1])}, would need a right angle at b. we found {w(pbc)} there, not {w(180-2*ch[1])}", "traps")
# variant: ten sides
m = 10; A, B, C, P = solve(m); v = ang(B, C, P); assert near(v, 48) and v not in ch and hypot(*P) < cos(pi / m)
said(f"{w(m-2)} triangles hold {w((m-2)*180)} degrees. {w(m)} corners share it: {w(corner(m))} each. take away {w(60)}. so angle p b c is {w(ang(P,B,C))}", "variant-answer")
said(f"{w(180)} minus {w(ang(P,B,C))}. that's {w(180-ang(P,B,C))}, so take half. {w(v)} degrees!", "variant-answer")
for k, y in ((9, x), (10, v)):   # triangle outside: the angle at C shrinks
    A, B, C, P = solve(k, 2); assert ang(B, C, P) < y
print("all checks pass: answer", round(x), "variant", round(v), "outside (never shown)", round(ang(B, C, P), 6))
# every "NN°" label in Composition.tsx sits on an angle that really measures NN in the figure as drawn there
import re
SRC = open(HERE + "/Composition.tsx").read()
G9 = {k: (float(a), float(b)) for k, a, b in re.findall(r"^  ([A-IP]): \[([\d.]+), ([\d.]+)\],", SRC, re.M)}
assert len(G9) == 10
G10 = {}; q = (96.7, 223.1)   # same recipe as BANK10
for i, k in enumerate("ABCDEFGHIJ"):
    G10[k] = q; q = (q[0] + 66.6 * cos(i * pi / 5), q[1] - 66.6 * sin(i * pi / 5))
assert dist(q, (96.7, 223.1)) < 1e-6   # the 10-gon closes
G10["P"] = (130, 223.1 - 66.6 * 3 ** .5 / 2)
for g, k in ((G9, 9), (G10, 10)):
    ring = "ABCDEFGHIJ"[:k]
    for i in range(k):
        a, b, c = (g[ring[(i + j) % k]] for j in range(3))
        assert abs(dist(a, b) - 66.6) < .15 and abs(ang(a, b, c) - corner(k)) < .15, ring[i]
    assert all(abs(dist(g[u], g[v]) - 66.6) < .15 for u, v in ("AB", "BP", "PA"))
labels = 0
for name, body in re.findall(r"^const (\w+): (?:SceneComponent|React\.FC)\b(.*?)^};", SRC, re.S | re.M):
    g = dict(G10 if "mk10(" in body else G9)
    if "bisDir" in body:   # the false bisector of the traps
        d = float(re.search(r"bisDir = \((-?\d+) \* Math.PI\)", body)[1]) * pi / 180
        g["bis"] = (g["B"][0] + cos(d), g["B"][1] + sin(d))
    n_deg = len(re.findall(r"\d+°</AngLab>", body))
    found = re.findall(r"<AngLab V=\{(\w+)\} P=\{(\w+)\} Q=\{(\w+)\}[^\n]*?>(\d+)°</AngLab>", body)
    assert len(found) == n_deg, name
    for v, a, b, deg in found:
        assert abs(ang(g[a], g[v], g[b]) - int(deg)) < .15, (name, v, a, b, deg); labels += 1
assert labels == len(re.findall(r"\d+°</(?:AngLab|Lab)>", SRC)) and labels >= 10
print("angle labels match the drawing:", labels)
