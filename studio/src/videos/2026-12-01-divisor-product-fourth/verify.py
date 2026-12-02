#!/usr/bin/env python3
"""Verify amc_practice_amc8_number_theory_template:c1-230 and every number the narration states."""
from math import prod

def divs(n): return [d for d in range(1, n + 1) if n % d == 0]
def d(n): return len(divs(n))
def isprime(n): return n > 1 and d(n) == 2
P = [p for p in range(2, 200) if isprime(p)]

# --- main question: brute force ---
CHOICES, CORRECT = [5, 6, 10, 11, 15], 2
sols = [n for n in range(2, 100) if prod(divs(n)) == n ** 4]
assert sols == [24, 30, 40, 42, 54, 56, 66, 70, 78, 88], sols
assert len(sols) == CHOICES[CORRECT] == 10

# asked: six has four divisors, product 36 = 6^2
assert divs(6) == [1, 2, 3, 6] and prod(divs(6)) == 36 == 6 ** 2

# sol1-pairs: forty
assert divs(40) == [1, 2, 4, 5, 8, 10, 20, 40]
assert all(a * b == 40 for a, b in [(1, 40), (2, 20), (4, 10), (5, 8)])
assert prod(divs(40)) == 40 ** 4
# product rule n^(d/2), so n^4 <=> d = 8 for n > 1
assert all(prod(divs(n)) ** 2 == n ** d(n) for n in range(1, 200))
assert all((prod(divs(n)) == n ** 4) == (d(n) == 8) for n in range(2, 1000))
# squares: odd divisor count; 49's middle divisor 7
assert divs(49) == [1, 7, 49] and all(d(k * k) % 2 == 1 for k in range(1, 40))

# sol1-shapes
assert 40 == 2 ** 3 * 5 and (3 + 1) * (1 + 1) == 8
assert 2 ** 7 == 128
assert [8 * q for q in (3, 5, 7, 11)] == [24, 40, 56, 88] and 8 * 13 == 104 > 99
assert 3 ** 3 == 27 and 27 * 2 == 54 and 5 ** 3 == 125 > 99 and 27 * 5 > 99
cube_shape = sorted(p ** 3 * q for p in P for q in P if p != q and p ** 3 * q < 100)
assert cube_shape == [24, 40, 54, 56, 88]
assert [6 * r for r in (5, 7, 11, 13)] == [30, 42, 66, 78] and 6 * 17 == 102 > 99
assert 2 * 5 * 7 == 70
trios = sorted(p * q * r for p in P for q in P for r in P if p < q < r and p * q * r < 100)
assert trios == [30, 42, 66, 70, 78]
# "every other trio of primes passes one hundred"
others = [p * q * r for p in P for q in P for r in P if p < q < r and p * q * r not in trios]
assert min(others) > 100
assert not [p for p in P if p ** 7 < 100]
assert len(cube_shape) == len(trios) == 5 and sorted(cube_shape + trios) == sols

# sol2: sort by twos
odd8 = [n for n in range(1, 1000, 2) if d(n) == 8]
assert min(odd8) == 105 == 3 * 5 * 7
assert all(d(2 * m) == 2 * d(m) for m in range(1, 500, 2))
odd4 = [m for m in range(1, 50, 2) if d(m) == 4]
assert odd4 == [15, 21, 27, 33, 35, 39]
assert [2 * m for m in odd4] == [30, 42, 54, 66, 70, 78] and len(odd4) == 6
assert all(d(4 * m) == 3 * d(m) for m in range(1, 500, 2))
assert all(d(8 * m) == 4 * d(m) for m in range(1, 500, 2))
assert [8 * p for p in (3, 5, 7, 11)] == [24, 40, 56, 88]
assert all(d(2 ** k * m) == (k + 1) * d(m) for k in (4, 5, 6) for m in range(1, 300, 2))  # x5, x6, x7
assert 6 + 4 == 10

# traps
assert prod(divs(1)) == 1 == 1 ** 4 and len(sols) + 1 == 11          # D: count 1
assert len(trios) == 5 and len(cube_shape) == 5                     # A: one shape only (bank note: three primes)
assert len(odd4) == 6                                               # B: stop after 2 x odd
all4 = [m for m in range(1, 50) if d(m) == 4]
assert len(all4) == 15                                              # E: double every four-divisor number < 50
assert d(6) == 4 and d(12) == 6

# variant: divisors multiply to n^5, 1 < n < 170  -> 10 divisors
vs = [n for n in range(2, 170) if prod(divs(n)) == n ** 5]
assert vs == [48, 80, 112, 162], vs
VARIANT = len(vs); assert VARIANT == 4
assert 2 ** 9 == 512 > 170 and 2 ** 4 == 16
assert [16 * q for q in (3, 5, 7)] == [48, 80, 112] and 16 * 11 == 176 > 169
assert 3 ** 4 == 81 and 81 * 2 == 162 < 170 and 81 * 5 > 170 and 5 ** 4 > 170

print("OK: answer", CHOICES[CORRECT], "(choice C), variant", VARIANT)
