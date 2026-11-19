"""Verify 2026-11-18-tens-digit-3-2026 (amc_practice_amc8_mixed_template:c1-333).

What is the tens digit of 3^2026?  Choices: 0, 2, 4, 8, 9 (correct_index 1 -> 2).
"""
CHOICES = [0, 2, 4, 8, 9]
CORRECT_INDEX = 1


def tens(n):
    return (n // 10) % 10


# --- brute force: the real number ---
N = 3 ** 2026
assert tens(N) == 2 and N % 100 == 29
assert CHOICES[CORRECT_INDEX] == tens(N)
print("answer:", tens(N), "last two digits", N % 100, "digits:", len(str(N)))

# --- hook: 2026 threes multiplied together ---
assert N == eval("*".join(["3"] * 2026))

# --- asked: tens digit of 365 is 6 (not a choice, not the answer) ---
assert tens(365) == 6 and 6 not in CHOICES

# --- Solution 1: keep only the last two digits ---
assert [3, 9, 27, 81] == [3 ** k for k in range(1, 5)]
assert 81 * 3 == 243 and 243 % 100 == 43 and 200 * 3 == 600
# dropping hundreds never changes the last two digits when multiplying by 3
for x in range(0, 10000):
    assert (x * 3) % 100 == ((x % 100) * 3) % 100
assert 43 * 3 == 129 and 129 % 100 == 29
ends = []
e = 1
for k in range(1, 21):
    e = (e * 3) % 100
    ends.append(e)
    assert e == 3 ** k % 100
assert ends == [3, 9, 27, 81, 43, 29, 87, 61, 83, 49,
                47, 41, 23, 69, 7, 21, 63, 89, 67, 1], ends
assert ends[9] == 49 and ends[19] == 1 and 1 not in ends[:19]   # first 01 at the 20th power
assert (1 * 3) % 100 == 3                                       # 01 x 3 = 03, starts over
for k in range(1, 3000):
    assert 3 ** k % 100 == 3 ** ((k - 1) % 20 + 1) % 100       # repeats every 20 powers
assert 20 * 101 == 2020 and 2026 - 2020 == 6
assert 3 ** 6 == 729 and ends[5] == 29 and tens(29) == 2
print("solution 1 ok")

# --- Solution 2: square to jump ahead ---
assert 3 ** 5 == 243 and 243 ** 2 == 3 ** 10
assert 43 * 43 == 1849 and 3 ** 10 % 100 == 49 and 3 ** 10 == 59049
assert 49 * 49 == 2401 and 3 ** 20 % 100 == 1
for a in range(1, 100000, 100):          # numbers ending in 01
    for b in (1, 101, 2401, 9901, 123401):
        assert (a * b) % 100 == 1
assert 3 ** 2020 == (3 ** 20) ** 101 and 3 ** 2020 % 100 == 1
assert 243 * 3 == 729 == 3 ** 6
assert (1 * 29) % 100 == 29 and (3 ** 2020 * 729) % 100 == 29
print("solution 2 ok")

# --- traps (A 0, C 4, D 8, E 9) ---
assert tens(3 ** 2020 % 100) == 0 == CHOICES[0]           # A: stopped at 3^2020 (ends 01)
assert 3 ** 5 % 100 == 43 and tens(43) == 4 == CHOICES[2]  # C: one step early, 3^5 = ...43
assert 3 ** 7 % 100 == 87 and tens(87) == 8 == CHOICES[3]  # D: one step too far, 3^7 = ...87
assert 29 % 10 == 9 == CHOICES[4]                          # E: units digit of 29
print("traps ok")

# --- variant: tens digit of 7^2026 ---
V = 7 ** 2026
assert 7 * 7 == 49 and 49 * 7 == 343 and 43 * 7 == 301
vends = [7 ** k % 100 for k in range(1, 5)]
assert vends == [7, 49, 43, 1]
for k in range(1, 3000):
    assert 7 ** k % 100 == 7 ** ((k - 1) % 4 + 1) % 100   # loop of four
assert 4 * 506 == 2024 and 2026 - 2024 == 2
assert (1 * 7) % 100 == 7 and (7 * 7) % 100 == 49
assert V % 100 == 49 and tens(V) == 4
print("variant ok: tens digit of 7^2026 =", tens(V))

# --- recap: once the ending is 01, it starts over (any base) ---
for base in range(2, 100):
    for k in range(1, 60):
        if base ** k % 100 == 1:
            for j in range(1, 60):
                assert base ** (k + j) % 100 == base ** j % 100
            break
print("recap ok")
print("all checks passed")
