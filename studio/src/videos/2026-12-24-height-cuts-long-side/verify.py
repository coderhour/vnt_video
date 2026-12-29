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


CH = [10, 14, 18, 24, 32]; ANS = CH[1]


def pieces(ac, ab):
    """C on the half circle over AB, found from AC; foot H by projection."""
    A, B = (0.0, 0.0), (float(ab), 0.0)
    lo, hi = 0.0, math.pi / 2          # angle at A: AC / AB = cos
    for _ in range(100):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if ab * math.cos(m) > ac else (lo, m)
    C = (ac * math.cos(lo), ac * math.sin(lo))
    assert abs((A[0] - C[0]) * (B[0] - C[0]) + (A[1] - C[1]) * (B[1] - C[1])) < 1e-6
    return C[0], ab - C[0], C[1]


a, b = 30, 40
c = isqrt(a * a + b * b); assert c * c == a * a + b * b
said("sol1-long", f"{w(a)} squared is {w(a*a)}, and {w(b)} squared is {w(b*b)}")
said("sol1-long", f"{w(c*c)}, which is {w(c)} squared")
ah, hb, h = (round(x, 6) for x in pieces(a, c))
assert (ah, hb, h) == (18, 32, 24) and hb - ah == ANS
assert F(a, c) == F(3, 5); said("sol1-match", f"{w(F(3,5)*a)}"); assert F(3, 5) * a == ah
said("sol1-finish", f"{w(c)} minus {w(ah)}, {w(hb)}"); said("sol1-finish", f"{w(hb)} minus {w(ah)} is"); said("sol1-finish", w(ANS) + "!")
# solution 2
assert a*a - ah**2 == b*b - hb**2 == h*h
assert hb**2 - ah**2 == b*b - a*a == 700 == c * (hb - ah)
assert all(x*x - y*y == (x + y) * (x - y) for x in range(40) for y in range(x)); said("sol2", w(700)); said("sol2", f"{w(c)} times the difference is {w(700)}")
# traps
assert {ah, hb, h, b - a, ANS} == set(CH)
assert ah**2 + h**2 == a*a and hb**2 + h**2 == b*b
said("traps", f"{w(ah)} is a h"); said("traps", f"{w(hb)} is h b"); said("traps", f"{w(h)} is the height"); said("traps", f"{w(b-a)} is what you'd get if you subtracted")
# variant
v1, v2, _ = (round(x, 6) for x in pieces(12, 16)); assert (v1, v2) == (9, 7) and F(12, 16) == F(3, 4)
said("variant-answer", f"three fourths of twelve, {w(v1)}"); said("variant-answer", w(v2) + "!")
no_leak(ANS, ["intro", "asked", "sol1-long", "sol1-match"]); no_leak(7, ["variant", "try2"])


# drawn figures (px)
def geo(A, B, C, H):
    d = math.dist
    assert abs((A[0]-C[0])*(B[0]-C[0]) + (A[1]-C[1])*(B[1]-C[1])) < 0.004 * d(A, C) * d(B, C) and H == (C[0], A[1])
    return d(A, C), d(B, C), d(A, B), d(A, H), d(H, B)
ac, bc, ab, p, q = geo((110, 690), (760, 690), (390, 368), (390, 690))
for L, px in ((30, ac), (40, bc), (50, ab), (70, ac + bc)):
    assert nearest((q - p) * L / px, CH) == 10, (L, (q - p) * L / px)
ac, bc, ab, p, q = geo((110, 690), (760, 690), (344, 378), (344, 690))
for x, y in ((ac, 30), (bc, 40), (ab, 50), (p, 18), (q, 32)): assert abs(x / y - 13) < 1e-6
ac, bc, ab, p, q = geo((110, 690), (760, 690), (344, 378), (344, 690))
for L, px in ((12, ac), (16, ab)): assert abs(q * L / px - 7) > 2
ac, bc, ab, p, q = geo((110, 690), (760, 690), (475.625, 367.52), (475.625, 690))
k = 650 / 16
assert abs(ac / 12 - k) < 0.05 and ab == 16 * k and p == 9 * k and q == 7 * k
print("ALL CHECKS PASS")
