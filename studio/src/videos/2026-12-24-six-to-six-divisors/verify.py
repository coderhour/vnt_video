"""Verify 2026-12-24-six-to-six-divisors (amc_practice_amc8_number_theory_template:c1-193): divisors of 6^6 that are neither squares nor cubes."""
CHOICES, CORRECT_INDEX = [21, 24, 28, 32, 36], 2


def factors(n):
    small = [d for d in range(1, int(n ** 0.5) + 2) if n % d == 0 and d * d <= n]
    return sorted(set(small + [n // d for d in small]))


def exps(n, p):
    e = 0
    while n % p == 0:
        n //= p
        e += 1
    return e


SQ = {k * k for k in range(1, 40000)}
CU = {k ** 3 for k in range(1, 1100)}


def split(n):
    f = factors(n)
    sq, cu = [d for d in f if d in SQ], [d for d in f if d in CU]
    both = [d for d in sq if d in CU]
    return f, sq, cu, both, [d for d in f if d not in SQ and d not in CU]


N = 6 ** 6
F, sq, cu, both, neither = split(N)
assert len(neither) == 28 == CHOICES[CORRECT_INDEX]

# Solution 1: six twos times six threes, 7 x 7 grid
assert N == 2 ** 6 * 3 ** 6 == 46656 and len(F) == 49 == 7 * 7
for p in (2, 3):
    assert {exps(d, p) for d in F} == set(range(7))
    assert {exps(d, p) for d in sq} == {0, 2, 4, 6}
    assert {exps(d, p) for d in cu} == {0, 3, 6}
    assert {exps(d, p) for d in both} == {0, 6}
assert len(sq) == 4 * 4 == 16 and len(cu) == 3 * 3 == 9 and len(both) == 2 * 2 == 4
assert both == [1, 64, 729, 46656]
assert 16 + 9 - 4 == 21 == len(set(sq) | set(cu)) and 49 - 21 == 28

# Solution 2: roots
assert 2 ** 3 * 3 ** 3 == 216 and 2 ** 2 * 3 ** 2 == 36
assert [r for r in range(1, 217) if N % r ** 2 == 0] == factors(216) and len(factors(216)) == 16
assert sorted(r * r for r in factors(216)) == sq
assert factors(36) == [1, 2, 3, 4, 6, 9, 12, 18, 36] and sorted(r ** 3 for r in factors(36)) == cu
assert factors(6) == [1, 2, 3, 6] and sorted(r ** 6 for r in factors(6)) == both

# Traps as spoken
assert len(set(sq) | set(cu)) == CHOICES[0]               # A: the squares and cubes themselves
assert 49 - 16 - 9 == 24 == CHOICES[1] and 24 + 4 == 28    # B: overlap taken away twice; put back once
assert 24 + 4 + 4 == 32 == CHOICES[3]                      # D: put back twice
assert 6 * 6 == 36 == CHOICES[4]                           # E: zero forgotten, nothing taken away

# Variant: 10^9
F, sq, cu, both, neither = split(10 ** 9)
assert 10 ** 9 == 2 ** 9 * 5 ** 9 and len(F) == 10 * 10 == 100
assert {exps(d, 2) for d in sq} == {0, 2, 4, 6, 8} and {exps(d, 2) for d in cu} == {0, 3, 6, 9} and {exps(d, 2) for d in both} == {0, 6}
assert (len(sq), len(cu), len(both)) == (25, 16, 4) and 25 + 16 - 4 == 37
assert len(neither) == 100 - 37 == 63
print('all checks pass: answer 28 (C); variant 63')
