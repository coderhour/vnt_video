"""Checks for 2026-12-15-when-89-divides (amc_practice_amc10_mock_test_template:c2-097).

a1 = 1, a2 = 4, a(n+2) = 7 a(n+1) - a(n) - 2. How many n, 1 <= n <= 100, have 89 | a(n)?
Choices A 5, B 8, C 9, D 10, E 11; correct_index 2 -> 9.
"""
from math import isqrt

N = 100
a = [None, 1, 4]
while len(a) <= 2 * N + 5:
    a.append(7 * a[-1] - a[-2] - 2)

# --- brute force on the real (huge) numbers ---------------------------------
hits = [n for n in range(1, N + 1) if a[n] % 89 == 0]
assert hits == [6, 17, 28, 39, 50, 61, 72, 83, 94], hits
assert len(hits) == 9
choices = [5, 8, 9, 10, 11]
assert choices.index(len(hits)) == 2  # bank's correct_index

# --- asked scene / hook numbers -------------------------------------------
assert a[3] == 7 * 4 - 1 - 2 == 25
assert a[4] == 7 * 25 - 4 - 2 == 169
assert a[5] == 1156 == 34 ** 2
assert a[10] == 17480761 and a[10] > 17_000_000  # "millions"
assert a[8] < 1_000_000 < a[9]

# --- Solution 1: remainder table (same rule on remainders) ------------------
r = [None, 1, 4]
for n in range(3, N + 3):
    r.append((7 * r[-1] - r[-2] - 2) % 89)
assert all(r[n] == a[n] % 89 for n in range(1, N + 3))
assert r[1:14] == [1, 4, 25, 80, 88, 0, 88, 80, 25, 4, 1, 1, 4], r[1:14]
# the spoken working
assert 169 - 89 == 80
assert 7 * 80 - 25 - 2 == 533 and 533 - 5 * 89 == 88 and 5 * 89 == 445
assert 7 * 88 - 80 - 2 == 534 == 6 * 89
assert 7 * 0 - 88 - 2 == -90 and -90 + 2 * 89 == 88
assert 7 * 88 - 0 - 2 == 614 and 614 - 6 * 89 == 80
assert 7 * 80 - 88 - 2 == 470 and 470 - 5 * 89 == 25
assert 7 * 25 - 80 - 2 == 93 and 93 - 89 == 4
assert 7 * 4 - 25 - 2 == 1
assert 7 * 1 - 4 - 2 == 1   # term 12
assert 7 * 1 - 1 - 2 == 4   # term 13 -> (1, 4) again
# period 11 for all n
assert all(r[n + 11] == r[n] for n in range(1, N - 10))
assert [n for n in range(1, 12) if r[n] == 0] == [6]
assert 6 + 11 * 8 == 94 and 6 + 11 * 9 == 105 > N

# --- Solution 2: Fibonacci squares ----------------------------------------
F = [0, 1, 1]
while len(F) < 2 * N + 20:
    F.append(F[-1] + F[-2])
assert F[1:12] == [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89]
assert all(a[n] == F[2 * n - 1] ** 2 for n in range(1, N + 6))
assert all(isqrt(a[n]) ** 2 == a[n] for n in range(1, N + 1))
assert a[6] == 89 ** 2
assert F[12] == 144 and 144 % 89 == 55
# from (0, 55) the remainders are 55 x (0, 1, 1, 2, ...)
assert all(F[11 + j] % 89 == (55 * F[j]) % 89 for j in range(0, 150))
# multiples of 89 among Fibonacci numbers: exactly every 11th place
assert [k for k in range(1, 2 * N) if F[k] % 89 == 0] == list(range(11, 2 * N, 11))
odd_places = [k for k in range(1, 2 * N) if k % 2 == 1 and F[k] % 89 == 0]
assert odd_places == [11, 33, 55, 77, 99, 121, 143, 165, 187], odd_places
assert 2 * N - 1 == 199
assert [(k + 1) // 2 for k in odd_places] == hits

# --- traps ---------------------------------------------------------------
# D 10: remainder 1 at terms 1 and 11 looks like a gap of 10 -> 6, 16, ..., 96
assert r[1] == r[11] == 1 and r[2] != r[12]
assert len(range(6, N + 1, 10)) == 10
# A 5: gap of 22 terms (the gap in Fibonacci places) -> 6, 28, 50, 72, 94
assert list(range(6, N + 1, 22)) == [6, 28, 50, 72, 94]
assert 33 - 11 == 22 and (33 + 1) // 2 - (11 + 1) // 2 == 11
# B 8: odd multiples of 11 stopping at 165
assert len([k for k in odd_places if k <= 165]) == 8
# E 11: the gap, not the count
assert hits[1] - hits[0] == 11

# --- variant: 13 instead of 89, n from 1 to 50 -----------------------------
v = [n for n in range(1, 51) if a[n] % 13 == 0]
assert v == [4, 11, 18, 25, 32, 39, 46] and len(v) == 7
assert [a[n] % 13 for n in range(1, 10)] == [1, 4, 12, 0, 12, 4, 1, 1, 4]
assert F[7] == 13 and [k for k in range(1, 100) if F[k] % 13 == 0] == list(range(7, 100, 7))
assert a[4] == 169 == 13 * 13

print("all checks pass: answer 9 (C); variant 7")
