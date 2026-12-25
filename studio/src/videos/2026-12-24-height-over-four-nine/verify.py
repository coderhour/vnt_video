"""Verify geometry c1-597: altitude to the hypotenuse, pieces 4 and 9. Run: python3 verify.py"""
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


def height(p, q):
    """Height h with angle C = 90, found numerically (D at the origin, C = (0,h))."""
    lo, hi = 0, 1000
    for _ in range(100):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if ang((-p, 0), (0, m), (q, 0)) > 90 else (lo, m)
    return lo


ch, ci = [6, 9, 13, 18, 36], 0
spoken_choices(ch)
h = height(4, 9)
assert isclose(h, ch[ci]); said(w(h) + "! That's choice A", "sol1-ratio")
A, B, C, D = (-4, 0), (9, 0), (0, h), (0, 0)
blue, orange = ang(C, A, B), ang(C, B, A)
assert isclose(blue + orange, 90) and isclose(ang(A, C, D), orange) and isclose(ang(B, C, D), blue)
assert isclose(4 / h, h / 9); said("four over c d equals c d over nine"); said(f"four times nine, which is {w(4*9)}")
AC2, BC2 = dist(A, C) ** 2, dist(B, C) ** 2
assert isclose(AC2, 16 + h * h) and isclose(BC2, 81 + h * h) and isclose(AC2 + BC2, 13 ** 2)
said(f"a c squared is {w(4**2)} plus h squared"); said(f"b c squared is {w(9**2)} plus h squared"); said(f"{w(4+9)} squared, which is {w(13**2)}")
said(f"{w(16+81)} plus two h squared equals {w(169)}"); said(f"two h squared is {w(169-97)}, h squared is {w(72/2)}, and h is {w(h)}")
# traps
assert isclose(ch[4], h * h) and ch[3] == 36 / 2 and ch[2] == 4 + 9 and ch[1] == 9
assert isclose(ang((0, 9), (9, 0), (0, 0)), 45)  # CD = DB makes angle B 45, so angle A 45 and AD = CD = 9
# variant
v = height(5, 45)
assert isclose(v, 15) and v not in ch
said("a d is five and d b is forty-five", "variant"); said("five over c d equals c d over forty-five"); said(f"five times forty-five, which is {w(5*45)}"); said(w(v) + "!", "variant-answer")
a2, b2 = 5 ** 2 + v * v, 45 ** 2 + v * v
assert isclose(a2, 250) and isclose(b2, 2250) and isclose(a2 + b2, (5 + 45) ** 2)
said(f"a c squared is {w(a2)}, and b c squared is two thousand {w(b2-2000)}"); said(f"two thousand {w(a2+b2-2000)}, which is {w(50)} squared. and a b is {w(5+45)}")
# variant question reuses the exact 4-9-6 figure: rulers read 7.5 and 30, not 15
assert isclose(5 * 6 / 4, 7.5) and isclose(45 * 6 / 9, 30)
# pre-pause figure: AD : DB : CD drawn 4 : 9 : 7.6, so every labelled ruler lands nearest 9, not 6
assert nearest(7.6, ch) == 9 and 77 < ang(A, (0, 7.6), B) < 78
print("all checks pass: answer 6, variant 15")
