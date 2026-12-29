"""Verify mixed c1-634: angle AXB where diagonals AD and BE of a regular octagon cross. Run: python3 verify.py"""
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


ch, ci = [30, 45, 60, 90, 135], 1
said(" ".join(f"Choice {l}: {w(c)}." for l, c in zip("ABCDE", ch)), "question")


def solve(n):
    A, B, C, D, E = poly(n)[:5]
    return A, B, C, D, E, cross(A, D, B, E)


n = 8; A, B, C, D, E, X = solve(n)
x = ang(A, X, B); assert near(x, ch[ci])
said(w(x) + " degrees! That's choice " + "ABCDE"[ci], "sol1-x"); hidden(x, "Forty-five degrees! That's choice B.")
co, green = ang(A, B, C), ang(B, A, D); assert near(co, corner(n)) and near(co, ang(B, C, D))
said(f"{w(n)} minus {w(2)}: {w(n-2)} triangles. {w(n-2)} times {w(180)} is {w((n-2)*180)}. {w(n)} corners share it: {w(co)} degrees each", "sol1-corner")
# ABCD and BCDE are congruent, corner by corner
for p, r in ((A, B), (B, C), (C, D), (D, E)):
    for p2, r2 in ((A, B), (B, C), (C, D), (D, E)): assert near(dist(p, p2), dist(r, r2))
assert near(green, ang(C, B, E)) and near(ang(X, A, B), green) and near(ang(A, B, X), co - green) and near(green + ang(A, B, X), co) and near(180 - co, x)
said(f"a whole octagon corner, {w(co)}, with a green one taken away", "sol1-x"); said(f"together they make exactly {w(co)}. so the angle at the crossing is {w(180)} minus {w(co)}", "sol1-x")
# solution 2
abe = ang(A, B, E); assert near(ang(C, D, A), green) and near(2 * green + 2 * co, 360) and near(abe, co - green) and near(180 - green - abe, x)
said(f"{w(360)} degrees", "sol2"); said(f"take {w(co)} each. together that's {w(2*co)}. {w(360-2*co)} is left for a and d", "sol2"); said(f"they get {w(green)} each", "sol2")
said(f"a b e is {w(co)} minus {w(green)}: {w(abe)}", "sol2"); said(f"take {w(green)} and {w(abe)} from {w(180)}. {w(x)} again", "sol2")
# traps
said(f"Choice E, {w(co)}, is a whole corner", "traps"); said(f"Choice D, {w(abe)}, is angle a b e", "traps"); said(f"Choice C, {w(180/3)}, is", "traps"); said(f"but one is {w(abe)}", "traps")
said(f"Choice A, {w(ch[0])}, doesn't fit. with {w(green)} and {w(abe)}, the triangle would add up to only {w(ch[0]+green+abe)}", "traps"); assert ch[0] + green + abe < 180
# variant
m = 9; A, B, C, D, E, X = solve(m); v = ang(A, X, B); assert near(v, 40) and v not in ch and near(ang(B, A, D), ang(C, B, E)) and near(ang(X, A, B) + ang(A, B, X), corner(m))
said(f"{w(m-2)} triangles hold {w((m-2)*180)} degrees. {w(m)} corners share it: {w(corner(m))} each", "variant-answer"); said(f"one whole corner: {w(corner(m))}. take {w(corner(m))} from {w(180)}. {w(v)} degrees!", "variant-answer")
# the drawn figure (Composition.tsx): same formula as vk(), letters in order, every arc on the angle it stands for
import re
TSX = open(HERE + "/Composition.tsx").read()
assert "(90 + 180 / g.n - (360 / g.n) * k) * Math.PI) / 180" in TSX and "const NM = 'ABCDEFGHIJ'" in TSX
def drawn(n):
    P = {c: (cos(math.radians(90 + 180 / n - 360 / n * k)), sin(math.radians(90 + 180 / n - 360 / n * k))) for k, c in enumerate("ABCDEFGHIJ"[:n])}
    v = list(P.values())
    assert all(v[k][0] * v[(k+1) % n][1] - v[k][1] * v[(k+1) % n][0] < 0 for k in range(n))  # y down: counterclockwise on screen, next letter = next corner
    assert near(P["A"][1], P["B"][1]) and P["A"][0] < P["B"][0] and near(P["A"][1], max(p[1] for p in v))  # AB is the bottom side
    P["X"] = cross(P["A"], P["D"], P["B"], P["E"])
    return P
ARCS = re.findall(r"<(?:Arc|Square) V=\{(\S+?)\} P=\{(\S+?)\} Q=\{(\S+?)\}", TSX)
names = [tuple({"C_": "C", "bx": "B"}.get(t, t.split(".")[-1]) for t in a) for a in ARCS if not any("vk" in t for t in a)]
assert len(names) >= 25 and ("X", "A", "B") in names and not any(a[0] == "X" and {*a[1:]} != {"A", "B"} for a in names)
for n in (8, 9):
    P, g = drawn(n), 180 / n * 2
    want = {"A:BD": g, "A:BX": g, "D:AC": g, "B:CE": g, "B:AC": corner(n), "C:BD": corner(n), "B:AE": corner(n) - g, "B:AX": corner(n) - g, "X:AB": {8: 45, 9: 40}[n]}
    for V_, p, q in names: assert near(ang(P[p], P[V_], P[q]), want[V_ + ":" + "".join(sorted(p + q))]), (n, V_, p, q)
drawn(10)
print("all checks pass: answer", round(x), "variant", round(v))
