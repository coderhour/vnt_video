"""Verify mixed c1-670: angle APE where diagonals AC and BE of a regular pentagon cross. Run: python3 verify.py"""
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


def poly(n): return [(cos(2 * pi * k / n), sin(2 * pi * k / n)) for k in range(n)]


def cross(a, b, c, d):
    r, s = (b[0] - a[0], b[1] - a[1]), (d[0] - c[0], d[1] - c[1])
    t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / (r[0] * s[1] - r[1] * s[0])
    assert 0 < t < 1
    return (a[0] + t * r[0], a[1] + t * r[1])


ch, ci = [36, 54, 72, 90, 108], 2
spoken_choices(ch)
A, B, C, D_, E = poly(5); P = cross(A, C, B, E)
x = ang(A, P, E); assert isclose(x, ch[ci]); said(w(x) + " degrees! That's choice C", "sol1-cross")
corner, base, apb = ang(E, A, B), ang(P, A, B), ang(A, P, B)
assert isclose(corner, 3 * 180 / 5) and isclose(corner, ang(A, B, C)) and isclose(base, (180 - corner) / 2) and isclose(base, ang(P, B, A)) and isclose(apb, 180 - 2 * base)
said(f"three times {w(180)} is {w(540)}"); said(f"divided by five is {w(corner)} degrees each"); said(f"angle p a b is {w(base)}"); said(f"angle p b a is {w(base)} too")
said(f"that leaves {w(apb)} degrees for angle a p b"); said(f"{w(180)} minus {w(apb)}", "sol1-cross")
pae, aep = ang(P, A, E), ang(A, E, P)
said(f"angle p a e is {w(pae)}. and angle a e p is {w(aep)}"); said(f"minus {w(pae)} minus {w(aep)} is {w(180-pae-aep)} again")
assert isclose(dist(E, P), dist(E, A))
assert w(ch[2]) not in " ".join(SC[s] for s in ("intro", "asked", "sol1-corner", "sol1-iso"))
# traps
assert isclose(ch[0], base) and isclose(ch[4], apb) and isclose(ch[1], corner / 2) and isclose(90 + 2 * base, 162); said(f"only {w(90+2*base)} degrees")
for p, v, q, d in ((E, A, B, C), (A, B, C, E)):  # each diagonal's cut of the corner it leaves
    assert sorted(round(ang(p, v, d) if k else ang(q, v, d)) for k in (0, 1)) == [36, 72]
# variant: hexagon ABCDEF, AC and BF
A, B, C, D_, E, F = poly(6); P = cross(A, C, B, F)
v = ang(A, P, F); assert isclose(v, 60) and v not in ch and isclose(ang(A, B, C), 4 * 180 / 6)
said(f"that's {w(4*180)} degrees"); said(f"each one is {w(ang(A,B,C))} degrees"); said(f"leaves {w(ang(B,A,C))} each at a and c"); assert isclose(ang(A, B, F), 30) and isclose(ang(A, F, B), 30) and isclose(ang(A, C, B), 30)
said(f"angle a p b is {w(ang(A,P,B))}"); said(w(v) + " degrees!", "variant-answer")
# the drawn figures (Composition.tsx): regular, P on both diagonals, angles true
import re
SRC = open(HERE + "/Composition.tsx").read()
bp = {k: (float(a), float(b)) for k, a, b in re.findall(r"([A-EP]): \[([\d.]+), ([\d.]+)\]", re.search(r"const BP.*", SRC).group())}
h = 0.8660254
assert "A: [-R / 2, h], B: [R / 2, h], C: [R, 0], D: [R / 2, -h], E: [-R / 2, -h], F: [-R, 0], P: [0, h / 1.5]" in SRC
hx = dict(A=(-.5, h), B=(.5, h), C=(1, 0), D=(.5, -h), E=(-.5, -h), F=(-1, 0), P=(0, h / 1.5))
for fig, names, want in ((bp, "ABCDE", 72), (hx, "ABCDEF", 60)):
    n = len(names); L = names[-1]; side = dist(fig["A"], fig["B"])
    for i in range(n):
        p, q, r = (fig[names[(i + j) % n]] for j in range(3))
        assert isclose(dist(p, q), side, rel_tol=.002) and isclose(ang(p, q, r), 180 - 360 / n, abs_tol=.1)
    assert dist(cross(fig["A"], fig["C"], fig["B"], fig[L]), fig["P"]) < .001 * side
    assert isclose(ang(fig["A"], fig["P"], fig[L]), want, abs_tol=.1)
print("all checks pass: answer 72, variant 60")
