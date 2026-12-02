"""Verify 2026-12-01-square-45-divisors (amc_practice_amc10_number_theory_template:c4-005).
For how many n <= 400 does n^2 have exactly 45 divisors?  Answer 30 (choice C).
Variant: n <= 100, n^2 has exactly 27 divisors -> 7."""
from itertools import combinations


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
    r = 1
    for e in factor(n).values():
        r *= e + 1
    return r


def shape(n):
    return tuple(sorted(factor(n).values(), reverse=True))


primes = [p for p in range(2, 500) if all(p % q for q in range(2, int(p ** 0.5) + 1))]

# --- brute force ----------------------------------------------------------
S = [n for n in range(1, 401) if d(n * n) == 45]
assert len(S) == 30
CHOICES = [24, 27, 30, 33, 36]
assert CHOICES[2] == 30  # correct_index 2

# --- divisor-rule example: 72 ----------------------------------------------
assert factor(72) == {2: 3, 3: 2} and d(72) == 4 * 3 == 12
assert factor(72 * 72) == {2: 6, 3: 4} and d(72 * 72) == 7 * 5 == 35

# --- odd splits of 45 -> shapes ---------------------------------------------
def odd_splits(m, mn=3):
    out = []
    for f in range(mn, m + 1, 2):
        if m % f == 0:
            if f == m:
                out.append([m])
            for rest in odd_splits(m // f, f):
                out.append([f] + rest)
    return out

splits = sorted(sorted(s, reverse=True) for s in odd_splits(45))
assert splits == sorted([[45], [15, 3], [9, 5], [5, 3, 3]])
shapes = {tuple((f - 1) // 2 for f in s) for s in splits}
assert shapes == {(22,), (7, 1), (4, 2), (2, 1, 1)}
from collections import Counter
cnt = Counter(shape(n) for n in S)
assert cnt == Counter({(2, 1, 1): 26, (4, 2): 3, (7, 1): 1})
assert 2 ** 22 > 4_000_000
assert [n for n in S if shape(n) == (7, 1)] == [384] and 2 ** 7 == 128 and 128 * 5 > 400 and 3 ** 7 > 400
assert sorted(n for n in S if shape(n) == (4, 2)) == [144, 324, 400]
assert 16 * 49 > 400 and 81 * 25 > 400 and 5 ** 4 > 400

# --- the big shape, sorted by the squared prime ------------------------------
def pairs(limit, banned):
    return [(q, r) for q, r in combinations([p for p in primes if p not in banned], 2) if q * r <= limit]

assert 400 // 4 == 100
P2 = pairs(100, {2})
assert [r for q, r in P2 if q == 3] == [5, 7, 11, 13, 17, 19, 23, 29, 31]
assert [r for q, r in P2 if q == 5] == [7, 11, 13, 17, 19]
assert [r for q, r in P2 if q == 7] == [11, 13]
assert len(P2) == 16 and 9 + 5 + 2 == 16
assert 400 // 9 == 44
P3 = pairs(44, {3})
assert P3 == [(2, 5), (2, 7), (2, 11), (2, 13), (2, 17), (2, 19), (5, 7)]
assert 400 // 25 == 16 and pairs(16, {5}) == [(2, 3), (2, 7)]
assert 400 // 49 == 8 and pairs(8, {7}) == [(2, 3)]
assert 400 // 121 == 3 and pairs(3, {11}) == []
assert 16 + 7 + 2 + 1 == 26 and 0 + 1 + 3 + 26 == 30
big = sorted(n for n in S if shape(n) == (2, 1, 1))
built = sorted([4 * q * r for q, r in P2] + [9 * q * r for q, r in P3] + [25 * 6, 25 * 14, 49 * 6])
assert big == built

# --- Solution 2: three-prime number t times one of its own primes -------------
ways = {}
for t in range(2, 401):
    if shape(t) == (1, 1, 1):
        w = [t * p for p in factor(t) if t * p <= 400]
        if w:
            ways[t] = w
assert sorted(x for w in ways.values() for x in w) == big
three = [t for t, w in ways.items() if len(w) == 3]
two = [t for t, w in ways.items() if len(w) == 2]
one = [t for t, w in ways.items() if len(w) == 1]
assert three == [30, 42] and ways[30] == [60, 90, 150] and ways[42] == [84, 126, 294]
assert two == [66, 70, 78, 102, 114]
assert one == [105, 110, 130, 138, 154, 170, 174, 182, 186, 190]
assert 6 + 10 + 10 == 26
assert 195 == 3 * 5 * 13 and 195 * 3 > 400  # fits zero ways
assert all(t * min(factor(t)) > 400 for t in range(191, 401) if shape(t) == (1, 1, 1))

# --- traps (what you'd get if...) ---------------------------------------------
assert 26 + 1 == 27            # B: missed the 9 x 5 split (no p^4 q^2)
assert 16 + 7 + 3 + 1 == 27    # B: stopped the squared prime at 3
assert 30 - 6 == 24            # A: with 3 squared, forgot q can be 2 (2x5..2x19)
assert len([1 for q, r in P3 if q == 2]) == 6
assert 30 + 3 == 33            # D: 9x5 and 5x9 as two shapes -> same 3 numbers twice
assert 36 > 30                 # E: too many

# --- variant: n <= 100, d(n^2) = 27 ---------------------------------------------
V = [n for n in range(1, 101) if d(n * n) == 27]
assert V == [30, 42, 48, 66, 70, 78, 80]
assert sorted(sorted(s, reverse=True) for s in odd_splits(27)) == sorted([[27], [9, 3], [3, 3, 3]])
assert [n for n in V if shape(n) == (4, 1)] == [48, 80] and 16 * 7 > 100 and 81 * 2 > 100 and 2 ** 13 > 100
assert [n for n in V if shape(n) == (1, 1, 1)] == [30, 42, 66, 70, 78]
assert 2 * 3 * 17 > 100 and 2 * 5 * 11 > 100 and 3 * 5 * 7 > 100
assert len(V) == 7

print("all checks pass: answer 30, variant 7")
