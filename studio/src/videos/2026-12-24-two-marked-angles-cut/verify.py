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


CH = [2, 3, 4, 5, 6]; ANS = CH[3]


def ang(p, q, r):
    u = (p[0]-q[0], p[1]-q[1]); v = (r[0]-q[0], r[1]-q[1])
    return math.acos((u[0]*v[0] + u[1]*v[1]) / hypot(*u) / hypot(*v))


def cut(ab, bc, B):
    """Find D on BC with angle BAD = angle BCA, by bisection (angle B given)."""
    b, c, a = (0.0, 0.0), (float(bc), 0.0), (ab * math.cos(B), ab * math.sin(B))
    target = ang(b, c, a); lo, hi = 1e-9, bc
    for _ in range(100):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if ang(b, a, (m, 0.0)) < target else (lo, m)
    return lo


for deg in (25, 60, 90, 120):                 # the answer doesn't depend on angle B
    assert abs(cut(6, 9, math.radians(deg)) - 4) < 1e-6 and abs(cut(15, 25, math.radians(deg)) - 9) < 1e-6
k = F(6, 9); bd = k * 6; assert k == F(2, 3) and bd == 4 and 9 - bd == ANS
said("sol1-match", f"two thirds of six, which is {w(bd)}"); said("sol1-finish", f"nine minus {w(bd)} is"); said("sol1-finish", w(ANS) + "!")
# traps
assert {bd, 6, 9 - 6, ANS, 2} == set(CH)
said("traps", f"{w(bd)} is b d"); said("traps", "six is side a b"); said("traps", f"{w(9-6)} is what you'd get if you subtracted")
assert 9 - 3 == 6 and 9 - 2 == 7 and k < 1    # BD must be shorter than AB = 6
said("traps", f"b d would be {w(9-3)}"); said("traps", f"b d would be {w(9-2)}")
# variant
kv = F(15, 25); assert kv == F(3, 5) and kv * 15 == 9 and 25 - 9 == 16
said("variant-answer", f"three fifths of fifteen, {w(kv*15)}"); said("variant-answer", w(25 - kv*15) + "!")
no_leak(ANS, ["intro", "asked", "sol1-same", "sol1-match"]); no_leak(16, ["variant", "try2"])


# drawn figures (px)
def geo(B, C, A, D):
    assert abs(ang(B, A, D) - ang(B, C, A)) < 0.003 and D[1] == B[1] == C[1]
    d = math.dist
    return d(A, B), d(B, C), d(B, D), d(D, C)
ab, bc, bd, dc = geo((160, 780), (660, 780), (360, 433.6), (480, 780))
for L, px in ((6, ab), (9, bc), (15, ab + bc)): assert nearest(dc * L / px, CH) == 3
for L, px in ((15, ab), (25, bc)): assert abs(dc * L / px - 16) > 5
ab, bc, bd, dc = geo((160, 780), (700, 780), (340, 468.2), (400, 780))
for x, y in ((ab, 6), (bc, 9), (bd, 4), (dc, 5)): assert abs(x / y - 60) < 0.05
B, C, A, A1, D1 = (160, 780), (700, 780), (340, 468.2), (520, 780), (280, 572.2)      # flipped copy
assert abs(math.dist(B, A1) - ab) < 0.1 and abs(math.dist(B, D1) - bd) < 0.1 and abs(ang(B, A1, D1) - ang(B, C, A)) < 0.002
assert abs((A1[0]-D1[0]) * (C[1]-A[1]) - (A1[1]-D1[1]) * (C[0]-A[0])) < 100            # parallel to AC
assert abs((D1[0]-B[0]) * (A[1]-B[1]) - (D1[1]-B[1]) * (A[0]-B[0])) < 100              # on BA
ab, bc, bd, dc = geo((160, 780), (710, 780), (325, 494.2), (358, 780))
for x, y in ((ab, 15), (bc, 25), (bd, 9), (dc, 16)): assert abs(x / y - 22) < 0.05
print("ALL CHECKS PASS")
