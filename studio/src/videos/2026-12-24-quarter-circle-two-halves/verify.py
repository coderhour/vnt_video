"""Verify geometry c1-770: quarter circle radius 12 minus two half circles. Run: python3 verify.py"""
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


def areas(R, n=1200):
    """Midpoint grid: (shaded, overlap, covered) inside the quarter circle of radius R."""
    s = o = u = 0; h = R / n
    for i in range(n):
        x = (i + .5) * h
        for j in range(n):
            y = (j + .5) * h
            if x * x + y * y > R * R: break
            a = (x - R / 2) ** 2 + y * y < R * R / 4; b = x * x + (y - R / 2) ** 2 < R * R / 4
            s += not (a or b); o += a and b; u += a or b
            if x < R / 2 and y < R / 2: assert a or b  # the square is all covered
    return s * h * h, o * h * h, u * h * h


class E:  # a + b*pi
    def __init__(s, a, b): s.a, s.b = a, b
    def v(s): return s.a + s.b * pi
    def __eq__(s, o): return (s.a, s.b) == (o.a, o.b)


def say(e):
    if e.a == 0: return w(e.b) + " pi"
    return f"{w(e.a)} minus {w(-e.b)} pi" if e.a > 0 else f"{w(e.b)} pi minus {w(-e.a)}"


ch, ci = [E(36, -9), E(-18, 9), E(-36, 18), E(-72, 36), E(0, 18)], 2
said(" ".join(f"Choice {l}: {say(c)}." for l, c in zip("ABCDE", ch)), "question")


def exact(R):
    r = R // 2; quarter, half = E(0, R * R // 4), E(0, r * r // 2)
    assert 2 * half.b == quarter.b
    sl = E(-r * r // 2, r * r // 4)
    return quarter, half, sl, E(2 * sl.a, 2 * sl.b)


for R in (12, 20):
    q, h, sl, ans = exact(R); s, o, u = areas(R)
    assert abs(s - ans.v()) < .06 and abs(o - ans.v()) < .06 and abs(u - (q.v() - ans.v())) < .06
q, h, sl, ans = exact(12)
assert ans == ch[ci]; said(say(ans) + ". That's choice C", "sol1-leaf")
said(f"area {w(12*12)} pi"); said(f"one fourth of that: {say(q)}"); said(f"area {w(6*6)} pi. so each half circle is {say(h)}"); said(f"two half circles make {w(2*h.b)} pi")
assert (6 - 6) ** 2 + 6 ** 2 == 6 ** 2 == 6 ** 2 + (6 - 6) ** 2  # P(6,6) is on both half circles
said(f"that quarter is {w(36/4)} pi. the triangle is half of six times six, {w(18)}"); said(f"one slice is {say(sl)}")
assert isclose(36 + 2 * 9 * pi, q.v() - ans.v()); said(f"{w(6*6)} plus {w(2*9)} pi")
# traps
assert ch[1] == sl and ch[3] == E(2 * ans.a, 2 * ans.b) and ch[4] == E(0, q.b / 2) and ch[0] == E(6 * 6, -36 // 4)
assert (q.v() - ans.v()) / q.v() > .8
assert isclose(q.v() - ans.v(), 36 + 18 * pi) and 36 + 18 * pi > q.v() / 2; said(f"cover {w(36)} plus {w(18)} pi. that's more than half, so {say(ch[4])} is too big", "traps")
said(f"choice a, {say(ch[0])}, is the six by six square minus a radius six quarter circle", "traps")
assert max((6 + 6 * cos(k / 1000 * pi), 6 * sin(k / 1000 * pi)) [1] for k in range(1001)) == 6 and isclose(6 + 6 * cos(pi / 2), 6)  # P is the top of the lower half circle
# choice A's leftover corner (square minus the quarter circle around a corner of the square) lies in the square, all covered: asserted in areas()
q, h, sl, v = exact(20)
said(f"the quarter circle is {say(q)}. each half circle has radius ten, so it's {say(h)}"); said(f"one slice is a quarter circle minus a triangle: {say(sl)}", "variant-answer"); assert sl == E(-10 * 10 // 2, 10 * 10 // 4); said(say(v) + ".", "variant-answer"); assert v == E(-100, 50)
print("all checks pass: answer 18pi-36, variant 50pi-100")

# --- Composition.tsx label spots (added by the builder): each label sits where the scene says it does ---
def _in(p, c, r): return (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 < r * r
def _h1(p): return _in(p, (6, 0), 6) and p[1] > 0
def _h2(p): return _in(p, (0, 6), 6) and p[0] > 0
assert _h1((9.2, 2.3)) and not _h2((9.2, 2.3)) and _h2((2.3, 9.2)) and not _h1((2.3, 9.2))   # 18pi labels, one half circle each
assert _h1((8.7, 2.4)) and not _h2((8.7, 2.4)) and _h2((2.4, 8.7)) and not _h1((2.4, 8.7))   # 9pi labels on the outside quarters
assert hypot(5, 13.3) > 12                                                                  # the "whole = 36pi" label sits above the arc, off the gray part
assert _in((15, 5), (10, 0), 10) and not _in((15, 5), (0, 10), 10) and _in((5, 15), (0, 10), 10) and not _in((5, 15), (10, 0), 10)  # 50pi labels (R = 20)
print("composition label checks pass")

# --- ruler rule (added by the reviewer): EXEMPT, because the figure is rigid. The 12 only sets the size: shaded / radius^2 is the same number for every
# radius, so any true drawing is to scale (precedent: 2026-12-14-three-arcs-leaves). A 12-ruler area estimate therefore does land on C; no length label can stop that.
# What is asserted: rigidity, and that neither label before the pause (12, and 6 in `asked`) is itself nearest the answer.
assert all(isclose(exact(R)[3].v() / R ** 2, exact(12)[3].v() / 144) for R in (4, 20, 100))
assert all(nearest(lab, [c.v() for c in ch]) != ch[ci].v() for lab in (12, 6))
print("figure is rigid; labels 12 and 6 are not nearest C")
