"""Verify 2026-12-22-power-plus-one-prime (amc_practice_amc10_number_theory_template:c4-145).

Q: smallest prime factor of 2^2025 + 1 that is greater than 3?  Choices 5, 7, 11, 19, 331 -> 11 (index 2).
"""
from sympy import isprime, factorint

N = 2**2025 + 1
choices = [5, 7, 11, 19, 331]
correct_index = 2

# --- brute force: trial-divide every prime > 3 in order
smallest = next(p for p in range(5, 10**6) if isprime(p) and N % p == 0)
assert smallest == 11
assert choices.index(smallest) == correct_index
divides = {p: N % p == 0 for p in choices}
assert divides == {5: False, 7: False, 11: True, 19: True, 331: True}
assert N % 3 == 0          # why the question says "greater than 3"
assert len(str(N)) == 610  # hook: a 610-digit number

# --- facts used on screen
assert 2025 == 3**4 * 5**2
assert 2025 == 5 * 405 and 405 % 2 == 1
assert 2025 == 9 * 225 and 225 % 2 == 1
assert 2025 == 15 * 135 and 135 % 2 == 1
assert 2**5 + 1 == 33 == 3 * 11
assert 2**9 + 1 == 513 == 27 * 19
assert 2**15 + 1 == 32769 == 9 * 11 * 331
assert factorint(32769) == {3: 2, 11: 1, 331: 1}
assert 2**1 + 1 == 3 and 2**3 + 1 == 9

# --- Solution 1: remainder cycles
cyc5 = [pow(2, n, 5) for n in range(1, 9)]
assert cyc5 == [2, 4, 3, 1, 2, 4, 3, 1]
assert [(r + 1) % 5 for r in cyc5[:4]] == [3, 0, 4, 2]       # 2^n+1 on 5: zero only at n = 2, 6, 10, ...
assert 2025 % 4 == 1 and pow(2, 2025, 5) == 2 and N % 5 == 3
cyc7 = [pow(2, n, 7) for n in range(1, 7)]
assert cyc7 == [2, 4, 1, 2, 4, 1]
assert [(r + 1) % 7 for r in cyc7[:3]] == [3, 5, 2]           # never 0
assert all((pow(2, n, 7) + 1) % 7 for n in range(1, 100))
assert 2025 % 3 == 0 and pow(2, 2025, 7) == 1 and N % 7 == 2
cyc11 = [pow(2, n, 11) for n in range(1, 11)]
assert cyc11 == [2, 4, 8, 5, 10, 9, 7, 3, 6, 1]
assert 2025 % 10 == 5 and pow(2, 2025, 11) == 10 and N % 11 == 0
assert 2 * 5 % 11 == 10      # 2^5 = 2 * 2^4 = 2 * 5 -> 10 (step shown on screen)
# 2^n + 1 divisible by 11 exactly when n = 5, 15, 25, ...
assert [n for n in range(1, 40) if (2**n + 1) % 11 == 0] == [5, 15, 25, 35]

# --- Solution 2: 32 acts like minus one on 33
assert 32 % 33 == 33 - 1
assert pow(32, 405, 33) == 32 and (pow(32, 405) + 1) % 33 == 0
assert 2**2025 == 32**405
# small check of the pattern: odd power of 32, plus 1, is a multiple of 33; even power is not
assert all((32**k + 1) % 33 == 0 for k in range(1, 30, 2))
assert all((32**k + 1) % 33 == 2 for k in range(2, 30, 2))
assert 32**2 + 1 == 1025 and 1025 % 33 == 2
assert 32**3 + 1 == 32769 and 32769 == 33 * 993
# same trick with 9 -> 512 acts like minus one on 513
assert 2**9 == 512 and (pow(512, 225, 513) + 1) % 513 == 0
# general: x + 1 divides x^m + 1 for odd m
for x in range(2, 40):
    for m in range(1, 15, 2):
        assert (x**m + 1) % (x + 1) == 0

# --- traps
assert (2**2025 - 1) % 7 == 0      # minus one: 7 WOULD divide 2^2025 - 1 (2^3 = 8 acts like 1)
assert 2**2 + 1 == 5 and 2025 % 4 != 2   # 5 needs exponent 2, 6, 10, ... (2 more than a multiple of 4)
assert max(factorint(32769)) == 331 and min(p for p in factorint(32769) if p > 3) == 11

# --- variant: smallest ODD prime factor of 3^2025 + 1  -> 7
M = 3**2025 + 1
v = next(p for p in range(3, 10**6) if isprime(p) and M % p == 0)
assert v == 7
assert M % 3 == 1
assert [pow(3, n, 5) for n in range(1, 5)] == [3, 4, 2, 1]
assert [(pow(3, n, 5) + 1) % 5 for n in range(1, 5)] == [4, 0, 3, 2]
assert pow(3, 2025, 5) == 3 and M % 5 == 4
assert 3**3 + 1 == 28 == 4 * 7 and 2025 == 3 * 675 and 675 % 2 == 1
assert 27 % 28 == 28 - 1 and (pow(27, 675, 28) + 1) % 28 == 0
assert M % 2 == 0  # why we ask for an ODD prime
print("all checks pass: answer 11 (choice C); variant answer 7")
