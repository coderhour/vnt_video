"""Checks for 2026-12-22-root-pair-floor (amc_practice_amc10_algebra_template:c2-048).
Exact integer arithmetic only: floor(sqrt(n)+sqrt(n+1)) >= k  <=>  sqrt(n)+sqrt(n+1) >= k."""
from math import isqrt
from fractions import Fraction as F


def sum_at_least(n, k):
    # sqrt(n)+sqrt(n+1) >= k  <=>  2n+1+2*sqrt(n(n+1)) >= k^2  <=>  2*sqrt(n(n+1)) >= k^2-2n-1
    r = k * k - 2 * n - 1
    if r <= 0:
        return True
    return 4 * n * (n + 1) >= r * r


def floor_sum(n):
    k = 0
    while sum_at_least(n, k + 1):
        k += 1
    return k


def count(target, N=2000):
    return [n for n in range(1, N) if floor_sum(n) == target]


# --- main question ---
sol = count(20)
assert sol == list(range(100, 110)), sol
choices = [9, 10, 11, 20, 21]
assert choices.index(len(sol)) == 1  # correct_index 1 -> B, 10

# monotone: the sum only goes up as n grows
assert all(floor_sum(n) <= floor_sum(n + 1) for n in range(1, 2000))

# Solution 1: edge checks
assert isqrt(99) < 10 and isqrt(100) == 10 and 10 * 10 < 101          # n=99 sum < 20, n=100 sum > 20
assert 109 + 110 == 219 and 109 * 110 == 11990 < 110 ** 2 == 12100       # n=109
assert 219 + 2 * 110 == 439 < 441 == 21 ** 2
assert 110 + 111 == 221 and 110 * 111 == 12210 > 12100                   # n=110
assert 221 + 220 == 441
assert floor_sum(99) == 19 and floor_sum(100) == 20 and floor_sum(109) == 20 and floor_sum(110) == 21
assert 109 - 100 + 1 == 10

# Solution 2: 4n+1 < S^2 < 4n+2 for every n (S^2 = 2n+1+2sqrt(n^2+n), n < sqrt(n^2+n) < n+1/2)
for n in range(1, 5000):
    assert n * n < n * n + n < (F(n) + F(1, 2)) ** 2 == n * n + n + F(1, 4)
# floor(S) = floor(sqrt(4n+1)) everywhere
assert all(floor_sum(n) == isqrt(4 * n + 1) for n in range(1, 5000))
# bounds: 4n+1 >= 400 -> n >= 99.75 -> 100 ; 4n+2 <= 441 -> n <= 109.75 -> 109
assert F(400 - 1, 4) == F(399, 4) == F(9975, 100)
assert F(441 - 2, 4) == F(10975, 100)

# --- traps ---
# C (11): replace the sum by 2*sqrt(n): 400 <= 4n < 441
two_root = [n for n in range(1, 2000) if 400 <= 4 * n < 441]
assert two_root == list(range(100, 111)) and len(two_root) == 11
assert 4 * 110 == 440 < 441 and floor_sum(110) == 21          # 2*sqrt(110) < 21 but real sum > 21
# A (9): 109 - 100 (fencepost)
assert 109 - 100 == 9
# D (20): drop the middle term: 400 <= 2n+1 < 441
no_mid = [n for n in range(1, 2000) if 400 <= 2 * n + 1 < 441]
assert no_mid == list(range(200, 220)) and len(no_mid) == 20
# E (21): same slip, also letting 2n+1 reach 441
no_mid2 = [n for n in range(1, 2000) if 400 <= 2 * n + 1 <= 441]
assert no_mid2 == list(range(200, 221)) and len(no_mid2) == 21

# --- variant: floor = 15 ---
var = count(15)
assert var == list(range(56, 64)) and len(var) == 8, var
assert 15 ** 2 == 225 and 16 ** 2 == 256
assert F(225 - 1, 4) == 56 and F(256 - 2, 4) == F(127, 2)   # n >= 56, n <= 63.5 -> 63
var_trap = [n for n in range(1, 2000) if 225 <= 4 * n < 256]
assert var_trap == list(range(57, 64)) and len(var_trap) == 7   # 2*sqrt(n) misses 56
assert floor_sum(55) == 14 and floor_sum(56) == 15 and floor_sum(63) == 15 and floor_sum(64) == 16

print("all checks pass: answer 10 (n = 100..109); variant 8 (n = 56..63)")
