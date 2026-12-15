"""Checks for 2026-12-15-times-four-plus-three (amc_practice_amc10_number_theory_template:c2-064).
a1 = 3, a(n+1) = 4 a(n) + 3. For how many 1 <= n <= 100 is gcd(a_n, a_60) = 15?  Answer 14 (choice C)."""
from math import gcd

# the sequence, straight from the rule
a = {1: 3}
for n in range(1, 120):
    a[n + 1] = 4 * a[n] + 3

# brute force (the real numbers, no shortcut)
hits = [n for n in range(1, 101) if gcd(a[n], a[60]) == 15]
assert len(hits) == 14, hits
choices = [7, 13, 14, 26, 50]
assert choices.index(len(hits)) == 2  # correct_index 2

# hook: terms 60 and 61 have 37 digits each and share only 3
assert len(str(a[60])) == 37 and len(str(a[61])) == 37
assert gcd(a[60], a[61]) == 3

# asked: first terms
assert [a[i] for i in range(1, 5)] == [3, 15, 63, 255]

# sol1: add one -> powers of four; closed form
assert [a[i] + 1 for i in range(1, 5)] == [4, 16, 64, 256]
for n in range(1, 120):
    assert a[n + 1] + 1 == 4 * (a[n] + 1)
    assert a[n] == 4**n - 1
# worked example: term 6 and term 4
assert a[6] == 4095 and a[4] == 255 and a[2] == 15
assert a[6] - 16 * a[4] == 15 == a[2]
assert gcd(a[6], a[4]) == gcd(a[4], a[2]) == 15
# general shrink: bigger term minus a multiple of the smaller = term of the difference
for m in range(1, 80):
    for k in range(1, m):
        assert a[m] - 4**(m - k) * a[k] == a[m - k]
# rule: gcd(a_n, a_60) = a_gcd(n,60)
for n in range(1, 101):
    assert gcd(a[n], a[60]) == a[gcd(n, 60)]
# only term 2 equals 15 (terms strictly increase)
assert [d for d in range(1, 101) if a[d] == 15] == [2]
# so the condition is gcd(n,60) = 2
assert hits == [n for n in range(1, 101) if gcd(n, 60) == 2]
# n = 2m, gcd(2m,60) = 2 gcd(m,30)
for m in range(1, 51):
    assert gcd(2 * m, 60) == 2 * gcd(m, 30)
ms = [m for m in range(1, 51) if gcd(m, 30) == 1]
assert ms == [1, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 49]
assert hits == [2 * m for m in ms]

# sol2: base four, term n = n threes
def base4(x):
    s = ""
    while x:
        s = str(x % 4) + s
        x //= 4
    return s
for n in range(1, 70):
    assert base4(a[n]) == "3" * n
# base ten analogy: times ten plus nine appends a 9
x = 9
for k in range(1, 6):
    assert str(x) == "9" * k
    x = 10 * x + 9
# 333333 - 333300 (base 4) = 33 (base 4)
assert int("333333", 4) - int("333300", 4) == int("33", 4) == 15
# crossing out (inclusion-exclusion) on n
evens = [n for n in range(1, 101) if n % 2 == 0]
assert len(evens) == 50
left = [n for n in evens if n % 4 != 0]
assert len(left) == 25
m3 = [n for n in left if n % 3 == 0]
m5 = [n for n in left if n % 5 == 0]
both = [n for n in left if n % 15 == 0]
assert m3 == [6, 18, 30, 42, 54, 66, 78, 90] and len(m3) == 8
assert m5 == [10, 30, 50, 70, 90] and len(m5) == 5
assert both == [30, 90]
assert 25 - 8 - 5 + 2 == 14

# traps
assert len(evens) == 50                                   # E: every even n
assert gcd(a[4], a[60]) == 255                            # n = 4 gives 255, not 15
for n in evens:
    assert gcd(a[n], a[60]) % 15 == 0                     # every even n: 15 divides both
coprime = [n for n in range(1, 101) if gcd(n, 60) == 1]
assert len(coprime) == 26                                 # D: share nothing with 60
assert all(gcd(a[n], a[60]) == 3 for n in coprime)        # ... those give gcd 3
primes_plus_one = [m for m in ms if m == 1 or all(m % p for p in range(2, m))]
assert len(primes_plus_one) == 13 and 49 not in primes_plus_one  # B: only 1 and primes, misses 49 = 7*7
assert 49 == 7 * 7
assert len([m for m in ms if m <= 25]) == 7               # A: stop m at 25

# variant: b1 = 1, b(n+1) = 2 b(n) + 1; 1 <= n <= 30, gcd(b_n, b_12) = 3 -> 5
b = {1: 1}
for n in range(1, 40):
    b[n + 1] = 2 * b[n] + 1
assert [b[i] + 1 for i in range(1, 5)] == [2, 4, 8, 16]
assert all(b[n] == 2**n - 1 for n in b)
assert b[2] == 3 and [d for d in b if b[d] == 3] == [2]
vh = [n for n in range(1, 31) if gcd(b[n], b[12]) == 3]
assert vh == [n for n in range(1, 31) if gcd(n, 12) == 2]
assert vh == [2 * m for m in (1, 5, 7, 11, 13)] and len(vh) == 5
print("all checks pass: answer 14 (C), variant 5")
