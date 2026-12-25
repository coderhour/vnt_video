"""Smallest n with n/2 a square and n/3 a cube (amc8 mixed c1-384). Every number the narration says."""
import json, os
from math import isqrt, factorial, prod, gcd
from fractions import Fraction as F

NAR = {s["id"]: s["lines"] for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"]}
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    if n < 1000: return ONES[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")


def say(scene, line, *parts):
    """The narration line contains these derived numbers / phrases, in this order."""
    t, i = NAR[scene][line].lower(), 0
    for p in parts:
        p = w(p) if isinstance(p, int) else p
        j = t.find(p, i)
        assert j >= 0, (scene, line, p, t)
        i = j + len(p)


def sq(m): return m >= 0 and isqrt(m) ** 2 == m
def cu(m): return m >= 0 and any((round(m ** (1 / 3)) + d) ** 3 == m for d in (-1, 0, 1))


def exps(m):
    out, p = {}, 2
    while m > 1:
        while m % p == 0:
            out[p] = out.get(p, 0) + 1
            m //= p
        p += 1
    return out


def half_sq(n, p): return n % p == 0 and sq(n // p)
def part_cu(n, q): return n % q == 0 and cu(n // q)
def smallest(p, q): return next(n for n in range(1, 10 ** 5) if half_sq(n, p) and part_cu(n, q))


CHOICES = [72, 216, 648, 1296, 1944]
N = smallest(2, 3)
assert N == CHOICES[2] == 648  # correct_index 2
assert sq(9) and sq(400) and cu(8) and cu(1000) and exps(1000) == {2: 3, 5: 3}
# Solution 1: n = 3 * cube and even, so the cube is even
ns = [n for n in range(1, N + 1) if part_cu(n, 3) and n % 2 == 0]
assert ns == [3 * k ** 3 for k in (2, 4, 6)] and [sq(n // 2) for n in ns] == [False, False, True] and ns[-1] == N
assert sum(cu(m) for m in range(1, 10001)) < sum(sq(m) for m in range(1, 10001))  # "cubes are rarer"
for line, k in ((4, 2), (5, 4)):
    n = 3 * k ** 3
    say("list", line, w(k) + " cubed", k ** 3, n, n // 2)
say("list", 6, "six cubed", 6 ** 3, N // 2); assert 18 ** 2 == N // 2; say("list", 7, 18, 18, 3, 6 ** 3)
say("list", 8, N, "choice c")
# Solution 2: n = 2^x 3^y
x = next(x for x in range(1, 12) if (x - 1) % 2 == 0 and x % 3 == 0)
yl = [y for y in range(1, 9) if (y - 1) % 3 == 0]
y = next(y for y in yl if y % 2 == 0)
say("twos", 1, "so x is", x); say("threes", 1, *yl); say("threes", 2, "so y is", y)
assert 2 ** x * 3 ** y == N; say("threes", 3, 2 ** x, 3 ** y); say("threes", 4, N)
# Traps
for c in CHOICES:
    assert (half_sq(c, 2) and part_cu(c, 3)) == (c == N)
assert [exps(c) for c in CHOICES] == [{2: 3, 3: 2}, {2: 3, 3: 3}, {2: 3, 3: 4}, {2: 4, 3: 4}, {2: 3, 3: 5}]
assert sq(36) and not cu(24); say("traps", 0, 72, "two threes", 72 // 3)
assert cu(216) and not cu(72); say("traps", 1, 216, 216 // 3)
assert sq(1296) and not sq(648) and not cu(432); say("traps", 2, 1296)
assert not sq(972) and not cu(648); say("traps", 3, 1944, 1944 // 2)
# Variant: n/2 square, n/5 cube
v = smallest(2, 5)
assert v == 5000 == 2 ** x * 5 ** y and v // 2 == 50 ** 2 and v // 5 == 10 ** 3
say("variant-answer", 1, x); say("variant-answer", 2, "so y is", y); say("variant-answer", 3, 2 ** x, 5 ** y)
say("variant-answer", 4, v); say("variant-answer", 5, v // 2, 50, 50, v // 5)
say("list", 3, *[w(k) + " cubed" for k in (2, 4, 6)])
say("traps", 1, 216, "three threes"); say("traps", 2, exps(1296)[2], "twos instead of", exps(N)[2]); say("traps", 3, exps(1944)[3], "threes, not", exps(N)[3])
print("ok:", N, "(C); variant", v)
