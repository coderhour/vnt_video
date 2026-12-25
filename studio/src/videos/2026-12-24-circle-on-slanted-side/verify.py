"""Verify geometry c1-812: circle centered on the hypotenuse, touching legs 6 and 12. Run: python3 verify.py"""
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


def rad(b, a):
    """Center (r, r) on the line from A(0,b) to B(a,0), found by bisection on the line's height."""
    lo, hi = 0, max(a, b)
    for _ in range(100):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if b - b * m / a > m else (lo, m)
    return lo


H = lambda x: 6 - x / 2  # height of the slanted side, x across from AC
ch, ci = [3, 4, 5, 6, 9], 1
spoken_choices(ch)
r = rad(6, 12)
assert isclose(r, ch[ci]); said(w(r) + "! That's choice B", "sol1-area")
assert [c for c in ch if isclose(H(c), c)] == [4]
# solution 1
assert 0 < r < 6 and 6 * r / 2 == 3 * r and 12 * r / 2 == 6 * r and isclose(3 * r + 6 * r, 6 * 12 / 2)
said(f"half of six r is {w(3)} r"); said(f"half of twelve r is {w(6)} r"); said(f"that's {w(9)} r"); said(f"times six, times twelve: {w(36)}"); said(f"{w(9)} r equals {w(36)}")
# solution 2
assert 12 / 6 == 2 and isclose(r, 2 * (6 - r)); said("r equals twelve minus two r"); said(f"three r equals twelve, so r is {w(12/3)}")
# traps
assert ch[0] == 6 / 2 and H(0) == 6 == ch[3] and H(6) < 6 and ch[4] == (6 + 12) / 2 > H(0) and H(5) == 3.5
said("five across, the slanted side is only three and a half high")
said(f"center would be {w(ch[3])} across too, and there the slanted side is only {w(H(6))} high", "traps")
# variant: legs 10 and 40
v = rad(10, 40)
assert isclose(v, 8) and isclose(5 * v + 20 * v, 10 * 40 / 2) and v not in ch
said("a c is ten and b c is forty", "variant"); said(f"{w(10/2)} r and {w(40/2)} r, so {w(25)} r together"); said(f"{w(200)}.", "variant-answer"); said(w(v) + "!", "variant-answer")
assert 40 / 10 == 4 and isclose(10 - v, 2) and isclose(4 * 2, v)
said(f"two down from a is {w(10-2)} up and {w(4*2)} across", "variant-answer")
# variant question reuses the exact 6-12 figure (AC 300, BC 600, r 200 px): rulers read 6.7 and 13.3, not 8
assert round(10 * 200 / 300) == 7 and round(40 * 200 / 600) == 13
# pre-pause figure drawn 260 x 832 px: rulers made of either label land on wrong choices
a, b = 832, 260; q = a * b / (a + b)
assert isclose(q, 198.095, abs_tol=.01) and nearest(6 * q / b, ch) == 5 and nearest(12 * q / a, ch) == 3
print("all checks pass: answer 4, variant 8")
