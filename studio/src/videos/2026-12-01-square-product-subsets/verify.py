"""Verify 2026-12-01-square-product-subsets.

Question (amc_practice_amc10_number_theory_template:c2-028): how many non-empty subsets of
{1,...,20} have a product that is a perfect square?  Bank: correct_index 2 -> 4095.
Variant: same for {1,...,12} -> 127.
"""
from collections import Counter
from math import isqrt, prod
from itertools import combinations

CHOICES = [2047, 4094, 4095, 4096, 8191]
CORRECT_INDEX = 2


def primes_upto(n):
    return [p for p in range(2, n + 1) if all(p % q for q in range(2, isqrt(p) + 1))]


def parity_vec(k, primes):
    """Bitmask: bit i set iff primes[i] divides k an odd number of times."""
    v = 0
    for i, p in enumerate(primes):
        e = 0
        while k % p == 0:
            k //= p
            e += 1
        if e % 2:
            v |= 1 << i
    return v


def brute_patterns(n):
    """Counter over all 2^n subsets (empty included) of their prime-parity pattern."""
    primes = primes_upto(n)
    vec = [parity_vec(k, primes) for k in range(1, n + 1)]
    N = 1 << n
    par = [0] * N
    for m in range(1, N):
        low = (m & -m).bit_length() - 1
        par[m] = par[m & (m - 1)] ^ vec[low]
    return Counter(par), primes


def square_subsets_direct(n):
    """Direct product check (slow, only for small n)."""
    c = 0
    for r in range(1, n + 1):
        for s in combinations(range(1, n + 1), r):
            P = prod(s)
            if isqrt(P) ** 2 == P:
                c += 1
    return c


# --- main question -------------------------------------------------------
cnt, primes = brute_patterns(20)
assert primes == [2, 3, 5, 7, 11, 13, 17, 19]
answer = cnt[0] - 1  # remove empty set
print("square-product non-empty subsets of 1..20:", answer)
assert answer == 4095 == CHOICES[CORRECT_INDEX]

# Solution 1: free pile of 12, primes fix the parity uniquely
free = [k for k in range(1, 21) if k not in primes]
assert free == [1, 4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20] and len(free) == 12
# big primes never divide a free number
assert all(k % p for k in free for p in (11, 13, 17, 19))
# for every choice from the free pile, exactly one set of primes fixes it
pv = {k: parity_vec(k, primes) for k in range(1, 21)}
built = set()
for m in range(1 << 12):
    chosen = [free[i] for i in range(12) if m >> i & 1]
    v = 0
    for k in chosen:
        v ^= pv[k]
    fixes = [p for i, p in enumerate(primes) if v >> i & 1]
    assert all(p in (2, 3, 5, 7) for p in fixes)
    S = tuple(sorted(chosen + fixes))
    P = prod(S)
    assert isqrt(P) ** 2 == P
    built.add(S)
assert len(built) == 4096  # distinct, includes empty set
assert 2 ** 12 - 1 == 4095

# worked example in sol1: pick 6 and 10, fix with 3 and 5 -> 900 = 30^2
assert pv[6] ^ pv[10] == pv[3] ^ pv[5]
assert 6 * 10 == 60 and 6 * 10 * 3 * 5 == 900 == 30 ** 2
# asked-scene example: 2, 3, 6 -> 36
assert 2 * 3 * 6 == 36 == 6 ** 2 == 2 * 2 * 3 * 3

# Solution 2: every one of the 2^8 patterns is hit equally often
assert len(cnt) == 256 and set(cnt.values()) == {4096}
assert 2 ** 20 // 2 ** 8 == 2 ** 12 == 4096
# hook: about a million subsets; answer is under one percent
assert 2 ** 20 - 1 == 1048575 and 4095 / 1048575 < 0.01

# traps
assert 2 ** 11 - 1 == 2047          # A: forget the number 1 -> only 11 free numbers
# subsets of 2..20 only
primes20 = primes
vec = [parity_vec(k, primes20) for k in range(2, 21)]
par = [0] * (1 << 19)
for m in range(1, 1 << 19):
    low = (m & -m).bit_length() - 1
    par[m] = par[m & (m - 1)] ^ vec[low]
assert par.count(0) - 1 == 2047       # story for A is exact
assert 4096 - 2 == 4094               # B: also throwing out {1}
assert 2 ** 12 == 4096                # D: empty set counted
assert 2 ** 13 - 1 == 8191            # E: a prime put in the free pile (13 free numbers)
assert all(k % 19 for k in range(1, 21) if k != 19)  # only 19 itself flips the 19 light

# small sanity cases, checked with real products
for n in range(1, 13):
    c, pr = brute_patterns(n)
    assert c[0] - 1 == square_subsets_direct(n) == 2 ** (n - len(pr)) - 1, n

# --- variant: 1..12 -----------------------------------------------------
cv, pv12 = brute_patterns(12)
assert pv12 == [2, 3, 5, 7, 11]
assert [k for k in range(1, 13) if k not in pv12] == [1, 4, 6, 8, 9, 10, 12]
assert cv[0] - 1 == 127 == 2 ** 7 - 1 == square_subsets_direct(12)
print("variant 1..12:", cv[0] - 1)
print("all checks passed")
