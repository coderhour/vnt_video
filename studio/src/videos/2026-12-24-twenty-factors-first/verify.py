"""Verify 2026-12-24-twenty-factors-first (number_theory c1-146): the smallest number with exactly 20 factors."""
from itertools import permutations
from math import prod
LIM = 60000
nd = [0] * LIM
for d in range(1, LIM):
    for m in range(d, LIM, d):
        nd[m] += 1


def shapes(k, top=None):
    top = top or k
    if k == 1:
        return [()]
    return [(f,) + s for f in range(min(k, top), 1, -1) if k % f == 0 for s in shapes(k // f, f)]


def factor(n):
    f, p = {}, 2
    while n > 1:
        while n % p == 0:
            f[p] = f.get(p, 0) + 1
            n //= p
        p += 1
    return f


def recipe(n):
    return prod(e + 1 for e in factor(n).values())


def pairs(n):
    return [(d, n // d) for d in range(1, n + 1) if n % d == 0 and d * d <= n]


def check(k, primes=(2, 3, 5, 7, 11), odd=False):
    """Smallest number of each shape, trying every order of primes; then every number below LIM with k divisors fits a shape and is not below its minimum."""
    m = {s: min(prod(p ** (f - 1) for p, f in zip(ps, s)) for ps in permutations(primes, len(s))) for s in shapes(k)}
    good = [n for n in range(1, LIM) if nd[n] == k and (n % 2 or not odd)]
    for n in good:
        assert n >= m[tuple(sorted((e + 1 for e in factor(n).values()), reverse=True))]
    assert min(m.values()) == good[0]
    return m


assert all(recipe(n) == nd[n] for n in range(1, 5000))
divs = lambda n: [d for d in range(1, n + 1) if n % d == 0]
assert divs(6) == [1, 2, 3, 6] and divs(24) == [1, 2, 3, 4, 6, 8, 12, 24] and factor(24) == {2: 3, 3: 1} and 4 * 2 == 8

CHOICES, CORRECT_INDEX, K = [180, 240, 360, 432, 720], 1, 20
ans = nd.index(K)
assert ans == CHOICES[CORRECT_INDEX] == next(n for n in range(1, LIM) if nd[n] >= K)   # intro: "how soon ... have twenty"
assert all(nd[p] == 2 for p in (2, 3, 5, 7, 11, 13))
# Shapes = every grouping of the prime factors of the count, as spoken
def groupings(ps):
    if not ps:
        return {()}
    out = set()
    for g in groupings(ps[1:]):
        out.add(tuple(sorted(g + (ps[0],), reverse=True)))
        for i in range(len(g)):
            out.add(tuple(sorted(g[:i] + (g[i] * ps[0],) + g[i + 1:], reverse=True)))
    return out


assert 2 * 2 * 5 == K and groupings((2, 2, 5)) == set(shapes(K)) and len(shapes(K)) == 4
# Solution 1
assert check(K) == {(20,): 2 ** 19, (10, 2): 1536, (5, 4): 432, (5, 2, 2): 240}
assert 500_000 < 2 ** 19 < 600_000 and 2 ** 9 == 512 and 512 * 3 == 1536 and 39_000 < 3 ** 9 * 2 < 40_000
assert 2 ** 4 * 3 ** 3 == 16 * 27 == 432 and 2 ** 4 * 3 * 5 == 16 * 15 == 240
# Solution 2: in order, the first choice that works
assert CHOICES == sorted(CHOICES) and [n for n in CHOICES if nd[n] == K][0] == ans
assert 18 * 10 == 180 and factor(18) == {2: 1, 3: 2} and factor(10) == {2: 1, 5: 1} and factor(180) == {2: 2, 3: 2, 5: 1} and 3 * 3 * 2 == 18 == nd[180]
assert 24 * 10 == 240 and factor(240) == {2: 4, 3: 1, 5: 1} and 5 * 2 * 2 == 20 == nd[240]
# Traps as spoken
assert factor(360) == {2: 3, 3: 2, 5: 1} and 4 * 3 * 2 == 24 == nd[360]
assert nd[432] == 20 and 432 // 9 * 5 == 240 and nd[240] == 20
assert 720 == 3 * ans and factor(720) == {2: 4, 3: 2, 5: 1} and 5 * 3 * 2 == 30 == nd[720]
# Variant: ten
assert check(10) == {(10,): 512, (5, 2): 48} and 2 ** 9 == 512 and 2 ** 4 * 3 == 16 * 3 == 48 == nd.index(10)
assert nd.index(12) == 60   # sign-off teaser, never shown
print('all checks pass: answer 240 (B); variant 48')
