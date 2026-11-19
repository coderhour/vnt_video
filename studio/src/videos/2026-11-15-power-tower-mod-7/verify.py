"""Verify 2026-11-15-power-tower-mod-7 (amc_practice_amc8_number_theory_template:c1-508).

Question: remainder of 2^(2^2026) divided by 7.  Choices 1, 2, 3, 4, 6; correct_index 1 (= 2).
Run: python3 verify.py
"""
import math

CHOICES = [1, 2, 3, 4, 6]
CORRECT_INDEX = 1

N = 2 ** 2026  # the tower's exponent (exact big int)

# --- the answer (Python's three-argument pow does the exact modular power) ---
ans = pow(2, N, 7)
assert ans == 2 and CHOICES.index(ans) == CORRECT_INDEX, ans

# --- asked: N has over six hundred digits ---
assert len(str(N)) == 610

# --- Solution 1: two cycles ---
cyc7 = [pow(2, k, 7) for k in range(1, 7)]
assert cyc7 == [2, 4, 1, 2, 4, 1]                       # 2,4,8,16,32,64 -> 2,4,1,2,4,1
assert [2, 4, 8, 16, 32, 64] == [2 ** k for k in range(1, 7)]
assert 8 == 7 + 1 and 16 == 14 + 2
assert all(pow(2, k, 7) == {1: 2, 2: 4, 0: 1}[k % 3] for k in range(1, 300))  # cycle length 3
cyc3 = [pow(2, k, 3) for k in range(1, 5)]
assert cyc3 == [2, 1, 2, 1] and 4 == 3 + 1               # 2,4,8,16 -> 2,1,2,1
assert all(pow(2, k, 3) == (2 if k % 2 else 1) for k in range(1, 300))  # odd -> 2, even -> 1
assert 2026 % 2 == 0 and N % 3 == 1
assert pow(2, N % 3, 7) == 2
# small-tower check: 2^(2^2) = 16 leaves 2
assert 2 ** (2 ** 2) == 16 and 16 == 14 + 2 and 16 % 7 == 2
for top in range(1, 12):                                 # rule: even top -> 2, odd top -> 4
    assert pow(2, 2 ** top, 7) == (2 if top % 2 == 0 else 4)

# --- Solution 2: groups of eight ---
assert 8 * 8 == 7 * 7 + 7 + 7 + 1                        # (7+1)(7+1)
assert all(pow(8, m, 7) == 1 for m in range(0, 200))
assert N == 4 ** 1013 and 2026 == 2 * 1013
assert all(pow(4, k, 3) == 1 for k in range(0, 200))
m = (N - 1) // 3
assert N == 3 * m + 1
assert pow(2, N, 7) == (pow(8, m, 7) * 2) % 7 == 2

# --- Traps ---
assert pow(2, 2, 7) == 4 and CHOICES[3] == 4             # D: thinking N leaves 2 mod 3
assert N % 7 == 2 and pow(2, N % 7, 7) == 4              # D: reducing N by 7 instead of 3
assert pow(2, 3, 7) == 1 and CHOICES[0] == 1 and N % 3 != 0  # A: N a multiple of 3 (it isn't)
assert math.gcd(N, 3) == 1
assert set(pow(2, k, 7) for k in range(0, 100)) == {1, 2, 4}  # C (3) and E (6) never occur
assert 3 not in cyc7 and 6 not in cyc7

# --- Variant: remainder of 3^(2^2026) divided by 7 -> 4 ---
v = pow(3, N, 7)
assert v == 4
assert [pow(3, k, 7) for k in range(1, 7)] == [3, 2, 6, 4, 5, 1]   # cycle of six
assert all(pow(2, k, 6) == (2 if k % 2 else 4) for k in range(1, 300))  # 2,4,2,4
assert N % 6 == 4
assert 3 ** 4 == 81 == 77 + 4 and 81 % 7 == 4

print("answer:", ans, "(choice", "ABCDE"[CORRECT_INDEX] + ")")
print("variant 3^(2^2026) mod 7 =", v)
print("all checks pass")
