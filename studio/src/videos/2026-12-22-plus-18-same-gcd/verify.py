"""Checks for 2026-12-22-plus-18-same-gcd (amc_practice_amc10_mixed_template:c3-007).
For how many positive integers n <= 600 is gcd(n, 600) = gcd(n + 18, 600)?  Answer 180 (choice B)."""
from math import gcd
from fractions import Fraction as F

N, K = 600, 18
good = [n for n in range(1, N + 1) if gcd(n, N) == gcd(n + K, N)]
assert len(good) == 180
choices = [120, 180, 225, 240, 276]
assert choices.index(len(good)) == 1  # correct_index 1

# hook fact: 7 shares nothing with 600, 25 shares 25
assert gcd(7, 600) == 1 and gcd(7 + 18, 600) == 25
# asked-scene examples
assert gcd(1, 600) == 1 and gcd(19, 600) == 1          # n = 1 works
assert gcd(2, 600) == 2 and gcd(20, 600) == 20         # n = 2 fails

# factorisations
assert 600 == 8 * 3 * 25 == 2**3 * 3 * 5**2 and 18 == 2 * 3**2

# --- Solution 1: prime by prime ---
# 3s: 18 is a multiple of 3, so n and n+18 are both multiples of 3 or neither -> 3-part always equal
for n in range(1, N + 1):
    assert gcd(n, 3) == gcd(n + K, 3)
# 2s (part = gcd with 8): equal exactly when n is odd
for n in range(1, N + 1):
    assert (gcd(n, 8) == gcd(n + K, 8)) == (n % 2 == 1)
# even examples shown: (n, n+18) 2-parts
assert [(gcd(n, 8), gcd(n + 18, 8)) for n in (2, 4, 6, 8)] == [(2, 4), (4, 2), (2, 8), (8, 2)]
# odd: both 2-parts are 1
assert all(gcd(n, 8) == 1 == gcd(n + 18, 8) for n in range(1, N + 1, 2))
# 5s (part = gcd with 25): equal exactly when 5 divides neither n nor n+18
for n in range(1, N + 1):
    assert (gcd(n, 25) == gcd(n + K, 25)) == (n % 5 != 0 and (n + K) % 5 != 0)
# 18 is not a multiple of 5, so n and n+18 can't both be multiples of 5
assert all(not (n % 5 == 0 and (n + 18) % 5 == 0) for n in range(1, N + 1))
# n+18 multiple of 5  <=>  n ends in 2 or 7
assert all(((n + 18) % 5 == 0) == (n % 10 in (2, 7)) for n in range(1, N + 1))
# the whole condition depends on the last digit: ends in 1, 3 or 9
assert all((n in good) == (n % 10 in (1, 3, 9)) for n in range(1, N + 1))
# odd last digits 1,3,5,7,9 : 5 fails (multiple of 5), 7 fails (n+18 ends in 5)
assert [d for d in (1, 3, 5, 7, 9) if d % 5 != 0 and (d + 18) % 5 != 0] == [1, 3, 9]
assert 600 // 10 == 60 and 60 * 3 == 180
# the parts really multiply to the gcd (prime-by-prime is legit)
assert all(gcd(n, 600) == gcd(n, 8) * gcd(n, 3) * gcd(n, 25) for n in range(1, N + 1))

# --- Solution 2: a shared divisor divides the difference ---
# if gcds are equal, g = gcd(n,600) divides n+18 too, so g | 18 and g | 600 -> g | 6
assert gcd(18, 600) == 6
for n in good:
    assert 6 % gcd(n, 600) == 0 and 6 % gcd(n + 18, 600) == 0
# conversely: both gcds divide 6  ->  equal (both = gcd(n, 6) and 18 is a multiple of 6)
for n in range(1, N + 1):
    a, b = gcd(n, 600), gcd(n + 18, 600)
    both = 6 % a == 0 and 6 % b == 0
    assert both == (a == b)
    # "gcd divides 6" <=> no 4 and no 5 inside
    assert (6 % a == 0) == (n % 4 != 0 and n % 5 != 0)
# no 4 in n and no 4 in n+18  <=> n odd
assert all(((n % 4 != 0) and ((n + 18) % 4 != 0)) == (n % 2 == 1) for n in range(1, N + 1))
# counting with fractions: half are odd -> 300; in odds, 5 in a row cover every remainder mod 5, 2 of 5 fail
odd = [n for n in range(1, N + 1) if n % 2]
assert len(odd) == 300
assert sorted(n % 5 for n in (1, 3, 5, 7, 9)) == [0, 1, 2, 3, 4]
assert F(300) * F(3, 5) == 180
assert len([n for n in odd if n % 5 not in (0, 2)]) == 180

# --- traps ---
# answer must be 60 x (good last digits per ten): multiples of 60
assert all((c % 60 == 0) == (c in (120, 180, 240)) for c in choices)
# 120: also throwing out multiples of 3
assert len([n for n in good if n % 3 != 0]) == 120 == 600 * F(1, 2) * F(2, 3) * F(3, 5)
# 3 example: n = 3 works (both share exactly 3)
assert gcd(3, 600) == 3 == gcd(21, 600) and 3 in good
# 225: also counting multiples of 8 as fine (5 of every 8 kinds)
assert 600 * F(5, 8) * F(3, 5) == 225
assert gcd(8, 600) == 8 and gcd(26, 600) == 2
assert len([n for n in range(1, N + 1) if (n % 2 == 1 or n % 8 == 0) and n % 5 not in (0, 2)]) == 225
# 240: forgetting n+18 (only throwing out multiples of 5)
assert 600 * F(1, 2) * F(4, 5) == 240
assert len([n for n in odd if n % 5 != 0]) == 240
# 7 is the counterexample (in 240's list, not good)
assert 7 % 5 != 0 and 7 not in good
# 276: not a multiple of 60
assert 276 % 60 != 0 and 225 % 60 != 0

# --- variant: n <= 200, gcd(n, 200) = gcd(n + 6, 200) -> 60 ---
V, k = 200, 6
vg = [n for n in range(1, V + 1) if gcd(n, V) == gcd(n + k, V)]
assert len(vg) == 60
assert 200 == 8 * 25 and gcd(6, 200) == 2
assert all((n in vg) == (n % 10 in (1, 3, 7)) for n in range(1, V + 1))
# odd: 2-parts both 1; 5: n ends in 5 (n multiple of 5) or 9 (n+6 ends in 5) fail
assert [d for d in (1, 3, 5, 7, 9) if d % 5 != 0 and (d + 6) % 5 != 0] == [1, 3, 7]
# evens all fail for the variant
assert all(gcd(n, 8) != gcd(n + 6, 8) for n in range(2, V + 1, 2))
assert 200 // 10 * 3 == 60
print("all checks pass: answer 180 (B), variant 60")
