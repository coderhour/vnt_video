"""Checks for 2026-11-30-two-or-thirteen (amc_practice_amc10_number_theory_template:c4-109).
How many n, 1 <= n <= 1000, make n^2+3 and n^3+5 share a factor > 1?  Answer 539 (choice C)."""
from math import gcd

N = 1000
A = lambda n: n * n + 3
B = lambda n: n ** 3 + 5

# --- brute force ---
good = [n for n in range(1, N + 1) if gcd(A(n), B(n)) > 1]
assert len(good) == 539
choices = [77, 500, 539, 577, 616]
assert choices.index(len(good)) == 2  # bank correct_index = 2

# --- Solution 1: Euclid shrink ---
for n in range(-50, 2000):
    assert B(n) - n * A(n) == 5 - 3 * n                 # d | 3n - 5
    assert 9 * A(n) - (3 * n - 5) * (3 * n + 5) == 52    # d | 52
    g = gcd(A(n), B(n))
    assert 52 % g == 0                                   # shared factor divides 52
assert 52 == 2 * 2 * 13
# only primes 2 and 13 can be shared
for n in range(1, N + 1):
    g = gcd(A(n), B(n))
    assert all(p in (2, 13) for p in range(2, g + 1) if g % p == 0 and all(p % q for q in range(2, p)))

# prime 2 works exactly for odd n
for n in range(1, N + 1):
    both_even = A(n) % 2 == 0 and B(n) % 2 == 0
    assert both_even == (n % 2 == 1)
odd = [n for n in range(1, N + 1) if n % 2 == 1]
assert len(odd) == 500
# n even -> n^2+3 is odd
assert all(A(n) % 2 == 1 for n in range(2, N + 1, 2))

# prime 13: 13 | 3n-5  <=>  n = 6 mod 13 ; 3*6 = 18 = 13 + 5
assert [r for r in range(13) if (3 * r - 5) % 13 == 0] == [6]
assert A(6) == 39 == 3 * 13 and B(6) == 221 == 13 * 17
for n in range(1, N + 1):
    both13 = A(n) % 13 == 0 and B(n) % 13 == 0
    assert both13 == (n % 13 == 6)
thirteen = [n for n in range(1, N + 1) if n % 13 == 6]
assert len(thirteen) == 77 and thirteen[0] == 6 and thirteen[-1] == 994
assert (994 - 6) // 13 + 1 == 77
# overlap: odd AND n = 6 mod 13  ->  n = 19 mod 26
overlap = [n for n in thirteen if n % 2 == 1]
assert overlap == list(range(19, 1001, 26)) and len(overlap) == 38
assert overlap[-1] == 981 and (981 - 19) // 26 + 1 == 38
assert 500 + 77 - 38 == 539
# 13 alone: n^2+3 divisible by 13 for n = 6 or 7 mod 13, but 7 fails n^3+5
assert [r for r in range(13) if A(r) % 13 == 0] == [6, 7]
assert B(7) % 13 == 10  # 348 = 13*26 + 10
assert A(7) == 52 and B(7) == 348
# n = 7: both even (shared factor 4)? 52 and 348 -> gcd 4
assert gcd(52, 348) == 4

# --- Solution 2: pattern repeats every 26 ---
block = [r for r in range(1, 27) if gcd(A(r), B(r)) > 1]
assert len(block) == 14  # 13 odd + 26-block's even member 6
assert [r for r in block if r % 2 == 0] == [6]
for n in range(1, N + 1):
    assert (gcd(A(n), B(n)) > 1) == (gcd(A(n + 26), B(n + 26)) > 1)
assert 1000 == 38 * 26 + 12
assert 38 * 14 == 532
tail = [n for n in range(989, 1001) if gcd(A(n), B(n)) > 1]
assert len(tail) == 7 and 994 in tail  # 6 odd + 994
assert [r for r in range(1, 13) if gcd(A(r), B(r)) > 1] == [1, 3, 5, 6, 7, 9, 11]
assert 532 + 7 == 539

# --- traps ---
assert 500 + 77 == 577           # D: forgot to remove the overlap
assert 616 > 577                 # E: more than the most the two groups could cover
# --- intro hook: only primes 2 and 13 are ever shared, and both happen ---
assert gcd(A(1), B(1)) == 2 and gcd(A(6), B(6)) == 13
assert gcd(A(19), B(19)) == 52  # 364 and 6864 share 52 = 4 x 13
assert A(19) == 364 and B(19) == 6864

# --- variant: n^2+1 and n^3+3, 1 <= n <= 100 -> 60 ---
C = lambda n: n * n + 1
D = lambda n: n ** 3 + 3
for n in range(-50, 500):
    assert D(n) - n * C(n) == 3 - n
    assert C(n) - (n - 3) * (n + 3) == 10
v = [n for n in range(1, 101) if gcd(C(n), D(n)) > 1]
assert len(v) == 60
assert all((C(n) % 2 == 0 and D(n) % 2 == 0) == (n % 2 == 1) for n in range(1, 101))
assert all((C(n) % 5 == 0 and D(n) % 5 == 0) == (n % 5 == 3) for n in range(1, 101))
assert len([n for n in range(1, 101) if n % 5 == 3]) == 20
assert len([n for n in range(1, 101) if n % 10 == 3]) == 10
assert 50 + 20 - 10 == 60
assert C(3) == 10 and D(3) == 30
print("all checks pass: answer 539 (C), variant 60")
