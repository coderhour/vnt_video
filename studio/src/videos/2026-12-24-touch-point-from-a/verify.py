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


CH = [3, 6, 8, 9, 12]; ANS = CH[1]


def touch(ac, bc):
    """C = (0,0), A = (0,ac), B = (bc,0). Radius by bisection on distance to AB, then the foot P."""
    ab = hypot(ac, bc); dist = lambda r: abs(ac*r + bc*r - ac*bc) / ab
    lo, hi = 0.0, ac*bc/(ac+bc)
    for _ in range(200):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if dist(m) > m else (lo, m)
    r = lo; P = (r + r*ac/ab, r + r*bc/ab)
    close(ac*P[0] + bc*P[1], ac*bc)
    return r, math.dist(P, (0, ac)), math.dist(P, (bc, 0)), P


r, ap, pb, P = touch(9, 12)
close(r, 3); close(ap, ANS); close(pb, 9); assert hypot(9, 12) == 15
r = F(9 + 12 - 15, 2)
said("sol1-finish", f"{w(9+12)} minus two r"); said("sol1-finish", f"twenty-one minus fifteen, is two r. so r is {w(r)}")
said("sol1-finish", f"nine minus {w(r)}. that's"); said("sol1-finish", w(ANS) + "!"); said("sol1-finish", f"twelve minus {w(r)}, {w(12-r)}")
said("sol1-finish", f"{w(9-r)} plus {w(12-r)} is {w(15)}")
# solution 2
assert (9 + 15 - 12) / 2 == ANS; said("sol2", f"nine plus fifteen, {w(24)}"); said("sol2", f"{w(24)} minus twelve is {w(24-12)}")
for a, b, c in ((8, 10, 12), (7, 8, 9), (13, 14, 15)):      # "no right angle needed": pieces x,y,z solve it for any triangle
    x = F(b + c - a, 2); y = F(a + c - b, 2); z = F(a + b - c, 2); assert min(x, y, z) > 0 and (x+y, y+z, z+x) == (c, a, b)
# traps
assert {r, 9 + 15 - 12, 9, 8, ANS} == set(CH) and 12 - r == 9
cp, bp = 9 - 8, 15 - 8; said("traps", f"nine minus eight, {w(cp)}. p b would be fifteen minus eight, {w(bp)}")
said("traps", f"{w(cp)} plus {w(bp)}, {w(cp+bp)}"); assert cp + bp != 12
# variant
vr, vap, vpb, _ = touch(20, 21); assert 20**2 + 21**2 == 29**2; close(vr, 6); close(vap, 14)
said("variant-answer", f"twenty plus twenty-nine is {w(49)}"); said("variant-answer", f"minus twenty-one is {w(28)}"); said("variant-answer", w(14) + "!"); assert 49 - 21 == 28 == 2 * 14
no_leak(ANS, ["intro", "asked", "sol1-square", "sol1-pieces"]); no_leak(14, ["variant", "try2"])


# drawn figures (px)
def geo(C, A, B, O, R, P):
    q, x, y, p = touch(C[1]-A[1], B[0]-C[0])
    assert abs(q - R) < 0.1 and math.dist(O, (C[0]+q, C[1]-q)) < 0.2 and math.dist(P, (C[0]+p[0], C[1]-p[1])) < 0.2, (q, p)
    return C[1]-A[1], B[0]-C[0], math.dist(A, B), x
ac, bc, ab, ap = geo((300, 800), (300, 260), (570, 800), (403.1, 696.9), 103.1, (495.4, 650.8))
for L, px in ((9, ac), (12, bc), (15, ab), (36, ac+bc+ab), (21, ac+bc)):
    print(L, round(ap*L/px, 1)); assert nearest(ap*L/px, CH) != ANS
for L, px in ((20, ac), (21, bc), (29, ab)): assert abs(ap*L/px - 14) > 2
geo((120, 800), (120, 350), (720, 800), (270, 650), 150, (360, 530))
geo((120, 800), (120, 280), (666, 800), (276, 644), 156, (383.6, 531.0))
print("ALL CHECKS PASS")
