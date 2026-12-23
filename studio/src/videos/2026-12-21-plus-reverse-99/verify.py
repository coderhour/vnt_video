"""Verify c1-744: four-digit numbers (ones digit != 0) with N + reverse(N) a multiple of 99.
Brute force + every number the narration states. Run: python3 verify.py"""
from itertools import product

rev = lambda n: int(str(n)[::-1])
choices = [800, 890, 900, 999, 1000]
correct_index = 2

def count(m):
    return sum(1 for n in range(1000, 10000) if n % 10 and (n + rev(n)) % m == 0)

ans = count(99)
assert ans == 900 == choices[correct_index], ans

# asked: worked example
assert rev(1233) == 3321 and 1233 + 3321 == 4554 == 99 * 46
assert 1233 % 99 and 3321 % 99  # example itself is not a multiple of 99
assert 1233 % 11 == 1 and 3321 % 11 == 10  # opposite amounts: +1 and -1

# sol1: place value
for a, b, c, d in product(range(1, 10), range(10), range(10), range(1, 10)):
    n = 1000*a + 100*b + 10*c + d
    r = 1000*d + 100*c + 10*b + a
    assert r == rev(n)
    s = n + r
    assert s == 1001*(a+d) + 110*(b+c)
    assert s == 11 * (91*(a+d) + 10*(b+c))
    assert 91*(a+d) + 10*(b+c) == 90*(a+d) + 9*(b+c) + (a+b+c+d)
    assert (s % 99 == 0) == ((a+b+c+d) % 9 == 0) == (n % 9 == 0)
assert 1001 == 11*91 and 110 == 11*10 and 99 == 9*11
# count
assert min(n for n in range(1000, 10000) if n % 9 == 0) == 1008
assert 9999 // 9 == 1111 and 999 // 9 == 111 and 1111 - 111 == 1000
assert sum(1 for n in range(1000, 10000) if n % 9 == 0) == 1000
assert 9999 // 90 == 111 and 999 // 90 == 11 and 111 - 11 == 100
assert sum(1 for n in range(1000, 10000) if n % 90 == 0) == 100
assert sum(1 for n in range(1000, 10000) if n % 9 == 0 and n % 10 == 0) == 100
assert 1000 - 100 == 900

# sol2: tests for 9 and 11 (alternating sums are opposite for 4 digits)
for n in range(1000, 10000):
    if n % 10 == 0: continue
    a, b, c, d = map(int, str(n))
    assert (a - b + c - d) == -(d - c + b - a)
    assert (n + rev(n)) % 11 == 0
    assert (n + (a - b + c - d)) % 11 == 0          # n ≡ -(a-b+c-d) (mod 11)
    assert ((n + rev(n)) % 9 == 0) == ((2*(a+b+c+d)) % 9 == 0) == ((a+b+c+d) % 9 == 0)

# traps (as spoken)
assert sum(1 for n in range(1000, 10000) if n % 9 == 0) == 1000            # forget ones-digit rule
assert 9999 - 1008 == 8991 and 8991 // 9 == 999                              # forgot the +1
assert 1000 - 2*100 == 800                                                   # removed zero-enders twice
pals = [n for n in range(1000, 10000) if n % 10 and (n + rev(n)) % 99 == 0 and n == rev(n)]
assert len(pals) == 10 and 9009 in pals, pals                                # dropped the palindromes
assert ans - len(pals) == 890
assert 9009 + 9009 == 18018 == 99 * 182

# variant: multiple of 33
v = count(33)
assert v == 2700, v
assert 33 == 3*11
assert 9999 // 3 - 999 // 3 == 3000 and 9999 // 30 - 999 // 30 == 300 and 3000 - 300 == 2700
for n in range(1000, 10000):
    if n % 10: assert ((n + rev(n)) % 33 == 0) == (n % 3 == 0)

# recap claim: for four-digit numbers, number + reverse is always a multiple of 11
assert all((n + rev(n)) % 11 == 0 for n in range(1000, 10000) if n % 10)
# sol2 L5: two equal remainders (0..8) add to a multiple of 9 only when both are 0
assert [r for r in range(9) if (2*r) % 9 == 0] == [0]
for n in range(1000, 10000):
    assert n % 9 == rev(n) % 9
# sign-off: any year (4 digits, even ending in 0), flipped and added, is a multiple of 11
assert all((n + rev(n)) % 11 == 0 for n in range(1000, 10000))
assert 91 == 90 + 1 and 10 == 9 + 1 and 1000 - 100 == 900 and 3000 - 300 == 2700
print("all checks pass: answer 900 (C), variant 2700")
