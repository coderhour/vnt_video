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


CH = [8, 9, 12, 13, 16]; ANS = CH[1]


def spots(W, H, step=1000):
    """Every P on AB (steps of 1/step) with an exact right angle DPC."""
    return [F(x, step) for x in range(1, W*step) if x*(W*step - x) == (H*step)**2]


assert spots(25, 12) == [9, 16]; ap, pb = spots(25, 12); assert ap == ANS and ap < pb
said("sol1-sides", f"twelve times twelve, {w(144)}"); assert ap * pb == 144 and ap + pb == 25
# the talk through sums: the sum x + 144/x falls until 12, so below 12 every wider pair has a bigger sum
sums = [x + F(144, x) for x in range(1, 13)]; assert sums == sorted(sums, reverse=True) and len(set(sums)) == 12 and sums[11] == 24 and sums[8] == 25
said("sol1-finish", f"the sum is {w(sums[11])}"); assert 12 < pb < 18 and F(144, pb) == ap; said("sol1-finish", f"{w(144)} divided by {w(pb)} is…"); said("sol1-finish", w(ap) + "!"); said("sol1-finish", f"{w(ap)} plus {w(pb)} is {w(25)}");
L = next(s["lines"] for s in N["scenes"] if s["id"] == "sol1-finish"); assert not any("nine" in x.lower() for x in L[:L.index("Nine!")]); said("sol1-finish", f"eight and eighteen: the sum is {w(sums[7])}, too big"); assert 8*18 == 144; said("sol1-finish", f"a p is {w(ANS)}")
# angles: DPA + 90 + CPB = 180 and ADP + DPA = 90
dpa = math.atan2(12, 9); cpb = math.atan2(12, 16); adp = math.atan2(9, 12); close(dpa + cpb, math.pi/2); close(adp, cpb)
assert ap < 12 < pb and F(ap, 12) == F(12, pb)          # short leg : long leg on both sides
# solution 2
dp2, pc2 = ap**2 + 144, pb**2 + 144
said("sol2", f"{w(ap**2)} plus {w(144)}, {w(dp2)}"); said("sol2", f"{w(pb**2)} plus {w(144)}, {w(pc2)}"); said("sol2", f"add them: {w(dp2+pc2)}"); assert dp2 + pc2 == 625 == 25**2
# traps
assert {pb, 12, 25 - 12, 8, ANS} == set(CH)
assert 12 * 13 == 156 > 144; said("traps", "one hundred fifty-six")
said("traps", f"p b is {w(25-8)}"); said("traps", f"is {w(8*17)}, too small"); assert 8*17 < 144 and 13 > F(25, 2)
# variant
assert spots(20, 8) == [4, 16]; said("variant-answer", f"eight times eight, {w(64)}"); said("variant-answer", "four!"); said("variant-answer", f"add to {w(2+32)}, too big"); assert 2*32 == 64
no_leak(ANS, ["intro", "asked", "sol1-angles", "sol1-sides"]); no_leak(4, ["variant", "try2"])


# drawn figures (px)
def geo(A, B, C, D, P):
    assert (D[0]-P[0])*(C[0]-P[0]) + (D[1]-P[1])*(C[1]-P[1]) == 0 and A[1] == B[1] == P[1] and D[0] == A[0] and C == (B[0], D[1])
    return B[0]-A[0], B[1]-C[1], P[0]-A[0]
W, H, p = geo((120, 700), (720, 700), (720, 460), (120, 460), (240, 700))
for L, px in ((25, W), (12, H), (37, W+H)): assert nearest(p*L/px, CH) == 8
W, H, p = geo((110, 720), (735, 720), (735, 420), (110, 420), (335, 720)); assert (W, H, p) == (625, 300, 225)
W, H, p = geo((120, 740), (720, 740), (720, 452), (120, 452), (336, 740))
for L, px in ((20, W), (8, H), (28, W+H)): assert abs(p*L/px - 4) >= 2
W, H, p = geo((120, 700), (720, 700), (720, 460), (120, 460), (240, 700)); assert (W, H, p) == (600, 240, 120)
print("ALL CHECKS PASS")
