"""Checks for 2026-12-24-quilt-patch-pecd (amc_practice_amc8_mixed_template:c1-712). Exact geometry; every spoken number is computed, then looked up in narration.json."""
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

choices, correct_index = [36, 48, 50, 54, 60], 4


def fig(a, b, be):
    A, B, C, D = (0, 0), (a, 0), (a, b), (0, b); E = (a, be); P = meet(A, E, B, D)
    return A, B, C, D, E, P


A, B, C, D, E, P = fig(12, 12, 6)
assert E == mid(B, C)
ans = area(P, E, C, D); assert ans == choices[correct_index] == 60 and abs(grid([P, E, C, D]) - 60) < .5
said("question", "has side twelve", *[w(c) for c in choices]); said("asked", "six each")
sq, bcd, pbe = area(A, B, C, D), area(B, C, D), area(P, B, E)
d1, d2 = 12 - P[0], P[0]; assert d1 + d2 == 12 and d2 == 2 * d1 and d1 == F(12, 3)
said("sol1-big", f"is {w(sq)}, so half is {w(bcd)}")
said("sol1-cross", f"each part is {w(d1)}. P is {w(d1)} away from B C, and {w(d2)} away from A D")
said("sol1-corner", f"half of six times {w(d1)}. That's {w(pbe)}", f"{w(bcd)} minus {w(pbe)}", f"{w(ans)} square units")
pec, pcd = area(P, E, C), area(P, C, D); assert pec + pcd == ans and P[1] == d1 and 12 - P[1] == 8
said("sol2", f"height {w(d1)}. Its area is {w(pec)}", f"leaves {w(12-P[1])} between", f"twelve times {w(12-P[1])} is {w(pcd)}", f"{w(pec)} plus {w(pcd)} is {w(ans)}")
# traps
ctr = mid(A, C); c = area(ctr, B, E); assert 12 - ctr[0] == 6 and bcd - c == 54
said("traps", f"half of six times six, {w(c)}. {w(bcd)} minus {w(c)} is {w(bcd-c)}")
assert pcd == 48 and area(D, E, C) == 36; said("traps", f"{w(pcd)}? ", f"{w(area(D, E, C))}? ")
assert bcd - 50 == 22; said("traps", "Fifty? ", f"would have to be {w(bcd-50)}, and it's {w(pbe)}")
# variant
A, B, C, D, E, P = fig(18, 10, 5); v = area(P, E, C, D); assert v == 75 and E == mid(B, C)
bcd, pbe, h = area(B, C, D), area(P, B, E), 18 - P[0]; assert h == F(18, 3)
said("variant", "A B is eighteen, and B C is ten")
said("variant-answer", f"Eighteen times ten is {w(area(A, B, C, D))}, so triangle B C D is half: {w(bcd)}", f"Each part is {w(h)}. So the corner has base five and height {w(h)}, and its area is {w(pbe)}", f"{w(bcd)} minus {w(pbe)}", f"{w(v)} square units")
# off-scale drawing before the pause: drawn height = 0.88 x width, the only length label is 12 on side AB
k = F(88, 100); assert nearest(ans * k) == 54
# a 6 on BE or EC (vertical) would be a ruler landing on the answer: brief.md keeps it off the figure before the pause
assert nearest(ans / k) == 60
# variant figure before its pause: same squash, labels 18 (across) and 10 (up); neither used as a ruler comes near 75
assert all(abs(x - 75) >= 5 for x in (75 * k, 75 / k))
src = Path(__file__).with_name("Composition.tsx").read_text()
for g in ("G_BIG", "G_Q", "G_PAUSE", "G_VAR_Q", "G_VAR_PAUSE"): assert "0.88" in src.split(f"const {g} = ")[1].split(";")[0], g
print("all checks pass: 60, variant 75")
