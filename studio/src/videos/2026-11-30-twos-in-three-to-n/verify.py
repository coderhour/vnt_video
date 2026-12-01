"""Checks for amc_practice_amc10_number_theory_template:c4-113.
Smallest positive n with 2^20 | 3^n - 1. Answer 2^18 (choice C, correct_index 2)."""


def v2(x):
    c = 0
    while x % 2 == 0:
        x //= 2
        c += 1
    return c


# --- 1. Brute force the main question --------------------------------------
M = 2 ** 20
n = 1
p = 3 % M
while p != 1:          # 3^n mod 2^20, step by step
    n += 1
    p = p * 3 % M
assert n == 2 ** 18 == 262144, n
choices = [2 ** 16, 2 ** 17, 2 ** 18, 2 ** 19, 2 ** 20]
assert choices.index(n) == 2   # bank correct_index

# --- 2. Solution 1: the table of twos ---------------------------------------
table = {1: 2, 2: 8, 3: 26, 4: 80, 8: 6560}
for k, val in table.items():
    assert 3 ** k - 1 == val
assert [v2(3 ** k - 1) for k in (1, 2, 3, 4, 5, 6, 7, 8)] == [1, 3, 1, 4, 1, 3, 1, 5]
assert 80 == 2 ** 4 * 5 and 6560 == 2 ** 5 * 205 and 8 == 2 ** 3 and 26 == 2 * 13
# odd n -> exactly one two
assert all(v2(3 ** k - 1) == 1 for k in range(1, 400, 2))
# rule: twos in 3^n - 1 = (twos in n) + 2 for even n
assert all(v2(3 ** k - 1) == v2(k) + 2 for k in range(2, 2000, 2))
# powers of two: 2^k -> k + 2
assert all(v2(3 ** (2 ** k) - 1) == k + 2 for k in range(1, 19))
# n = 6 = 2 x 3 has as many twos as n = 2 (odd part doesn't help)
assert v2(3 ** 6 - 1) == v2(3 ** 2 - 1) == 3 and 3 ** 6 - 1 == 728 == 8 * 91

# --- 3. Solution 2: the doubling chain --------------------------------------
# 3^(2m) - 1 = (3^m - 1)(3^m + 1)
for m in range(1, 60):
    assert 3 ** (2 * m) - 1 == (3 ** m - 1) * (3 ** m + 1)
# 3 - 1 = 2 (one two), 3 + 1 = 4 (two twos)
assert v2(3 - 1) == 1 and v2(3 + 1) == 2
# 3^even + 1 always has exactly one two (odd square ends in remainder 1 mod 4)
assert all((3 ** (2 * m)) % 4 == 1 for m in range(1, 200))
assert all(v2(3 ** (2 * m) + 1) == 1 for m in range(1, 200))
assert [3 ** 2 + 1, 3 ** 4 + 1, 3 ** 8 + 1] == [10, 82, 6562]
# chain for 2^k: (3-1)(3+1)(3^2+1)...(3^(2^(k-1))+1)
for k in range(1, 12):
    prod = (3 - 1)
    for j in range(k):
        prod *= 3 ** (2 ** j) + 1
    assert prod == 3 ** (2 ** k) - 1
    assert v2(prod) == 1 + 2 + (k - 1)
# odd part: x^m - 1 = (x - 1)(x^(m-1) + ... + 1); the second factor is odd for odd m
for x in (3, 9, 81, 6561):
    for m in range(1, 30, 2):
        s = sum(x ** i for i in range(m))
        assert (x - 1) * s == x ** m - 1 and s % 2 == 1
# k + 2 >= 20  ->  k = 18
assert min(k for k in range(40) if k + 2 >= 20) == 18

# --- 4. Traps ----------------------------------------------------------------
tw = {c: v2(c) + 2 for c in choices}
assert tw == {2 ** 16: 18, 2 ** 17: 19, 2 ** 18: 20, 2 ** 19: 21, 2 ** 20: 22}
for c in choices:              # direct check with pow
    assert (pow(3, c, M) == 1) == (c >= 2 ** 18)
assert pow(3, 2 ** 17, M) != 1 and pow(3, 2 ** 17, 2 ** 19) == 1   # B: 19 twos, one short
assert pow(3, 2 ** 16, 2 ** 18) == 1 and pow(3, 2 ** 16, 2 ** 19) != 1  # A: 18 twos
# D (2^19): count 3+1 as one two -> k + 1 = 20 -> k = 19
assert 1 + 1 + (19 - 1) == 20
# E (2^20): think twos(3^n - 1) = twos(n) -> 20
# B (2^17): count 3+1 as three twos / start from 3^2-1=8 then add the 4 again -> k+3 = 20
# hook: n = 20 is far from enough
assert v2(3 ** 20 - 1) == 4

# --- 5. Variant: smallest n with 2^10 | 7^n - 1 ------------------------------
n = 1
while (7 ** n - 1) % 2 ** 10:
    n += 1
assert n == 128 == 2 ** 7
assert v2(7 - 1) == 1 and v2(7 + 1) == 3 and v2(7 ** 2 + 1) == 1 and 7 ** 2 + 1 == 50
assert all(v2(7 ** (2 ** k) - 1) == k + 3 for k in range(1, 15))
assert v2(7 ** 64 - 1) == 9 and v2(7 ** 128 - 1) == 10
assert 2 * 4 * 10 * 82 == 6560 and 2 * 2 * 2 == 8 and 3 ** 6 == 729
assert 7 - 1 == 6 and 7 + 1 == 8 and 50 == 2 * 25 and 82 == 2 * 41 and 10 == 2 * 5
print("all checks pass: answer 2^18 =", 2 ** 18, "; variant n =", 128)
