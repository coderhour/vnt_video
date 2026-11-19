"""Verify 2026-11-16-digit-sum-drop-8 (amc_practice_amc8_mock_test_template:c2-131).

S(n) = digit sum. For how many n in 1..1000 is S(n) - S(n+1) = 8?
Choices: 81, 89, 90, 99, 100; correct_index = 2 (90).
"""

CHOICES = [81, 89, 90, 99, 100]
CORRECT_INDEX = 2


def S(n):
    return sum(int(d) for d in str(n))


def trailing_nines(n):
    k = 0
    while n % 10 == 9:
        k += 1
        n //= 10
    return k


R = range(1, 1001)

# --- brute force answer
hits = [n for n in R if S(n) - S(n + 1) == 8]
assert len(hits) == 90 == CHOICES[CORRECT_INDEX], len(hits)

# --- hook / exploration examples
assert S(23) == 5 and S(24) == 6           # usually up by one
assert S(5) == 5 and S(6) == 6
assert S(29) == 11 and S(30) == 3 and S(29) - S(30) == 8
assert S(99) == 18 and S(100) == 1 and S(99) - S(100) == 17
assert S(999) == 27 and S(1000) == 1 and S(999) - S(1000) == 26
assert S(1001) - S(1000) == 1              # 1000 -> 1001 goes up by one

# --- the rule: k trailing nines -> drop of 9k - 1 (k = 0 -> up by one)
for n in range(1, 100000):
    k = trailing_nines(n)
    assert S(n) - S(n + 1) == 9 * k - 1, n
# drop is 8 exactly when n ends in one nine but not two
assert hits == [n for n in R if n % 10 == 9 and n % 100 != 99]

# --- Solution 1: blocks of a hundred, nine per block, ten blocks
first_block = [n for n in hits if n <= 99]
assert first_block == [9, 19, 29, 39, 49, 59, 69, 79, 89]
assert [n for n in hits if 100 <= n <= 199] == list(range(109, 190, 10))
blocks = [[n for n in hits if b * 100 <= n <= b * 100 + 99] for b in range(10)]
assert all(len(b) == 9 for b in blocks) and len(blocks) == 10 and 10 * 9 == 90
assert 1000 not in hits

# --- Solution 2: count, then remove
end9 = [n for n in R if n % 10 == 9]
end99 = [n for n in R if n % 100 == 99]
assert len(end9) == 100 == 1000 // 10
assert end9[0] == 9 and end9[-1] == 999
assert end99 == [99 + 100 * i for i in range(10)] and len(end99) == 10
assert all(S(n) - S(n + 1) >= 17 for n in end99)   # "seventeen or more"
assert len(end9) - len(end99) == 90
# "huge range" remark: 1..1,000,000 gives 100000 - 10000
assert sum(1 for n in range(1, 10**6 + 1) if S(n) - S(n + 1) == 8) == 90000

# --- traps
assert len(end9) == 100 == CHOICES[4]                       # E: forgot to remove 99-endings
assert len(end9) - 1 == 99 == CHOICES[3]                    # D: removed only 999
assert S(199) - S(200) == 17                                # ...but 99, 199 drop by 17
assert len(end9) - len(end99) - 1 == 89 == CHOICES[1]       # B: removed 999 twice
assert 999 in end99
three_digit = [n for n in hits if 100 <= n <= 999]
assert len(three_digit) == 81 == 9 * 9 == CHOICES[0]        # A: only three-digit numbers
assert 81 + len(first_block) == 90

# --- variant: drop of exactly 17 in 1..1000
v = [n for n in R if S(n) - S(n + 1) == 17]
assert v == [n for n in end99 if n != 999] == list(range(99, 900, 100))
assert len(v) == 9 == 10 - 1
assert v[0] == 99 and v[-1] == 899

print("answer:", len(hits), "(choice", "ABCDE"[CORRECT_INDEX] + ")")
print("variant (drop 17):", len(v))
print("all checks passed")
