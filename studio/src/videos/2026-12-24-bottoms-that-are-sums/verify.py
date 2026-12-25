"""2026-12-24-bottoms-that-are-sums (amc_practice_amc8_arithmetic_template:c1-046): 1/(1+2) + 1/(1+2+3) + ... + 1/(1+...+20)."""
from fractions import Fraction as F
choices = [F(10, 21), F(19, 21), F(19, 20), F(20, 21), F(40, 21)]; correct_index = 1
T = lambda k: sum(range(1, k + 1))
total = lambda a, b: sum(F(1, T(k)) for k in range(a, b + 1))
ans = total(2, 20)
assert ans == choices[correct_index] == F(19, 21) and len(range(2, 21)) == 19
# solution 1: bottoms and running totals as spoken
assert [T(k) for k in range(2, 6)] == [3, 6, 10, 15]
assert F(1, 3) + F(1, 6) == F(3, 6) == F(1, 2) and F(1, 2) + F(1, 10) == F(6, 10) == F(3, 5) and F(3, 5) + F(1, 15) == F(10, 15) == F(2, 3)
assert [total(2, k) for k in range(2, 6)] == [F(1, 3), F(2, 4), F(3, 5), F(4, 6)]
assert all(total(2, k) == F(k - 1, k + 1) for k in range(2, 60))
# solution 2
assert [a + b for a, b in zip([1, 2, 3, 4], [4, 3, 2, 1])] == [5] * 4 and 2 * T(4) == 4 * 5
assert F(1, 4) - F(1, 5) == F(1, 4 * 5) and F(1, T(4)) == F(2, 4 * 5)
gap = lambda k: F(1, k) - F(1, k + 1)
assert all(F(1, T(k)) == 2 * gap(k) for k in range(1, 60))
assert sum(gap(k) for k in range(2, 21)) == F(1, 2) - F(1, 21)
assert 2 * F(1, 2) == 1 and 1 - F(2, 21) == ans
# traps
assert total(1, 20) == choices[4] and choices[4] - ans == 1                    # E: starts at 1/1
assert 2 * F(1, 2) - F(1, 21) == choices[3] and 2 * F(1, 2) - F(1, 20) == choices[2]   # D, C
assert choices[0] < F(1, 2) == total(2, 3)                                    # A: under the first two fractions
# variant: first bottom 1+2+3, last 1+...+11
v = total(3, 11)
assert F(1, T(3)) == F(1, 6) == 2 * gap(3) and F(1, 3) == F(4, 12) and F(4, 12) - F(1, 12) == F(3, 12) == F(1, 4)
assert v == F(1, 2) == 2 * F(1, 4)
assert F(1, T(20)) == 2 * (F(1, 20) - F(1, 21))                              # the last gap
print('ok', ans, v)
