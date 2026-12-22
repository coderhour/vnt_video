"""Checks for 2026-12-22-neighbors-gcd-105 (amc_practice_amc10_mixed_template:c4-141).
For how many integers n with 1 <= n <= 210 is gcd(n, 105) = gcd(n + 1, 105)?  Answer 30 (choice B)."""
from math import gcd
from fractions import Fraction as F
from itertools import product

N, M = 210, 105
good = [n for n in range(1, N + 1) if gcd(n, M) == gcd(n + 1, M)]
assert len(good) == 30
choices = [15, 30, 48, 60, 96]
assert choices.index(len(good)) == 1  # correct_index 1

# hook / asked examples: lockers 14 and 15
assert gcd(14, 105) == 7 and gcd(15, 105) == 15
assert gcd(1, 105) == 1 == gcd(2, 105)          # n = 1 works

# --- key idea: neighbours share nothing ---
for n in range(1, 2000):
    assert gcd(n, n + 1) == 1
# equal gcds  <=>  both are 1
for n in range(1, N + 1):
    a, b = gcd(n, M), gcd(n + 1, M)
    assert (a == b) == (a == 1 and b == 1)
assert 105 == 3 * 5 * 7
# both 1  <=>  neither n nor n+1 is a multiple of 3, 5 or 7
for n in range(1, N + 1):
    ok = all(n % p and (n + 1) % p for p in (3, 5, 7))
    assert ok == (n in good)

# --- Solution 1: three filters ---
# filter 3: remainder of n by 3 must be 1 (0: n multiple, 2: n+1 multiple)
assert [r for r in range(3) if r != 0 and (r + 1) % 3 != 0] == [1]
s3 = [n for n in range(1, N + 1) if n % 3 and (n + 1) % 3]
assert s3[:5] == [1, 4, 7, 10, 13] and len(s3) == 70 == N * F(1, 3)
# five in a row of the survivors hit every remainder by 5 once
assert [n % 5 for n in s3[:5]] == [1, 4, 2, 0, 3]
for i in range(0, 70, 5):
    assert sorted(n % 5 for n in s3[i:i + 5]) == [0, 1, 2, 3, 4]
# filter 5: keep remainders 1, 2, 3
assert [r for r in range(5) if r != 0 and (r + 1) % 5 != 0] == [1, 2, 3]
s5 = [n for n in s3 if n % 5 and (n + 1) % 5]
assert len(s5) == 42 == 70 * F(3, 5)
# survivors repeat every 15: n = 1, 7, 13 (mod 15)
assert sorted(set(n % 15 for n in s5)) == [1, 7, 13]
# and spread evenly by 7: every remainder by 7 exactly 6 times
assert all(sum(1 for n in s5 if n % 7 == r) == 6 for r in range(7))
# filter 7: keep remainders 1..5
assert [r for r in range(7) if r != 0 and (r + 1) % 7 != 0] == [1, 2, 3, 4, 5]
s7 = [n for n in s5 if n % 7 and (n + 1) % 7]
assert len(s7) == 30 == 42 * F(5, 7) and s7 == good
# fun fact: the fractions telescope
assert F(1, 3) * F(3, 5) * F(5, 7) == F(1, 7) and 210 * F(1, 7) == 30

# --- Solution 2: remainder combos in one block of 105 ---
assert 3 * 5 * 7 == 105
combos = {(n % 3, n % 5, n % 7) for n in range(1, 106)}
assert len(combos) == 105                     # every combo exactly once
allowed = list(product([1], [1, 2, 3], [1, 2, 3, 4, 5]))
assert len(allowed) == 15 == 1 * 3 * 5
block = [n for n in range(1, 106) if (n % 3, n % 5, n % 7) in allowed]
assert block == [1, 16, 22, 31, 37, 43, 46, 52, 58, 61, 67, 73, 82, 88, 103]
assert block == [n for n in good if n <= 105]
assert [n - 105 for n in good if n > 105] == block   # second block repeats
assert 2 * 15 == 30

# --- traps ---
assert len(block) == 15                                    # A: only 1..105
phi48 = [n for n in range(1, 106) if gcd(n, 105) == 1]
assert len(phi48) == 48                                    # C: only n, only 1..105
assert gcd(4, 105) == 1 and gcd(5, 105) == 5 and 4 not in good
assert len([n for n in range(1, 211) if gcd(n, 105) == 1]) == 96 == 2 * 48   # E
# D: forgetting that n+1 can be a multiple of 3
d = [n for n in range(1, 211) if gcd(n, 105) == 1 and (n + 1) % 5 and (n + 1) % 7]
assert len(d) == 60 == 2 * (2 * 3 * 5)
assert gcd(2, 105) == 1 and gcd(3, 105) == 3 and 2 in d and 2 not in good

# --- variant: 1 <= n <= 165, gcd(n,165) = gcd(n+1,165) ---
V = [n for n in range(1, 166) if gcd(n, 165) == gcd(n + 1, 165)]
assert 165 == 3 * 5 * 11
assert [r for r in range(11) if r != 0 and (r + 1) % 11 != 0] == list(range(1, 10))
assert len(V) == 27 == 1 * 3 * 9 == 165 * F(1, 3) * F(3, 5) * F(9, 11)
print("all checks pass: answer 30 (B), variant 27")
