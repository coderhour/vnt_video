"""Verify amc8_arithmetic c1-686: n in 0..100 with sqrt(n)+sqrt(100-n) whole. correct_index 2 (4)."""
import json, os
_n = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
LINES = {s["id"]: s["lines"] for s in _n["scenes"]}
U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "- - twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    if n < 20: return U[n]
    if n < 100: return TENS[n // 10] + ("-" + U[n % 10] if n % 10 else "")
    if n < 1000: return U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")


def ws(ns, last="and"):
    ns = [w(n) for n in ns]
    return ns[0] if len(ns) == 1 else f" {last} ".join(ns) if len(ns) == 2 else ", ".join(ns[:-1]) + f", {last} " + ns[-1]


def said(scene, *frags):
    """every fragment, built from computed numbers, is spoken in this scene"""
    t = " ".join(LINES[scene]).lower()
    for f in frags:
        assert f.lower() in t, (scene, f)


from math import isqrt
from fractions import Fraction
from decimal import Decimal, getcontext
getcontext().prec = 60
CH = [2, 3, 4, 5, 11]; CI = 2
sq = lambda x: isqrt(x) ** 2 == x
def whole(N):  # numeric test at 60 digits, no assumption that each root is whole
    out = []
    for n in range(N + 1):
        t = Decimal(n).sqrt() + Decimal(N - n).sqrt()
        if abs(t - round(t)) < Decimal(10) ** -40: out.append(n)
    return out
h = whole(100)
assert h == [n for n in range(101) if sq(n) and sq(100 - n)] == [0, 36, 64, 100] and len(h) == CH[CI]
said("question", ws(CH, "or"))
assert not sq(99) and sq(1)
assert Fraction(3, 2) ** 2 == Fraction(9, 4)
# (T - r)^2 = T^2 - 2Tr + r^2 with r^2 = n
for n in h:
    T = isqrt(n) + isqrt(100 - n); assert 100 - n == T * T - 2 * T * isqrt(n) + n
# solved for root n: (T^2 + 2n - 100) / (2T), whole over whole, and 2T is never 0
for n in h:
    T = isqrt(n) + isqrt(100 - n); assert T > 0 and Fraction(T * T + 2 * n - 100, 2 * T) == isqrt(n)
# in lowest terms a non-whole fraction has a non-whole square
assert all((Fraction(a, b) ** 2).denominator > 1 for b in range(2, 60) for a in range(1, 10 * b + 1) if a % b)
S = [k * k for k in range(11)]
for s in S: said("sol1-list", f"{w(s)} leaves {w(100 - s)}")
assert {s for s in S if sq(100 - s)} == set(h) and 6 + 8 == 14
said("sol1-list", f"n can be {ws(h, 'or')}", "Four numbers! Choice C")

# sol2
assert 7 * 7 == 49 < 50 and [a for a in range(1, 11) if a * a >= 50] == [8, 9, 10]
assert [(a, 100 - a * a, sq(100 - a * a)) for a in (8, 9, 10)] == [(8, 36, True), (9, 19, False), (10, 0, True)]
said("sol2", "only forty-nine", "eight, nine, or ten", "other square is thirty-six", "it's nineteen")

# traps
said("traps", f"{ws([n for n in h if n not in (0, 100)])} hide in between")
assert len({0, 100}) == CH[0] and len(S) == CH[4] and len([n for n in h if n]) == CH[1] and len(h + [50]) == CH[3]
assert 2 * 50 + 2 * 50 == 200 and not sq(200)               # (r + r)^2 = 4 * 50

# variant
v = whole(50); assert v == [1, 25, 49]
bad = [k * k for k in range(8) if not sq(50 - k * k)]
assert bad == [0, 4, 9, 16, 36] and sorted(bad + v) == [k * k for k in range(8)]
said("variant-answer", f"{ws(bad)} leave {ws([50 - b for b in bad])}", "one or forty-nine", "Three numbers")
print("ok: 4 (C), variant 3")
