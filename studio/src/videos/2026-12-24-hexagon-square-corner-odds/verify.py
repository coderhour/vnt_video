"""Verify mock:c2-389. Run: python3 verify.py"""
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


def angles(t, n):  # inscribed angle = half the arc it faces, in degrees
    a, b, c = sorted(t)
    g = (b - a, c - b, n - c + a)
    return sorted(F(180 * x, n) for x in g)


def coordsright(t, n):  # independent check with coordinates
    from math import cos, sin, pi
    P = [(cos(2 * pi * i / n), sin(2 * pi * i / n)) for i in t]
    return any(abs((P[(i + 1) % 3][0] - P[i][0]) * (P[(i + 2) % 3][0] - P[i][0]) + (P[(i + 1) % 3][1] - P[i][1]) * (P[(i + 2) % 3][1] - P[i][1])) < 1e-9 for i in range(3))


def count(n):
    T = list(combinations(range(n), 3))
    R = [t for t in T if 90 in angles(t, n)]
    assert R == [t for t in T if coordsright(t, n)]
    return T, R


choices, ci = [F(1, 5), F(3, 10), F(2, 5), F(1, 2), F(3, 5)], 4
said("question", ", ".join(map(w, choices[:4])) + ", or " + w(choices[4]))
T, R = count(6)
assert F(len(R), len(T)) == choices[ci]
assert len(list(permutations(range(6), 3))) == 120 and 120 // 6 == len(T) == 20
said("sol1-total", "one hundred twenty divided by six is " + w(len(T)))
diam = [(i, i + 3) for i in range(3)]
assert all(sum(set(d) <= set(t) for d in diam) == 1 for t in R)
assert all(sum(set(d) <= set(t) for t in T) == 4 for d in diam)
said("sol1-count", f"three times four is {w(len(R))} right triangles, out of {w(len(T))}")
reveal("sol1-count", "three over five!")
# Solution 2
kinds = {}
for t in T:
    a, b, c = t
    kinds.setdefault(tuple(sorted((b - a, c - b, 6 - c + a))), []).append(t)
assert {k: len(v) for k, v in kinds.items()} == {(1, 1, 4): 6, (1, 2, 3): 12, (2, 2, 2): 2}
assert all(angles(t, 6) == [30, 30, 120] for t in kinds[1, 1, 4]) and all(angles(t, 6) == [60] * 3 for t in kinds[2, 2, 2])
assert sorted(kinds[1, 2, 3]) == R
said("sol2", "twenty minus six minus two is " + w(20 - 6 - 2))
# Traps
assert F(3 * 2, 20) == choices[1]
assert F(sum(b - a == 3 for a, b in combinations(range(6), 2)), 15) == choices[0]
assert F(len(T) - len(R), len(T)) == F(8, 20) == choices[2]
assert choices[3] * 20 == 10 and 10 % 3
# Variant
T, R = count(16)
assert len(R) == 8 * 14 == 112 and len(T) == 16 * 15 * 14 // 6 == 560 == 5 * 112
said("variant-answer", w(len(R)) + " right triangles"); said("variant-answer", w(len(T)))
reveal("variant-answer", "one over five!")
# Checker: every right angle faces a diameter, for both polygons; gap triples listed in full
for n in (6, 16):
    for t in combinations(range(n), 3):
        assert (90 in angles(t, n)) == any(2 * (y - x) == n for x, y in combinations(t, 2))
assert [(x, y, z) for x in range(1, 7) for y in range(x, 7) for z in range(y, 7) if x + y + z == 6] == [(1, 1, 4), (1, 2, 3), (2, 2, 2)]
print("ok: E 3/5; variant 1/5")
