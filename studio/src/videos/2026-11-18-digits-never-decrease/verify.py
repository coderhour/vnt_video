"""Verify 2026-11-18-digits-never-decrease (amc_practice_amc8_mock_test_template:c2-273).

Q: How many positive whole numbers less than 10,000 have digits that never decrease
left to right (like 1224 or 7)?  Choices 495, 669, 714, 715, 1001; correct_index 2 (714).
"""
from math import comb, prod


def nondec(n):
    s = str(n)
    return all(a <= b for a, b in zip(s, s[1:]))


# --- brute force -------------------------------------------------------------
good = [n for n in range(1, 10_000) if nondec(n)]
by_len = {k: sum(1 for n in good if len(str(n)) == k) for k in range(1, 5)}
assert by_len == {1: 9, 2: 45, 3: 165, 4: 495}, by_len
ANS = len(good)
assert ANS == 714
choices = [495, 669, 714, 715, 1001]
assert choices.index(ANS) == 2, "must match correct_index"
assert all("0" not in str(n) for n in good), "no zero ever appears"

# --- Solution 1: table, rows = length, columns = first digit 1..9 -------------
def row_by_first(k):
    return [sum(1 for n in good if len(str(n)) == k and str(n)[0] == str(d)) for d in range(1, 10)]

rows = {k: row_by_first(k) for k in range(1, 5)}
assert rows[1] == [1] * 9
assert rows[2] == [9, 8, 7, 6, 5, 4, 3, 2, 1]
assert rows[3] == [45, 36, 28, 21, 15, 10, 6, 3, 1]
assert rows[4] == [165, 120, 84, 56, 35, 20, 10, 4, 1]
# rule: entry (k, d) = sum of row k-1 from column d to 9  (running totals from the right)
for k in range(2, 5):
    assert rows[k] == [sum(rows[k - 1][d:]) for d in range(9)]
# example: three digits starting with 7 -> two-digit row cols 7,8,9 = 3+2+1 = 6
assert rows[2][6:] == [3, 2, 1] and rows[3][6] == 6
# running totals read from the right, as said
def from_right(r):
    out, t = [], 0
    for x in reversed(r):
        t += x
        out.append(t)
    return out
assert from_right(rows[2]) == [1, 3, 6, 10, 15, 21, 28, 36, 45]
assert from_right(rows[3]) == [1, 4, 10, 20, 35, 56, 84, 120, 165]
assert sum(range(1, 10)) == 45 and sum(rows[3]) == 165 and sum(rows[4]) == 495
assert 9 + 45 + 165 + 495 == 714

# --- Solution 2: pad to 4 digits, dots and dividers ---------------------------
padded = {f"{n:04d}" for n in good}
strings = {f"{n:04d}" for n in range(10_000) if all(a <= b for a, b in zip(f"{n:04d}", f"{n:04d}"[1:]))}
assert strings == padded | {"0000"} and len(strings) == 715
# 1224 -> one dot in box 1, two in box 2, one in box 4
assert [ "1224".count(str(d)) for d in range(10)] == [0, 1, 2, 0, 1, 0, 0, 0, 0, 0]
spots = 4 + 9
assert spots == 13
assert 13 * 12 * 11 * 10 == 17160 and 4 * 3 * 2 * 1 == 24 and 17160 // 24 == 715
assert 12 // (4 * 3) == 1 and 10 // 2 == 5 and 13 * 11 * 5 == 715 == comb(13, 4)
assert 715 - 1 == ANS

# --- traps --------------------------------------------------------------------
assert by_len[4] == 495                          # A: only four-digit numbers
assert ANS - by_len[2] == 669                    # B: skipped the 45 two-digit numbers
assert comb(13, 4) == 715                        # D: forgot to remove 0000
assert comb(4 + 10, 4) == 1001                   # E: ten dividers -> 14 spots
assert 14 * 13 * 12 * 11 // 24 == 1001

# --- variant: below 100,000 ---------------------------------------------------
V = sum(1 for n in range(1, 100_000) if nondec(n))
assert V == 2001
assert 5 + 9 == 14
assert prod([14, 13, 12, 11, 10]) // prod([5, 4, 3, 2, 1]) == 2002 == comb(14, 5)
assert 12 // (4 * 3) == 1 and 10 // (5 * 2) == 1 and 14 * 13 * 11 == 2002
assert 2002 - 1 == V
row5 = [sum(rows[4][d:]) for d in range(9)]
assert sum(row5) == 1287 and 714 + 1287 == V
assert V not in choices

print("ok: answer 714 (C); rows 9/45/165/495; 715-1; traps 495 669 715 1001; variant 2001")
