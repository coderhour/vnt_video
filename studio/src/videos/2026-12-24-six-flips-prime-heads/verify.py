"""Verify counting:c1-904. Run: python3 verify.py"""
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


prime = lambda k: sum(k % d == 0 for d in range(1, k + 1)) == 2


def piles(n):
    c = [0] * (n + 1)
    for t in product((0, 1), repeat=n):
        c[sum(t)] += 1
    return c


choices, ci = [F(1, 2), F(35, 64), F(41, 64), F(47, 64), F(3, 4)], 2
for L, c in zip("ABCDE", choices):
    said("question", f"Choice {L}: {w(c)}")
c = piles(6)
P = [k for k in range(7) if prime(k)]; Q = [k for k in range(7) if not prime(k)]
assert P == [2, 3, 5] and Q == [0, 1, 4, 6] and sum(c) == 2 ** 6 == 64
good = sum(c[k] for k in P)
assert F(good, 64) == choices[ci]
said("sol1-primes", "Two, three and five."); said("sol2", "zero, one, four and six")
assert c[2] == 6 * 5 // 2 and c[3] == 6 * 5 * 4 // 6 and c[5] == 6
said("sol1-two", w(c[2]) + " lists"); said("sol1-more", w(c[3]) + " lists"); said("sol1-more", "that's " + w(c[5]) + " lists")
said("sol1-answer", " plus ".join(w(c[k]) for k in P) + ", out of sixty-four")
reveal("sol1-answer", "forty-one over sixty-four!")
bad = sum(c[k] for k in Q)
said("sol2", " plus ".join(w(c[k]) for k in Q) + " is " + w(bad)); said("sol2", f"{w(64)} minus {w(bad)} is {w(good)}")
# Traps
assert F(c[2] + c[3], 64) == choices[1] and F(good + c[1], 64) == choices[3]
assert F(sum(map(prime, range(1, 7))), 6) == choices[0]
assert choices[4] * 64 == 48 == good + 7
said("traps", w(good) + " plus six is " + w(good + 6))
# Variant
v = piles(5)
p5 = [k for k in range(6) if prime(k)]
assert p5 == [2, 3, 5] and [v[k] for k in p5] == [10, 10, 1] and sum(v) == 32
said("variant-answer", " plus ".join(w(v[k]) for k in p5) + ", out of thirty-two")
assert F(sum(v[k] for k in p5), 32) == F(21, 32)
reveal("variant-answer", "twenty-one over thirty-two!")
# Checker: piles named in sol2 and the traps
assert c[4] == c[2] == 15 and c[0] == c[6] == 1 and c[1] == 6
said("traps", f"Three heads has {w(c[3])} lists, and six heads has just {w(c[6])}")
assert good + bad == 64
print("ok: C 41/64; variant 21/32")
