"""Checks for 2026-11-30-write-it-three-times (amc_practice_amc10_number_theory_template:c4-144)."""
from math import isqrt


def divisors(m):
    return sorted(d for d in range(1, m + 1) if m % d == 0) if m < 10**5 else sorted(
        {d for i in range(1, isqrt(m) + 1) if m % i == 0 for d in (i, m // i)})


def is_prime(m):
    return m > 1 and all(m % p for p in range(2, isqrt(m) + 1))


# --- Main question: brute force ---
good = [n for n in range(1, 1000) if int(str(n) * 3) % (n * n) == 0]
assert good == [1, 3, 13, 21, 37, 39, 91], good
assert len(good) == 7
choices = [3, 4, 5, 6, 7]
assert choices[4] == len(good)  # bank correct_index 4

# --- Hook: 131313 vs 474747 ---
assert 131313 % 13**2 == 0 and 131313 == 13 * 13 * 777
assert 474747 % 47**2 != 0
assert 10101 == 13 * 777 and 10101 % 47 == 43

# --- Solution 1: place value ---
assert 474747 == 47 * 10000 + 47 * 100 + 47 == 47 * 10101
assert 555 == 5 * 111
M = {1: 111, 2: 10101, 3: 1001001}
for k, m in M.items():
    assert m == 10**(2 * k) + 10**k + 1
    for n in range(10**(k - 1), 10**k):
        assert int(str(n) * 3) == n * m
        # n^2 | n*m  <=>  n | m
        assert (int(str(n) * 3) % (n * n) == 0) == (m % n == 0)
assert 111 == 3 * 37
assert [d for d in divisors(111) if d < 10] == [1, 3]
assert 10101 == 3 * 3367 and 3367 == 7 * 481 and 481 == 13 * 37
assert 1 + 0 + 1 + 0 + 1 == 3
assert [d for d in divisors(10101) if 10 <= d <= 99] == [13, 21, 37, 39, 91]
assert 3 * 7 == 21 and 3 * 13 == 39 and 7 * 13 == 91 and 3 * 37 == 111 and 7 * 37 == 259
assert 1001001 == 3 * 333667 and is_prime(333667)
assert divisors(1001001) == [1, 3, 333667, 1001001]
assert [d for d in divisors(1001001) if 100 <= d <= 999] == []
assert 2 + 5 + 0 == 7

# --- Solution 2: nines trick ---
assert 99 * 10101 == 999999 == 999 * 1001
assert 999 == 27 * 37 and 1001 == 7 * 11 * 13 and 99 == 9 * 11
assert 999999 // 99 == 3 * 7 * 13 * 37 == 10101
assert 999 // 9 == 111 == 3 * 37

# --- Traps ---
assert divisors(111) == [1, 3, 37, 111]          # B: multiplier always 111 -> 4
assert 47 * 111 == 5217
assert [n for n in good if is_prime(n)] == [3, 13, 37]   # A: primes only -> 3
assert [n for n in good if 10 <= n <= 99] == [13, 21, 37, 39, 91]  # C: two-digit only -> 5
assert len([n for n in good if n != 1]) == 6     # D: drop n = 1 -> 6

# --- Variant: write n twice ---
twice = [n for n in range(1, 1000) if int(str(n) * 2) % (n * n) == 0]
assert twice == [1, 143], twice
M2 = {1: 11, 2: 101, 3: 1001}
for k, m in M2.items():
    assert m == 10**k + 1
    assert [d for d in divisors(m) if 10**(k - 1) <= d < 10**k] == {1: [1], 2: [], 3: [143]}[k]
assert is_prime(11) and is_prime(101)
assert 11 * 13 == 143 and 7 * 11 == 77 and 7 * 13 == 91
assert 143143 == 143 * 1001 == 143**2 * 7

print("all checks pass: answer 7 (n = 1, 3, 13, 21, 37, 39, 91); variant 2 (n = 1, 143)")
