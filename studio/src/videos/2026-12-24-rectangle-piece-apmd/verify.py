"""Checks for 2026-12-24-rectangle-piece-apmd (amc_practice_amc8_mock_test_template:c2-445). Exact geometry; every spoken number is computed, then looked up in narration.json."""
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

choices, correct_index = [32, 36, 40, 44, 48], 2


def fig(a, b, mc):
    A, B, C, D = (0, 0), (a, 0), (a, b), (0, b); M = (a - mc, b); P = meet(A, C, B, M)
    return A, B, C, D, M, P


A, B, C, D, M, P = fig(12, 8, 6)
assert M == mid(C, D)
ans = area(A, P, M, D); assert ans == choices[correct_index] == 40 and abs(grid([A, P, M, D]) - 40) < .5
said("question", "twelve by eight", *[w(c) for c in choices]); said("asked", "is six")
acd, pcm, h = area(A, C, D), area(P, C, M), 8 - P[1]; assert P[1] == 2 * h and 3 * h == 8
said("big", f"is {w(96)}. Half of that is {w(acd)}")
said("similar", f"Each part is {w(h)}. So triangle PCM is {w(h)} tall")
said("subtract", f"Six times {w(h)} is {w(6*h)}. Half of {w(6*h)} is {w(pcm)}", f"{w(acd)} minus {w(pcm)}", f"{w(ans)} square units")
adm, amc, apm = area(A, D, M), area(A, M, C), area(A, P, M); assert apm / amc == F(P[0], 12) == F(2, 3)
said("split", f"Six times eight is {w(48)}, and half of that is {w(adm)}", f"With base six and height eight, AMC has area {w(amc)}, too", f"two thirds of {w(amc)}: {w(apm)}", f"{w(adm)} plus {w(apm)} is {w(ans)}")
# traps
said("traps", f"{w(acd)} is all of triangle ACD"); assert acd == 48
assert acd - pcm / 2 == 44; said("traps", "Forty-four? ", f"took away only {w(pcm/2)}")
c = area(mid(A, C), C, M); assert acd - c == 36; said("traps", "Thirty-six? ", f"half of six times {w(8 - mid(A, C)[1])}: {w(c)}")
c = F(1, 2) * 6 * P[1]; assert acd - c == 32; said("traps", "Thirty-two? ", f"cut off {w(c)}, not {w(pcm)}")
# variant
A, B, C, D, M, P = fig(16, 10, 4); v = area(A, P, M, D); assert v == 76
acd, pcm, h = area(A, C, D), area(P, C, M), 10 - P[1]; assert h == F(10, 5) and P[1] == 4 * h
said("variant", "sixteen wide, ten tall", "four from C")
said("variant-answer", f"Each part is {w(h)}", f"base four and height {w(h)}. Its area is {w(pcm)}", "bases are four and sixteen", "four times as wide", f"Sixteen times ten is {w(area(A, B, C, D))}, so triangle ACD is half: {w(acd)}. {w(acd)} minus {w(pcm)}", f"{w(v)} square units")
# off-scale drawing before the pause: height drawn at 0.88 x its true value; ruler = either labelled side
k = F(88, 100); assert nearest(ans * k) == 36 and nearest(ans / k) == 44
print("all checks pass: 40, variant 76")
