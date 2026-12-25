"""Verify 2026-12-24-full-day-of-divisors (number_theory c1-192): the smallest number with exactly 24 divisors."""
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

CHOICES, CORRECT_INDEX, K = [360, 420, 480, 504, 720], 0, 24
ans = nd.index(K)
assert ans == CHOICES[CORRECT_INDEX] == min(CHOICES) == next(n for n in range(1, LIM) if nd[n] >= K)   # intro: "first gets"
assert divs(6) == [1, 2, 3, 6] and divs(12) == [1, 2, 3, 4, 6, 12] and factor(12) == {2: 2, 3: 1} and 3 * 2 == 6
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


assert 2 * 2 * 2 * 3 == K and groupings((2, 2, 2, 3)) == set(shapes(K)) and len(shapes(K)) == 7
# Solution 1
m = check(K)
assert list(m) == [(24,), (12, 2), (8, 3), (6, 4), (6, 2, 2), (4, 3, 2), (3, 2, 2, 2)] and len(m) == 7
assert list(m.values()) == [2 ** 23, 6144, 1152, 864, 480, 360, 420]
assert 8_000_000 < 2 ** 23 < 9_000_000 and 2 ** 11 * 3 == 6144 and 2 ** 7 * 3 ** 2 == 1152 and 2 ** 5 * 3 ** 3 == 32 * 27 == 864
assert 2 ** 5 * 3 * 5 == 32 * 15 == 480 and 2 ** 3 * 3 ** 2 * 5 == 8 * 9 * 5 == 360 and 2 ** 2 * 3 * 5 * 7 == 420
# Solution 2
assert pairs(360) == [(1, 360), (2, 180), (3, 120), (4, 90), (5, 72), (6, 60), (8, 45), (9, 40), (10, 36), (12, 30), (15, 24), (18, 20)]
assert 18 * 18 < 360 < 19 * 19 == 361 and 2 * len(pairs(360)) == 2 * 12 == 24
assert [d for d in range(1, 19) if 360 % d] == [7, 11, 13, 14, 16, 17]   # crossed on screen
# Traps as spoken
assert nd[420] == 24 and 420 // 7 * 6 == 360 and 420 == min(n for n in range(1, LIM) if nd[n] == 24 and len(factor(n)) == 4)
assert nd[480] == 24 and 2 ** 3 * 3 ** 2 * 7 == 504 and nd[504] == 24 and 504 // 7 * 5 == 360
assert factor(720) == {2: 4, 3: 2, 5: 1} and 5 * 3 * 2 == 30 == nd[720]
# Variant: twenty-eight
v = check(28)
assert list(v.items()) == [((28,), 2 ** 27), ((14, 2), 2 ** 13 * 3), ((7, 4), 1728), ((7, 2, 2), 960)]
assert 24_000 < 2 ** 13 * 3 < 25_000 < 2 ** 27 and 2 ** 6 * 3 ** 3 == 64 * 27 == 1728 and 2 ** 6 * 3 * 5 == 64 * 15 == 960 == nd.index(28)
assert nd.index(12) == 60   # sign-off teaser, never shown
print('all checks pass: answer 360 (A); variant 960')
