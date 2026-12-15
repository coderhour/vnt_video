"""Checks for 2026-12-15-eight-times-divisors.
Question amc_practice_amc10_number_theory_template:c4-066:
d(n) = number of positive divisors of n. Sum of all positive integers n with n = 8*d(n)?
Choices 80, 96, 128, 176, 256; correct_index 3 (176).
"""
from math import isqrt


def d(n):
    return sum(1 for i in range(1, n + 1) if n % i == 0)


def d_fast(n):
    c, i = 0, 1
    while i * i <= n:
        if n % i == 0:
            c += 1 if i * i == n else 2
        i += 1
    return c


# --- brute force (far past any bound) ---
sols = [n for n in range(1, 200_001) if n == 8 * d_fast(n)]
assert sols == [80, 96], sols
assert sum(sols) == 176
choices = [80, 96, 128, 176, 256]
assert choices.index(176) == 3

# hook facts
assert d(80) == 10 and 80 == 8 * 10
assert d(96) == 12 and 96 == 8 * 12

# --- pair bound: d(n) <= 2*sqrt(n), i.e. d(n)^2 <= 4n ---
for n in range(1, 20_001):
    assert d_fast(n) ** 2 <= 4 * n
# pairs of 80 shown on screen
assert [(i, 80 // i) for i in range(1, 9) if 80 % i == 0] == [(1, 80), (2, 40), (4, 20), (5, 16), (8, 10)]

# --- Solution 1: squeeze then list ---
# n = 8 d(n) <= 8 * 2 sqrt(n) = 16 sqrt(n) -> sqrt(n) <= 16 -> n <= 256
for n in range(1, 2000):
    if n == 8 * d_fast(n):
        assert n <= 256
# n = 8t, t = d(n), t <= 32
# odd t: d(8t) = 4 d(t) (even) but t odd -> no
for t in range(1, 33, 2):
    assert d(8 * t) == 4 * d(t)
    assert d(8 * t) % 2 == 0 and d(8 * t) != t
# even t: the 16-cell table shown on screen
table = [(8 * t, d(8 * t), t) for t in range(2, 33, 2)]
expected_d = {16: 5, 32: 6, 48: 10, 64: 7, 80: 10, 96: 12, 112: 10, 128: 8,
              144: 15, 160: 12, 176: 10, 192: 14, 208: 10, 224: 12, 240: 20, 256: 9}
assert {n: dn for n, dn, _ in table} == expected_d
assert [n for n, dn, t in table if dn == t] == [80, 96]
print("Solution 1 table (n, d(n), n/8):", table)

# --- Solution 2: split off the twos, n = 2^a k, k odd, a >= 3 ---
# d(n) = (a+1) d(k); 2^a k = 8 (a+1) d(k) -> 2^(a-3) k = (a+1) d(k)
def odd_part(n):
    a = 0
    while n % 2 == 0:
        n //= 2; a += 1
    return a, n

for n in range(8, 5000, 8):
    a, k = odd_part(n)
    assert a >= 3 and d(n) == (a + 1) * d(k)
    assert (n == 8 * d(n)) == (2 ** (a - 3) * k == (a + 1) * d(k))

# a = 3: k = 4 d(k), k odd but right side even -> none
assert all(k != 4 * d(k) for k in range(1, 5000, 2))
# a = 4: 2k = 5 d(k); 5 | k; 2k <= 5*2 sqrt(k) -> sqrt(k) <= 5 -> k <= 25
a4 = {k: (2 * k, 5 * d(k)) for k in (5, 15, 25)}
assert a4 == {5: (10, 10), 15: (30, 20), 25: (50, 15)}
assert [k for k in range(1, 5000, 2) if 2 * k == 5 * d(k)] == [5]
assert 16 * 5 == 80
# a = 5: 2k = 3 d(k) (from 4k = 6 d(k)); 3 | k; 2k <= 6 sqrt(k) -> k <= 9
a5 = {k: (2 * k, 3 * d(k)) for k in (3, 9)}
assert a5 == {3: (6, 6), 9: (18, 9)}
assert [k for k in range(1, 5000, 2) if 2 * k == 3 * d(k)] == [3]
assert 32 * 3 == 96
# a >= 6: 2^(a-3) > a+1 and k >= d(k) -> left side bigger
rows = [(a, 2 ** (a - 3), a + 1) for a in range(3, 10)]
assert rows == [(3, 1, 4), (4, 2, 5), (5, 4, 6), (6, 8, 7), (7, 16, 8), (8, 32, 9), (9, 64, 10)]
for a in range(6, 60):
    assert 2 ** (a - 3) > a + 1
for k in range(1, 5000):
    assert k >= d(k)

# --- wrong choices ---
assert d(128) == 8 and 8 * 8 == 64      # choice C
assert d(256) == 9 and 8 * 9 == 72      # choice E (the ceiling, not a solution)

# --- Variant: n = 4 d(n) ---
vsols = [n for n in range(1, 200_001) if n == 4 * d_fast(n)]
assert vsols == [36], vsols
assert d(36) == 9 and 4 * 9 == 36
# n = 2^a k, a >= 2: 2^(a-2) k = (a+1) d(k)
# a = 2: k = 3 d(k); 3 | k; k <= 6 sqrt(k) -> k <= 36; odd multiples of 3 up to 36
v2 = {k: (k, 3 * d(k)) for k in (3, 9, 15, 21, 27, 33)}
assert [k for k, (l, r) in v2.items() if l == r] == [9]
assert v2 == {3: (3, 6), 9: (9, 9), 15: (15, 12), 21: (21, 12), 27: (27, 12), 33: (33, 12)}
# a = 3: 2k = 4 d(k) -> k = 2 d(k) even, but k odd -> none
assert all(k != 2 * d(k) for k in range(1, 5000, 2))
# a = 4: 4k = 5 d(k); 4k <= 10 sqrt(k) -> sqrt(k) <= 2.5 -> k <= 6; 5 | k -> k = 5: 20 vs 10
assert 4 * 5 == 20 and 5 * d(5) == 10
assert [k for k in range(1, 5000, 2) if 4 * k == 5 * d(k)] == []
# a >= 5: 2^(a-2) > a+1 (8 > 6)
for a in range(5, 60):
    assert 2 ** (a - 2) > a + 1
print("variant n = 4 d(n):", vsols)
print("all checks pass")
