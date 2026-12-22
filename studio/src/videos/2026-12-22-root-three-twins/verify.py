"""Checks for 2026-12-22-root-three-twins (amc_practice_amc10_mock_test_template:c2-059).

Largest k with 2^k | (1+sqrt3)^2024 + (1-sqrt3)^2024.  Answer 1013 (choice C).
Variant: (1+sqrt7)^100 + (1-sqrt7)^100  ->  k = 51.
Everything is exact integer arithmetic (numbers a + b*sqrt(d) stored as pairs).
"""
from math import comb

def mul(x, y, d):
    return (x[0] * y[0] + d * x[1] * y[1], x[0] * y[1] + x[1] * y[0])

def power(x, n, d):
    r = (1, 0)
    for _ in range(n):
        r = mul(r, x, d)
    return r

def twin_sum(a, b, n, d):
    """(a + b sqrt d)^n + (a - b sqrt d)^n, exact; the sqrt parts must cancel."""
    p, q = power((a, b), n, d), power((a, -b), n, d)
    assert p[1] + q[1] == 0
    return p[0] + q[0]

def v2(n):
    n = abs(n); k = 0
    while n % 2 == 0:
        n //= 2; k += 1
    return k

# ---- main question: brute force on the exact integer ----
N = twin_sum(1, 1, 2024, 3)
k = v2(N)
assert k == 1013
choices = [1011, 1012, 1013, 1014, 2024]
assert choices.index(k) == 2  # bank correct_index = 2 (C)

# intro hook: (1+r3)^2 + (1-r3)^2 = 8
assert twin_sum(1, 1, 2, 3) == 8
# the square: (1+r3)^2 = 4 + 2 r3 = 2 (2 + r3)
assert power((1, 1), 2, 3) == (4, 2)
assert power((1, -1), 2, 3) == (4, -2)
# so N = 2^1012 * s_1012, s_m = (2+r3)^m + (2-r3)^m
s = [twin_sum(2, 1, m, 3) for m in range(1013)]
assert N == 2 ** 1012 * s[1012]
# small brackets shown on screen: 2, 4, 14, 52, 194 ; halves 1, 2, 7, 26, 97
assert s[:5] == [2, 4, 14, 52, 194]
t = [x // 2 for x in s]
assert all(x % 2 == 0 for x in s)
assert t[:5] == [1, 2, 7, 26, 97]
# power two: (7 + 4r3) + (7 - 4r3) = 14
assert power((2, 1), 2, 3) == (7, 4)
# rule: a+b = 4, ab = 1 ; s_{m+1} = 4 s_m - s_{m-1} ; (a+b)(a^m+b^m) = s_{m+1} + ab s_{m-1}
for m in range(1, 1012):
    assert s[m + 1] == 4 * s[m] - s[m - 1]
    assert t[m + 1] == 4 * t[m] - t[m - 1]
assert 4 * 14 - 4 == 52 and 4 * 7 - 2 == 26
# parity: even positions odd, odd positions even
for m in range(1013):
    assert t[m] % 2 == (1 if m % 2 == 0 else 0)
assert t[1012] % 2 == 1
assert v2(s[1012]) == 1
# whole rule: v2(u_{2m}) = m + 1 for even m ; small check power four: 56 = 8 * 7
assert twin_sum(1, 1, 4, 3) == 56 and v2(56) == 3
for m in range(0, 60, 2):
    assert v2(twin_sum(1, 1, 2 * m, 3)) == m + 1

# ---- solution 2: binomial ----
# half bracket = sum over even j of C(m,j) 2^(m-j) 3^(j/2); every term but j = m even
m = 1012
terms = [comb(m, j) * 2 ** (m - j) * 3 ** (j // 2) for j in range(0, m + 1, 2)]
assert sum(terms) == t[1012]
assert all(x % 2 == 0 for x in terms[:-1])
assert terms[-1] == 3 ** 506 and terms[-1] % 2 == 1

# ---- traps ----
# D (1014): odd positions have even halves with exactly one 2 -> m + 2
for m in range(1, 200, 2):
    assert v2(t[m]) == 1
assert t[1] == 2 and t[3] == 26
# E (2024): one 2 per factor fails already at power four (3 twos, not 4)
assert v2(twin_sum(1, 1, 4, 3)) == 3 != 4
# A (1011) < 1012 which we already know divides; B (1012) misses the bracket's 2
assert N % 2 ** 1012 == 0 and N % 2 ** 1013 == 0 and N % 2 ** 1014 != 0

# ---- variant: (1 + r7)^100 + (1 - r7)^100 ----
V = twin_sum(1, 1, 100, 7)
assert v2(V) == 51
assert power((1, 1), 2, 7) == (8, 2)           # 8 + 2 r7 = 2 (4 + r7)
sv = twin_sum(4, 1, 50, 7)
assert V == 2 ** 50 * sv
half = [comb(50, j) * 4 ** (50 - j) * 7 ** (j // 2) for j in range(0, 51, 2)]
assert sum(half) * 2 == sv
assert all(x % 2 == 0 for x in half[:-1]) and half[-1] == 7 ** 25 and half[-1] % 2 == 1
print("all checks pass: k = 1013 (C); variant k = 51")
