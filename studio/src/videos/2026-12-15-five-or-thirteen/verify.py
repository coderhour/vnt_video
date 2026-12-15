"""Checks for 2026-12-15-five-or-thirteen (amc_practice_amc10_mock_test_template:c3-035).

a1 = 2, a2 = 5, a(n+2) = 5 a(n+1) - 6 a(n). How many n in 1..240 have 5 | a_n or 13 | a_n?
Bank: correct_index 4 -> 180. Run: python3 verify.py
"""
from math import gcd


def seq(a1, a2, p, q, N):
    """a(n+2) = p a(n+1) - q a(n), exact big integers, a[1..N] (a[0] unused)."""
    a = [None, a1, a2]
    while len(a) <= N:
        a.append(p * a[-1] - q * a[-2])
    return a


N = 240
a = seq(2, 5, 5, 6, N)

# --- brute force on the real (huge) terms ---
five = {n for n in range(1, N + 1) if a[n] % 5 == 0}
thirteen = {n for n in range(1, N + 1) if a[n] % 13 == 0}
assert len(five) == 120 and len(thirteen) == 60
assert five & thirteen == set()
answer = len(five | thirteen)
assert answer == 180
choices = [120, 140, 150, 160, 180]
assert choices.index(answer) == 4  # bank correct_index 4 (E)

# first terms said on screen ("asked" scene)
assert a[1:6] == [2, 5, 13, 35, 97]
assert 5 * 5 - 6 * 2 == 13 and 5 * 13 - 6 * 5 == 35 and 5 * 35 - 6 * 13 == 97

# --- Solution 1: remainder machine ---
# mod 5: a(n+2) = 5 a(n+1) - 6 a(n), so 5 | a(n+2) <=> 5 | 6 a(n) <=> 5 | a(n)
assert gcd(6, 5) == 1
assert five == set(range(2, N + 1, 2))           # every even term, no odd term
assert a[2] % 5 == 0 and a[1] % 5 != 0
assert [x % 5 for x in a[1:9]] == [2, 0, 3, 0, 2, 0, 3, 0]
# mod 13: remainders with the same rule, worked steps on screen
r = [None, 2, 5]
for n in range(3, N + 1):
    r.append((5 * r[-1] - 6 * r[-2]) % 13)
assert r[1:] == [x % 13 for x in a[1:]]
assert 5 * 5 - 6 * 2 == 13                       # r3 = 0
assert 5 * 0 - 6 * 5 == -30 and -30 + 39 == 9    # r4 = 9 (add 39 = 3 x 13)
assert r[1:13] == [2, 5, 0, 9, 6, 2, 0, 1, 5, 6, 0, 3]
assert r[13:15] == [2, 5]                        # the pair (2, 5) returns -> period 12
assert all(r[n] == r[n + 12] for n in range(1, N - 11))
assert [n for n in range(1, 13) if r[n] == 0] == [3, 7, 11]   # every 4th term
assert N // 12 == 20 and 20 * 3 == 60
assert thirteen == set(range(3, N + 1, 4))       # 3, 7, ..., 239, all odd
assert max(thirteen) == 239
assert all(n % 2 == 1 for n in thirteen)         # odd -> no overlap with the even fives
assert 120 + 60 == 180

# --- Solution 2: the formula ---
assert all(a[n] == 2 ** (n - 1) + 3 ** (n - 1) for n in range(1, N + 1))
assert [(2 ** k, 3 ** k) for k in range(5)] == [(1, 1), (2, 3), (4, 9), (8, 27), (16, 81)]
assert 4 == 5 * 2 - 6 and 9 == 5 * 3 - 6        # each power list obeys the rule
# four terms ahead: x16 and x81; 16 = 13 + 3, 81 = 78 + 3
assert 16 == 13 + 3 and 81 == 78 + 3 and 78 == 6 * 13
for n in range(1, N - 3):
    x, y = 2 ** (n - 1), 3 ** (n - 1)
    assert a[n + 4] == 3 * a[n] + 13 * (x + 6 * y)
    # two terms ahead for five: x4 and x9, 9 = 4 + 5
    assert a[n + 2] == 4 * a[n] + 5 * y
assert gcd(3, 13) == 1 and gcd(4, 5) == 1
assert [n for n in range(1, 5) if a[n] % 13 == 0] == [3]
assert [n for n in range(1, 3) if a[n] % 5 == 0] == [2]

# --- traps (choice_notes + the one the bank skips) ---
assert 120 + 60 - 30 == 150 and N // 8 == 30     # C: subtracts an overlap that is empty
assert 120 + N // 12 == 140                      # B: one 13-term per 12
assert 120 + N // 6 == 160 and N // 6 == 40      # D: every 6th term
assert 120 + 60 - 60 == 120                      # A: only fives / subtracts all sixty
assert len(five) == 120

# --- variant: a1 = 2, a2 = 3, a(n+2) = 3 a(n+1) - 2 a(n), n = 1..40, 3 or 5 ---
M = 40
b = seq(2, 3, 3, 2, M)
assert b[1:6] == [2, 3, 5, 9, 17]
assert all(b[n] == 1 + 2 ** (n - 1) for n in range(1, M + 1))
v3 = {n for n in range(1, M + 1) if b[n] % 3 == 0}
v5 = {n for n in range(1, M + 1) if b[n] % 5 == 0}
assert v3 == set(range(2, M + 1, 2)) and len(v3) == 20
assert v5 == set(range(3, M + 1, 4)) and len(v5) == 10 and max(v5) == 39
assert v3 & v5 == set()
for n in range(1, M - 3):
    assert b[n + 4] == 16 * b[n] - 15             # 16 = 15 + 1
assert [n for n in range(1, 5) if b[n] % 5 == 0] == [3]
assert gcd(2, 3) == 1 and gcd(16, 5) == 1
variant_answer = len(v3 | v5)
assert variant_answer == 30 == 20 + 10

print("all checks pass: answer 180 (E), variant 30")
