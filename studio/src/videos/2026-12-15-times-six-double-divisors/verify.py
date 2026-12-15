"""Checks for 2026-12-15-times-six-double-divisors
(amc_practice_amc10_number_theory_template:c4-110): count n <= 1000 with d(6n) = 2 d(n)."""
from fractions import Fraction as F
from math import gcd


def d(n):
    c, k = 0, 1
    while k * k <= n:
        if n % k == 0:
            c += 1 if k * k == n else 2
        k += 1
    return c


def split(n, p):
    e = 0
    while n % p == 0:
        n //= p
        e += 1
    return e, n


# --- brute force: the answer -------------------------------------------------
sols = [n for n in range(1, 1001) if d(6 * n) == 2 * d(n)]
assert len(sols) == 47
choices = [47, 55, 66, 83, 138]
correct_index = 0
assert choices[correct_index] == len(sols)

# --- hook: house number 12 ---------------------------------------------------
assert d(12) == 6 and 6 * 12 == 72 and d(72) == 12
assert 12 in sols

# --- setup: n = 2^a 3^b m, d(n) = (a+1)(b+1)d(m), d(6n) = (a+2)(b+2)d(m) -------
for n in range(1, 3001):
    a, r = split(n, 2)
    b, m = split(r, 3)
    assert gcd(m, 6) == 1
    assert d(n) == (a + 1) * (b + 1) * d(m)
    assert d(6 * n) == (a + 2) * (b + 2) * d(m)
    # rule depends on a, b only
    assert (d(6 * n) == 2 * d(n)) == (a * b == 2)

# --- solution 1: growth factors ------------------------------------------------
g = lambda e: F(e + 2, e + 1)
assert g(0) == 2 and g(1) == F(3, 2) and g(2) == F(4, 3) and g(3) == F(5, 4) and g(4) == F(6, 5)
# a = 0: twos double already, threes push it past double
assert all(g(0) * g(b) > 2 for b in range(0, 50))
# both >= 1
assert g(1) * g(2) == 2 and g(2) * g(1) == 2
assert g(1) * g(1) == F(9, 4) > 2
assert g(2) * g(2) == F(16, 9) < 2
pairs = [(a, b) for a in range(0, 60) for b in range(0, 60) if g(a) * g(b) == 2]
assert pairs == [(1, 2), (2, 1)]
# factors shrink as e grows
assert all(g(e + 1) < g(e) for e in range(50))

# --- counting ------------------------------------------------------------------
assert 12 == 2**2 * 3 and 18 == 2 * 3**2
assert 12 * 83 <= 1000 < 12 * 84 and 18 * 55 <= 1000 < 18 * 56
cop = lambda N: [m for m in range(1, N + 1) if gcd(m, 6) == 1]
# no 2 and no 3 <=> one more or one less than a multiple of 6
assert all((gcd(m, 6) == 1) == (m % 6 in (1, 5)) for m in range(1, 1000))
assert len(cop(78)) == 26 and 78 == 13 * 6
assert [m for m in cop(83) if m > 78] == [79, 83]
assert len(cop(83)) == 28
assert len(cop(54)) == 18 and 54 == 9 * 6 and cop(55)[-1] == 55 and len(cop(55)) == 19
fam12 = {12 * m for m in cop(83)}
fam18 = {18 * m for m in cop(55)}
assert not (fam12 & fam18)
assert sorted(fam12 | fam18) == sols
assert 28 + 19 == 47

# --- solution 2: algebra + inclusion-exclusion ---------------------------------
for a in range(30):
    for b in range(30):
        L = (a + 2) * (b + 2)
        assert L == a * b + 2 * a + 2 * b + 4
        R = 2 * (a + 1) * (b + 1)
        assert R == 2 * a * b + 2 * a + 2 * b + 2
        assert (L == R) == (a * b == 2)
assert (83 // 2, 83 // 3, 83 // 6) == (41, 27, 13) and 83 - 41 - 27 + 13 == 28
assert (55 // 2, 55 // 3, 55 // 6) == (27, 18, 9) and 55 - 27 - 18 + 9 == 19

# --- traps -----------------------------------------------------------------------
assert 83 == len(range(1, 84))           # D: every 12m
assert 55 == len(range(1, 56))           # B: every 18m
assert 83 + 55 == 138                    # E: both, any m
assert d(24) == 8 and d(144) == 15 and 2 * d(24) == 16 and 24 not in sols
assert 36 == 12 * 3 == 18 * 2 and 36 not in sols and d(36) == 9 and d(216) == 16
assert 66 > 47                          # C: too many; all solutions are in the two lists
# bank note for D/B/E
assert len({12 * m for m in range(1, 84)} | {18 * m for m in range(1, 56)}) < 138  # overlaps exist (36...)

# --- variant: d(10n) = 2 d(n), n <= 1000 -----------------------------------------
vs = [n for n in range(1, 1001) if d(10 * n) == 2 * d(n)]
assert len(vs) == 28
for n in range(1, 3001):
    a, r = split(n, 2)
    b, m = split(r, 5)
    assert (d(10 * n) == 2 * d(n)) == (a * b == 2)
assert 20 == 2**2 * 5 and 50 == 2 * 5**2
assert 20 * 50 <= 1000 < 20 * 51 and 50 * 20 <= 1000 < 50 * 21
cop10 = lambda N: [m for m in range(1, N + 1) if gcd(m, 10) == 1]
assert [m for m in range(1, 11) if gcd(m, 10) == 1] == [1, 3, 7, 9]
assert len(cop10(50)) == 20 and len(cop10(20)) == 8
assert sorted({20 * m for m in cop10(50)} | {50 * m for m in cop10(20)}) == vs
assert 20 + 8 == 28

print("all checks pass: answer 47 (choice A), variant 28")
