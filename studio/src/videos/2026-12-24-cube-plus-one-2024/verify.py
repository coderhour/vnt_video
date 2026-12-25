"""2026-12-24-cube-plus-one-2024 (amc_practice_amc8_arithmetic_template:c1-058): (2024^3 + 1)/(2024^2 - 2023)."""
from fractions import Fraction as F
choices = [2023, 2024, 2025, 2026, 4049]; correct_index = 2
N = 2024; top, bot = N ** 3 + 1, N ** 2 - 2023
ans = F(top, bot)
assert ans == choices[correct_index] == 2025 and top > 8 * 10 ** 9 and 2023 == N - 1
# solution 1: small versions
g = lambda n: (n ** 3 + 1, n ** 2 - (n - 1))
assert g(3) == (28, 7) and 28 / 7 == 4 and g(4) == (65, 13) and (4 ** 3, 4 ** 2) == (64, 16) and 65 / 13 == 5
assert g(10) == (1001, 91) and 1001 / 91 == 11
# solution 2: n copies of the bottom, plus one more copy (coefficients of n^3, n^2, n, 1)
b = [0, 1, -1, 1]; ncopies = b[1:] + [0]
assert ncopies == [1, -1, 1, 0] and [x + y for x, y in zip(ncopies, b)] == [1, 0, 0, 1]
assert all(n * n - (n - 1) == n * n - n + 1 and (n + 1) * (n * n - n + 1) == n ** 3 + 1 for n in range(1, 3000))
# traps
assert F(N ** 3, N ** 2) == choices[1] and N - 1 == choices[0] and choices[3] == ans + 1 and choices[3] * bot > top and N + (N + 1) == choices[4]
assert (N ** 3 % 10, top % 10, N ** 2 % 10, bot % 10) == (4, 5, 6, 3)
assert [d for d in range(10) if 3 * d % 10 == 5] == [5] and [c for c in choices if c % 10 == 5] == [2025]
# variant
vt, vb = 50 ** 3 - 1, 50 ** 2 + 51; v = F(vt, vb)
assert (10 ** 3 - 1, 10 ** 2 + 11) == (999, 111) and 999 / 111 == 9
assert vb == 50 ** 2 + 50 + 1 and 50 * vb == 50 ** 3 + 50 ** 2 + 50 and 50 * vb - vb == vt and v == 49
assert N % 10 == 4 and 4 ** 3 == 64 and 4 ** 2 == 16 and 2023 % 10 == 3 and 6 - 3 == 3
print('ok', ans, v)
