"""Checks for 2026-12-22-lamps-flipped-by-squares
(amc_practice_amc10_number_theory_template:c2-024). Run: python3 verify.py"""
from math import isqrt

CHOICES = [10, 61, 66, 67, 68]
CORRECT_INDEX = 3


def simulate(N):
    """Brute force: flip multiples of each square m <= N."""
    on = [False] * (N + 1)
    for k in range(1, isqrt(N) + 1):
        m = k * k
        for n in range(m, N + 1, m):
            on[n] = not on[n]
    return on


def square_divisors(n):
    return [k * k for k in range(1, isqrt(n) + 1) if n % (k * k) == 0]


def square_part(n):
    return max(square_divisors(n))


def squarefree(n):
    return square_part(n) == 1


on = simulate(100)
ans = sum(on)
assert ans == 67 and CHOICES[CORRECT_INDEX] == 67

# flips of lamp n = number of square divisors of n
for n in range(1, 101):
    assert on[n] == (len(square_divisors(n)) % 2 == 1)
    # square divisors of n = square divisors of its square part
    assert square_divisors(n) == square_divisors(square_part(n))

# worked examples
assert square_divisors(12) == [1, 4]
assert (square_part(12), square_part(48), square_part(72)) == (4, 16, 36)
assert square_divisors(72) == [1, 4, 9, 36]
assert square_divisors(48) == [1, 4, 16]

# Solution 1 table: squares inside each possible square part
table = {s: len(square_divisors(s)) for s in [k * k for k in range(1, 11)]}
assert table == {1: 1, 4: 2, 9: 2, 16: 3, 25: 2, 36: 4, 49: 2, 64: 4, 81: 3, 100: 4}
assert [s for s, c in table.items() if c % 2] == [1, 16, 81]

# group counts
groups = {}
for n in range(1, 101):
    groups.setdefault(square_part(n), []).append(n)
assert groups[16] == [16, 32, 48, 80, 96]  # 16 x 1,2,3,5,6 ; 64 is not here
assert square_part(64) == 64 and square_divisors(64) == [1, 4, 16, 64]
assert groups[81] == [81]
assert len(groups[1]) == 61
assert [n for n in range(1, 101) if on[n]] == sorted(groups[1] + groups[16] + groups[81])

# inclusion-exclusion for square part 1 (squarefree) up to 100
m = lambda k, N=100: N // k
assert (m(4), m(9), m(25), m(49)) == (25, 11, 4, 2)
assert [n for n in range(1, 101) if n % 4 == 0 and n % 9 == 0] == [36, 72]
assert [n for n in range(1, 101) if n % 4 == 0 and n % 25 == 0] == [100]
assert all(not (n % 4 == 0 and n % 49 == 0) and not (n % 9 == 0 and n % 25 == 0) for n in range(1, 101))
# every square > 1 up to 100 is a multiple of 4, 9, 25 or 49
assert all(any(s % p == 0 for p in (4, 9, 25, 49)) for s in [k * k for k in range(2, 11)])
non_sf = 25 + 11 + 4 + 2 - 3
assert non_sf == 39 == sum(1 for n in range(1, 101) if not squarefree(n))
assert 100 - 39 == 61 and 61 + 5 + 1 == 67

# Solution 2: pairing d^2 <-> (a/d)^2 with a^2 = square part; lonely iff square part = (perfect square)^2
for n in range(1, 101):
    sp = square_part(n)
    sq = square_divisors(n)
    lonely = [d for d in sq if d * d == sp]
    assert all(sp // d in sq for d in sq)  # partner exists
    assert (len(lonely) == 1) == on[n]
assert [k * k for k in range(1, 11) if isqrt(k) ** 2 == k] == [1, 16, 81]

# traps
assert len([n for n in range(1, 101) if isqrt(n) ** 2 == n]) == 10  # A: locker answer
assert on[2] and len(square_divisors(2)) == 1                       # lamp 2 on, not a square
assert 61 == CHOICES[1]                                              # B: square part 1 only
assert 61 + 5 == CHOICES[2]                                          # C: leave out 81
assert 67 + 1 == CHOICES[4] and not on[64]                           # E: count lamp 64 too

# thumbnail lamps 1..10 states (real final states)
assert [n for n in range(1, 11) if on[n]] == [1, 2, 3, 5, 6, 7, 10]

# Variant: 50 lamps, rounds for squares 1..49
on50 = simulate(50)
assert sum(on50) == 34
assert (m(4, 50), m(9, 50), m(25, 50), m(49, 50)) == (12, 5, 2, 1)
assert [n for n in range(1, 51) if n % 4 == 0 and n % 9 == 0] == [36]
assert 12 + 5 + 2 + 1 - 1 == 19 == sum(1 for n in range(1, 51) if not squarefree(n))
assert [n for n in range(1, 51) if square_part(n) == 16] == [16, 32, 48]
assert 50 - 19 == 31 and 31 + 3 == 34
assert [n for n in range(1, 51) if on50[n]] == sorted([n for n in range(1, 51) if square_part(n) in (1, 16)])

print("all checks passed: answer 67 (choice D), variant 34")
