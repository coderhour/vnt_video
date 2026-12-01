"""Checks for amc_practice_amc10_number_theory_template:c4-132 (n^2+1 | n^3+2025)."""
import json, subprocess

C = 2025
# Brute force well past 2025 (beyond n > 2025 the leftover n-2025 < n^2+1 is nonzero).
sols = [n for n in range(1, 20000) if (n**3 + C) % (n * n + 1) == 0]
assert sols == [1, 20, 2025], sols
assert sum(sols) == 2046

# Bank key: choices 20, 21, 2025, 2045, 2046 -> index 4
choices = [20, 21, 2025, 2045, 2046]
assert choices.index(sum(sols)) == 4

# Solution 1: take out n copies of n^2+1
for n in range(1, 3000):
    assert n**3 + C - n * (n * n + 1) == C - n
# 23 = 4*5 + 3 analogy
assert 23 - 4 * 5 == 3
# zero case: n = 2025, top = n(n^2+1)
assert 2025**3 + 2025 == 2025 * (2025**2 + 1)
# n > 2025: leftover magnitude n-2025 is smaller than n^2+1 and nonzero
assert all(0 < n - C < n * n + 1 for n in range(C + 1, 20000))
# bound: n^2+1 <= 2025-n  <=> n <= 44 ; 45^2 = 2025
assert 45**2 == 2025
assert 44**2 + 1 == 1937 and 2025 - 44 == 1981 and 1937 <= 1981
assert 45**2 + 1 > 2025 - 45
assert max(n for n in range(1, 2025) if n * n + 1 <= C - n) == 44
# speed tip: n ending 2,3,7,8 -> n^2+1 multiple of 5, 2025-n is not
for n in range(1, 45):
    if n % 10 in (2, 3, 7, 8):
        assert (n * n + 1) % 5 == 0 and (C - n) % 5 != 0
    if (n * n + 1) % 5 == 0:
        assert n % 10 in (2, 3, 7, 8)
left = [n for n in range(1, 45) if n % 10 not in (2, 3, 7, 8)]
assert len(left) == 26, len(left)
assert [n for n in left if (C - n) % (n * n + 1) == 0] == [1, 20]
assert 2024 // 2 == 1012 and 2024 % 2 == 0
assert 2005 == 5 * 401 and 20**2 + 1 == 401

# Solution 2: mod n^2+1, n^2 == -1 so n^3 == -n
for n in range(1, 500):
    m = n * n + 1
    assert (n * n) % m == (-1) % m
    assert (n**3 + C) % m == (C - n) % m

# Traps
assert 20 + 1 == 21          # B: misses 2025
assert 20 + 2025 == 2045     # D: misses 1
assert 1 + 20 + 2025 == 2046 # E

# Variant: n^2+1 | n^3+21 -> {1, 4, 21}, sum 26
V = 21
vs = [n for n in range(1, 5000) if (n**3 + V) % (n * n + 1) == 0]
assert vs == [1, 4, 21] and sum(vs) == 26
assert max(n for n in range(1, V) if n * n + 1 <= V - n) == 4
assert [(n, n * n + 1, V - n, (V - n) % (n * n + 1) == 0) for n in range(1, 5)] == \
    [(1, 2, 20, True), (2, 5, 19, False), (3, 10, 18, False), (4, 17, 17, True)]

print("all checks pass: answer 2046 (choice E), variant 26")
