"""Bank c1-867: three possible fourth corners of (1,1),(4,5),(9,1) -> triangle area 64 (choice D, index 3). Variant (1,2),(3,7),(7,2) -> 60."""
import json, os
from fractions import Fraction as F
from itertools import combinations, permutations, product
from math import comb, gcd, isqrt

HERE = os.path.dirname(os.path.abspath(__file__))
N = {s["id"]: s["lines"] for s in json.load(open(HERE + "/narration.json"))["scenes"]}
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    """number -> spoken words"""
    if n < 0: return "negative " + w(-n)
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    if n < 1000: return ONES[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")


def said(scene, line, *parts):
    """narration scene, 1-based line, contains every (derived) part in this order"""
    t, i = N[scene][line - 1].lower(), 0
    for p in parts:
        p = w(p) if isinstance(p, int) else p.lower()
        j = t.find(p, i)
        assert j >= 0, (scene, line, p, t)
        i = j + len(p)


def before_reveal(word, *scenes):
    for s in scenes:
        for l in N[s]: assert word not in l.lower().replace(",", ""), (s, word, l)


CHOICES, CI = [16, 32, 48, 64, 128], 3


def area(P, Q, S): return abs(F((Q[0]-P[0])*(S[1]-P[1]) - (S[0]-P[0])*(Q[1]-P[1]), 2))


def is_par(P, Q, S, X):
    """P across from X: PQXS is a non-flat parallelogram"""
    return (P[0]+X[0], P[1]+X[1]) == (Q[0]+S[0], Q[1]+S[1]) and area(P, Q, S) > 0


def fourths(P, Q, S, R=25):
    pts = [(x, y) for x in range(-R, R + 1) for y in range(-R, R + 1)]
    out = [[X for X in pts if is_par(*o, X)] for o in ((P, Q, S), (Q, P, S), (S, P, Q))]
    assert all(len(o) == 1 for o in out)
    return [o[0] for o in out]


A, B, C = (1, 1), (4, 5), (9, 1)
XA, XB, XC = fourths(A, B, C)
ans = area(XA, XB, XC); small = area(A, B, C)
assert ans == 64 == CHOICES[CI] and small == 16 and ans == 4 * small
said("question", 2, *A, *B, *C); said("question", 5, *CHOICES)
ab = (B[0]-A[0], B[1]-A[1]); ac = (C[0]-A[0], C[1]-A[1]); assert ac[1] == 0
said("sol1-points", 2, ab[0], "right", ab[1], "up", ac[0], "right")
assert XA == (B[0]+ac[0], B[1]) and XC == (B[0]-ac[0], B[1]) and XB == (C[0]-ab[0], C[1]-ab[1])
said("sol1-points", 3, "if a", ac[0], "right", *XA); said("sol1-points", 4, "if c", ac[0], "left", *XC); said("sol1-points", 5, "if b", ab[0], "left", ab[1], "down", *XB)
base, ht = XA[0] - XC[0], XA[1] - XB[1]
assert XA[1] == XC[1] == 5 and base * ht == 2 * ans
said("sol1-area", 1, XA[1]); said("sol1-area", 2, XC[0], XA[0], base); said("sol1-area", 3, XB[1], XA[1], ht); said("sol1-area", 4, base, ht); said("sol1-area", 5, int(ans))
for sc in ("intro", "asked", "sol1-points"): before_reveal("sixty-four", sc)
assert all("sixty-four" not in l.lower() for l in N["sol1-area"][:4])
# solution 2: A, B, C are the midpoints of the big triangle's sides, so 3 equal copies + middle
mid = lambda P, Q: (F(P[0]+Q[0], 2), F(P[1]+Q[1], 2))
assert mid(XA, XC) == B and mid(XA, XB) == C and mid(XB, XC) == A
assert area(XA, B, C) == area(XB, A, C) == area(XC, A, B) == small
par = lambda P, Q, U, V: (Q[0]-P[0])*(V[1]-U[1]) == (Q[1]-P[1])*(V[0]-U[0])
assert par(XC, B, A, C) and par(B, XA, A, C) and par(XA, C, A, B) and par(C, XB, A, B) and par(XC, A, B, C) and par(A, XB, B, C)
said("sol2", 2, ac[0], ab[1], ac[0], ab[1], int(small)); said("sol2", 7, 4, int(small), int(ans))
# traps
assert base == CHOICES[0] and F(base * F(ht, 2), 2) == CHOICES[1] and 3 * small == CHOICES[2] and base * ht == CHOICES[4]
said("traps", 1, base); said("traps", 2, 32, ht // 2, ht); said("traps", 3, int(3 * small), 3); said("traps", 4, base * ht, base, ht)
# variant
P, Q, S = (1, 2), (3, 7), (7, 2)
YP, YQ, YS = fourths(P, Q, S); v = area(YP, YQ, YS); sm = area(P, Q, S)
assert v == 60 and sm == 15 and (YS, YP, YQ) == ((-3, 7), (9, 7), (5, -3))
said("variant", 1, *P, *Q, *S); said("variant-answer", 1, P[0], S[0], S[0] - P[0], Q[1] - P[1]); said("variant-answer", 2, S[0] - P[0], Q[1] - P[1], int(sm)); said("variant-answer", 3, 4)
said("variant-answer", 4, int(v)); said("variant-answer", 5, *YS, *YP, *YQ); assert all("sixty" not in l.lower() for l in N["variant"] + N["variant-answer"][:3])
# recap "not in a line": any non-flat triangle gives exactly four times the area
for t in combinations(list(product(range(4), repeat=2)), 3):
    if area(*t): assert area(*fourths(*t, R=7)) == 4 * area(*t)
# pre-pause sketch (brief): A, B, C in px, no grid; B's height is drawn too tall for a 8 : 4 triangle
a2, b2, c2 = (300, 640), (560, 260), (860, 640)
assert F(a2[1] - b2[1], c2[0] - a2[0]) != F(4, 8)
print("OK", ans, "variant", v)
