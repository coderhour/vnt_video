"""Verify 2026-12-24-divisor-sum-24 (amc_practice_amc8_number_theory_template:c1-229): how many n have divisor sum 24."""
from math import prod
CHOICES, CORRECT_INDEX = [1, 2, 3, 4, 5], 2
LIM = 2000
sigma = [0] * LIM
for d in range(1, LIM):
    for m in range(d, LIM, d):
        sigma[m] += d
divs = lambda n: [d for d in range(1, n + 1) if n % d == 0]
prime = lambda n: n > 1 and len(divs(n)) == 2


def factor(n):
    f, p = {}, 2
    while n > 1:
        while n % p == 0:
            f[p] = f.get(p, 0) + 1
            n //= p
        p += 1
    return f


sols = lambda t: [n for n in range(1, LIM) if sigma[n] == t]
assert all(sigma[n] >= n for n in range(1, LIM))     # so nothing past the target can work
assert sols(24) == [14, 15, 23] and len(sols(24)) == 3 == CHOICES[CORRECT_INDEX]
assert divs(6) == [1, 2, 3, 6] and sigma[6] == 12

# Solution 1
assert sigma[1] == 1 and sigma[24] > 24
assert all(sigma[p] == p + 1 for p in range(2, LIM) if prime(p)) and prime(23) and 23 + 1 == 24
comp = [n for n in range(2, 24) if not prime(n)]
assert comp == [4, 6, 8, 9, 10] + [12, 14, 15] + [16, 18, 20, 21, 22]
assert max(sigma[n] for n in (4, 6, 8, 9, 10)) == 18 and min(sigma[n] for n in (16, 18, 20, 21, 22)) == 31
assert divs(12) == [1, 2, 3, 4, 6, 12] and sigma[12] == 28
assert divs(14) == [1, 2, 7, 14] and divs(15) == [1, 3, 5, 15]

# Solution 2: brackets
assert (1 + 2) * (1 + 7) == 3 * 8 == 24 and sorted([1 * 1, 1 * 7, 2 * 1, 2 * 7]) == divs(14)
br = lambda p, a: sum(p ** i for i in range(a + 1))
assert all(sigma[n] == prod(br(p, a) for p, a in factor(n).items()) for n in range(1, LIM))
longer = lambda t: sorted({br(p, a) for p in range(2, 40) if prime(p) for a in range(2, 8) if br(p, a) <= t})
assert (br(2, 2), br(3, 2), br(2, 3)) == (7, 13, 15)
assert longer(24) == [7, 13, 15] and all(24 % b for b in longer(24))
pairs = lambda t: [(a, t // a) for a in divs(t) if a * a <= t]
assert pairs(24) == [(1, 24), (2, 12), (3, 8), (4, 6)]
assert not prime(1) and [prime(b - 1) for b in (24, 3, 8, 4, 6)] == [True] * 5
assert [23, 2 * 7, 3 * 5] == [23, 14, 15]
assert (2 + 1) * (3 + 1) * (5 + 1) == 72 > 32         # smallest product of three brackets

# Traps as spoken
assert len([23]) == CHOICES[0]
assert len(set(sols(24)) - {23}) == 2 == CHOICES[1]
assert len(pairs(24)) == 4 == CHOICES[3]
assert len(sols(24)) + len([(8, 3), (6, 4)]) == 5 == CHOICES[4]

# Variant: 32
assert sols(32) == [21, 31] and len(sols(32)) == 2
assert longer(32) == [7, 13, 15, 31] and all(32 % b for b in longer(32))
assert pairs(32) == [(1, 32), (2, 16), (4, 8)] and prime(31) and not prime(15)
assert divs(21) == [1, 3, 7, 21] and 1 + 3 + 7 + 21 == 32
# Sums shown in brief.md (sol1-rest)
assert [sigma[n] for n in (4, 6, 8, 9, 10)] == [7, 12, 15, 13, 18] and [sigma[n] for n in (16, 18, 20, 21, 22)] == [31, 39, 42, 32, 36]
print('all checks pass: answer 3 (C); variant 2')
