"""Verify 2026-12-24-doubled-twelve-to-fifteen (mock_test c2-170): n = 2^a 3^b with 12 divisors, 2n with 15."""
LIM = 60000
nd = [0] * LIM
for d in range(1, LIM):
    for m in range(d, LIM, d):
        nd[m] += 1


divs = lambda n: [d for d in range(1, n + 1) if n % d == 0]
CHOICES, CORRECT_INDEX = [48, 72, 96, 108, 144], 1


def solve(mult, k1, k2):
    """every n = 2^a 3^b (a, b >= 1) with k1 divisors whose multiple has k2; a and b below k1 is all that k1 divisors allow"""
    cnt = lambda a, b: (a + 1) * (b + 1)
    return [2 ** a * 3 ** b for a in range(1, k1) for b in range(1, k1)
            if cnt(a, b) == k1 and cnt(a + (mult == 2), b + (mult == 3)) == k2]


def powers(n):
    a = b = 0
    while n % 2 == 0:
        n, a = n // 2, a + 1
    while n % 3 == 0:
        n, b = n // 3, b + 1
    assert n == 1
    return a, b


assert solve(2, 12, 15) == [72] == [CHOICES[CORRECT_INDEX]]
assert [n for n in range(1, LIM // 2) if nd[n] == 12 and nd[2 * n] == 15 and n % 6 == 0 and 2 ** 20 * 3 ** 20 % n == 0] == [72]
new = [d for d in divs(144) if d not in divs(72)]
assert new == [16, 48, 144] and set(divs(72)) < set(divs(144))          # intro: exactly three new; the new row
assert divs(20) == [1, 2, 4, 5, 10, 20] and 20 == 2 ** 2 * 5            # rule: (2+1)(1+1) = 6
# Grid: 4 rows (twos 0-3) by 3 columns (threes 0-2), then a fifth row
grid = [[2 ** r * 3 ** c for c in range(3)] for r in range(5)]
assert grid[:4] == [[1, 3, 9], [2, 6, 18], [4, 12, 36], [8, 24, 72]] and sorted(sum(grid[:4], [])) == divs(72)
assert grid[4] == [16, 48, 144] and sorted(sum(grid, [])) == divs(144)
assert 15 - 12 == 3 and 12 // 3 == 4 and 2 ** 3 == 8 and 3 ** 2 == 9 and 8 * 9 == 72 and powers(144) == (4, 2) and 5 * 3 == 15 == nd[144]
# Solution 2
assert [d for d in range(1, 16) if 12 % d == 0 and 15 % d == 0] == [1, 3]
# Traps as spoken
assert powers(48) == (4, 1) and nd[48] == 10
assert powers(96) == (5, 1) and nd[96] == 12 and powers(192) == (6, 1) and nd[192] == 14
assert powers(108) == (2, 3) and nd[108] == 12 and powers(216) == (3, 3) and nd[216] == 16
assert 144 == 2 * 72 and nd[144] == 15
# Variant: ten, and 3n has twelve
assert solve(3, 10, 12) == [162] and powers(162) == (1, 4) and 3 ** 4 == 81 and 2 * 81 == 162 and nd[162] == 10 and nd[486] == 12
print('all checks pass: answer 72 (B); variant 162')
