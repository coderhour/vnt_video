"""Verify amc_practice_amc8_mixed_template:c1-396 (n multiple of 12, d(n) = 10, d(6n) = ?) and every spoken number."""

def d(n):
    c, k = 0, 1
    while k * k <= n:
        if n % k == 0:
            c += 1 if k * k == n else 2
        k += 1
    return c

def divs(n):
    return [k for k in range(1, n + 1) if n % k == 0]

# --- main question (brute force over a big range) ---
ns = [n for n in range(12, 2_000_000, 12) if d(n) == 10]
assert ns == [48], ns  # hook: Jolie's claim, only ONE multiple of 12 has exactly 10 factors
n = 48
choices = [18, 20, 24, 30, 60]
correct_index = 0
assert choices[correct_index] == d(6 * n) == 18
# (beyond the brute-force range: 10 = 10 or 5x2 -> p^9 or p^4 q; p^9 has one prime, so it can't be a multiple of 12)

# asked: twelve has six factors 1,2,3,4,6,12
assert divs(12) == [1, 2, 3, 4, 6, 12]

# sol1-recipe: 12 = 2^2 * 3; 3 options x 2 options = 6
assert 12 == 2 ** 2 * 3 and 3 * 2 == 6 == d(12)
grid12 = [[2 ** a * 3 ** b for a in range(3)] for b in range(2)]
assert sorted(x for r in grid12 for x in r) == divs(12)

# sol1-shapes: ten = 10 or 5 x 2 (unordered factorizations into parts >= 2)
def facts(m, mn=2):
    if m == 1:
        return [[]]
    return [[f] + r for f in range(mn, m + 1) if m % f == 0 for r in facts(m // f, f)]
assert facts(10) == [[2, 5], [10]]
assert 9 + 1 == 10 and (4 + 1) * (1 + 1) == 10

# sol1-n: two gets power 4, three power 1 -> 16 x 3 = 48; three to the fourth times two = 162 not multiple of 12
assert 2 ** 4 * 3 == 16 * 3 == 48 and d(48) == 10
assert 3 ** 4 * 2 == 162 and 162 % 12 != 0 and 162 % 4 != 0 and d(162) == 10
grid48 = [[2 ** a * 3 ** b for a in range(5)] for b in range(2)]  # five across, two down
assert sorted(x for r in grid48 for x in r) == divs(48) and 5 * 2 == 10

# sol1-count: 6 = 2 x 3; 6n = 2^5 * 3^2 = 288; grid 6 across, 3 down; 6 x 3 = 18
assert 6 * 48 == 288 == 2 ** 5 * 3 ** 2
grid288 = [[2 ** a * 3 ** b for a in range(6)] for b in range(3)]
assert sorted(x for r in grid288 for x in r) == divs(288) and 6 * 3 == 18 == d(288)

# sol2: 5x2 -> 6x3; ten to eighteen (not six times)
assert (4 + 1, 1 + 1) == (5, 2) and (5 + 1, 2 + 1) == (6, 3) and 6 * 3 == 18 != 10 * 6

# traps
assert 10 * 6 == 60          # E (bank note)
assert 10 * 2 == 20          # B: what you'd get if you just doubled ten
assert 10 * 3 == 30          # D: ... if you tripled it
assert 80 == 2 ** 4 * 5 and d(80) == 10 and 80 % 12 != 0 and 80 % 3 != 0
assert 6 * 80 == 480 and d(480) == 24  # C: what you'd get if you started from eighty
assert set(choices) - {18} == {20, 24, 30, 60}

# variant: multiple of 18, exactly 10 factors, how many factors does 4n have?
vs = [m for m in range(18, 2_000_000, 18) if d(m) == 10]
assert vs == [162], vs
assert 18 == 2 * 3 ** 2 and 3 ** 4 * 2 == 162
assert 4 * 162 == 648 == 2 ** 3 * 3 ** 4
assert (1 + 2) == 3 and (3 + 1) * (4 + 1) == 4 * 5 == 20 == d(648)
print("all checks pass: answer 18 (choice A), n = 48; variant 20 (n = 162)")
