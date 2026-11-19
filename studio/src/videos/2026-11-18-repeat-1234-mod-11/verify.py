"""Verify 2026-11-18-repeat-1234-mod-11 (amc_practice_amc8_number_theory_template:c1-785).

A 100-digit number is 1234 written over and over. Remainder when divided by 11?
Choices: 0, 2, 4, 6, 9 -> correct_index 3 (6).
"""

CHOICES = [0, 2, 4, 6, 9]
CORRECT_INDEX = 3

N = int("1234" * 25)
assert len(str(N)) == 100
assert 100 // 4 == 25 and 100 % 4 == 0  # 25 blocks
ans = N % 11
assert ans == 6 and CHOICES.index(ans) == CORRECT_INDEX
print("answer:", ans)

# --- Solution 1: block by block ---
assert 11 * 112 == 1232 and 1234 - 1232 == 2 and 1234 % 11 == 2
assert int("1234" * 2) == 1234 * 10000 + 1234
assert 10000 == 9999 + 1 and 9999 == 11 * 909
assert 1234 * 10000 == 1234 * 9999 + 1234
assert int("1234" * 2) % 11 == 4 == 2 + 2
# every block, wherever it sits, leaves 2
for k in range(25):
    assert (1234 * 10 ** (4 * k)) % 11 == 2
    assert 10 ** (4 * k) % 11 == 1
# remainder of k blocks is 2k reduced
for k in range(1, 26):
    assert int("1234" * k) % 11 == (2 * k) % 11
assert 25 * 2 == 50 and 50 == 4 * 11 + 6 and 44 == 4 * 11

# --- Solution 2: plus-minus signs from the ones digit ---
assert 10 == 11 - 1 and 100 == 99 + 1 and 99 == 9 * 11
for k in range(100):
    assert 10 ** k % 11 == (1 if k % 2 == 0 else 10)  # +1 / -1
digits_from_right = [int(c) for c in reversed(str(N))]
alt = sum(d if i % 2 == 0 else -d for i, d in enumerate(digits_from_right))
assert 4 - 3 + 2 - 1 == 2
assert alt == 50 and alt % 11 == ans
# each block starts at an even place (0, 4, 8, ...) -> starts on a plus
assert all((4 * k) % 2 == 0 for k in range(25))

# --- Solution 3: two-digit chunks just add (100 leaves 1) ---
assert 100 % 11 == 1
chunks = [int(str(N)[i:i + 2]) for i in range(0, 100, 2)]
assert len(chunks) == 50 and sum(chunks) == 25 * 46
assert 12 + 34 == 46 and 25 * 46 == 1150
assert 11 * 104 == 1144 and 1150 - 1144 == 6 and sum(chunks) % 11 == ans

# --- Traps ---
# A (0): plus-minus on two-digit chunks (wrongly alternating): 34 - 12, 25 times
wrong_pairs = sum(c if i % 2 == 0 else -c for i, c in enumerate(reversed(chunks)))
assert 34 - 12 == 22 and 22 * 25 == 550 == wrong_pairs and 550 == 11 * 50
assert wrong_pairs % 11 == CHOICES[0]
# B (2): the remainder of one block only
assert 1234 % 11 == CHOICES[1]
# C (4): last digit only, as when dividing by ten
assert N % 10 == 4 == CHOICES[2]
# E (9): one block, signs started on the LEFT: 1 - 2 + 3 - 4 = -2, plus 11 -> 9
assert 1 - 2 + 3 - 4 == -2 and -2 + 11 == 9 == CHOICES[4]
assert all(c != ans for i, c in enumerate(CHOICES) if i != CORRECT_INDEX)
print("traps ok: A 0, B 2, C 4, E 9")

# --- Variant: 60-digit number, 2468 over and over ---
V = int("2468" * 15)
assert len(str(V)) == 60 and 60 // 4 == 15
assert 8 - 6 + 4 - 2 == 4 and 2468 % 11 == 4
assert 11 * 224 == 2464 and 2468 - 2464 == 4
assert 15 * 4 == 60 and 55 == 5 * 11 and 60 - 55 == 5
assert V % 11 == 5
print("variant: 5")
print("all checks pass")
