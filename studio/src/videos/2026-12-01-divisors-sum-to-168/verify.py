"""Checks for 2026-12-01-divisors-sum-to-168 (amc_practice_amc10_number_theory_template:c3-009).

sigma(n) = 168: how many n? Answer 6 (choice A). Variant: sigma(n) = 42 -> 3 numbers.
"""
from itertools import combinations


def sigma(n):
    return sum(d for d in range(1, n + 1) if n % d == 0)


def is_prime(p):
    return p > 1 and all(p % q for q in range(2, int(p ** 0.5) + 1))


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def blocks(T):
    """Prime-power divisor sums 1+p+...+p^k (k>=1) that divide T, as {value: (p, k)}."""
    out = {}
    for p in range(2, T):
        if not is_prime(p):
            continue
        s, pk, k = 1, 1, 0
        while True:
            k += 1
            pk *= p
            s += pk
            if s > T:
                break
            if T % s == 0:
                out.setdefault(s, []).append((p, k))
    return out


def solve_by_blocks(T):
    """Products of blocks with distinct primes that equal T -> list of n."""
    bl = [(v, p, k) for v, lst in blocks(T).items() for (p, k) in lst]
    found = set()

    def rec(rest, start, used, n, parts):
        if rest == 1:
            found.add((n, tuple(parts)))
            return
        for i in range(start, len(bl)):
            v, p, k = bl[i]
            if p in used or rest % v:
                continue
            rec(rest // v, i + 1, used | {p}, n * p ** k, parts + [v])

    rec(T, 0, frozenset(), 1, [])
    return sorted(found)


# ---------- main question ----------
T = 168
brute = [n for n in range(1, T + 1) if sigma(n) == T]
assert brute == [60, 78, 92, 123, 143, 167], brute
# sigma(n) >= n + 1 for n > 1, so n <= 167: the brute force above covers everything.
assert all(sigma(n) >= n + 1 for n in range(2, 500))

assert divisors(168) == [1, 2, 3, 4, 6, 7, 8, 12, 14, 21, 24, 28, 42, 56, 84, 168]
assert 168 == 2 ** 3 * 3 * 7

bl = blocks(168)
assert bl == {3: [(2, 1)], 4: [(3, 1)], 6: [(5, 1)], 7: [(2, 2)], 8: [(7, 1)], 12: [(11, 1)],
              14: [(13, 1)], 24: [(23, 1)], 42: [(41, 1)], 84: [(83, 1)], 168: [(167, 1)]}, bl
# Divisors that are NOT blocks: 1, 2, 21, 28, 56
assert sorted(set(divisors(168)) - set(bl)) == [1, 2, 21, 28, 56]
assert 21 == 1 + 4 + 16 and not is_prime(4)          # looks like 1+p+p^2 with p=4
assert 28 == 1 + 27 and not is_prime(27)
assert 56 == 1 + 55 and not is_prime(55)
assert 2 == 1 + 1 and sigma(1) == 1                  # 2 would need p = 1
# 1 + p + p^2 values: 7 (p=2), 13, 31, ... ; only 7 divides 168. Cubes: 15, 40, 156: none divide 168.
assert [1 + p + p * p for p in (2, 3, 5)] == [7, 13, 31]
assert [1 + p + p * p + p ** 3 for p in (2, 3, 5)] == [15, 40, 156] and all(168 % v for v in (15, 40, 156))

sol = solve_by_blocks(168)
assert sorted(n for n, _ in sol) == brute
parts = {n: tuple(sorted(p)) for n, p in sol}
assert parts == {167: (168,), 143: (12, 14), 123: (4, 42), 92: (7, 24), 78: (3, 4, 14), 60: (4, 6, 7)}, parts
assert 143 == 11 * 13 and 123 == 3 * 41 and 92 == 4 * 23 and 78 == 2 * 3 * 13 and 60 == 4 * 3 * 5
for n in brute:
    assert sigma(n) == 168
# spot checks shown on screen
assert sigma(60) == (1 + 2 + 4) * (1 + 3) * (1 + 5) == 168
assert sigma(78) == 3 * 4 * 14 == 168

# ---------- Solution 2: sort by the shape of n ----------
# one prime p: p + 1 = 168
assert is_prime(167)
# p*q: (p+1)(q+1) = 168, both factors >= 3
pq = sorted({tuple(sorted((a - 1, 168 // a - 1))) for a in divisors(168)
             if 3 <= a <= 168 // a and is_prime(a - 1) and is_prime(168 // a - 1) and a != 168 // a})
assert pq == [(3, 41), (11, 13)], pq
pairs = [(a, 168 // a) for a in divisors(168) if 3 <= a < 168 // a]
assert pairs == [(3, 56), (4, 42), (6, 28), (7, 24), (8, 21), (12, 14)]
# p^2 alone: 1+p+p^2 = 168 has no prime root
assert all(1 + p + p * p != 168 for p in range(2, 13))
# p^2 * q: 7 * (q+1) = 168 -> q = 23
assert is_prime(23) and 7 * 24 == 168
# p*q*r: (p+1)(q+1)(r+1) = 168, factors >= 3 distinct primes
pqr = []
for a in divisors(168):
    for b in divisors(168):
        if a < b and 168 % (a * b) == 0:
            c = 168 // (a * b)
            if b < c and all(is_prime(x - 1) for x in (a, b, c)):
                pqr.append((a, b, c))
triples = [(a, b, 168 // (a * b)) for a in divisors(168) for b in divisors(168)
           if 3 <= a < b and 168 % (a * b) == 0 and b < 168 // (a * b)]
assert triples == [(3, 4, 14), (3, 7, 8), (4, 6, 7)], triples
assert pqr == [(3, 4, 14)]
# p^2 * q * r: 7 (q+1)(r+1) = 168 -> (q+1)(r+1) = 24 -> (4,6) ok; (3,8) gives q=2, already used
assert is_prime(3) and is_prime(5) and 4 * 6 == 24 and 3 * 8 == 24
# four or more blocks: smallest product of 4 distinct-prime blocks 3*4*6*8 = 576 > 168
assert 3 * 4 * 6 * 8 > 168
# any n with sigma(n)=168 has at most 3 distinct primes
assert all(len([p for p in range(2, n + 1) if n % p == 0 and is_prime(p)]) <= 3 for n in brute)

# ---------- traps ----------
assert 3 * 7 * 8 == 168               # choice B: 3=sigma(2), 7=sigma(4) both use prime 2
assert 6 * 28 == 168 and 8 * 21 == 168  # choice C: +2 fakes -> 8
assert 3 * 56 == 168                   # choice D: +1 more -> 9
assert 2 * 84 == 168                   # choice E: +1 more -> 10
assert len(brute) + 1 == 7 and len(brute) + 2 == 8 and len(brute) + 3 == 9 and len(brute) + 4 == 10
# n = 2*4*7 is not a real number shape: 2 and 4 merge to 8, sigma(8)=15
assert sigma(8 * 7) == 120 != 168

# ---------- variant: sigma(n) = 42 ----------
V = 42
vbrute = [n for n in range(1, V + 1) if sigma(n) == V]
assert vbrute == [20, 26, 41], vbrute
assert blocks(42) == {3: [(2, 1)], 6: [(5, 1)], 7: [(2, 2)], 14: [(13, 1)], 42: [(41, 1)]}
assert sorted(set(divisors(42)) - set(blocks(42))) == [1, 2, 21]
vs = {n: tuple(sorted(p)) for n, p in solve_by_blocks(42)}
assert vs == {41: (42,), 26: (3, 14), 20: (6, 7)}, vs
assert 26 == 2 * 13 and 20 == 4 * 5
assert sigma(20) == 42 and sigma(26) == 42
# trap in the variant: 2 * 21 (21 = 1 + 4 + 16, 4 not prime)

# correct_index 0 -> choice "6"
choices = [6, 7, 8, 9, 10]
assert choices[0] == len(brute)
print("all checks pass: sigma(n)=168 ->", brute, "; variant sigma(n)=42 ->", vbrute)

# ---------- extra on-screen claims ----------
# longer blocks (k >= 2) up to 168: only 7 divides 168
longer = sorted(sum(p ** i for i in range(k + 1)) for p in range(2, 168) if is_prime(p)
                for k in range(2, 8) if sum(p ** i for i in range(k + 1)) <= 168)
assert longer == [7, 13, 15, 31, 31, 40, 57, 63, 121, 127, 133, 156], longer
assert [v for v in longer if 168 % v == 0] == [7]
# smallest product of four blocks with distinct primes
bl_list = [(v, p) for v, lst in blocks(168).items() for (p, k) in lst]
four = [a[0] * b[0] * c[0] * d[0] for a, b, c, d in combinations(bl_list, 4)
        if len({a[1], b[1], c[1], d[1]}) == 4]
assert min(four) == 576 == 3 * 4 * 6 * 8
# square case: 168 / 7 = 24 = 24 (q=23) or 4*6 (3,5) ; 3*8 reuses prime 2
assert 168 // 7 == 24
# sigma(6) example
assert sigma(6) == 12
print("extra checks pass")
