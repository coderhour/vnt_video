"""Checks for 2026-12-24-square-two-cuts-pmcd (amc_practice_amc8_geometry_template:c1-007). Exact geometry; every spoken number is computed, then looked up in narration.json."""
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

choices, correct_index = [48, 54, 60, 66, 72], 2


def fig(s, bm):
    A, B, C, D = (0, 0), (s, 0), (s, s), (0, s); M = (s, bm); P = meet(A, M, B, D)
    return A, B, C, D, M, P


A, B, C, D, M, P = fig(12, 6)
assert M == mid(B, C)
ans = area(P, M, C, D); assert ans == choices[correct_index] == 60 and abs(grid([P, M, C, D]) - 60) < .5
said("question", f"side length {w(12)}", *[w(c) for c in choices])
sq, bcd, dbm, pbm = area(A, B, C, D), area(B, C, D), area(D, B, M), area(P, B, M)
bp = (P[1]-B[1]) / F(D[1]-B[1]); assert bp == F(1, 3) and area(A, B, D) == bcd
said("sol1-half", f"twelve times twelve: {w(sq)}", f"is half: {w(bcd)}")
said("sol1-corner", f"Half of {w(bcd)} is {w(dbm)}", f"one third of {w(dbm)}: {w(pbm)}", f"{w(bcd)} minus {w(pbm)}", f"{w(ans)} square units")
abm, apd = area(A, B, M), area(A, P, D); assert apd == F(2, 3) * bcd and abm == F(12 * 6, 2)
said("sol2", f"Twelve times six is {w(72)}, and half is {w(abm)}", f"Two thirds of {w(area(A, B, D))} is {w(apd)}", f"{w(sq)} minus {w(abm)} minus {w(apd)} leaves {w(ans)}")
# traps
assert bcd == 72; said("traps", f"{w(bcd)} is all of triangle B C D", f"which is {w(pbm)}")
c1 = area(mid(B, D), B, M); assert mid(B, D) == mid(A, C) and c1 == dbm / 2 and bcd - c1 == 54
said("traps", f"half of {w(dbm)}, {w(c1)}. {w(bcd)} minus {w(c1)} is {w(bcd-c1)}")
c2 = F(2, 3) * dbm; assert bcd - c2 == 48
said("traps", f"two thirds of {w(dbm)}, {w(c2)}. {w(bcd)} minus {w(c2)} is {w(bcd-c2)}")
assert bcd - pbm / 2 == 66; said("traps", f"{w(66)}? ", f"once too often, and took only {w(pbm/2)} from {w(bcd)}")
# variant
A, B, C, D, M, P = fig(20, 5); v = area(P, M, C, D); assert v == 190
bcd, dbm, pbm = area(B, C, D), area(D, B, M), area(P, B, M); assert F(P[1], 20) == F(1, 5)
said("variant", "side length twenty", "five up from B")
said("variant-answer", f"Twenty times twenty is {w(area(A, B, C, D))}, so triangle B C D is half: {w(bcd)}", "one to four", f"base five and height twenty, so its area is {w(dbm)}. One fifth of that is {w(pbm)}", f"{w(bcd)} minus {w(pbm)}", f"{w(v)} square units")
# off-scale drawing before the pause: drawn height = 0.88 x width, the only length label is 12 on side AB
k = F(88, 100); assert nearest(ans * k) == 54
print("all checks pass: 60, variant 190")
