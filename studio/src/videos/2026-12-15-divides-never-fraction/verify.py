"""Checks for amc_practice_amc10_mixed_template:c2-046 (a1=1, a2=3, a_{n+1}=(a_n^2+2)/a_{n-1};
how many of a_1..a_2025 are divisible by 11?). Run: python3 verify.py"""

N = 2025
CHOICES = [202, 203, 404, 405, 406]
CORRECT_INDEX = 3


def seq(a1, a2, k, n):
    """Exact terms with the ORIGINAL rule; asserts every division is exact."""
    a = [None, a1, a2]
    for i in range(2, n):
        num = a[i] ** 2 + k
        assert num % a[i - 1] == 0, (i, "not a whole number")
        a.append(num // a[i - 1])
    return a


# --- brute force on the real terms (big integers, ~1160 digits at the end) ---
a = seq(1, 3, 2, N)
assert a[1:6] == [1, 3, 11, 41, 153]
assert 41 ** 2 + 2 == 1683 and 1683 // 11 == 153 and 121 + 2 == 123 and 123 // 3 == 41
hits = [n for n in range(1, N + 1) if a[n] % 11 == 0]
answer = len(hits)
assert answer == 405 == CHOICES[CORRECT_INDEX]

# --- Solution 1: the linear rule a_{n+1} = 4 a_n - a_{n-1} ---
for n in range(2, N):
    assert a[n + 1] == 4 * a[n] - a[n - 1]
    assert a[n + 1] * a[n - 1] - a[n] ** 2 == 2          # the invariant "= 2"
    assert (a[n + 1] + a[n - 1]) == 4 * a[n]             # outer sum / middle = 4
assert (1 + 11) // 3 == 4 and (1 + 11) % 3 == 0
assert 4 * 3 - 1 == 11 and 4 * 11 - 3 == 41 and 4 * 41 - 11 == 153

# the original rule can't be run on remainders: term 5 divides by a_3 = 11 (remainder 0)
assert a[3] % 11 == 0

# remainders mod 11 with the linear rule, step by step as narrated
r = [None, 1, 3]
for n in range(2, 12):
    r.append((4 * r[n] - r[n - 1]) % 11)
assert r[1:11] == [1, 3, 0, 8, 10, 10, 8, 0, 3, 1]
assert r[11:13] == [1, 3]                       # terms 11, 12 = terms 1, 2: restart
assert (4 * 0 - 3) % 11 == 8 and 4 * 8 - 0 == 32 and 32 % 11 == 10
assert 4 * 10 - 8 == 32 and 4 * 10 - 10 == 30 and 30 % 11 == 8
assert 4 * 8 - 10 == 22 and (0 - 8) % 11 == 3 and 4 * 3 - 0 == 12 and 12 % 11 == 1
for n in range(1, N + 1):
    assert a[n] % 11 == r[(n - 1) % 10 + 1]
assert hits == [n for n in range(1, N + 1) if n % 10 in (3, 8)]

# counting by blocks of ten
assert divmod(2025, 10) == (202, 5)
assert 2 * 202 == 404 and 404 + 1 == 405          # last 5 terms 2021..2025 ~ terms 1..5: only 2023
assert [n for n in range(2021, 2026) if n in hits] == [2023]

# --- Solution 2: zero resets the clock (zeros every 5) ---
u = [0, 1]
for _ in range(4):
    u.append(4 * u[-1] - u[-2])
assert u == [0, 1, 4, 15, 56, 209]
assert 209 == 11 * 19 and all(x % 11 for x in u[1:5])
assert [(8 * x) % 11 for x in u] == [0, 8, 10, 10, 8, 0] == r[3:9]
assert 8 * 4 == 32 and 8 * 15 == 120 and 8 * 56 == 448 and 448 - 440 == 8
assert hits == list(range(3, 2024, 5))
assert (2023 - 3) // 5 == 404 and 404 + 1 == 405
assert max(hits) == 2023 and 2028 > N

# --- every wrong choice ---
only8 = sum(1 for n in range(1, N + 1) if n % 10 == 8)
only3 = sum(1 for n in range(1, N + 1) if n % 10 == 3)
assert only8 == 202 == CHOICES[0]                 # A: only terms 8, 18, 28, ...
assert only3 == 203 == CHOICES[1]                 # B: only terms 3, 13, 23, ...
assert sum(1 for n in hits if n <= 2020) == 404 == CHOICES[2]   # C: stop at 2020
assert 2 * 203 == 406 == CHOICES[4]               # E: 203 blocks (202 full + the short one) x 2 zeros
assert -(-2025 // 10) == 203

# --- variant: a1=1, a2=2, a_{n+1}=(a_n^2+3)/a_{n-1}; how many of a_1..a_50 divisible by 7? ---
v = seq(1, 2, 3, 50)
assert v[1:5] == [1, 2, 7, 26]
assert (4 + 3) // 1 == 7 and (49 + 3) // 2 == 26
assert (1 + 7) // 2 == 4 and (1 + 7) % 2 == 0
for n in range(2, 50):
    assert v[n + 1] == 4 * v[n] - v[n - 1]
vr = [x % 7 for x in v[1:9]]
assert vr == [1, 2, 0, 5, 6, 5, 0, 2], vr
assert 56 == 7 * 8 and all(x % 7 for x in u[1:4])   # starter 0,1,4,15,56: zero after 4 steps
vhits = [n for n in range(1, 51) if v[n] % 7 == 0]
assert vhits == list(range(3, 51, 4)) and vhits[-1] == 47
assert (47 - 3) // 4 + 1 == 12 == len(vhits)

print("all checks pass: answer", answer, "| variant", len(vhits))
