"""Verify 2026-12-24-eighteen-divisors (amc_practice_amc8_number_theory_template:c1-181): the smallest positive integer with exactly 18 divisors."""
from itertools import permutations
CHOICES, CORRECT_INDEX, K = [180, 288, 300, 576, 768], 0, 18
PRIMES = [2, 3, 5, 7, 11]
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
    out = 1
    for e in factor(n).values():
        out *= e + 1
    return out


def shape_min(shape):  # every order of primes tried, the "big powers on small primes" rule is not assumed
    best = None
    for ps in permutations(PRIMES, len(shape)):
        v = 1
        for p, f in zip(ps, shape):
            v *= p ** (f - 1)
        best = v if best is None else min(best, v)
    return best


def check(k):
    """shape minima; every number with k divisors below LIM fits a shape and is not below its minimum."""
    m = {s: shape_min(s) for s in shapes(k)}
    for n in range(1, LIM):
        if nd[n] == k:
            assert n >= m[tuple(sorted((e + 1 for e in factor(n).values()), reverse=True))]
    assert min(m.values()) == nd.index(k)
    return m


assert all(recipe(n) == nd[n] for n in range(1, 8000))
ans = nd.index(K)
assert ans == CHOICES[CORRECT_INDEX]
assert next(n for n in range(1, LIM) if nd[n] >= K) == ans   # intro: "first to reach / have" is the same number
divs = lambda n: [d for d in range(1, n + 1) if n % d == 0]
assert divs(1) == [1] and divs(6) == [1, 2, 3, 6]
assert divs(24) == [1, 2, 3, 4, 6, 8, 12, 24] and factor(24) == {2: 3, 3: 1} and 4 * 2 == 8

# Solution 1
assert check(18) == {(18,): 2 ** 17, (9, 2): 768, (6, 3): 288, (3, 3, 2): 180}
assert 2 ** 17 > 100_000 and 2 ** 8 == 256 and 256 * 3 == 768
assert 13_000 < 3 ** 8 * 2 < 14_000
assert 2 ** 5 * 3 ** 2 == 32 * 9 == 288 and 2 ** 2 * 3 ** 2 * 5 == 4 * 9 * 5 == 180

# Solution 2: divisor pairs of 180
assert min(CHOICES) == 180
pairs = [(d, 180 // d) for d in range(1, 14) if 180 % d == 0]
assert pairs == [(1, 180), (2, 90), (3, 60), (4, 45), (5, 36), (6, 30), (9, 20), (10, 18), (12, 15)]
assert [d for d in range(1, 14) if 180 % d] == [7, 8, 11, 13] and 13 * 13 < 180 < 14 * 14
assert len(pairs) == 9 and 2 * 9 == 18 == nd[180]

# Traps as spoken
assert factor(288) == {2: 5, 3: 2} and nd[288] == 18
assert 2 ** 2 * 3 * 5 ** 2 == 300 and nd[300] == 18 and 2 ** 2 * 3 ** 2 * 5 == 180 < 300
assert 2 ** 6 * 3 ** 2 == 576 and 7 * 3 == 21 == nd[576]
assert 2 ** 8 * 3 == 768 and nd[768] == 18

# Variant: twelve
assert check(12) == {(12,): 2048, (6, 2): 96, (4, 3): 72, (3, 2, 2): 60}
assert 2 ** 11 == 2048 and 2 ** 5 * 3 == 96 and 2 ** 3 * 3 ** 2 == 8 * 9 == 72 and 2 ** 2 * 3 * 5 == 4 * 15 == 60 == nd.index(12)
assert nd.index(20) == 240   # sign-off teaser, never shown
print('all checks pass: answer 180 (A); variant 60')
