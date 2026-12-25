"""Smallest n with 8!/n a perfect cube (amc8 number theory c1-273). Every number the narration says."""
import json, os
from math import isqrt, factorial, prod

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


def counts(k, p): return {m: exps(m).get(p, 0) for m in range(1, k + 1) if m % p == 0}


def smallest(m, ok): return next(n for n in range(1, 10 ** 6) if m % n == 0 and ok(m // n))


M = factorial(8)
CHOICES = [70, 210, 315, 630, 1260]
N = smallest(M, cu)
assert N == CHOICES[3] == 630  # correct_index 3
assert M == prod(range(1, 9)) and not cu(M) and cu(8) and cu(1000)
# Solution 1
E = exps(M)
assert E == {2: 7, 3: 2, 5: 1, 7: 1}
twos, threes = counts(8, 2), counts(8, 3)
say("sol1-primes", 1, *[x for kv in twos.items() for x in kv]); say("sol1-primes", 2, *twos.values(), E[2], "twos")
say("sol1-primes", 3, *[x for kv in threes.items() for x in kv], E[3], "threes")
keep = {p: e - e % 3 for p, e in E.items()}
out = {p: E[p] - keep[p] for p in E}
assert out == {2: 1, 3: 2, 5: 1, 7: 1} and prod(p ** e for p, e in out.items()) == N
say("sol1-cut", 2, E[2], "biggest multiple of three", keep[2], "one two goes out"); say("sol1-cut", 3, "two threes", "one five", "one seven")
say("sol1-cut", 4, 2, 3 ** 2, 5, 7); say("sol1-cut", 5, N, "choice d")
assert M // N == 64 == 4 ** 3; say("sol1-cut", 6, keep[2], M // N, 4, 4, 4)
# Solution 2: the biggest cube dividing 8!
roots = [r for r in range(1, 40) if M % r ** 3 == 0]
assert roots == [1, 2, 4] and exps(4 ** 3) == {2: 6} and exps(8 ** 3) == {2: 9}
say("sol2", 3, 4, 6, 8, 9); say("sol2", 4, 64, M); assert M // 8 // 8 == N; say("sol2", 5, 8, 8, N)
# Traps
left = {c: M // c for c in CHOICES}
assert all(M % c == 0 and cu(left[c]) == (c == N) for c in CHOICES)
assert exps(70) == {2: 1, 5: 1, 7: 1} and left[70] == 576 == 24 ** 2; say("traps", 0, 70); say("traps", 1, 576, 24, 24)
assert exps(left[210]) == {2: 6, 3: 1}; say("traps", 2, 210)
assert exps(left[315]) == {2: 7}; say("traps", 3, 315, "all seven")
assert exps(1260)[2] == 2 and exps(left[1260]) == {2: 5}; say("traps", 4, 1260, "two twos", 5)
# Variant: 10!/n a cube
T = factorial(10); v = smallest(T, cu); X = exps(T)
assert v == 2100 and exps(9) == {3: 2} and exps(10) == {2: 1, 5: 1} and X == {2: 8, 3: 4, 5: 2, 7: 1}
say("variant-answer", 1, "eight twos", "four threes", "two fives", "one seven")
assert exps(T // v) == {2: 6, 3: 3} and exps(v) == {2: 2, 3: 1, 5: 2, 7: 1}
say("variant-answer", 2, "six twos", "three threes", "two twos", "one three"); say("variant-answer", 4, 4, 3, 25, 7)
say("variant-answer", 5, v); assert T // v == 64 * 27 == 12 ** 3; say("variant-answer", 6, 64, 27, 12, 12, 12)
say("sol2", 2, "three threes", "only two"); assert E[3] == 2
say("traps", 4, "five twos"); assert 5 % 3
assert X[2] - E[2] == 1 and X[3] - E[3] == 2 and X[5] - E[5] == 1; say("variant-answer", 0, 9, "two threes", 10, "a two and a five")
say("variant-answer", 3, "two fives", "one seven")
print("ok:", N, "(D); variant", v)
