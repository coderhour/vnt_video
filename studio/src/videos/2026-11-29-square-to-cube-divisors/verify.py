"""Verify amc_practice_amc8_number_theory_template:c1-191 and every number the narration states."""
from sympy import factorint, divisor_count, divisors

CHOICES = [20, 24, 28, 30, 45]
CORRECT_INDEX = 2

def omega(n): return len(factorint(n))

# --- main question: brute force -------------------------------------------
hits = [n for n in range(2, 200_000) if omega(n) == 2 and divisor_count(n * n) == 15]
cubes = {divisor_count(n ** 3) for n in hits}
assert cubes == {28}, cubes
assert CHOICES[CORRECT_INDEX] == 28
# every hit has shape p * q^2
assert all(sorted(factorint(n).values()) == [1, 2] for n in hits)
assert hits[0] == 12
# exponent search: (2a+1)(2b+1) = 15 with a, b >= 1 -> only {1, 2}
sols = {tuple(sorted((a, b))) for a in range(1, 20) for b in range(1, 20) if (2*a+1)*(2*b+1) == 15}
assert sols == {(1, 2)}
# "one times fifteen" = one prime only: p^7 -> n^2 has 15 divisors (excluded by "two primes")
assert divisor_count((2 ** 7) ** 2) == 15 and omega(2 ** 7) == 1

# sol1-rule: twelve = 2^2 * 3, (2+1)(1+1) = 6 divisors: 1,2,3,4,6,12
assert factorint(12) == {2: 2, 3: 1} and divisors(12) == [1, 2, 3, 4, 6, 12] and 3 * 2 == 6
# sol1-cube: exponents 3 and 6 -> 4 * 7 = 28
assert (1 * 3 + 1) * (2 * 3 + 1) == 4 * 7 == 28
# check on twelve: 144 = 2^4 * 3^2 -> 5*3 = 15 ; 1728 = 2^6 * 3^3 -> 7*4 = 28
assert 12 ** 2 == 144 and factorint(144) == {2: 4, 3: 2} and divisor_count(144) == 5 * 3 == 15
assert 12 ** 3 == 1728 and factorint(1728) == {2: 6, 3: 3} and divisor_count(1728) == 7 * 4 == 28
assert 12 == 3 * 2 ** 2

# sol2: a cube's divisor count is 1 more than a multiple of 3
for n in range(1, 3000):
    assert divisor_count(n ** 3) % 3 == 1
assert 4 * 4 == 16 == 15 + 1 and 4 * 7 == 28 == 27 + 1 and 7 * 7 == 49 == 48 + 1
# (3+1)(6+1) = 3*6 + 3*1 + 1*6 + 1*1: every piece but 1*1 is a multiple of 3
assert (3 + 1) * (6 + 1) == 3 * 6 + 3 * 1 + 1 * 6 + 1 * 1
assert [c % 3 for c in CHOICES] == [2, 0, 1, 0, 0]  # only 28 passes
assert 20 == 18 + 2 and 28 == 27 + 1

# traps (as spoken)
assert 4 * 6 == 24          # forgot +1 on the six (bank note); q^6 -> 0..6 = seven choices
assert len(range(0, 7)) == 7
assert 15 * 3 == 45         # tripled fifteen
assert 15 * 2 == 30         # doubled fifteen
assert (3 + 1) * (4 + 1) == 20  # cubed p, left q at the fourth power from n^2
assert 15 == 3 * 5

# --- variant: two primes, n^2 has 21 divisors -> n^3 has 40 ----------------
vh = [n for n in range(2, 200_000) if omega(n) == 2 and divisor_count(n * n) == 21]
assert vh and {divisor_count(n ** 3) for n in vh} == {40}
vs = {tuple(sorted((a, b))) for a in range(1, 30) for b in range(1, 30) if (2*a+1)*(2*b+1) == 21}
assert vs == {(1, 3)}
assert 21 == 3 * 7 and (1 * 3, 3 * 3) == (3, 9) and (3 + 1, 9 + 1) == (4, 10) and 4 * 10 == 40 == 39 + 1
assert vh[0] == 24  # smallest: 3 * 2^3

# --- off-scale: no figure; nothing drawn to scale ---------------------------
print("hits:", hits[:6], "variant hits:", vh[:6])
print("OK: answer 28 (choice C), variant 40")
