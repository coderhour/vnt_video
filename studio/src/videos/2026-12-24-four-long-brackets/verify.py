"""2026-12-24-four-long-brackets (amc_practice_amc8_arithmetic_template:c1-057)."""
from fractions import Fraction as F
choices = [F(1, 100), F(1, 90), F(1, 10), F(1, 9), F(9, 10)]; correct_index = 2
H = lambda a, b: sum(F(1, k) for k in range(a, b + 1))
expr = lambda lo, sh: H(2, lo) * H(1, sh) - H(1, lo) * H(2, sh)       # long sum stops at 1/lo, short at 1/sh
ans = expr(10, 9)
assert ans == choices[correct_index] == F(1, 10)
# where the brackets start and stop
br = [(2, 10), (1, 9), (1, 10), (2, 9)]
assert sorted(a for a, _ in br) == [1, 1, 2, 2] and sorted(b for _, b in br) == [9, 9, 10, 10]
# solution 1
L, S = H(2, 10), H(2, 9)
assert H(1, 9) == 1 + S and H(1, 10) == 1 + L and L * (1 + S) == L + L * S and (1 + L) * S == S + L * S and L - S == ans
# solution 2: long stops at 1/3, short at 1/2
l, s = H(2, 3), H(2, 2)
assert l == F(5, 6) and s == F(1, 2) and 1 + s == F(3, 2) and 1 + l == F(11, 6)
assert l * (1 + s) == F(15, 12) and (1 + l) * s == F(11, 12) and F(15, 12) - F(11, 12) == F(4, 12) == F(1, 3) == expr(3, 2)
assert all(expr(n, n - 1) == F(1, n) for n in range(3, 40))
# traps
assert F(1, 9) == choices[3] and F(1, 9) * F(1, 10) == choices[1] and F(1, 10) ** 2 == choices[0] and 1 - F(1, 10) == choices[4]
# variant
v = expr(8, 6)
assert v == H(2, 8) - H(2, 6) == F(1, 7) + F(1, 8) == F(8 + 7, 56) == F(15, 56)
assert F(1, 7) == F(8, 56) and F(1, 8) == F(7, 56)
print('ok', ans, v)
