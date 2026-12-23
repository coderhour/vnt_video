"""Verify 2026-12-21-fifth-powers-eleven (amc_practice_amc8_number_theory_template:c1-474).
Q: remainder of 1^5 + 2^5 + ... + 10^5 divided by 11. Choices 0, 1, 5, 6, 10; correct_index 0 -> 0.
Variant: remainder of 1^3 + 2^3 + ... + 14^3 divided by 13 -> 1.
"""
choices = [0, 1, 5, 6, 10]
correct_index = 0

S = sum(k**5 for k in range(1, 11))
assert S == 220825 and S == 11 * 20075
ans = S % 11
assert ans == choices[correct_index] == 0

# asked: 2^5 = 32; 10^5 = 100000; example 25 leaves 3 (two elevens = 22)
assert 2**5 == 32 and 10**5 == 100000 and 25 % 11 == 3 and 2 * 11 == 22

# sol1: pairs k + (11-k) = 11, five pairs
pairs = [(k, 11 - k) for k in range(1, 6)]
assert pairs == [(1, 10), (2, 9), (3, 8), (4, 7), (5, 6)] and all(a + b == 11 for a, b in pairs)
assert 1**5 + 10**5 == 100001 == 11 * 9091
assert 9**5 == 59049 and 2**5 + 9**5 == 59081 == 11 * 5371
# why: (11-2)^5 = (multiple of 11) - 32 (odd power keeps the minus)
assert (-2)**5 == -32 and (9**5 + 32) % 11 == 0
for a, b in pairs:
    assert (a**5 + b**5) % 11 == 0

# sol2: remainders only
assert 32 - 22 == 10 and 2**5 % 11 == 10
assert 3**5 == 243 and 22 * 11 == 242 and 243 % 11 == 1
rem = {k: k**5 % 11 for k in range(1, 11)}
assert rem == {1: 1, 2: 10, 3: 1, 4: 1, 5: 1, 6: 10, 7: 10, 8: 10, 9: 1, 10: 10}
assert sorted(rem.values()).count(1) == 5 and sorted(rem.values()).count(10) == 5
assert rem[3] == 1 and rem[8] == 10
assert sum(rem.values()) == 55 == 5 * 11

# traps (as spoken)
# 10: "every fifth power leaves one" -> ten ones = 10
assert 10 * 1 == 10 == choices[4]
# 1: stop at nine to the fifth
S9 = sum(k**5 for k in range(1, 10))
assert S9 == 120825 and S9 % 11 == 1 == choices[1]
# 5: divide by ten instead -> the full sum ends in 5
assert S % 10 == 5 == choices[2]
# 6: partners leave the SAME remainder -> double the first five terms
first5 = sum(k**5 for k in range(1, 6))
assert first5 == 4425 and 2 * first5 == 8850 and 8850 % 11 == 6 == choices[3]

# variant: 1^3 + ... + 14^3 divided by 13
V = sum(k**3 for k in range(1, 15))
assert V == 11025 and V % 13 == 1
for k in range(1, 7):
    assert k + (13 - k) == 13 and (k**3 + (13 - k)**3) % 13 == 0
assert 13**3 % 13 == 0 and 14 == 13 + 1 and 14**3 % 13 == 1**3

# figure-free video (tiles + remainder table): no off-scale concern
print("all checks pass: answer", ans, "variant", V % 13)
