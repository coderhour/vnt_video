"""Checks for 2026-12-15-tenth-power-divisors.

Question amc_practice_amc10_number_theory_template:c3-016:
sum of all n <= 500 whose product of positive divisors is a perfect 10th power.
Answer 1106 (choice E, correct_index 4). Variant: n <= 75, perfect 6th power -> 168.
"""
from math import prod


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def factor(n):
    f, p = {}, 2
    while p * p <= n:
        while n % p == 0:
            f[p] = f.get(p, 0) + 1
            n //= p
        p += 1
    if n > 1:
        f[n] = f.get(n, 0) + 1
    return f


def d(n):
    return len(divisors(n))


def iroot(x, k):
    r = round(x ** (1.0 / k)) if x < 10**300 else int(x ** (1.0 / k))
    for c in range(max(r - 2, 0), r + 3):
        if c ** k == x:
            return c
    lo, hi = 0, 1
    while hi ** k <= x:
        hi *= 2
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if mid ** k <= x:
            lo = mid
        else:
            hi = mid - 1
    return lo if lo ** k == x else None


def brute(N, k):
    """Brute force: multiply the divisors as big integers, test for a perfect k-th power."""
    return [n for n in range(1, N + 1) if iroot(prod(divisors(n)), k) is not None]


def rule(N, k):
    """Exponent rule: every prime exponent e of n has e*d(n)/2 divisible by k, i.e. 2k | e*d."""
    return [n for n in range(1, N + 1) if all((e * d(n)) % (2 * k) == 0 for e in factor(n).values())]


# --- main question -------------------------------------------------------------------------------
SOL = [1, 16, 81, 240, 336, 432]
assert brute(500, 10) == SOL, brute(500, 10)
assert rule(500, 10) == SOL
assert sum(SOL) == 1106
choices = [674, 1008, 1009, 1105, 1106]
assert choices.index(sum(SOL)) == 4  # correct_index 4 -> E

# product of divisors = n^(d/2): pairing, for every n up to 500 (squared form avoids halves)
for n in range(1, 501):
    assert prod(divisors(n)) ** 2 == n ** d(n)

# sol1-pair examples
assert divisors(12) == [1, 2, 3, 4, 6, 12] and prod(divisors(12)) == 12 ** 3 == 1728
assert divisors(16) == [1, 2, 4, 8, 16] and prod(divisors(16)) == 1024 == 2 ** 10
assert 16 ** 5 == 1024 ** 2  # 16^(5/2) = 1024
assert factor(16) == {2: 4} and d(16) == 5 and 4 * 5 == 20

# sol1-five: 5 must divide e*d for every prime.
# Case 5 does not divide d: every exponent is a multiple of 5 -> n in {32, 243} (n > 1), both fail.
case_b = [n for n in range(2, 501) if all(e % 5 == 0 for e in factor(n).values())]
assert case_b == [32, 243]
assert d(32) == 6 and d(243) == 6 and (5 * 6) % 20 != 0
assert prod(divisors(32)) == 2 ** 15 and prod(divisors(243)) == 3 ** 15
# Case 5 divides d: some exponent is 4 or 9 (or more); 2^9 = 512 > 500, 5^4 = 625 > 500.
assert 2 ** 9 == 512 > 500 and 5 ** 4 == 625 > 500 and 2 ** 14 > 500
case_a = [n for n in range(2, 501) if d(n) % 5 == 0]
assert all(any(e + 1 in (5, 10, 15) for e in factor(n).values()) for n in case_a)
assert all(n % 16 == 0 or n % 81 == 0 for n in case_a)
assert all(factor(n).get(2, 0) == 4 or factor(n).get(3, 0) == 4 for n in case_a)
# n = 1: only divisor 1, and 1 = 1^10
assert divisors(1) == [1] and 1 ** 10 == 1

# sol1-cases: n = p^4 * m, gcd(m, p) = 1, d(n) = 5 d(m); need f*d(m) % 4 == 0 for each prime of m
def leftover_ok(m):
    return all((f * d(m)) % 4 == 0 for f in factor(m).values())

ms16 = [m for m in range(1, 32) if m % 2 == 1]  # odd m, 16 m <= 500 -> m <= 31
assert 16 * 31 == 496 <= 500 < 16 * 33
assert [m for m in ms16 if leftover_ok(m)] == [1, 15, 21, 27]
# shapes of odd m <= 31: 1, primes, q^2 (9, 25), q r (15, 21), q^3 (27) -- nothing else
shapes = {}
for m in ms16:
    key = tuple(sorted(factor(m).values(), reverse=True))
    shapes.setdefault(key, []).append(m)
assert shapes[()] == [1]
assert shapes[(1,)] == [3, 5, 7, 11, 13, 17, 19, 23, 29, 31]
assert shapes[(2,)] == [9, 25] and shapes[(1, 1)] == [15, 21] and shapes[(3,)] == [27]
assert set(shapes) == {(), (1,), (2,), (1, 1), (3,)}
# rule values per shape: prime 1*2=2, q^2 2*3=6, qr 1*4=4, q^3 3*4=12
assert (1 * 2, 2 * 3, 1 * 4, 3 * 4) == (2, 6, 4, 12)
assert [16 * m for m in (15, 21, 27)] == [240, 336, 432]
# examples that fail: 48 = 16*3 -> exponent of 3 in product = 1*10/2 = 5; 144 = 16*9 -> 2*15/2 = 15
assert d(48) == 10 and prod(divisors(48)) == 2 ** 20 * 3 ** 5
assert d(144) == 15 and prod(divisors(144)) == 2 ** 30 * 3 ** 15
ms81 = [m for m in range(1, 7) if m % 3 != 0]  # 81 m <= 500 -> m <= 6
assert 81 * 6 == 486 <= 500 < 81 * 7
assert ms81 == [1, 2, 4, 5]
assert [m for m in ms81 if leftover_ok(m)] == [1]
assert [81 * m for m in (2, 4, 5)] == [162, 324, 405]
for n in (162, 324, 405):
    assert n not in SOL

# sol2: d multiple of 20 -> automatically a 10th power
d20 = [n for n in range(1, 501) if d(n) % 20 == 0]
assert d20 == [240, 336, 432] and all(d(n) == 20 for n in d20)
assert sum(d20) == 1008
assert 2 ** 4 * 3 * 5 == 240 and 2 ** 4 * 3 * 7 == 336 and 2 ** 4 * 3 * 11 == 528
assert 2 ** 4 * 3 ** 3 == 432 and 2 ** 9 * 3 == 1536 and 3 ** 4 * 2 * 5 == 810 and 2 ** 3 * 3 ** 4 == 648
smallest40 = next(n for n in range(1, 10 ** 5) if d(n) == 40)
assert smallest40 == 1680 == 2 ** 4 * 3 * 5 * 7
assert max(d(n) for n in range(1, 501)) == 24  # nothing up to 500 has 40 divisors
# d = 20 shapes (exponents): (19), (9,1), (4,3), (4,1,1): smallest of each beyond the three found
assert 2 ** 19 > 500 and 2 ** 9 * 3 > 500 and 2 ** 3 * 3 ** 4 > 500 and 5 * 4 * 1 == 20 and 5 * 2 * 2 == 20
# exceptions (d not a multiple of 20)
assert [n for n in SOL if d(n) % 20 != 0] == [1, 16, 81]

# traps
assert 240 + 336 + 432 == 1008               # B: only d = 20
assert 1 + 1008 == 1009                      # C: plus n = 1, misses 16 and 81
assert 16 + 81 + 240 + 336 + 432 == 1105     # D: misses n = 1
assert 1 + 16 + 81 + 240 + 336 == 674        # A: misses 432 (only the p^4 q r shape)
assert 1106 - 432 == 674

# --- variant: n <= 75, perfect 6th power --------------------------------------------------------
VAR = [1, 8, 27, 60, 72]
assert brute(75, 6) == VAR and rule(75, 6) == VAR
assert sum(VAR) == 168
assert brute(83, 6) == VAR  # next solution is 84
assert factor(60) == {2: 2, 3: 1, 5: 1} and d(60) == 12
assert factor(72) == {2: 3, 3: 2} and d(72) == 12
assert [n for n in range(1, 76) if d(n) % 12 == 0] == [60, 72]
assert d(8) == 4 and 3 * 4 == 12 and d(27) == 4
assert prod(divisors(8)) == 2 ** 6 and prod(divisors(27)) == 3 ** 6
assert factor(64) == {2: 6} and d(64) == 7 and 6 * 7 == 42 and 42 % 12 != 0
assert prod(divisors(64)) == 2 ** 21
# variant traps
assert 60 + 72 == 132 and 1 + 60 + 72 == 133 and 8 + 27 + 60 + 72 == 167

print("all checks pass: answer 1106 (E), variant 168")
