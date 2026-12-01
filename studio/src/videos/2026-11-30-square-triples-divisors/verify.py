"""Checks for 2026-11-30-square-triples-divisors (amc_practice_amc10_number_theory_template:c3-003).

Question: sum of all n <= 1000 with d(n^2) = 3 d(n). Bank answer: 1652 (choice A, index 0).
Run: python3 verify.py
"""
from fractions import Fraction as F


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


def d_pow(n, k):
    """d(n^k) from the factorization, without building n^k."""
    r = 1
    for e in factor(n).values():
        r *= k * e + 1
    return r


# --- brute force: every n <= 1000 (also check d_pow against real d(n^2)) ---
for n in range(1, 1001):
    assert d_pow(n, 2) == d(n * n)
sols = [n for n in range(1, 1001) if d(n * n) == 3 * d(n)]
assert sols == [144, 324, 400, 784], sols
assert sum(sols) == 1652
choices = [1652, 1733, 2228, 2277, 2552]
assert choices.index(sum(sols)) == 0  # matches correct_index 0
print("solutions:", sols, "sum", sum(sols))

# hook: 144 has 15 divisors, 144^2 = 20736 has 45
assert d(144) == 15 and d(144 ** 2) == 45 and 144 ** 2 == 20736
assert factor(144) == {2: 4, 3: 2}

# --- the per-prime "growth factor" (2e+1)/(e+1): at least 3/2, always below 2, increasing ---
g = lambda e: F(2 * e + 1, e + 1)
table = {e: (e + 1, 2 * e + 1, g(e)) for e in range(1, 8)}
assert table[1] == (2, 3, F(3, 2)) and table[2] == (3, 5, F(5, 3))
assert table[3] == (4, 7, F(7, 4)) and table[4] == (5, 9, F(9, 5))
for e in range(1, 200):
    assert F(3, 2) <= g(e) < 2 and g(e + 1) > g(e)
# one prime: < 2, never 3. three or more primes: >= (3/2)^3 = 27/8 > 3
assert F(3, 2) ** 3 == F(27, 8) > 3

# --- Solution 1 (table): two primes, smaller factor a <= b, a*a <= 3 ---
assert g(1) ** 2 <= 3 and g(2) ** 2 <= 3 and g(3) ** 2 > 3  # only e = 1 or 2 can be the smaller one
assert 3 / g(1) == 2  # e = 1 would need a factor of exactly 2: impossible
assert 3 / g(2) == F(9, 5) == g(4)  # e = 2 needs 9/5, which is e = 4
pairs = [(a, b) for a in range(1, 60) for b in range(a, 60) if g(a) * g(b) == 3]
assert pairs == [(2, 4)], pairs

# --- Solution 2 (algebra): (2a+1)(2b+1) = 3(a+1)(b+1)  <=>  (a-1)(b-1) = 3 ---
for a in range(0, 60):
    for b in range(0, 60):
        lhs = (2 * a + 1) * (2 * b + 1) == 3 * (a + 1) * (b + 1)
        assert lhs == ((a - 1) * (b - 1) == 3)
        # expanded steps shown on screen
        assert (2 * a + 1) * (2 * b + 1) == 4 * a * b + 2 * a + 2 * b + 1
        assert 3 * (a + 1) * (b + 1) == 3 * a * b + 3 * a + 3 * b + 3
        assert (a * b - a - b == 2) == lhs
        assert a * b - a - b + 1 == (a - 1) * (b - 1)
# a, b >= 1 so (a-1),(b-1) >= 0: 3 = 1 x 3 only
assert [(x, y) for x in range(0, 10) for y in range(0, 10) if x * y == 3] == [(1, 3), (3, 1)]

# --- the list n = p^4 q^2 <= 1000 ---
primes = [p for p in range(2, 100) if factor(p) == {p: 1}]
lst = sorted(p ** 4 * q ** 2 for p in primes for q in primes if p != q and p ** 4 * q ** 2 <= 1000)
assert lst == sols
assert 16 * 9 == 144 and 16 * 25 == 400 and 16 * 49 == 784 and 16 * 121 == 1936 > 1000
assert 81 * 4 == 324 and 81 * 25 == 2025 > 1000 and 625 * 4 == 2500 > 1000
assert 144 + 324 + 400 + 784 == 1652
assert 1000 // 16 == 62  # q^2 <= 62: q = 3, 5, 7
for n in sols:
    assert d(n * n) == 3 * d(n)
assert (d(144), d(324), d(400), d(784)) == (15, 15, 15, 15)

# --- traps (wrong choices) ---
# B 1733 = 1652 + 81: 81 = 3^4, one prime: 5 -> 9 divisors, ratio 9/5
assert 1652 + 81 == 1733 and d(81) == 5 and d(81 ** 2) == 9
# C 2228 = 1652 + 576: 576 = 2^6 * 3^2: 21 -> 65 divisors, but 3 * 21 = 63
assert 1652 + 576 == 2228 and factor(576) == {2: 6, 3: 2}
assert d(576) == 21 and d(576 ** 2) == 65 and 3 * 21 == 63
# D 2277 = 1652 + 625: 625 = 5^4: 5 -> 9
assert 1652 + 625 == 2277 and d(625) == 5 and d(625 ** 2) == 9
# E 2552 = 1652 + 900: 900 = 2^2 3^2 5^2: 27 -> 125, but 3 * 27 = 81
assert 1652 + 900 == 2552 and d(900) == 27 and d(900 ** 2) == 125 and 3 * 27 == 81
# missing 324 (forgetting p = 3, q = 2) would give 1328, not a choice
assert 1652 - 324 == 1328 and 1328 not in choices

# --- variant: how many n <= 100 have d(n^3) = 5 d(n)? answer 5 ---
h = lambda e: F(3 * e + 1, e + 1)
for e in range(1, 200):
    assert 2 <= h(e) < 3 and h(e + 1) > h(e)
assert (h(1), h(2), h(3), h(4)) == (F(2), F(7, 3), F(5, 2), F(13, 5))
assert F(2) ** 3 == 8 > 5  # three primes too many; one prime < 3 < 5
assert h(1) ** 2 <= 5 and h(2) ** 2 > 5  # smaller factor must be e = 1
assert 5 / h(1) == F(5, 2) == h(3)  # partner is e = 3
vpairs = [(a, b) for a in range(1, 60) for b in range(a, 60) if h(a) * h(b) == 5]
assert vpairs == [(1, 3)]
vs = [n for n in range(1, 101) if d_pow(n, 3) == 5 * d(n)]
assert vs == [24, 40, 54, 56, 88], vs
assert (8 * 3, 8 * 5, 8 * 7, 8 * 11, 27 * 2) == (24, 40, 56, 88, 54) and 8 * 13 == 104 > 100 and 125 * 2 > 100
assert d(24) == 8 and d_pow(24, 3) == 40  # 24^3 = 2^9 3^3: 10 * 4
print("variant:", vs, "count", len(vs))
print("all checks passed")
