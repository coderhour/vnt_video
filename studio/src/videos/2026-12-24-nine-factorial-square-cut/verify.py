"""Smallest n with 9!/n a perfect square (amc8 number theory c1-266). Every number the narration says."""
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


M = factorial(9)
CHOICES = [14, 35, 70, 105, 210]
N = smallest(M, sq)
assert N == CHOICES[2] == 70  # correct_index 2
assert M == prod(range(1, 10)) and not sq(M) and sq(9) and sq(400)
# Solution 1
E = exps(M)
assert E == {2: 7, 3: 4, 5: 1, 7: 1}
twos, threes = counts(9, 2), counts(9, 3)
say("sol1-primes", 1, *[x for kv in twos.items() for x in kv]); say("sol1-primes", 2, *twos.values(), E[2], "twos")
say("sol1-primes", 3, *[x for kv in threes.items() for x in kv], E[3], "threes")
assert exps(36) == {2: 2, 3: 2}
odd = [p for p in E if E[p] % 2]
assert odd == [2, 5, 7] and prod(odd) == N
say("sol1-cut", 0, E[2], "odd", "one two", E[2] - 1); say("sol1-cut", 1, "four threes"); say("sol1-cut", 3, *odd); say("sol1-cut", 4, N, "choice c")
# Solution 2: pairs
assert [m for m in range(1, 10) if sq(m)] == [1, 4, 9] and sq(2 * 8) and 3 * 6 == 18 == 9 * 2
assert sorted([1, 4, 9, 2, 8, 3, 6, 5, 7]) == list(range(1, 10))
say("sol2", 1, "one, four and nine", 2, 8, 16); say("sol2", 2, 18, 9, 2); say("sol2", 3, 5, 7); say("sol2", 4, N)
assert 4 * 9 * 16 * 9 == 72 ** 2 == M // N; say("sol2", 5, 4, 9, 16, 9, 72, 72)
# Traps
L = {c: exps(M // c) for c in CHOICES}
assert all(M % c == 0 and sq(M // c) == (c == N) for c in CHOICES)
assert exps(14) == {2: 1, 7: 1} and L[14] == {2: 6, 3: 4, 5: 1}; say("traps", 0, 14, "two", "seven", "five")
assert exps(35) == {5: 1, 7: 1} and L[35] == {2: 7, 3: 4}; say("traps", 1, 35, "seven twos is still odd")
assert exps(105) == {3: 1, 5: 1, 7: 1} and L[105] == {2: 7, 3: 3}; say("traps", 2, 105, "three threes")
assert exps(210) == {2: 1, 3: 1, 5: 1, 7: 1} and L[210] == {2: 6, 3: 3}; say("traps", 3, 210)
# Variant: 11!/n a square
T = factorial(11); v = smallest(T, sq); X = exps(T)
assert v == 77 and X == {2: 8, 3: 4, 5: 2, 7: 1, 11: 1} and [p for p in X if X[p] % 2] == [7, 11]
say("variant-answer", 1, "eight twos", "four threes", "two fives", "one seven", "one eleven")
say("variant-answer", 3, 7, 11); say("variant-answer", 4, v)
say("sol2", 2, 3, 6); say("traps", 4, "four threes")
assert X[2] - E[2] == 1 and X[5] - E[5] == 1; say("variant-answer", 0, 10, 2, 5, "one more two", "one more five", 11); say("variant-answer", 2, 7, 11)
print("ok:", N, "(C); variant", v)
