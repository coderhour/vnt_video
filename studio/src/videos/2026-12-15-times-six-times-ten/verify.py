"""Verify c3-033 (amc_practice_amc10_mock_test_template) and every number the narration says."""
from fractions import Fraction as F
from math import gcd


def d(n):
    c, k = 0, 1
    while k * k <= n:
        if n % k == 0:
            c += 1 if k * k == n else 2
        k += 1
    return c


def vp(n, p):
    e = 0
    while n % p == 0:
        n //= p
        e += 1
    return e


# --- main question: brute force ---
sols = [n for n in range(1, 901) if d(6 * n) == 2 * d(n) and d(10 * n) == 3 * d(n)]
choices = [10, 11, 12, 13, 14]
assert len(sols) == 14 and choices.index(len(sols)) == 4  # correct_index 4 -> E
# every solution is 18 m with gcd(m, 30) = 1, m <= 50
ms = [n // 18 for n in sols]
assert all(n % 18 == 0 for n in sols) and all(gcd(m, 30) == 1 for m in ms)
assert ms == [1, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 49], ms
assert ms[:8] == [1, 7, 11, 13, 17, 19, 23, 29] and ms[8:] == [31, 37, 41, 43, 47, 49]
assert all(vp(n, 2) == 1 and vp(n, 3) == 2 and vp(n, 5) == 0 for n in sols)
assert 18 * 50 == 900 and 2 * 9 == 18

# asked: 8 has four divisors 1,2,4,8 ; recipe 50 = 2*5^2 -> (1+1)(2+1) = 2*3 = 6
assert [k for k in range(1, 9) if 8 % k == 0] == [1, 2, 4, 8] and 50 == 2 * 5**2 and (1 + 1) * (2 + 1) == 6 == d(50)
assert [k for k in range(1, 13) if 12 % k == 0] == [1, 2, 3, 4, 6, 12] and (2 + 1) * (1 + 1) == 6 == d(12)

# growth factors (e+2)/(e+1): power 0 -> 2 (1 to 2), power 1 -> 3/2 (2 to 3), power 2 -> 4/3 (3 to 4); at most 2
g = lambda e: F(e + 2, e + 1)
assert g(0) == 2 and g(1) == F(3, 2) and g(2) == F(4, 3)
assert all(g(e) <= 2 for e in range(100)) and all(g(e) <= F(3, 2) for e in range(1, 100))
assert all(g(e) < g(e - 1) for e in range(1, 100))  # bigger power, smaller growth
# ten n: neither doubles -> at most 3/2 * 3/2 = 9/4 < 3
assert F(3, 2) * F(3, 2) == F(9, 4) < 3
# all (a, c) with g(a) g(c) = 3
ac = [(a, c) for a in range(30) for c in range(30) if g(a) * g(c) == 3]
assert ac == [(0, 1), (1, 0)], ac
# six n: a = 0 -> g(b) must be 1, impossible; a = 1 -> g(b) = 4/3 -> b = 2
assert not any(g(0) * g(b) == 2 for b in range(100))
assert [b for b in range(100) if g(1) * g(b) == 2] == [2]
assert F(2) / F(3, 2) == F(4, 3)
# check 18: 6 divisors; 108 has 12; 180 has 18
assert d(18) == 6 and 6 * 18 == 108 and d(108) == 12 and 10 * 18 == 180 and d(180) == 18
assert 12 == 2 * 6 and 18 == 3 * 6

# solution 2: repeat every thirty
blk = [m for m in range(1, 31) if gcd(m, 30) == 1]
assert len(blk) == 8
first20 = [m for m in range(1, 21) if gcd(m, 30) == 1]
assert first20 == [1, 7, 11, 13, 17, 19] and [m + 30 for m in first20] == ms[8:]
assert 8 + 6 == 14

# traps (as spoken)
cnt = lambda N: sum(1 for m in range(1, N + 1) if gcd(m, 30) == 1)
assert cnt(40) == 10   # A: list stopped at forty
assert cnt(41) == 11   # B: list stopped at forty-one
primes = [p for p in range(7, 48) if all(p % q for q in range(2, p))]
assert primes == [7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47] and len(primes) == 12  # C
assert len([m for m in ms if m != 1]) == 13 and len([m for m in ms if m != 49]) == 13   # D
assert 49 == 7 * 7

# --- variant: n <= 1500, d(6n) = 3 d(n), d(15n) = 2 d(n) ---
vs = [n for n in range(1, 1501) if d(6 * n) == 3 * d(n) and d(15 * n) == 2 * d(n)]
assert len(vs) == 6, vs
assert all(n % 75 == 0 for n in vs) and [n // 75 for n in vs] == [1, 7, 11, 13, 17, 19]
assert 3 * 25 == 75 and 75 * 20 == 1500
assert all(vp(n, 2) == 0 and vp(n, 3) == 1 and vp(n, 5) == 2 for n in vs)
ab = [(a, b) for a in range(30) for b in range(30) if g(a) * g(b) == 3]
assert ab == [(0, 1), (1, 0)]
assert not any(g(0) * g(c) == 2 for c in range(100))         # no threes -> five's part has no room
assert [c for c in range(100) if g(1) * g(c) == 2] == [2]   # four over three -> two fives

print("OK: answer 14 (E), variant 6;", sols)
