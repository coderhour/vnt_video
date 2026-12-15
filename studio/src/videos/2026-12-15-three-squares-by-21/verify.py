"""Verify every number in 2026-12-15-three-squares-by-21.

Question amc_practice_amc10_number_theory_template:c3-010:
How many ordered triples (a, b, c), 1 <= a, b, c <= 21, have a^2 + b^2 + c^2 divisible by 21?
Choices 384, 392, 432, 441, 512; correct_index 3 -> 441.
"""
from itertools import product, permutations

R = range(1, 22)

# --- brute force -------------------------------------------------------------
brute = sum((a*a + b*b + c*c) % 21 == 0 for a, b, c in product(R, repeat=3))
assert brute == 441
choices = [384, 392, 432, 441, 512]
assert choices.index(brute) == 3

# --- squares mod 3 and mod 7 (sol1 tables) ------------------------------------
assert [n*n % 3 for n in range(1, 7)] == [1, 1, 0, 1, 1, 0]
assert all(((n+3)**2 - n*n) % 3 == 0 for n in range(100))
assert [n*n for n in range(1, 8)] == [1, 4, 9, 16, 25, 36, 49]
assert [n*n % 7 for n in range(1, 8)] == [1, 4, 2, 2, 4, 1, 0]
assert {n*n % 7 for n in range(7)} == {0, 1, 2, 4}
# mod 3 rule: sum of 3 squares divisible by 3 <=> all or none are multiples of 3
for a, b, c in product(range(3), repeat=3):
    k = sum(x % 3 != 0 for x in (a, b, c))
    assert ((a*a + b*b + c*c) % 3 == 0) == (k in (0, 3))
# mod 7: three values from {0,1,2,4}; max 12; total 0 or 7; only {0,0,0} or {1,2,4}
assert 4 + 4 + 4 == 12
ok7 = [t for t in product([0, 1, 2, 4], repeat=3) if sum(t) % 7 == 0]
assert sorted(ok7) == sorted([(0, 0, 0)] + list(permutations((1, 2, 4))))

# --- solution 1: colour groups --------------------------------------------------
groups = {r: [n for n in R if n*n % 7 == r] for r in (1, 2, 4, 0)}
assert groups[1] == [1, 6, 8, 13, 15, 20]
assert groups[2] == [3, 4, 10, 11, 17, 18]
assert groups[4] == [2, 5, 9, 12, 16, 19]
assert groups[0] == [7, 14, 21]
for r in (1, 2, 4):
    m3 = [n for n in groups[r] if n % 3 == 0]
    assert len(m3) == 2 and len(groups[r]) - len(m3) == 4
assert [n for n in groups[1] if n % 3 == 0] == [6, 15]
assert [n for n in groups[2] if n % 3 == 0] == [3, 18]
assert [n for n in groups[4] if n % 3 == 0] == [9, 12]
assert 2**3 == 8 and 4**3 == 64 and 8 + 64 == 72 and 6 * 72 == 432
case1 = sum(1 for a, b, c in product(R, repeat=3)
            if sorted([a*a % 7, b*b % 7, c*c % 7]) == [1, 2, 4] and (a*a + b*b + c*c) % 3 == 0)
assert case1 == 432
case2 = sum(1 for a, b, c in product([7, 14, 21], repeat=3) if (a*a + b*b + c*c) % 3 == 0)
assert case2 == 9 == 1 + 2**3
assert 432 + 9 == 441

# --- solution 2: the 3 x 7 grid (rows = n mod 3, cols = n mod 7) ------------------
grid = {}
for n in R:
    key = (n % 3, n % 7)
    assert key not in grid
    grid[key] = n
assert len(grid) == 21  # every cell exactly one number
for r3 in range(3):
    print(f"row {r3}:", [grid[(r3, c)] for c in range(7)])
mod3 = sum((a*a + b*b + c*c) % 3 == 0 for a, b, c in product(range(3), repeat=3))
mod7 = sum((a*a + b*b + c*c) % 7 == 0 for a, b, c in product(range(7), repeat=3))
assert mod3 == 9 == 1 + 8
assert mod7 == 49 == 1 + 6 * 2**3 and 6 * 8 == 48
assert mod3 * mod7 == 441 == 9 * 49
# columns per colour: square rem 1 -> cols 1,6; 2 -> 3,4; 4 -> 2,5
assert [c for c in range(7) if c*c % 7 == 1] == [1, 6]
assert [c for c in range(7) if c*c % 7 == 2] == [3, 4]
assert [c for c in range(7) if c*c % 7 == 4] == [2, 5]

# --- traps ----------------------------------------------------------------------
assert 8 * 48 == 384  # A: both all-zero cases left out
assert 8 * 49 == 392  # B: all-multiples-of-3 case left out
assert 9 * 48 == 432  # C: all-multiples-of-7 case left out (= case 1 only)
assert 8 ** 3 == 512 == 2 ** 9  # E: a power of two
# check: answer must be a multiple of 9 and of 49
assert [x for x in choices if x % 9 == 0] == [432, 441]
assert [x for x in choices if x % 49 == 0] == [392, 441]
assert [x for x in choices if x % 9 == 0 and x % 49 == 0] == [441]
assert 512 % 3 and 512 % 7
# "one in 21" coincidence: 21^3 / 21 = 441 (true here, fails in the variant)
assert 21**3 == 9261 and 9261 // 21 == 441

# --- variant: pairs (a, b), 1..15, a^2 + b^2 divisible by 15 ------------------------
V = range(1, 16)
pairs = [(a, b) for a, b in product(V, repeat=2) if (a*a + b*b) % 15 == 0]
assert len(pairs) == 9
assert pairs == [(3, 6), (3, 9), (6, 3), (6, 12), (9, 3), (9, 12), (12, 6), (12, 9), (15, 15)]
v3 = sum((a*a + b*b) % 3 == 0 for a, b in product(range(3), repeat=2))
v5 = sum((a*a + b*b) % 5 == 0 for a, b in product(range(5), repeat=2))
assert v3 == 1 and v5 == 9 == 1 + 2 * 2 * 2 and v3 * v5 == 9
assert {n*n % 5 for n in range(5)} == {0, 1, 4}
assert [c for c in range(5) if c*c % 5 == 1] == [1, 4]
assert [c for c in range(5) if c*c % 5 == 4] == [2, 3]
assert 1 + 1 == 2 and 1 + 0 == 1  # mod 3: only 0 + 0 works
assert 15 * 15 == 225 and 225 // 15 == 15 != 9  # the "one in fifteen" guess fails

print("all checks pass: answer 441 (D), variant 9")
