"""Verify 2026-12-01-long-number-by-nine (amc_practice_amc8_mock_test_template:c2-049).
Anna writes 1..2026 next to each other; remainder of that long number when divided by 9."""
import sys
sys.set_int_max_str_digits(100000)
CHOICES = [0, 1, 2, 4, 7]
CORRECT_INDEX = 1

def long_number(n):
    return "".join(str(k) for k in range(1, n + 1))

def dsum(s):
    return sum(int(c) for c in str(s))

# --- brute force: the actual long number, as a Python big int
s = long_number(2026)
N = int(s)
ans = N % 9
assert ans == CHOICES[CORRECT_INDEX] == 1, ans
assert sorted(CHOICES).count(ans) == 1

# intro: "thousands of digits long"; trap D: digit COUNT 6997 leaves 4
assert len(s) == 6997 == 9 + 90 * 2 + 900 * 3 + (2026 - 999) * 4
assert 6997 % 9 == 4 and 4 in CHOICES

# sol1-rule: 10 = 9 + 1, 100 = 99 + 1, 1000 = 999 + 1; example 23 -> 2 + 3 = 5, 23 leaves 5
assert 10 == 9 + 1 and 100 == 99 + 1 and 1000 == 999 + 1
assert dsum(23) == 5 and 23 % 9 == 5
# the rule itself, checked on every number up to 100000
assert all(k % 9 == dsum(k) % 9 for k in range(1, 100001))

# sol1-pieces: digit sum of long number = sum of digit sums of 1..2026; same remainder as 1 + ... + 2026
assert dsum(s) == sum(dsum(k) for k in range(1, 2027))
assert dsum(s) % 9 == ans
T = sum(range(1, 2027))
assert T % 9 == ans

# sol1-sum: pairing; 1 + 2026 = 2027, 2 + 2025 = 2027, 1013 pairs
assert 1 + 2026 == 2027 and 2 + 2025 == 2027 and 2026 // 2 == 1013 and 2026 % 2 == 0
assert T == 1013 * 2027

# sol1-multiply: 1+0+1+3 = 5; 2+0+2+7 = 11, 11 leaves 2; 1013 = nines + 5, 2027 = nines + 2
assert dsum(1013) == 5 and 1013 % 9 == 5 and 1013 == 9 * 112 + 5
assert dsum(2027) == 11 and 11 % 9 == 2 and 2027 % 9 == 2 and 2027 == 9 * 225 + 2
# box method: (9*112 + 5)(9*225 + 2) = 9*112*9*225 + 9*112*2 + 5*9*225 + 5*2
assert (9*112*9*225 + 9*112*2 + 5*9*225) % 9 == 0
assert 1013 * 2027 == 9*112*9*225 + 9*112*2 + 5*9*225 + 5*2
assert 5 * 2 == 10 and 10 % 9 == 1 == ans

# sol2: blocks of nine. Any nine in a row: remainders 0..8 once each, adding to 36 (multiple of 9)
for start in range(1, 2019):
    block = range(start, start + 9)
    assert sorted(k % 9 for k in block) == list(range(9))
    assert sum(block) % 9 == 0
assert sum(range(9)) == 36 and 36 % 9 == 0
assert 2025 == 9 * 225 and sum(range(1, 2026)) % 9 == 0
assert dsum(2026) == 10 and 2026 % 9 == 1 == ans

# traps
assert 2027 % 9 == 2 and 2 in CHOICES          # C: larger factor alone (bank note)
assert 1013 % 9 + 2027 % 9 == 7 and 7 in CHOICES  # E: what you'd get if you ADDED the leftovers 5 + 2
assert sum(range(1, 2026)) % 9 == 0 and 0 in CHOICES  # A: what you'd get if you stopped at 2025
# D: digit count 6997 -> 4 (above)
wrong = {0: "stop at 2025", 2: "2027 alone", 4: "digit count", 7: "5 + 2"}
assert sorted(wrong) == sorted(c for c in CHOICES if c != ans)

# variant: Elena writes 1..50; remainder mod 9 = 6
v = int(long_number(50))
assert v % 9 == 6
assert 45 == 9 * 5 and sum(range(1, 46)) % 9 == 0          # five full blocks
assert [k % 9 for k in range(46, 51)] == [1, 2, 3, 4, 5]
assert 1 + 2 + 3 + 4 + 5 == 15 and 15 % 9 == 6 and 15 - 9 == 6
assert sum(range(1, 51)) == 1275 == 25 * 51 and dsum(1275) == 15  # pairing cross-check (brief only)
assert 6 != ans

print("all checks pass: answer", ans, "(choice B), variant 6, digits", len(s))

# extra spoken numbers
assert 6000 < 6997 < 7000                      # intro: "nearly seven thousand digits"
assert 2 * 10 == 2 * 9 + 2 and 23 == 2 * 10 + 3  # sol1-rule: two tens = two nines plus two extra
assert list(range(1, 10))[-1] == 9 and list(range(10, 19))[-1] == 18  # blocks 1-9, 10-18
assert dsum(1013) == 1 + 0 + 1 + 3 and dsum(2027) == 2 + 0 + 2 + 7
print("extra checks pass")
