"""Independent checks for this script: solve by coordinates, rebuild every spoken number, then look for it in narration.json."""
import json, math, os
from fractions import Fraction as F
from math import hypot, isqrt, sqrt
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
TEXT = {s["id"]: " ".join(s["lines"]).lower() for s in N["scenes"]}
U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
T = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    """A computed whole number -> spoken words."""
    n = F(n).limit_denominator(10**6)
    assert n.denominator == 1, n
    n = int(n)
    if n < 20:
        return U[n]
    if n < 100:
        return T[n // 10] + ("-" + U[n % 10] if n % 10 else "")
    if n < 1000:
        return U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")


def said(scene, phrase):
    assert phrase.lower() in TEXT[scene], (scene, phrase)


def nearest(x, ch):
    d = sorted((abs(x - c), c) for c in ch)
    return d[0][1]


def close(a, b):
    assert abs(a - b) < 1e-9, (a, b)


def no_leak(answer, before):
    import re
    for s in before:
        t = TEXT[s]
        assert not re.search(r"(?<![\w-])" + w(answer) + r"(?![\w-])", t), (s, answer)


CH = [2, 3, 4, 5, 6]; ANS = CH[1]


def solve(ac, bc):
    """C = (0,0), B = (bc,0), A = (0,ac), center (r,0): the r whose distance to AB equals r (bisection)."""
    ab = hypot(ac, bc); lo, hi = 0.0, bc / 2
    for _ in range(200):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if ac * (bc - m) / ab > m else (lo, m)
    return lo


def tangent(ac, bc, r):
    ab = hypot(ac, bc); T = (r + r*ac/ab, r*bc/ab); close(ac*T[0] + bc*T[1], ac*bc)
    assert T[1] > 0
    return math.dist(T, (0, ac)), math.dist(T, (bc, 0)), bc - r


ab = isqrt(36 + 64); assert ab * ab == 6*6 + 8*8 == 100; said("sol1-tangents", f"{w(36)} plus {w(64)} is {w(100)}"); said("sol1-tangents", f"a b, is {w(ab)}")
r = solve(6, 8); close(r, ANS); at, tb, ob = tangent(6, 8, r); close(at, 6); close(tb, 4); close(ob, 5)
said("sol1-tangents", f"{w(ab)} minus six, which is {w(ab-6)}")
said("sol1-pythag", f"r squared plus {w(16)}"); said("sol1-pythag", f"{w(8*8)}, minus {w(2*8)} r"); said("sol1-pythag", f"{w(16)} r is {w(64-16)}"); said("sol1-pythag", w(F(48, 16)) + "!")
assert 3**2 + 4**2 == 5**2
said("sol2", f"area is {w(F(6,2))} r"); said("sol2", f"area is {w(F(10,2))} r"); said("sol2", f"add up to {w(3+5)} r"); said("sol2", f"times eight, {w(F(6*8,2))}"); assert F(24, 8) == ANS
# traps under their own letters
said("question", " ".join(f"choice {l}: {w(c)}." for l, c in zip("abcde", CH)))
inr = F(6 + 8 - 10, 2); circ = F(10, 2)
for l, v in (("c", 10 - 6), ("e", 6), ("d", circ), ("a", inr)):
    assert CH["abcde".index(l)] == v; said("traps", f"choice {l}, {w(v)}, is")
for p in ((0, 0), (8, 0), (0, 6)): close(math.dist(p, (4, 3)), 5)
close(abs(6*2 + 8*2 - 48) / 10, 2); assert ANS > inr
# variant
assert 24**2 + 18**2 == 30**2; v = solve(24, 18); close(v, 8); at, tb, ob = tangent(24, 18, v); close(at, 24); close(tb, 6); close(ob, 10)
said("variant-answer", f"{w(18*18)} minus {w(2*18)} r equals {w(36)}"); said("variant-answer", f"thirty-six r is {w(324-36)}"); said("variant-answer", w(F(288, 36)) + "!"); assert 6**2 + 8**2 == 10**2
no_leak(ANS, ["intro", "asked", "sol1-tangents"]); no_leak(8, ["variant", "try2"])
# drawn figures (px)
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "Composition.tsx")).read()
a, b = 170, 540; R = solve(a, b); assert abs(R - 124.7) < 0.1                # figure P
assert "const GP: Geo = { C: [200, 750], A: [200, 580], B: [740, 750], O: [324.7, 750], r: 124.7" in SRC
assert 2 * R < 0.6 * b                                                    # the arc clearly ends short of B
assert 'points="80,254 640,430 80,430"' in SRC and abs(solve(176, 560) - 129.2) < 0.1  # thumb: same shape
close(round(176 / 560, 2), round(a / b, 2))
for L, px in ((6, a), (8, b), (14, a + b), (10, hypot(a, b)), (24, a + b + hypot(a, b))):
    assert nearest(R * L / px, CH) != ANS, (L, R * L / px)
assert "const GVP: Geo = { C: [240, 740], A: [240, 620], B: [780, 740], O: [336.3, 740], r: 96.3" in SRC
DRAW_VAR = (120, 540); a, b = DRAW_VAR; R = solve(a, b); assert abs(R - 96.3) < 0.1
for L, px in ((24, a), (18, b), (30, hypot(a, b)), (42, a + b)): assert abs(R * L / px - 8) > 1, (L, R * L / px)
for a, b, k in ((360, 480, 60), (360, 270, 15)): print("true", solve(a, b), k)
close(solve(360, 480), 180); close(solve(360, 270), 120); T = (180 + 180*.6, 180*.8); assert abs(200 + T[0] - 488) < 1e-9 and abs(740 - T[1] - 596) < 1e-9
print("ALL CHECKS PASS")
