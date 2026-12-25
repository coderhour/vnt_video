"""Checks for 2026-12-24-window-pane-def (amc_practice_amc8_mixed_template:c1-963). Exact geometry; every spoken number is computed, then looked up in narration.json."""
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

choices, correct_index = [6, 9, 12, 18, 24], 2


def fig(s, de):
    A, B, C, D = (0, s), (s, s), (s, 0), (0, 0); E = (de, 0); P = meet(A, E, B, D)
    return A, B, C, D, E, P


A, B, C, D, E, F_ = fig(12, 6)
assert E == mid(C, D)
ans = area(D, E, F_); assert ans == choices[correct_index] == 12 and abs(grid([D, E, F_]) - 12) < .2
said("question", "side length twelve", *[w(c) for c in choices]); said("asked", f"it's {w(E[0])}")
h = F_[1]; assert 12 - h == 2 * h
said("sol1-height", f"each part is {w(h)}. F sits {w(h)} above")
said("sol1-area", f"Six times {w(h)} is {w(6*h)}, and half of that", f"{w(ans)} square units")
x = area(D, E, F_); assert area(C, E, F_) == x and area(A, D, F_) == area(C, D, F_) == 2 * x and area(A, D, E) == 3 * x == 36
said("sol2", f"Twelve times six is {w(72)}, and half is {w(3*x)}", f"Three slices make {w(3*x)}, so one slice is {w(x)}")
# traps
assert F(12 * h, 2) == 24; said("traps", f"Half of twelve times {w(h)} is {w(F(12*h, 2))}")
ctr = mid(A, C); assert ctr[1] == 6 and area(D, E, ctr) == 18
said("traps", f"Half of six times six is {w(18)}", f"only {w(h)} up")
assert F(12, 4) == 3 and F(6 * 3, 2) == 9 and h / 12 == F(1, 3); said("traps", "Nine? ", "height of three")
assert ans / 2 == 6; said("traps", "Six? ")
# variant
A, B, C, D, E, F_ = fig(30, 6); v = area(D, E, F_); assert v == 15 and v not in choices and abs(grid([D, E, F_]) - 15) < .3
h = F_[1]; assert F(6, 30) == F(1, 5) and 1 + 5 == 6 and h == F(30, 6) == 5 and 30 - h == 5 * h
said("variant", "side length thirty", "six away from D")
said("variant-answer", "one to five", f"Six parts make thirty, so each part is {w(F(30, 6))}", f"so it's {w(h)}. Half of six times {w(h)}", f"{w(v)} square units")
# off-scale drawing before the pause: drawn height = 0.85 x width, the only length label is 12 on side AB
k = F(85, 100); assert nearest(ans * k) == 9
print("all checks pass: 12, variant 15")
