"""Checks for 2026-12-01-cube-remainders-tie (amc_practice_amc10_mock_test_template:c2-153).

r(n) = n^3 mod (2n+1), s(n) = n^3 mod (2n-1). Count 1 <= n <= 100 with r(n) = s(n).
Answer: 25 (choice C). Variant: divisors 4n+1, 4n-1 -> 7.
"""
from math import gcd

r = lambda n: n**3 % (2 * n + 1)
s = lambda n: n**3 % (2 * n - 1)

# --- brute force -------------------------------------------------------------
ties = [n for n in range(1, 101) if r(n) == s(n)]
assert ties == list(range(4, 101, 4)), ties
assert len(ties) == 25
choices = [1, 24, 25, 26, 50]
assert choices.index(len(ties)) == 2  # bank correct_index = 2

# --- Solution 1: table n = 1..12 ---------------------------------------------
table = {n: (r(n), s(n)) for n in range(1, 13)}
assert table == {1: (1, 0), 2: (3, 2), 3: (6, 2), 4: (1, 1), 5: (4, 8), 6: (8, 7),
                 7: (13, 5), 8: (2, 2), 9: (7, 15), 10: (13, 12), 11: (20, 8), 12: (3, 3)}
assert 8 % 5 == 3 and 8 % 3 == 2           # n = 2 worked
assert 64 % 9 == 1 and 64 % 7 == 1         # n = 4 worked
# "neither remainder wins every time"
assert any(a > b for a, b in table.values()) and any(a < b for a, b in table.values())
# shared value is n/4
for n in (4, 8, 12):
    assert table[n] == (n // 4, n // 4)
# why n = 4m ties: n^3 = m(8m-1)(8m+1) + m, and m < 8m-1
for m in range(1, 500):
    n = 4 * m
    assert 64 * m * m == (8 * m - 1) * (8 * m + 1) + 1
    assert n**3 == m * (8 * m - 1) * (8 * m + 1) + m
    assert m < 8 * m - 1
    assert r(n) == s(n) == m
assert 12**3 == 1728 == 3 * 23 * 25 + 3 and 3 * 23 * 25 == 1725

# --- Solution 2: n must equal 4t ----------------------------------------------
for n in range(1, 3000):
    a, b = 2 * n + 1, 2 * n - 1
    assert gcd(a, b) == 1
    P = a * b
    assert P == 4 * n * n - 1
    for t in range(0, b):  # t is a remainder on 2n-1: 0 <= t <= 2n-2
        # identity 4(n^3 - t) = n(4n^2 - 1) + (n - 4t)
        assert 4 * (n**3 - t) == n * P + (n - 4 * t)
        # n - 4t lies between -7n and n
        assert -7 * n < n - 4 * t <= n
    if n >= 2:
        assert 7 * n < P  # so the only multiple of P in (-7n, n] is 0
    t = r(n)
    if r(n) == s(n):
        assert (n**3 - t) % P == 0 and (n - 4 * t) % P == 0
        assert n == 4 * t
# n = 10 example
assert 4 * 100 - 1 == 399 and -7 * 10 == -70
# n = 1: dividing by 1 leaves 0, by 3 leaves 1
assert s(1) == 0 and r(1) == 1

# --- traps --------------------------------------------------------------------
assert len([n for n in range(1, 100) if n % 4 == 0]) == 24            # B: stop at 96
assert len(ties) + 1 == 26                                            # D: add n = 1
assert len([n for n in range(1, 101) if n % 2 == 0]) == 50            # E: every even n
for n in range(2, 101, 4):                                            # 2, 6, 10 ... miss by one
    assert r(n) - s(n) == 1
assert (r(2), s(2), r(6), s(6), r(10), s(10)) == (3, 2, 8, 7, 13, 12)
assert ties[0] == 4 and r(4) == 1                                     # A: first tie only

# --- Variant: divisors 4n+1 and 4n-1 -----------------------------------------
rv = lambda n: n**3 % (4 * n + 1)
sv = lambda n: n**3 % (4 * n - 1)
vt = [n for n in range(1, 101) if rv(n) == sv(n)]
assert vt == [1, 16, 32, 48, 64, 80, 96], vt
for n in range(1, 3000):
    P = 16 * n * n - 1
    assert gcd(4 * n + 1, 4 * n - 1) == 1 and P == (4 * n + 1) * (4 * n - 1)
    for t in range(0, 4 * n - 1):
        assert 16 * (n**3 - t) == n * P + (n - 16 * t)
        assert -63 * n < n - 16 * t <= n
    if n >= 4:
        assert 63 * n < P
    if rv(n) == sv(n) and n >= 4:
        assert n == 16 * rv(n)
for m in range(1, 300):
    n = 16 * m
    assert rv(n) == sv(n) == m
assert (rv(1), sv(1)) == (1, 1) and rv(2) != sv(2) and rv(3) != sv(3)
assert len(vt) == 7

print("all checks pass: answer 25 (C), variant 7")
