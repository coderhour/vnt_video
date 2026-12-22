"""Checks for 2026-12-22-square-plus-three-gcd (amc_practice_amc10_number_theory_template:c1-222)."""
from math import gcd

A = lambda n: n * n + 3
B = lambda n: (n + 1) ** 2 + 3

# Brute force: the answer
good = [n for n in range(1, 1001) if gcd(A(n), B(n)) > 1]
assert len(good) == 77
choices = [38, 76, 77, 78, 153]
assert choices.index(len(good)) == 2  # bank correct_index = 2 (C)

# The shared factor is only ever 1 or 13 (hook line 2), checked far past 1000
assert {gcd(A(n), B(n)) for n in range(1, 20001)} == {1, 13}
# Exactly the n = 6 (mod 13)
assert good == list(range(6, 1001, 13))
assert good[0] == 6 and good[-1] == 994 == 6 + 13 * 76 and 994 + 13 > 1000

# Hook / asked numbers
assert (A(6), B(6)) == (39, 52) and gcd(39, 52) == 13
assert (A(1), B(1)) == (4, 7) and gcd(4, 7) == 1
assert gcd(A(19), B(19)) == 13 and A(19) == 364 and B(19) == 403

# Solution 1 identities (polynomial checks at many n)
for n in range(-50, 51):
    assert B(n) == n * n + 2 * n + 4
    assert B(n) - A(n) == 2 * n + 1
    assert 2 * A(n) == 2 * n * n + 6
    assert n * (2 * n + 1) == 2 * n * n + n
    assert 2 * A(n) - n * (2 * n + 1) == 6 - n
    assert (2 * n + 1) - 2 * (n - 6) == 13
    # Solution 2: times-four trick
    assert 4 * A(n) == (2 * n + 1) * (2 * n - 1) + 13
    # converse: n = 6 + 13k
for k in range(0, 100):
    n = 6 + 13 * k
    assert A(n) == 39 + 13 * (12 * k + 13 * k * k)
    assert 2 * n + 1 == 13 + 26 * k
    assert A(n) % 13 == 0 and B(n) % 13 == 0

# Solution 2 count: odd multiples of 13 that 2n+1 can be (3..2001)
assert 2 * 1000 + 1 == 2001 and 13 * 153 == 1989 and 13 * 155 > 2001
odd_k = [k for k in range(1, 154) if k % 2 == 1]
assert len(odd_k) == 77
assert sorted((13 * k - 1) // 2 for k in odd_k) == good

# Traps
assert 1000 // 13 == 76                                   # B: multiples of 13 up to 1000
assert len(range(1, 77)) == 76                            # B also: forgetting k = 0
assert len([k for k in range(1, 77) if k % 2]) == 38      # A: odd multiples of 13 up to 1000
assert 2001 // 13 == 153                                  # E: all multiples of 13 up to 2001
import math
assert 76 < (1000 - 6) / 13 < 77 and math.ceil((1000 - 6) / 13) + 1 == 78  # D: round up, then +1

# Variant: gcd(n^2 + 1, (n+1)^2 + 1) > 1, 1 <= n <= 300  ->  60
C = lambda n: n * n + 1
D = lambda n: (n + 1) ** 2 + 1
vgood = [n for n in range(1, 301) if gcd(C(n), D(n)) > 1]
assert len(vgood) == 60 and vgood == list(range(2, 301, 5))
assert {gcd(C(n), D(n)) for n in range(1, 20001)} == {1, 5}
assert (C(2), D(2)) == (5, 10)
assert vgood[-1] == 297 == 2 + 5 * 59
for n in range(-50, 51):
    assert D(n) - C(n) == 2 * n + 1
    assert 2 * C(n) - n * (2 * n + 1) == 2 - n
    assert (2 * n + 1) - 2 * (n - 2) == 5
print("all checks pass: answer 77 (C), variant 60")
