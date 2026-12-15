"""Verify 2026-12-15-four-consecutive-ways (amc_practice_amc10_number_theory_template:c4-067).

How many n in 1..100 can be written as a sum of one or more consecutive positive integers
in exactly 4 ways? Choices 17, 21, 23, 25, 29; correct_index 3 -> 25.
Variant: exactly 3 ways, 1..100 -> 9.
"""
N = 100


def runs(n):
    """Every run (first, last) of consecutive positive integers summing to n, by brute force."""
    out = []
    for a in range(1, n + 1):
        s, b = 0, a
        while s < n:
            s += b
            b += 1
        if s == n:
            out.append((a, b - 1))
    return out


def divisors(m):
    return [d for d in range(1, m + 1) if m % d == 0]


def odd_part(n):
    while n % 2 == 0:
        n //= 2
    return n


def is_prime(p):
    return p > 1 and all(p % q for q in range(2, int(p ** 0.5) + 1))


W = {n: len(runs(n)) for n in range(1, N + 1)}

# --- the question -------------------------------------------------------------
four = [n for n in range(1, N + 1) if W[n] == 4]
assert len(four) == 25, four
assert four == [15, 21, 27, 30, 33, 35, 39, 42, 51, 54, 55, 57, 60, 65, 66, 69, 70, 77, 78, 84, 85, 87, 91, 93, 95]
choices = [17, 21, 23, 25, 29]
assert choices.index(len(four)) == 3  # correct_index 3

# --- hook: 15 vs 16 -----------------------------------------------------------
assert runs(15) == [(1, 5), (4, 6), (7, 8), (15, 15)]
assert runs(16) == [(16, 16)]
assert 7 + 8 == 15 and 8 + 9 == 17  # 16 is jumped over

# --- rule: ways = number of odd divisors (checked for every n <= 100) ----------
for n in range(1, N + 1):
    assert W[n] == len([d for d in divisors(n) if d % 2]), n

# --- Solution 1: staircase rectangle, 2n = rows x (first + last) --------------
for n in range(1, N + 1):
    for a, b in runs(n):
        k = b - a + 1
        L = a + b
        assert k * L == 2 * n                       # two staircases make a k x (first+last) rectangle
        assert L == 2 * a + (k - 1)                 # row length = 2 x first + (rows - 1)
        assert (k + L) % 2 == 1                     # rows + length is odd -> opposite parity
        assert k < L                                # short side = rows
    # backwards: each odd x even pair (short side first) gives exactly one run
    pairs = [(s, 2 * n // s) for s in range(1, 2 * n + 1) if (2 * n) % s == 0 and s < 2 * n // s]
    good = [(s, t) for s, t in pairs if (s + t) % 2 == 1]
    assert len(good) == W[n], n
    rebuilt = sorted(((t - s + 1) // 2, (t - s + 1) // 2 + s - 1) for s, t in good)
    assert rebuilt == sorted(runs(n)), n
# 4+5+6 rectangle: 3 rows of 10
assert (6 - 4 + 1, 4 + 6) == (3, 10) and 3 * 10 == 30 and 10 == 2 * 4 + (3 - 1) and 3 + 10 == 13
# 30 = 1x30, 2x15, 3x10, 5x6 -> all odd x even -> runs 15 / 7+8 / 4+5+6 / 1..5
assert [(s, 30 // s) for s in range(1, 6) if 30 % s == 0] == [(1, 30), (2, 15), (3, 10), (5, 6)]
# 32 = 1x32, 2x16, 4x8 -> only 1x32 is odd x even
assert [(s, 32 // s) for s in range(1, 6) if 32 % s == 0] == [(1, 32), (2, 16), (4, 8)]
assert [d for d in divisors(15) if d % 2] == [1, 3, 5, 15]
assert [d for d in divisors(16) if d % 2] == [1]

# --- counting: odd part m with exactly 4 divisors = p*q (distinct odd primes) or p^3
assert odd_part(60) == 15
for m in range(1, N + 1, 2):
    if len(divisors(m)) == 4:
        f = [p for p in range(3, m + 1) if is_prime(p) and m % p == 0]
        assert (len(f) == 2 and f[0] * f[1] == m) or (len(f) == 1 and f[0] ** 3 == m), m
assert len(divisors(3 * 3 * 5)) == 6  # "three times three times five already has six"
pq = [m for m in range(1, N + 1, 2) if len(divisors(m)) == 4 and m != 27]
assert pq == [15, 21, 33, 35, 39, 51, 55, 57, 65, 69, 77, 85, 87, 91, 93, 95] and len(pq) == 16
odd4 = [n for n in four if n % 2]
assert odd4 == sorted(pq + [27]) and len(odd4) == 17
doubled = [n for n in four if n % 2 == 0 and odd_part(n) == n // 2]
assert doubled == [30, 42, 54, 66, 70, 78] and len(doubled) == 6
quad = [n for n in four if n % 4 == 0 and odd_part(n) == n // 4]
assert quad == [60, 84]
assert not [n for n in four if n % 8 == 0] and 8 * 15 == 120 > N
assert 17 + 6 + 2 == 25

# --- Solution 2: middle number + cancelling -----------------------------------
assert 4 + 5 + 6 == 3 * 5
# divisor 15 of 15: fifteen 1s centred on 1 -> -6..8, -6..6 cancel -> 7+8
seq = list(range(1 - 7, 1 + 7 + 1))
assert seq[0] == -6 and seq[-1] == 8 and len(seq) == 15 and sum(seq) == 15
assert sum(range(-6, 7)) == 0 and [x for x in seq if x > 6] == [7, 8]
# every odd divisor d gives exactly one run this way (centre n/d, length d, cancel the negatives+0)
for n in range(1, N + 1):
    got = []
    for d in [d for d in divisors(n) if d % 2]:
        c = n // d
        lo, hi = c - (d - 1) // 2, c + (d - 1) // 2
        if lo <= 0:
            lo = -lo + 1  # -x..x cancel (with 0)
        got.append((lo, hi))
    assert sorted(got) == sorted(runs(n)), n
# count by odd part: how many of m, 2m, 4m, ... fit in 1..100
fits = {m: len([k for k in range(8) if m * 2 ** k <= N]) for m in pq + [27]}
assert fits[15] == 3 and fits[21] == 3
assert [m for m in fits if fits[m] == 2] == [33, 35, 39, 27] and sum(2 for m in fits if fits[m] == 2) == 8
once = [m for m in fits if fits[m] == 1]
assert once == [51, 55, 57, 65, 69, 77, 85, 87, 91, 93, 95] and len(once) == 11
assert 3 + 3 + 8 + 11 == 25 == sum(fits.values())

# --- traps --------------------------------------------------------------------
assert len(odd4) == 17                                        # A: odd only
assert len([n for n in four if n not in (27, 54)]) == 23      # C: forgets the cube family
assert len([n for n in four if n not in (27, 54, 60, 84)]) == 21  # B: also misses 60 and 84
extra = [45, 63, 75, 99]                                      # E: odd p^2 q numbers
assert all(W[n] == 6 for n in extra) and 25 + len(extra) == 29
assert [d for d in divisors(45) if d % 2] == [1, 3, 5, 9, 15, 45]

# --- variant: exactly 3 ways, 1..100 -> odd part = odd prime squared ----------
three = [n for n in range(1, N + 1) if W[n] == 3]
assert three == [9, 18, 25, 36, 49, 50, 72, 98, 100] and len(three) == 9
assert sorted({odd_part(n) for n in three}) == [9, 25, 49]
for m in range(1, N + 1, 2):  # an odd number with exactly 3 divisors is an odd prime squared
    if len(divisors(m)) == 3:
        assert is_prime(round(m ** 0.5)) and round(m ** 0.5) ** 2 == m
assert 4 + 3 + 2 == 9

print("all checks pass: answer 25 (D), variant 9")
