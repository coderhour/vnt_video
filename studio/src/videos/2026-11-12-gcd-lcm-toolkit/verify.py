"""Verify every number in the AMC 10 GCD/LCM toolkit (Euclid) video and its short (run: python3 verify.py)."""
from math import gcd, isqrt


def lcm(a, b):
    return a * b // gcd(a, b)


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def common_divisors(a, b):
    return [d for d in range(1, max(a, b) + 1) if a % d == 0 and b % d == 0]


# --- Hook + proof (own): the 21 x 6 rectangle, cut the biggest square again and again ---
def cuts(a, b):
    """Cut the biggest square off an a x b rectangle until a square is left. Returns the list of (long, short) states."""
    states = [(a, b)]
    while a != b:
        a, b = max(a, b) - min(a, b), min(a, b)
        a, b = max(a, b), min(a, b)
        states.append((a, b))
    return states


st = cuts(21, 6)
assert st == [(21, 6), (15, 6), (9, 6), (6, 3), (3, 3)]  # 21x6 -> 15x6 -> 9x6 -> 3x6 (= 6x3) -> 3x3
assert len(st) - 1 == 4  # four cuts: three 6-squares, then one 3-square
assert gcd(21, 6) == 3 and all(gcd(x, y) == 3 for x, y in st)
assert 21 - 6 == 15 and 15 - 6 == 9 and 9 - 6 == 3 and 6 - 3 == 3
# last square's side is the GCD, for every rectangle
for a in range(1, 80):
    for b in range(1, 80):
        assert cuts(a, b)[-1][0] == gcd(a, b)

# Tiles: d x d tiles fill an a x b rectangle exactly <=> d divides a and b.
def tiles_fill(d, a, b):
    return a % d == 0 and b % d == 0
assert tiles_fill(3, 21, 6) and 21 // 3 == 7 and 6 // 3 == 2       # "seven across, two down"
assert not tiles_fill(2, 21, 6) and 21 % 2 == 1                      # "twos don't: twenty-one is odd"
assert tiles_fill(3, 6, 6) and tiles_fill(3, 15, 6)                  # 3-tiles fill the cut square and the 15x6 piece
# Cutting a square never changes which tiles fill it (for every rectangle and tile size).
for a in range(2, 60):
    for b in range(1, a):
        for d in range(1, a + 1):
            assert tiles_fill(d, a, b) == tiles_fill(d, a - b, b)
# Same common divisors (proof lines): d | 21, 6 => d | 15 ; d | 15, 6 => d | 21 = 15 + 6
assert common_divisors(21, 6) == common_divisors(15, 6) == [1, 3]
assert 15 + 6 == 21
for a in range(2, 120):
    for b in range(1, a):
        assert common_divisors(a, b) == common_divisors(a - b, b)
        assert gcd(a, b) == gcd(a - b, b)
# Remainder shortcut: 21 = 3 x 6 + 3 ; gcd(21, 6) = gcd(6, 3)
assert divmod(21, 6) == (3, 3) and 3 * 6 + 3 == 21 and gcd(6, 3) == 3
for a in range(1, 200):
    for b in range(1, 200):
        assert gcd(a, b) == gcd(b, a % b) or a % b == 0 and gcd(a, b) == b
        for k in range(0, a // b + 1):
            assert gcd(a, b) == gcd(a - k * b, b)              # subtract b k times
# Recap line: GCD x LCM = a x b (the sibling AMC 8 video proves it); shown with 21 and 6
assert lcm(21, 6) == 42 and gcd(21, 6) * lcm(21, 6) == 21 * 6 == 126

# --- Example 1 (own, no choices): GCD and LCM of 1001 and 1309 ---
a, b = 1001, 1309
assert b - a == 308                       # one subtraction
assert 3 * 308 == 924 and a - 924 == 77 and divmod(a, 308) == (3, 77)
assert 4 * 77 == 308 and 308 % 77 == 0
assert gcd(a, b) == gcd(a, 308) == gcd(308, 77) == 77
assert 1001 == 7 * 11 * 13 and 1309 == 7 * 11 * 17   # cross-check by primes (not shown)
assert 1001 // 77 == 13 and 13 * 1309 == 17017 and lcm(a, b) == 17017
assert 1001 * 1309 // 77 == 17017 and 77 * 17017 == 1001 * 1309

# --- Example 2 (bank amc_practice_amc10_number_theory_template:c1-194, d2): smallest n with gcd(n+6, 4n+1) > 1 ---
choices2 = [5, 11, 17, 23, 29]
best = min(n for n in range(1, 1000) if gcd(n + 6, 4 * n + 1) > 1)
assert best == 17 and best in choices2
for n in range(1, 2000):
    assert 4 * (n + 6) == 4 * n + 24
    assert (4 * n + 24) - (4 * n + 1) == 23
    g = gcd(n + 6, 4 * n + 1)
    assert g in (1, 23) and (g == 23) == ((n + 6) % 23 == 0)
assert divisors(23) == [1, 23]                       # 23 is prime
assert 17 + 6 == 23 and 4 * 17 + 1 == 69 == 3 * 23 and gcd(23, 69) == 23
# wrong choices: 23 = stopping at n + 6 ; 5, 11, 29 -> n + 6 = 11, 17, 35, none a multiple of 23
assert [n + 6 for n in (5, 11, 29)] == [11, 17, 35] and all((n + 6) % 23 for n in (5, 11, 29))
assert all(gcd(n + 6, 4 * n + 1) == 1 for n in (5, 11, 23, 29))
# Trap 2 (forgetting to multiply the 6): 4n + 6 - (4n + 1) = 5, a wrong leftover
assert (4 * 1 + 6) - (4 * 1 + 1) == 5
# ... which would point to n + 6 = 10, n = 4 ; but gcd(10, 17) = 1
assert 4 + 6 == 10 and 4 * 4 + 1 == 17 and gcd(10, 17) == 1

# --- Example 3 (bank amc_practice_amc10_number_theory_template:c4-009, d3, review score 4.56):
#     largest gcd(n^2 + 10, 2n + 5) ---
choices3 = [5, 13, 65, 130, 260]
vals = {gcd(n * n + 10, 2 * n + 5) for n in range(1, 5000)}
assert max(vals) == 65 and vals == {1, 5, 13, 65}
for n in range(-200, 200):
    assert 4 * (n * n + 10) == 4 * n * n + 40
    assert (2 * n + 5) * (2 * n - 5) == 4 * n * n - 25
    assert (4 * n * n + 40) - (4 * n * n - 25) == 65 == 40 + 25
    assert (2 * n + 5) % 2 == 1                              # 2n + 5 is odd
for n in range(1, 2000):
    assert 65 % gcd(n * n + 10, 2 * n + 5) == 0             # the GCD divides 65
assert 2 * 30 + 5 == 65 and 30 * 30 + 10 == 910 == 14 * 65 and gcd(910, 65) == 65
assert 65 == 5 * 13 and 130 == 2 * 65 and 260 == 4 * 65
# 5 and 13 are reached but not the largest; 130, 260 are even, and an odd number has no even divisor
assert 5 in vals and 13 in vals and 130 not in vals and 260 not in vals

# --- Traps ---
# Trap 1: the difference is not the GCD: 21 - 6 = 15, and 15 does not divide 6
assert 6 % 15 != 0 and gcd(21, 6) != 15
# Trap 3: gcd(2n+1, 2n+3) divides 2 (difference), but both are odd, so it is always 1
for n in range(0, 3000):
    assert (2 * n + 3) - (2 * n + 1) == 2 and gcd(2 * n + 1, 2 * n + 3) == 1

# --- Pro tip: two whole numbers in a row share no factor > 1 (difference 1) ---
for n in range(1, 3000):
    assert gcd(n, n + 1) == 1

print("verify: all checks pass")
