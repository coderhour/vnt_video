"""Verify every number in the factoring-identities formula video and its short (run: python3 verify.py)."""
from fractions import Fraction as F
from itertools import product

# --- The three identities, over many integer and fraction values (the proof's claims) ---
vals = [F(n, d) for n in range(-12, 13) for d in (1, 2, 3, 7)]
for a, b in product(vals, repeat=2):
    assert (a + b) ** 2 == a * a + 2 * a * b + b * b
    assert (a - b) ** 2 == a * a - 2 * a * b + b * b
    assert a * a - b * b == (a - b) * (a + b)
    # proof 2 rows: (a-b)^2 = a^2 - ab - (ab - b^2); right strip b x (a-b) = ab - b^2
    assert (a - b) ** 2 == a * a - a * b - (a * b - b * b)
    assert b * (a - b) == a * b - b * b
    # proof 3: L-shape = bottom rect a x (a-b) + top-left rect (a-b) x b ; rearranged (a+b) x (a-b)
    assert a * (a - b) + (a - b) * b == (a + b) * (a - b) == a * a - b * b

# Proof figures (a = 5, b = 2 units): piece areas
a, b = 5, 2
assert a * a + 2 * a * b + b * b == (a + b) ** 2 == 49          # 7x7 square = 25 + 10 + 10 + 4
assert a * a - a * b - b * (a - b) == (a - b) ** 2 == 9          # 25 - 10 - 6
assert a * (a - b) + (a - b) * b == (a + b) * (a - b) == 21      # 15 + 6 = 7 x 3

# --- Hook / check: 101^2 - 99^2 (original) ---
assert (101 - 99) * (101 + 99) == 2 * 200 == 400 == 101**2 - 99**2
assert 101**2 == 10000 + 200 + 1 == 10201        # (100 + 1)^2
assert 99**2 == 10000 - 200 + 1 == 9801          # (100 - 1)^2
assert 10201 - 9801 == 400

# --- Example 1 (bank amc_practice_amc10_algebra_template:c1-829, choices dropped):
#     50^2 - 49^2 + 48^2 - 47^2 + ... + 22^2 - 21^2 ---
total = sum((k + 1) ** 2 - k ** 2 for k in range(21, 50, 2))   # pairs (50,49), (48,47), ..., (22,21)
assert len(range(21, 50, 2)) == 15
assert total == sum(range(21, 51)) == 1065
assert (50 - 49) * (50 + 49) == 99 and 48 + 47 == 95 and 22 + 21 == 43
assert len(range(21, 51)) == 30 and 21 + 50 == 71 and 30 // 2 == 15 and 15 * 71 == 1065
assert all(x + y == 71 for x, y in zip(range(21, 36), range(50, 35, -1)))
assert 15 * 70 + 15 == 1050 + 15 == 1065

# --- Example 2 (bank amc_practice_amc10_algebra_template:c1-845; choices changed to 50, 99, 148, 149, 150) ---
# How many integers 1..200 are a^2 - b^2 with positive integers a > b ?
ok = {a * a - b * b for a in range(1, 202) for b in range(1, a) if a * a - b * b <= 200}
assert len(ok) == 148                                       # bank answer 148 confirmed
assert all(n % 4 != 2 for n in ok)                          # 2 mod 4 never
assert {n for n in ok if n % 2} == set(range(3, 200, 2))    # odd from 3
assert {n for n in ok if n % 4 == 0} == set(range(8, 201, 4))  # multiples of 4 from 8
assert 1 not in ok and 4 not in ok
assert len(range(3, 200, 2)) == 99 and len(range(8, 201, 4)) == 49 and 99 + 49 == 148
# parity: (a-b) and (a+b) differ by 2b
for a in range(2, 40):
    for b in range(1, a):
        assert ((a + b) - (a - b)) == 2 * b and (a - b) % 2 == (a + b) % 2
# examples on screen
assert 3**2 - 2**2 == 5 and 4**2 - 3**2 == 7 and 3**2 - 1**2 == 8 and 4**2 - 2**2 == 12
for k in range(1, 100):
    assert (k + 1) ** 2 - k ** 2 == 2 * k + 1      # odd n = 2k+1 (k >= 1 -> b = k positive)
for k in range(2, 51):
    assert (k + 1) ** 2 - (k - 1) ** 2 == 4 * k    # 4k with k >= 2 -> b = k-1 positive
# 1 and 4 only via b = 0: 1 = 1*1 -> a=1,b=0 ; 4 = 2*2 -> a=2,b=0 (1*4 mixed parity)
assert 1**2 - 0**2 == 1 and 2**2 - 0**2 == 4
# wrong choices
assert len(range(1, 200, 2)) == 100                       # (not a choice) all odds incl. 1
assert len(range(3, 200, 2)) == 99                        # 99: only the odd numbers
assert len(range(4, 201, 4)) == 50                        # 50: only multiples of four, from four up
assert 148 + 1 == 149                                     # 149: let 1 or 4 slip in
assert 148 + 2 == 150 == 200 - len(range(2, 201, 4))      # 150: let both in (= cross out only 2 mod 4)
assert len({a * a - b * b for a in range(1, 202) for b in range(0, a) if 0 < a * a - b * b <= 200}) == 150

# --- Example 3 (bank amc_practice_amc10_number_theory_template:c1-636; choice 706 replaced by 756) ---
# Sum of all positive integers n with n(n+100) a perfect square.
import math
sols = [n for n in range(1, 100000) if math.isqrt(n * (n + 100)) ** 2 == n * (n + 100)]
assert sols == [80, 576]                                  # (n <= 2499 suffices: n+50-m >= 1 -> n <= 1200)
assert sum(sols) == 656
assert 50 * 2 == 100 and 50**2 == 2500
for n in range(-50, 50):
    assert (n + 50) ** 2 == n * n + 100 * n + 2500
pairs = [(d, 2500 // d) for d in range(1, 51) if 2500 % d == 0]
even = [(d, e) for d, e in pairs if d % 2 == 0 and e % 2 == 0]
assert even == [(2, 1250), (10, 250), (50, 50)]
assert all((d % 2) != (e % 2) for d, e in pairs if (d, e) not in even)   # all others mixed parity
assert (2 + 1250) // 2 == 626 and 626 - 50 == 576 and (1250 - 2) // 2 == 624
assert (10 + 250) // 2 == 130 and 130 - 50 == 80 and (250 - 10) // 2 == 120
assert (50 + 50) // 2 == 50 and 50 - 50 == 0               # m = 0, n = 0: not positive
assert 576 * 676 == 624**2 and 80 * 180 == 14400 == 120**2
assert 576 + 80 == 656
# wrong choices: 80, 576 = one answer only ; 626 = n + 50 (not n) for the big one, plus nothing ;
# 756 = forgetting the fifty on both: 626 + 130
assert 626 == 576 + 50 and 626 + 130 == 756
# 1 x 2500 (mixed parity) -> n + 50 = 2501/2, not whole (trap line in Ex3 / tips not used)
assert F(1 + 2500, 2) == F(2501, 2)

# --- Traps ---
assert (3 + 4) ** 2 == 49 and 3**2 + 4**2 == 25 and 49 - 25 == 24 == 2 * 3 * 4
assert 99**2 == 9801 and 10000 - 200 - 1 == 9799 != 9801
assert 5**2 - 3**2 == 16 and (5 - 3) ** 2 == 4 and (5 - 3) * (5 + 3) == 2 * 8 == 16

# --- Pro tip: cubes ---
for a, b in product(range(-9, 10), repeat=2):
    assert a**3 - b**3 == (a - b) * (a * a + a * b + b * b)
    assert a**3 + b**3 == (a + b) * (a * a - a * b + b * b)
assert 2**3 - 1**3 == 7 == (2 - 1) * (4 + 2 + 1)
assert 2**3 + 1**3 == 9 == (2 + 1) * (4 - 2 + 1)

# --- Short: only numbers from the long video ---
assert (101 - 99) * (101 + 99) == 400

print("all checks pass")
