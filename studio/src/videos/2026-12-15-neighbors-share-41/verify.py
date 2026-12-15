"""Checks for 2026-12-15-neighbors-share-41 (amc_practice_amc10_number_theory_template:c2-044).
Run: python3 verify.py  (asserts everything the narration claims)."""
from math import gcd

def a(n, c=41):
    return n * n + n + c

# --- main question: brute force ---
good = [n for n in range(1, 2025) if gcd(a(n), a(n + 1)) > 1]
assert len(good) == 49
choices = [41, 48, 49, 50, 98]
assert choices.index(len(good)) == 2  # correct_index = 2 (C)

# the shared factor is always exactly 41, and it happens exactly when 41 | n+1
for n in range(1, 2025):
    g = gcd(a(n), a(n + 1))
    assert g in (1, 41)
    assert (g == 41) == ((n + 1) % 41 == 0)
assert good[0] == 40 and good[-1] == 2008
assert [n + 1 for n in good] == [41 * k for k in range(1, 50)]
assert 41 * 49 == 2009 and 41 * 50 == 2050 > 2025

# hook: first values 43, 47, 53, 61, no neighbours share a factor there
assert [a(n) for n in range(1, 5)] == [43, 47, 53, 61]
assert all(gcd(a(n), a(n + 1)) == 1 for n in range(1, 4))
# Euler's list: prime for n = 0..39, not for n = 40
isprime = lambda m: m > 1 and all(m % p for p in range(2, int(m ** 0.5) + 1))
assert all(isprime(a(n)) for n in range(0, 40)) and not isprime(a(40))

# algebra steps
for n in range(-50, 3000):
    B = a(n + 1)
    assert B == n * n + 3 * n + 43
    assert B - a(n) == 2 * n + 2 == 2 * (n + 1)
    assert a(n) == n * (n + 1) + 41
    assert B == (n + 1) * (n + 2) + 41
    assert a(n) % 2 == 1  # A always odd
    # Euclid chain
    assert gcd(a(n), B) == gcd(a(n), 2 * (n + 1)) == gcd(a(n), n + 1) == gcd(41, n + 1)

# worked check n = 40
assert a(40) == 1681 == 41 * 41
assert a(41) == 1763 == 41 * 43
# sol 1 example: 7 divides 28 and 21, so it divides 7
assert 28 % 7 == 0 and 21 % 7 == 0 and 28 - 21 == 7

# --- traps ---
# B (48): fence-post: steps from 41 to 2009
assert (2009 - 41) // 41 == 48
# D (50): rounding 2025/41 up
assert 49 < 2025 / 41 < 50
# E (98): also counting n with 41 | n (then only A is a multiple of 41)
extra = [n for n in range(1, 2025) if n % 41 == 0]
assert len(extra) == 49 and len(good) + len(extra) == 98
for n in extra:
    assert a(n) % 41 == 0 and a(n + 1) % 41 == 2
assert a(41) == 1763 and a(42) == 1847 == 41 * 45 + 2

# --- variant: n^2+n+15, 1 <= n <= 100 ---
vgood = [n for n in range(1, 101) if gcd(a(n, 15), a(n + 1, 15)) > 1]
assert len(vgood) == 47
for n in range(1, 101):
    assert gcd(a(n, 15), a(n + 1, 15)) == gcd(15, n + 1)
    assert a(n, 15) % 2 == 1
m3 = [m for m in range(2, 102) if m % 3 == 0]
m5 = [m for m in range(2, 102) if m % 5 == 0]
m15 = [m for m in range(2, 102) if m % 15 == 0]
assert (len(m3), len(m5), len(m15)) == (33, 20, 6)
assert m15 == [15, 30, 45, 60, 75, 90]
assert 33 + 20 - 6 == 47
print("all checks pass: answer 49 (C), variant 47")
