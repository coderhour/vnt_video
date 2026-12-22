"""Checks for 2026-12-21-square-plus-one-1105 (amc_practice_amc10_number_theory_template:c4-018)."""
from math import isqrt

M = 1105
assert M == 5 * 13 * 17
choices = [8, 18, 34, 47, 57]
correct_index = 3

# brute force: smallest n with n^2+1 divisible by 1105
sols = [n for n in range(1, M + 1) if (n * n + 1) % M == 0]
assert sols[0] == 47 and choices[correct_index] == 47
# hook: fewer than one number in a hundred passes (8 per block of 1105; overall and in 1..N for large N)
assert 8 / M < 0.01
for N in (1000, 1100, 10000, 110500):
    assert len([n for n in range(1, N + 1) if (n * n + 1) % M == 0]) < N / 100
assert len([n for n in range(1, 1101) if (n * n + 1) % M == 0]) == 8
assert sols == [47, 242, 268, 463, 642, 837, 863, 1058]

# Solution 1: climb the multiples, n^2 = 1105k - 1
assert 33**2 == 1089 and 34**2 == 1156 and 1089 < 1104 < 1156   # k=1 fails
assert 2 * M - 1 == 2209 and 47**2 == 2209 and 45**2 == 2025
assert 47**2 + 1 == 2 * M == 2210
assert isqrt(1104) ** 2 != 1104
# a square ending in 9 has a root ending in 3 or 7
assert {d for d in range(10) if d * d % 10 == 9} == {3, 7}
# any n < 47 has n^2+1 < 2210 so it would have to equal 1105 (fails)
assert all(n * n + 1 < 2210 for n in range(1, 47))

# Solution 2: one prime at a time
# mod 5: n^2+1 ends in 0 or 5 <=> n^2 ends in 9 or 4 <=> n ends in 2,3,7,8
assert {d for d in range(10) if (d * d + 1) % 5 == 0} == {2, 3, 7, 8}
assert {d for d in range(10) if (d * d) % 10 in (4, 9)} == {2, 3, 7, 8}
# r^2+1 for r=0..6 and which hit 13
assert [r * r + 1 for r in range(7)] == [1, 2, 5, 10, 17, 26, 37]
assert [r for r in range(7) if (r * r + 1) % 13 == 0] == [5]
assert [r for r in range(13) if (r * r + 1) % 13 == 0] == [5, 8]
assert 8 * 8 + 1 == 65 == 5 * 13
# partner remainders: (p-r)^2 = p(p-2r) + r^2
for p in (13, 17, 37):
    for r in range(p):
        assert (p - r) ** 2 == p * (p - 2 * r) + r * r
# r^2+1 for r=0..8, hits 17 only at r=4
assert [r * r + 1 for r in range(9)] == [1, 2, 5, 10, 17, 26, 37, 50, 65]
assert [r for r in range(9) if (r * r + 1) % 17 == 0] == [4]
assert [r for r in range(17) if (r * r + 1) % 17 == 0] == [4, 13]
assert 13 * 13 + 1 == 170 == 10 * 17
# the remainder of n decides the remainder of n^2+1
for p in (5, 13, 17, 37):
    for n in range(1, 500):
        assert (n * n + 1) % p == ((n % p) ** 2 + 1) % p
# sieve: numbers <= 47 leaving 4 or 13 mod 17
lst = [n for n in range(1, 48) if n % 17 in (4, 13)]
assert lst == [4, 13, 21, 30, 38, 47]
keep = [n for n in lst if n % 10 in (2, 3, 7, 8)]
assert keep == [13, 38, 47]
assert [n % 13 for n in keep] == [0, 12, 8]
assert 47 == 3 * 13 + 8
# the sieve is complete: passing all three tests <=> 1105 | n^2+1
for n in range(1, 3 * M):
    ok = n % 10 in (2, 3, 7, 8) and n % 13 in (5, 8) and n % 17 in (4, 13)
    assert ok == ((n * n + 1) % M == 0)

# traps
assert 8**2 + 1 == 65 and 65 % 17 != 0
assert 18**2 + 1 == 325 == 25 * 13 and 325 % 17 != 0
assert 34 == 2 * 17 and 34**2 + 1 == 1157 == 13 * 89 and 1157 % 5 and 1157 % 17
assert 57**2 + 1 == 3250 and 3250 % 5 == 0 and 3250 % 13 == 0 and 3250 % 17 != 0
assert all((c * c + 1) % M for c in choices if c != 47)

# variant: smallest n with 185 | n^2+1, 185 = 5*37
V = 185
assert V == 5 * 37
vs = [n for n in range(1, V + 1) if (n * n + 1) % V == 0]
assert vs[0] == 43
assert 6 * 6 + 1 == 37
assert [r for r in range(19) if (r * r + 1) % 37 == 0] == [6]
assert [r for r in range(37) if (r * r + 1) % 37 == 0] == [6, 31]
vl = [n for n in range(1, 44) if n % 37 in (6, 31)]
assert vl == [6, 31, 43]
assert [n for n in vl if n % 10 in (2, 3, 7, 8)] == [43]
assert 43**2 + 1 == 1850 == 10 * V
# climbing the multiples takes ten tries
assert [k for k in range(1, 11) if isqrt(V * k - 1) ** 2 == V * k - 1] == [10]
print("all checks pass: answer 47 (D), variant 43")
