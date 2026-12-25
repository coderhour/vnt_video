"""Verify amc_practice_amc8_mixed_template:c1-655 (whole interior angles): brute force plus every spoken number."""
import json, os
_N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
SC = {s["id"]: " ".join(s["lines"]).lower() for s in _N["scenes"]}
_U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_T = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    """whole number -> spoken words"""
    if n < 0: return "negative " + w(-n)
    if n < 20: return _U[n]
    if n < 100: return _T[n // 10] + ("-" + _U[n % 10] if n % 10 else "")
    return _U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")


def lst(ns, last=" and "):
    """spoken list: a, b and c"""
    return ", ".join(map(w, ns[:-1])) + last + w(ns[-1])


def said(scene, text):
    assert text.lower() in SC[scene], (scene, text)


from fractions import Fraction as F
CHOICES, CORRECT = [20, 21, 22, 23, 24], 2


def interior(n): return F(180 * (n - 2), n)


def div(n): return [d for d in range(1, n + 1) if n % d == 0]


def pairs(n): return [(a, n // a) for a in div(n) if a * a <= n]


# past n = 360 the turn 360/n is between 0 and 1, so never whole; 2000 is a safe check
good = [n for n in range(3, 2001) if interior(n).denominator == 1]
assert len(good) == CHOICES[CORRECT] == 22 and good == div(360)[2:]
assert interior(4) == 90 and interior(7).denominator != 1 and all(interior(n) == 180 - F(360, n) for n in range(3, 400))
P = pairs(360)
assert len(P) == 12 and len(div(360)) == 24 and 360 % 19 and P[-1] == (18, 20)
for a, b in P: said("sol1-list", f"{w(a)} and {w(b)}")
skip = [k for k in range(1, 20) if k not in {a for a, _ in P}]
assert skip == [7, 11, 13, 14, 16, 17, 19] and all(360 % k for k in skip) and 19 * 19 > 360   # why the list is complete
said("sol1-list", "twelve pairs make twenty-four divisors")
assert 2 ** 3 * 3 ** 2 * 5 == 360 and 4 * 3 * 2 == 24
# traps
assert len(div(360)) - 1 == 23 and len([n for n in good if n != 360]) == 21 and interior(360) == 179
assert (15, 24) in P and len(set(good) - {15, 24}) == 20
# variant: interior angle a multiple of 5
V = [n for n in range(3, 2001) if interior(n).denominator == 1 and interior(n) % 5 == 0]
assert V == div(72)[2:] and len(V) == 10 and len(div(72)) == 12 and 360 == 72 * 5
said("variant-answer", ", ".join(map(w, div(72)))); said("variant-answer", "ten numbers of sides")
print("answer", len(good), "variant", len(V))
