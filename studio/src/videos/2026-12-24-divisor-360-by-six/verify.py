"""Verify mock:c2-878. Run: python3 verify.py"""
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


D = lambda n: [d for d in range(1, n + 1) if n % d == 0]
choices, ci = [F(1, 4), F(1, 3), F(3, 8), F(1, 2), F(2, 3)], 3
said("question", ", ".join(map(w, choices[:4])) + ", or " + w(choices[4]))
d = D(360)
good = [x for x in d if x % 6 == 0]
assert F(len(good), len(d)) == choices[ci]
assert 360 == 36 * 10 == 2 ** 3 * 3 ** 2 * 5 and 12 in good and 10 in d and 10 not in good
assert len(d) == 4 * 3 * 2 and len(good) == 3 * 2 * 2
said("sol1-all", "four times three times two is " + w(len(d))); said("sol1-six", "three times two times two is " + w(len(good)))
reveal("sol1-six", "one over two!")
# Solution 2
s = D(60)
assert sorted(6 * x for x in s) == good
pairs = [(x, 60 // x) for x in s if x * x < 60]
for a, b in pairs:
    said("sol2", f"{w(a)} and {w(b)}")
assert len(pairs) == 6 and pairs[-1] == (6, 10) and not any(60 % x == 0 for x in (7, 8, 9))
said("sol2", w(len(pairs)) + " pairs is " + w(len(s)))
# Traps
m3 = [x for x in d if x % 3 == 0]; m2 = [x for x in d if x % 2 == 0]
assert len(m3) == 16 and F(16, 24) == choices[4] and 15 in m3 and 15 % 6
assert len(d) - len(m3) == 8 and F(8, 24) == choices[1]
assert F(1, 2) * F(1, 2) == choices[0]
assert F(len(m2), 24) == F(3, 4) and F(3, 4) / 2 == choices[2]
assert F(len(m3), 24) == F(2, 3) and F(2, 3) * F(3, 4) == choices[ci]
# Variant
e = D(240)
g = [x for x in e if x % 10 == 0]
assert 240 == 24 * 10 == 2 ** 4 * 3 * 5 and len(e) == 5 * 2 * 2 == 20 and len(g) == 4 * 2 * 1 == 8
assert F(len(g), len(e)) == F(2, 5)
said("variant-answer", f"{w(len(g))} out of {w(len(e))}")
reveal("variant-answer", "two over five!")
# Checker: choices per prime, derived from the divisors
def nch(n, k, p):
    return len({next(a for a in range(9) if x % p ** (a + 1)) for x in D(n) if x % k == 0})
assert [nch(360, 1, p) for p in (2, 3, 5)] == [4, 3, 2] and [nch(360, 6, p) for p in (2, 3, 5)] == [3, 2, 2]
assert [nch(240, 1, p) for p in (2, 3, 5)] == [5, 2, 2] and [nch(240, 10, p) for p in (2, 3, 5)] == [4, 2, 1]
said("variant-answer", "the twos give four choices, the three gives two, the five just one")
print("ok: D 1/2; variant 2/5")
