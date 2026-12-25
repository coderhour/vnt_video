"""Verify 2026-12-24-odd-twelve-factors (mixed c1-382): the smallest odd number with exactly 12 factors."""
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

CHOICES, CORRECT_INDEX, K = [225, 315, 405, 675, 945], 1, 12
ODD = (3, 5, 7, 11)
first_odd = lambda k: next(n for n in range(1, LIM, 2) if nd[n] == k)
ans = first_odd(K)
assert ans == CHOICES[CORRECT_INDEX]
assert nd[60] == 12 and nd.index(12) == 60   # intro; trap "you land on sixty"
assert divs(15) == [1, 3, 5, 15] and divs(45) == [1, 3, 5, 9, 15, 45] and factor(45) == {3: 2, 5: 1} and 3 * 2 == 6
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


assert 2 * 2 * 3 == K and groupings((2, 2, 3)) == set(shapes(K)) and len(shapes(K)) == 4
# Solution 1
assert check(K, ODD, True) == {(12,): 3 ** 11, (6, 2): 1215, (4, 3): 675, (3, 2, 2): 315}
assert 170_000 < 3 ** 11 < 180_000 and 3 ** 5 == 243 and 243 * 5 == 1215 and 3 ** 3 * 5 ** 2 == 27 * 25 == 675 and 3 ** 2 * 5 * 7 == 9 * 35 == 315
# Solution 2
assert CHOICES == sorted(CHOICES) and [n for n in CHOICES if nd[n] == K][0] == ans
assert pairs(225) == [(1, 225), (3, 75), (5, 45), (9, 25), (15, 15)] and nd[225] == 4 * 2 + 1 == 9
assert [d for d in range(1, 16, 2) if 225 % d] == [7, 11, 13]
assert pairs(315) == [(1, 315), (3, 105), (5, 63), (7, 45), (9, 35), (15, 21)] and 2 * 6 == 12 == nd[315]
assert [d for d in range(1, 19, 2) if 315 % d] == [11, 13, 17] and 17 * 17 < 315 < 19 * 19
# Traps as spoken
assert factor(225) == {3: 2, 5: 2} and factor(405) == {3: 4, 5: 1} and 5 * 2 == 10 == nd[405]
assert nd[675] == 12 and factor(945) == {3: 3, 5: 1, 7: 1} and 4 * 2 * 2 == 16 == nd[945]
# Variant: odd, eight
assert check(8, ODD, True) == {(8,): 2187, (4, 2): 135, (2, 2, 2): 105} and 3 ** 7 == 2187 and 3 ** 3 * 5 == 135 and 3 * 5 * 7 == 105 == first_odd(8)
assert first_odd(18) == 1575 and 1575 not in CHOICES   # sign-off teaser, never shown
print('all checks pass: answer 315 (B); variant 105')
