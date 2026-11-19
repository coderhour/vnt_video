"""Verify 2026-11-18-remainder-26-of-2026 (amc_practice_amc8_number_theory_template:c1-009).

For how many positive whole numbers n does 2026 leave a remainder of 26 when divided by n?
Choices A 9, B 10, C 11, D 12, E 20; bank correct_index 2 (= 11).
"""

def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]

CHOICES = [9, 10, 11, 12, 20]
CORRECT_INDEX = 2

# --- brute force: every n (n > 2026 leaves 2026, so 1..3000 covers all)
works = [n for n in range(1, 3001) if 2026 % n == 26]
assert works == [40, 50, 80, 100, 125, 200, 250, 400, 500, 1000, 2000], works
assert CHOICES[CORRECT_INDEX] == len(works) == 11
print("answer:", len(works), works)

# --- sol1-packed: set the 26 aside; bag size 10 example
assert 2026 - 26 == 2000
assert 26 // 10 == 2 and 26 % 10 == 6 and 2026 % 10 == 6
assert 26 % 26 == 0  # n = 26 would leave 0 from the leftovers; n must be > 26

# --- sol1-pairs
D = divisors(2000)
pairs = [(d, 2000 // d) for d in D if d * d < 2000]
assert pairs == [(1, 2000), (2, 1000), (4, 500), (5, 400), (8, 250), (10, 200),
                 (16, 125), (20, 100), (25, 80), (40, 50)], pairs
assert len(pairs) == 10 and len(D) == 20
first9 = pairs[:9]
assert all(a <= 25 for a, b in first9) and all(b > 26 for a, b in first9)
assert all(x > 26 for x in pairs[9])
assert 9 + 2 == 11
print("pairs:", pairs)

# --- sol2-grid: 2000 = 16 * 125 = 2^4 * 5^3
assert 16 * 125 == 2000 and 16 == 2 ** 4 and 125 == 5 ** 3
grid = [[2 ** a * 5 ** b for a in range(5)] for b in range(4)]
assert grid[0] == [1, 2, 4, 8, 16]
assert grid[1] == [5, 10, 20, 40, 80]
assert grid[2] == [25, 50, 100, 200, 400]
assert grid[3] == [125, 250, 500, 1000, 2000]
assert sorted(x for r in grid for x in r) == D and 5 * 4 == 20
small_rows = [[x for x in r if x <= 26] for r in grid]
assert small_rows == [[1, 2, 4, 8, 16], [5, 10, 20], [25], []]
assert 5 + 3 + 1 == 9 and 20 - 9 == 11
print("grid:", grid)

# --- traps
small = [d for d in D if d <= 26]
assert small == [1, 2, 4, 5, 8, 10, 16, 20, 25] and len(small) == 9      # A: 9
assert len([d for d in D if 26 < d < 2000]) == 10                       # B: 10 (dropped 2000)
assert 2026 // 2000 == 1 and 2026 % 2000 == 26
assert len([d for d in D if d >= 25]) == 12                             # D: 12 (kept 25)
assert 25 * 81 == 2025 and 2026 % 25 == 1
assert len(D) == 20                                                     # E: 20 (every divisor)
assert 2026 % 10 == 6
print("traps: A 9, B 10, D 12, E 20 reproduced")

# --- variant: 520 pencils, equal boxes, 20 left over
assert 520 - 20 == 500 and 4 * 125 == 500
D5 = divisors(500)
vgrid = [[2 ** a * 5 ** b for a in range(3)] for b in range(4)]
assert sorted(x for r in vgrid for x in r) == D5 and len(D5) == 3 * 4 == 12
vsmall = [d for d in D5 if d <= 20]
assert vsmall == [1, 2, 4, 5, 10, 20]
assert 520 % 20 == 0  # boxes of 20 leave zero
vworks = [n for n in range(1, 1000) if 520 % n == 20]
assert vworks == [25, 50, 100, 125, 250, 500] and len(vworks) == 12 - 6 == 6
print("variant:", len(vworks), vworks)
print("all checks pass")
