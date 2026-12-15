"""Verify 2026-12-14-eighteen-brackets-product (amc_practice_amc8_arithmetic_template:c1-103)."""
from fractions import Fraction as F
from math import prod

def bracket(n):
    return 1 + F(1, n * (n + 2))

def running(N, start=1):
    return prod((bracket(n) for n in range(start, N + 1)), start=F(1))

choices = [F(19, 20), F(36, 19), F(19, 10), F(40, 21), F(20, 9)]
correct_index = 2
ans = running(18)
assert ans == F(19, 10) == choices[correct_index], ans
assert choices.count(ans) == 1

# question / asked: brackets n = 1..18, bottoms n(n+2), first 1x3, last 18x20
assert (1 * 3, 18 * 20) == (3, 360) and len(range(1, 19)) == 18

# sol1: single fractions and perfect-square tops
assert bracket(1) == F(4, 3) and bracket(2) == F(9, 8) and bracket(3) == F(16, 15) and bracket(4) == F(25, 24)
assert 1 * 3 == 3 and 2 * 4 == 8 and 2 * 4 + 1 == 9 == 3 * 3
for k in range(2, 100):
    assert (k - 1) * (k + 1) + 1 == k * k            # neighbours rule
for n in range(1, 19):
    assert bracket(n) == F((n + 1) ** 2, n * (n + 2))   # top is a square (no reduction needed: gcd check below)
assert bracket(18) == F(19 * 19, 18 * 20)
# tally: tops (n+1)^2 for n=1..18, bottoms n and n+2
from collections import Counter
top = Counter(); bot = Counter()
for n in range(1, 19):
    top[n + 1] += 2; bot[n] += 1; bot[n + 2] += 1
for k in range(3, 19):
    assert top[k] == 2 and bot[k] == 2
assert top[2] == 2 and bot[2] == 1 and top[19] == 2 and bot[19] == 1
assert top[1] == 0 and bot[1] == 1 and top[20] == 0 and bot[20] == 1
assert set(top) | set(bot) == set(range(1, 21))
assert 2 * 19 == 38 and 1 * 20 == 20 and F(38, 20) == F(19, 10)
assert 38 // 2 == 19 and 20 // 2 == 10

# sol2: running products 4/3, 3/2 (=6/4), 8/5, 5/3 (=10/6); top +2, bottom +1
assert F(4, 3) * F(9, 8) == F(3, 2) == F(6, 4)
assert running(3) == F(8, 5) and running(4) == F(5, 3) == F(10, 6)
for N in range(1, 30):
    assert running(N) == F(2 * (N + 1), N + 2)       # top 4,6,8..; bottom 3,4,5..
assert (4 + 2 * 17, 3 + 17) == (38, 20)
assert bracket(5) == F(36, 35) and F(10, 6) * F(36, 35) == F(12, 7)
assert 36 % 6 == 0 and 10 % 5 == 0

# traps (as spoken)
assert running(17) == F(36, 19) == choices[1]      # B: one bracket early
assert running(19) == F(40, 21) == choices[3]      # D: one bracket too many
assert 19 * F(1, 20) == choices[0] < 1              # A: leftover 2 on top cancelled -> 19/20, below 1
assert all(bracket(n) > 1 for n in range(1, 19)) and ans > 1
assert choices[4] > 2                               # E: more than two
for N in range(1, 200):
    assert 2 * (N + 1) < 2 * (N + 2)                 # top always below twice the bottom
assert 38 < 2 * 20 == 40 and ans < 2

# variant: brackets n = 2..9 (2x4 .. 9x11)
var = running(9, start=2)
assert var == F(15, 11), var
top = Counter(); bot = Counter()
for n in range(2, 10):
    top[n + 1] += 2; bot[n] += 1; bot[n + 2] += 1
for k in range(4, 10):
    assert top[k] == bot[k] == 2
assert (top[3], bot[3], top[10], bot[10], top[2], bot[2], top[11], bot[11]) == (2, 1, 2, 1, 0, 1, 0, 1)
assert 3 * 3 == 9 and 10 * 10 == 100 and bracket(2) == F(9, 8) and bracket(9) == F(100, 99)
assert 3 * 10 == 30 and 2 * 11 == 22 and F(30, 22) == F(15, 11)
assert var not in choices
print("all checks pass: answer", ans, "variant", var)
