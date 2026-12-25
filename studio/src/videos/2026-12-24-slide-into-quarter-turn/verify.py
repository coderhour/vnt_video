"""Verify geometry:c1-999. Run: python3 verify.py"""
import json, os, re
from fractions import Fraction as F
from itertools import combinations, permutations, product
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
SC = {s["id"]: s["lines"] for s in N["scenes"]}
FLAT = [(s["id"], l) for s in N["scenes"] for l in s["lines"]]
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    if isinstance(n, F):
        return w(n.numerator) + " over " + w(n.denominator)
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    if n < 1000:
        return w(n // 100) + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")


def said(scene, text):
    """The scene really says this; the numbers in `text` are computed."""
    assert text.lower() in " ".join(SC[scene]).lower(), (scene, text)


def reveal(scene, phrase):
    """`phrase` opens a line of `scene`, and no earlier line has it (the choice list and shown points aside)."""
    for sid, l in FLAT:
        if sid == scene and l.lower().startswith(phrase):
            return
        assert sid == "question" or phrase not in l.lower(), l
    raise AssertionError(phrase)


def turn(p, c):  # 90 degrees counterclockwise about c
    dx, dy = p[0] - c[0], p[1] - c[1]
    return (c[0] - dy, c[1] + dx)


def pt(p):
    return w(p[0]) + ", " + w(p[1])


def d2(p, q):
    return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2


A, B, C = (1, 2), (3, 2), (1, 3)
A1, B1, C1 = (6, 1), (6, 3), (5, 1)
choices, ci = [(3, 3), (4, 3), (4, 4), (4, 5), (5, 4)], 2
for L, c in zip("ABCDE", choices):
    said("question", f"Choice {L}: {pt(c)}")
HALF = [F(i, 2) for i in range(-20, 41)]
cent = [(x, y) for x in HALF for y in HALF if all(turn(p, (x, y)) == q for p, q in ((A, A1), (B, B1), (C, C1)))]
assert cent == [choices[ci]]
O = choices[ci]
assert all(c[0] > A[0] and c[1] > A[1] for c in choices)  # "right of A and above it"
said("asked", pt(A)); said("asked", pt(A1))
# Solution 1: p left, q down -> p down, q right
sol = [(p, q) for p in range(-9, 10) for q in range(-9, 10) if p + q == A1[0] - A[0] and q - p == A1[1] - A[1]]
assert sol == [(3, 2)] and (A[0] + 3, A[1] + 2) == O
said("sol1-solve", "p plus q is " + w(A1[0] - A[0])); said("sol1-solve", "p is three, and q is two")
assert A[1] - A1[1] == 1
reveal("sol1-solve", pt(O))
assert (O[0] - B[0], O[1] - B[1]) == (1, 2) and turn(B, O) == (O[0] + 2, O[1] - 1) == B1
said("sol1-check", "B is one left and two down"); said("sol1-check", pt(B1))


# Solution 2: equal-distance lines; from each middle, half a turned step lands on O
def step(p, q):
    return (q[0] - p[0], q[1] - p[1])


for p, q, s, t in ((B, B1, (3, 1), (-1, 3)), (A, A1, (5, -1), (1, 5))):
    assert step(p, q) == s and (-s[1], s[0]) == t
    m = (F(p[0] + q[0], 2), F(p[1] + q[1], 2))
    assert (m[0] + F(t[0], 2), m[1] + F(t[1], 2)) == O
    for k in range(-3, 4):
        z = (m[0] + k * t[0], m[1] + k * t[1])
        assert d2(z, p) == d2(z, q)
assert -1 * 5 - 3 * 1 != 0  # the two lines are not parallel
said("sol2", pt(O))
# Traps
for c in choices:
    assert (c == O) == (d2(c, A) == d2(c, A1)) == (d2(c, B) == d2(c, B1))
assert step(B, (3, 3)) == (0, 1) and step((3, 3), B1) == (3, 0)
walk = lambda P: step(P, O)
assert walk(A) == (3, 2) and walk(C) == (3, 1)
assert (A[0] + 3, A[1] + 1) == choices[1] and (C[0] + 3, C[1] + 2) == choices[3]
assert step(C1, (5, 4)) == (0, 3) and step((5, 4), C) == (-4, -1) and d2((5, 4), C) > 9
# Variant
P, Q = (2, 1), (9, 2)
v = [(x, y) for x in HALF for y in HALF if turn(P, (x, y)) == Q]
assert v == [(5, 5)] and step(P, Q) == (7, 1) and step(P, v[0]) == (3, 4)
said("variant", pt(P)); said("variant", pt(Q))
reveal("variant-answer", "five, five")
# Checker: spoken steps derived from the points
said("sol1-solve", f"Go {w(walk(A)[0])} right and {w(walk(A)[1])} up"); said("variant-answer", "Go three right and four up")
said("traps", f"the walk for C: {w(walk(C)[0])} right and one up"); assert walk(C)[1] == 1
assert d2(O, A) == d2(O, A1) and d2(O, B) == d2(O, B1) and d2(O, C) == d2(O, C1)
print("ok: C (4,4); variant (5,5)")
