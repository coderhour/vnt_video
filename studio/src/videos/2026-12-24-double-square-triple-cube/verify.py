"""Smallest n with 2n a square and 3n a cube (amc8 mock test c1-021). Every number the narration says."""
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


def smallest(p, q): return next(n for n in range(1, 10 ** 5) if sq(p * n) and cu(q * n))


CHOICES = [36, 54, 72, 108, 216]
N = smallest(2, 3)
assert N == CHOICES[2] == 72  # correct_index 2
assert sq(9) and sq(400) and cu(8) and cu(1000) and exps(1000) == {2: 3, 5: 3}
# Solution 1: 2n square <=> n = 2 * square
ns = [n for n in range(1, 5000) if sq(2 * n)]
assert ns == [2 * k * k for k in range(1, 50)]
before = [n for n in ns if n < N]
say("list", 3, *before)
say("list", 4, *[3 * n for n in before])
say("list", 5, *[c for c in range(1, 3 * before[-1] + 1) if cu(c)])
assert not any(cu(3 * n) for n in before)
assert ns[len(before)] == N == 2 * 36
say("list", 6, 36, 2, 36); say("list", 7, 3 * N, 6, 6, 6); assert 6 ** 3 == 3 * N
say("list", 9, N, "choice c")
# Solution 2: n = 2^x 3^y
xs = [x for x in range(12) if (x + 1) % 2 == 0 and x % 3 == 0]
ys = [y for y in range(12) if y % 2 == 0 and (y + 1) % 3 == 0]
say("twos", 1, "so x is", xs[0]); say("threes", 1, "so y is", ys[0])
assert 2 ** xs[0] * 3 ** ys[0] == N
say("threes", 2, 2 ** xs[0], 3 ** ys[0], N); say("threes", 3, N, 2 * N, 12, 12); assert 12 * 12 == 2 * N
# Traps
for c in CHOICES:
    assert (sq(2 * c) and cu(3 * c)) == (c == N)
assert sq(36) and not sq(2 * 36) and not cu(3 * 36)
say("traps", 0, 36, 2 * 36); say("traps", 1, 3 * 36)
assert not sq(2 * 54) and not cu(3 * 54); say("traps", 2, 54, 2 * 54, 3 * 54)
assert cu(2 * 108) and not sq(2 * 108) and sq(3 * 108) and not cu(3 * 108) and 18 ** 2 == 3 * 108
say("traps", 3, 108, 2 * 108); say("traps", 4, 3 * 108, 18, 18)
assert 3 * N == 216; say("traps", 5, 216)
# Variant: 2n square, 5n cube
v = smallest(2, 5)
vy = next(y for y in range(9) if y % 2 == 0 and (y + 1) % 3 == 0)
assert v == 200 == 2 ** xs[0] * 5 ** vy and 2 * v == 20 ** 2 and 5 * v == 10 ** 3
say("variant-answer", 1, xs[0]); say("variant-answer", 2, "so y is", vy); say("variant-answer", 3, 2 ** xs[0], 5 ** vy)
say("variant-answer", 4, v); say("variant-answer", 5, 2 * v, 20, 20, 5 * v)
print("ok:", N, "(C); variant", v)
