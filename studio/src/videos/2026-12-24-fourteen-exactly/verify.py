"""Verify 2026-12-24-fourteen-exactly (number_theory c1-180): the smallest number with exactly 14 divisors."""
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

CHOICES, CORRECT_INDEX, K = [192, 320, 1458, 4096, 8192], 0, 14
ans = nd.index(K)
assert ans == CHOICES[CORRECT_INDEX] == min(CHOICES)
# Solution 1
assert check(K) == {(14,): 8192, (7, 2): 192}
assert 2 ** 13 == 8192 and 3 ** 6 * 2 == 1458 and 2 ** 6 == 64 and 64 * 3 == 192
# Solution 2: divisor pairs
assert pairs(192) == [(1, 192), (2, 96), (3, 64), (4, 48), (6, 32), (8, 24), (12, 16)]
assert [d for d in range(1, 14) if 192 % d] == [5, 7, 9, 10, 11, 13] and 13 * 13 < 192 < 14 * 14
assert 2 * len(pairs(192)) == 14 == nd[192]
# Traps as spoken
assert 2 ** 6 * 5 == 320 and nd[320] == 14 and 320 // 5 * 3 == 192
assert nd[1458] == 14 and factor(1458) == {2: 1, 3: 6}
assert 2 ** 12 == 4096 and nd[4096] == 13 and nd[8192] == 14 and max(CHOICES) == 8192
# Variant: fifteen
assert check(15) == {(15,): 2 ** 14, (5, 3): 144} and 16_000 < 2 ** 14 < 17_000 and 2 ** 4 * 3 ** 2 == 16 * 9 == 144 == nd.index(15)
assert nd.index(12) == 60   # sign-off teaser, never shown
print('all checks pass: answer 192 (A); variant 144')
