"""Verify 2026-12-14-six-in-front (amc_practice_amc8_number_theory_template:c1-731).

Write the digit 6 in front of a two-digit number N -> three-digit number 600 + N.
For how many two-digit N is 600 + N a multiple of N?  Choices 9, 10, 11, 12, 13; correct_index 2 (11).
Variant: digit 4 in front -> 400 + N; answer 7.
No geometric figure: digit tiles, factor-pair lists and divisor grids only, nothing drawn to scale.
"""
CHOICES = [9, 10, 11, 12, 13]
CORRECT_INDEX = 2

# --- brute force ------------------------------------------------------------
work = [n for n in range(10, 100) if int("6" + str(n)) % n == 0]
assert all(int("6" + str(n)) == 600 + n for n in range(10, 100))
assert work == [10, 12, 15, 20, 24, 25, 30, 40, 50, 60, 75], work
assert len(work) == 11 == CHOICES[CORRECT_INDEX]
print("brute force:", work, "->", len(work))

# --- hook: Farah's 25 -------------------------------------------------------
assert 625 == 25 * 25 and 625 == 600 + 25
assert 600 // 25 == 24 and 600 % 25 == 0 and 24 + 1 == 25

# --- Solution 1: split off 600 ---------------------------------------------
for n in range(10, 100):
    assert ((600 + n) % n == 0) == (600 % n == 0)
assert 611 % 11 == 6 and 600 % 11 == 6           # "eleven: remainder six, so does six hundred"
pairs = [(a, 600 // a) for a in range(1, 25) if 600 % a == 0]
assert pairs == [(1, 600), (2, 300), (3, 200), (4, 150), (5, 120), (6, 100),
                 (8, 75), (10, 60), (12, 50), (15, 40), (20, 30), (24, 25)], pairs
assert 24 * 24 < 600 < 25 * 25                    # past 24 the pairs flip
assert all(600 % k for k in (7, 9, 11))           # "like seven or eleven, leaves a remainder"
circled = [x for p in pairs for x in p if 10 <= x <= 99]
assert circled == [75, 10, 60, 12, 50, 15, 40, 20, 30, 24, 25], circled
assert sorted(circled) == work

# --- Solution 2: primes grid -----------------------------------------------
assert 2 * 2 * 2 * 3 * 5 * 5 == 600
grid = [a * b for b in (1, 5, 25) for a in (1, 2, 4, 8)]
assert len(grid) == 12
g1 = sorted(x for x in grid if 10 <= x <= 99)
assert g1 == [10, 20, 25, 40, 50], g1              # spoken: 10, 20, 40, 25, 50 -> five
g3 = sorted(3 * x for x in grid if 10 <= 3 * x <= 99)
assert g3 == [12, 15, 24, 30, 60, 75], g3          # spoken: 15, 75, 30, 12, 60, 24 -> six
assert len(g1) + len(g3) == 11 and len(grid) * 2 == 24
assert len([d for d in range(1, 601) if 600 % d == 0]) == 24

# --- traps (stories as spoken) ----------------------------------------------
both_two = [x for a, b in pairs for x in (a, b) if 10 <= a <= 99 and 10 <= b <= 99]
assert len(both_two) == 10 == CHOICES[1] and 75 not in both_two   # keep only pairs with both two-digit
assert 8 * 75 == 600
assert len([x for x in work if x not in (10, 75)]) == 9 == CHOICES[0]  # miss both ends
assert 610 == 61 * 10 and 675 == 9 * 75
assert 600 % 100 == 0 and len(work) + 1 == 12 == CHOICES[3]           # also count 100
assert 600 % 8 == 0 and len(work) + 2 == 13 == CHOICES[4]             # also count 100 and 8

# --- variant: 4 in front ------------------------------------------------------
v = [n for n in range(10, 100) if int("4" + str(n)) % n == 0]
assert v == [10, 16, 20, 25, 40, 50, 80], v
assert len(v) == 7
vpairs = [(5, 80), (8, 50), (10, 40), (16, 25), (20, 20)]
assert all(a * b == 400 for a, b in vpairs)
assert sorted({x for p in vpairs for x in p if 10 <= x <= 99}) == v
assert 4 * 100 == 400 and 100 > 99                 # 4 x 100: no two-digit member
print("variant:", v, "->", len(v))
print("all checks pass")
