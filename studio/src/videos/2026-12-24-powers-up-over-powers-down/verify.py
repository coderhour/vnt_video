"""2026-12-24-powers-up-over-powers-down (amc_practice_amc8_arithmetic_template:c1-629): (2^1+...+2^10)/(2^-1+...+2^-10)."""
from fractions import Fraction as F
choices = [1024, 2046, 2048, 4096, 1048576]; correct_index = 2
top = [F(2) ** k for k in range(1, 11)]; bot = [F(2) ** -k for k in range(1, 11)]
ans = sum(top) / sum(bot)
assert ans == choices[correct_index] == 2048 and len(top) == len(bot) == 10
assert [F(2) ** k for k in (2, 1, 0, -1)] == [4, 2, 1, F(1, 2)] and F(2) ** -2 == F(1, 4)
assert top[:3] == [2, 4, 8] and top[-1] == 1024 and bot[:3] == [F(1, 2), F(1, 4), F(1, 8)] and bot[-1] == F(1, 1024)
# solution 1: biggest with biggest, every pair 11 doublings apart
pairs = list(zip(sorted(top, reverse=True), sorted(bot, reverse=True)))
assert pairs[0] == (1024, F(1, 2)) and pairs[1] == (512, F(1, 4)) and pairs[-1] == (2, F(1, 1024))
assert all(a / b == 2 ** 11 for a, b in pairs) and 10 - -1 == 9 - -2 == 1 - -10 == 11 and 2 * 1024 == 2 ** 11 == ans
# solution 2
s, run = F(2), []
for t in top: s += t; run.append(s)
assert run[:2] == [4, 8] and run[-1] == 2048 and sum(top) == 2046
left = F(1)
for b in bot: assert b == left / 2; left -= b; assert left == b          # half of what's left; what's left = last bite
assert left == F(1, 1024) and sum(bot) == F(1023, 1024)
assert F(2046, 1023) == 2 and 2 * 1024 == ans
# traps
assert sum(top) == choices[1] and sum(bot) < 1 and ans > sum(top)
assert 2 ** 10 == choices[0] and 2 ** 12 == choices[3] and top[-1] / bot[-1] == choices[4]
# variant
T = [F(3) ** k for k in range(1, 5)]; B = [F(3) ** -k for k in range(1, 5)]
v = sum(T) / sum(B)
assert T[-1] == 81 and B[0] == F(1, 3) and T[-2] == 27 and B[1] == F(1, 9) and 4 - -1 == 3 - -2 == 5
assert all(a / b == 3 ** 5 for a, b in zip(T[::-1], B)) and v == 243 == 3 * 81
print('ok', ans, v)
