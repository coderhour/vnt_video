"""Checks for 2026-12-24-crossing-lines-abf (amc_practice_amc8_mock_test_template:c2-439). Exact geometry; every spoken number is computed, then looked up in narration.json."""
import json
from fractions import Fraction as F
from pathlib import Path
T = {s["id"]: " ".join(s["lines"]) for s in json.load(open(Path(__file__).with_name("narration.json")))["scenes"]}
O = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TN = "twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    """Number -> spoken words."""
    n = F(n)
    if n.denominator == 3 and n > 1: return f"{w(n.numerator)} over three"
    assert n.denominator == 1, n
    n = int(n)
    if n < 20: return O[n]
    if n < 100: return TN[n // 10 - 2] + ("-" + O[n % 10] if n % 10 else "")
    return O[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")


def said(scene, *frags):
    for f in frags: assert f.lower() in T[scene].lower(), (scene, f)


def area(*p):
    return abs(sum(F(p[i-1][0]) * p[i][1] - F(p[i][0]) * p[i-1][1] for i in range(len(p)))) / 2


def meet(a, b, c, d):
    """Intersection of lines ab and cd."""
    k = lambda p, q: (q[1]-p[1], p[0]-q[0], (q[1]-p[1])*p[0] + (p[0]-q[0])*p[1])
    (a1, b1, c1), (a2, b2, c2) = k(a, b), k(c, d)
    D = F(a1*b2 - a2*b1)
    return ((c1*b2 - c2*b1) / D, (a1*c2 - a2*c1) / D)


def mid(p, q): return (F(p[0]+q[0], 2), F(p[1]+q[1], 2))


def grid(poly, S=60):
    """Independent area check: count midpoints of a fine grid inside the convex polygon (float)."""
    p = [(float(x), float(y)) for x, y in poly]
    X, Y = max(x for x, _ in p), max(y for _, y in p); n = 0; N = S * 5
    for i in range(N):
        for j in range(N):
            x, y = (i+.5)*X/N, (j+.5)*Y/N
            c = [(p[k][0]-p[k-1][0])*(y-p[k-1][1]) - (p[k][1]-p[k-1][1])*(x-p[k-1][0]) for k in range(len(p))]
            n += all(v >= 0 for v in c) or all(v <= 0 for v in c)
    return n * X * Y / N / N


nearest = lambda v: min(choices, key=lambda c: abs(c - v))

choices, correct_index = [24, 30, 32, 36, 48], 2


def fig(a, b, de):
    A, B, C, D = (0, 0), (a, 0), (a, b), (0, b); E = (de, b); P = meet(A, E, B, D)
    return A, B, C, D, E, P


A, B, C, D, E, F_ = fig(12, 8, 6)
assert E == mid(C, D)
ans = area(A, B, F_); assert ans == choices[correct_index] == 32 and abs(grid([A, B, F_]) - 32) < .4
said("question", "A B equal to twelve and A D equal to eight", *[w(c) for c in choices])
h = F_[1]; assert h == 2 * (8 - h) and 8 - h == F(8, 3) and h == 5 + F(1, 3)
said("sol1-height", f"each part is {w(8-h)}. Two parts make {w(h)}", "five and one third")
said("sol1-area", f"six. Six times {w(h)} is {w(96)} over three", f"{w(ans)} square units"); assert 6 * h == F(96, 3) == ans
abd = area(A, B, D); fb = F(12 - F_[0], 12); assert fb == F(2, 3) and abd * fb == ans
said("sol2", f"Twelve times eight is {w(area(A, B, C, D))}, and half of that is {w(abd)}", f"Two thirds of {w(abd)} is {w(ans)}")
# traps
assert abd == 48; said("traps", f"{w(abd)} is all of triangle A B D")
c = mid(A, C); assert area(A, B, c) == 24 and h > c[1]; said("traps", f"Half of twelve times {w(c[1])} is {w(24)}")
assert F(3, 4) * 8 == 6 and 6 * 6 == 36; said("traps", "Thirty-six? ", "height of six", "two thirds of the way up")
assert int(h) == 5 and 6 * 5 == 30; said("traps", "Thirty? ", "down to five")
# variant
A, B, C, D, E, F_ = fig(9, 8, 3); v = area(A, B, F_); assert v == 27
h = F_[1]; assert 8 - h == F(8, 4) and h == 3 * (8 - h)
said("variant", "A B equal to nine and A D equal to eight", "three away from D")
said("variant-answer", f"each part is {w(8-h)}", f"which is {w(h)}. Half of nine times {w(h)}", f"{w(v)} square units")
# off-scale drawing before the pause: height drawn at 0.88 x its true value; ruler = either labelled side
k = F(88, 100); assert nearest(ans * k) == 30 and nearest(ans / k) == 36
print("all checks pass: 32, variant 27")
