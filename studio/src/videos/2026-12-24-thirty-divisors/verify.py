"""Verify 2026-12-24-thirty-divisors (amc_practice_amc8_number_theory_template:c1-194): the smallest positive integer with exactly 30 divisors."""
from itertools import permutations
CHOICES, CORRECT_INDEX, K = [480, 720, 1200, 2592, 5760], 1, 30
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
assert check(30) == {(30,): 2 ** 29, (15, 2): 2 ** 14 * 3, (10, 3): 4608, (6, 5): 2592, (5, 3, 2): 720}
assert 500_000_000 < 2 ** 29 and 49_000 < 2 ** 14 * 3 < 50_000 and 9_000_000 < 3 ** 14 * 2 < 10_000_000
assert 2 ** 9 * 3 ** 2 == 4608 and 2 ** 5 * 3 ** 4 == 2592 and 2 ** 4 * 3 ** 2 * 5 == 16 * 9 * 5 == 720

# Solution 2: test the choices in order
assert CHOICES == sorted(CHOICES)
assert 480 == 48 * 10 and factor(48) == {2: 4, 3: 1} and factor(10) == {2: 1, 5: 1} and factor(480) == {2: 5, 3: 1, 5: 1}
assert 6 * 2 * 2 == 24 == nd[480]
assert 720 == 72 * 10 and factor(72) == {2: 3, 3: 2} and factor(720) == {2: 4, 3: 2, 5: 1} and 5 * 3 * 2 == 30 == nd[720]

# Traps as spoken
assert 480 < 720 and nd[480] == 24
assert 2 ** 4 * 3 * 5 ** 2 == 1200 and nd[1200] == 30
assert factor(2592) == {2: 5, 3: 4} and nd[2592] == 30
assert factor(5760) == {2: 7, 3: 2, 5: 1} and 8 * 3 * 2 == 48 == nd[5760]

# Variant: eighteen
assert check(18) == {(18,): 2 ** 17, (9, 2): 768, (6, 3): 288, (3, 3, 2): 180}
assert 2 ** 17 > 100_000 and 2 ** 8 * 3 == 256 * 3 == 768 and 2 ** 5 * 3 ** 2 == 32 * 9 == 288 and 4 * 9 * 5 == 180 == nd.index(18)
assert nd.index(12) == 60    # sign-off teaser, never shown
print('all checks pass: answer 720 (B); variant 180')
