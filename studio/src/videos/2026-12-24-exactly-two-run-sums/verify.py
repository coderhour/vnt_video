"""Verify c1-921: numbers 1..50 that are a sum of TWO or more consecutive positive integers in exactly two ways."""
from math import isqrt

def runs(n):
    """all (first, last) with at least two terms, by brute force"""
    out = []
    for a in range(1, n):
        s, b = a, a
        while s < n:
            b += 1; s += b
        if s == n and b > a: out.append((a, b))
    return sorted(out)

div = lambda m: [d for d in range(1, m + 1) if m % d == 0]
odd = lambda m: [d for d in div(m) if d % 2]
def odd_part(n):
    while n % 2 == 0: n //= 2
    return n
prime = lambda p: p > 1 and len(div(p)) == 2

two = [n for n in range(1, 51) if len(runs(n)) == 2]
choices = [3, 4, 5, 6, 7]
assert two == [9, 18, 25, 36, 49, 50] and len(two) == 6 == choices[3]        # correct_index 3

# fifteen and its rectangle
assert runs(15) == [(1, 5), (4, 6), (7, 8)]
assert 6 - 4 + 1 == 3 and 4 + 6 == 5 + 5 == 6 + 4 == 10 and 2 * 15 == 3 * 10
assert [(s, 30 // s) for s in range(1, 6) if 30 % s == 0] == [(1, 30), (2, 15), (3, 10), (5, 6)]

for n in range(1, 301):
    allr = runs(n) + [(n, n)]
    for a, b in allr:
        k, L = b - a + 1, a + b
        assert k * L == 2 * n and L == 2 * a + (k - 1)                       # rectangle, row length
        assert k + L == 2 * (a + k) - 1 and (k + L) % 2 == 1                 # even minus one
        assert L == k + (2 * a - 1) and k < L                                # rows are the short side
    pairs = [(s, 2 * n // s) for s in div(2 * n) if s * s < 2 * n and (s + 2 * n // s) % 2]
    back = sorted(((L - k + 1) // 2, (L - k + 1) // 2 + k - 1) for k, L in pairs)
    assert back == sorted(allr)                                              # each odd x even pair <-> one staircase
    assert sorted(x for p in pairs for x in p if x % 2) == odd(n)            # odd sides = odd divisors
    assert len(runs(n)) == len(odd(n)) - 1                                   # the rule
    assert odd(n) == div(odd_part(n))                                        # the odd part holds them all
    # Solution 2: d copies of n/d, spread around the middle, cancel -> a run of 2+ terms, all different
    got = []
    for d in odd(n)[1:]:
        lo, hi = n // d - (d - 1) // 2, n // d + (d - 1) // 2
        assert sum(range(lo, hi + 1)) == n
        if lo <= 0: lo = -lo + 1
        got.append((lo, hi))
    assert sorted(got) == runs(n)
    # the other way: a run with no middle number, stretched down through zero, has one, and its length is an odd divisor
    back2 = []
    for a, b in runs(n):
        lo = a if (b - a) % 2 == 0 else 1 - a
        k = b - lo + 1
        assert k % 2 == 1 and k > 1 and n % k == 0 and sum(range(lo, b + 1)) == n and (lo <= 0 or lo == a)
        back2.append(k)
    assert sorted(back2) == odd(n)[1:]                                       # one run <-> one odd divisor bigger than one
assert list(range(1 - 7, 1 + 8)) == list(range(-6, 9)) and len(range(-6, 9)) == 15 and sum(range(-6, 7)) == 0 and 7 + 8 == 15

for m in range(1, 1000):
    assert (len(div(m)) == 3) == (isqrt(m) ** 2 == m and prime(isqrt(m)))    # only a prime squared has three divisors
assert odd_part(18) == 9 and div(9) == [1, 3, 9]
assert sorted({odd_part(n) for n in two}) == [9, 25, 49] == [m for m in range(1, 51, 2) if len(div(m)) == 3]
assert all(odd(n)[1:] == [isqrt(odd_part(n)), odd_part(n)] and prime(odd(n)[1]) for n in two)   # a prime and its square
fam = {m: [n for n in two if odd_part(n) == m] for m in (9, 25, 49)}
assert fam == {9: [9, 18, 36], 25: [25, 50], 49: [49]} and 36 * 2 == 72 > 50

# Traps, as spoken
assert len(fam[9]) == 3 == choices[0]                                        # A (bank note)
assert [n for n in two if isqrt(n) ** 2 == n] == [9, 25, 36, 49] and choices[1] == 4   # B: only the perfect squares
assert [n for n in two if isqrt(n) ** 2 != n] == [18, 50]
assert len([n for n in two if n != 49]) == 5 == choices[2] and 49 == 7 * 7   # C (bank note)
assert len(two + [27]) == 7 == choices[4] and odd(27) == [1, 3, 9, 27] and len(runs(27)) == 3   # E (bank note)

# Variant: 1..45, exactly three runs
v = [n for n in range(1, 46) if len(runs(n)) == 3]
assert sorted([15, 21, 33, 35, 39, 27, 30, 42]) == v and len(v) == 8 and 8 not in choices
assert [n for n in v if n % 2] == [15, 21, 27, 33, 35, 39] and [n for n in v if n % 2 == 0] == [30, 42]
assert len(odd(45)) == 6
for m in range(1, 46, 2):                                                    # four divisors: p*q or p cubed
    f = [p for p in div(m) if prime(p)]
    assert (len(div(m)) == 4) == ((len(f) == 2 and f[0] * f[1] == m) or (len(f) == 1 and f[0] ** 3 == m))
print("all checks pass: answer 6 (D), variant 8")
