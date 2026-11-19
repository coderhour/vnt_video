"""Checks for 2026-11-16-remainder-7-vs-6 (amc_practice_amc8_mock_test_template:c2-045).
For how many n in 1..100 is n mod 7 > n mod 6?  Answer 45 = choice C (index 2)."""

CHOICES = [38, 42, 45, 48, 50]
CORRECT_INDEX = 2


def wins(lo, hi, a=7, b=6, cmp=lambda x, y: x > y):
    return [n for n in range(lo, hi + 1) if cmp(n % a, n % b)]


# Brute force
ans = len(wins(1, 100))
assert ans == 45 and CHOICES.index(ans) == CORRECT_INDEX, ans

# asked: 20 -> (6, 2) counts; 9 -> (2, 3) no; 3 -> (3, 3) tie
assert (20 % 7, 20 % 6) == (6, 2) and (9 % 7, 9 % 6) == (2, 3) and (3 % 7, 3 % 6) == (3, 3)

# Solution 1: the table
assert all(n % 7 == n % 6 == n for n in range(1, 6))           # 1..5 are ties
assert (6 % 7, 6 % 6) == (6, 0) and (7 % 7, 7 % 6) == (0, 1)    # 6 wins, 7 resets
rows = {}
for k in range(1, 7):                                           # rows 6k .. 6k+5
    start = 6 * k
    assert start % 7 == 7 - k                                   # each row starts one lower: 6,5,4,3,2,1
    w = wins(start, start + 5)
    assert w == list(range(start, start + k)), (k, w)           # first k win, the rest lose (reset)
    assert all(n % 7 < n % 6 for n in range(start + k, start + 6))
    rows[start] = len(w)
assert list(rows.values()) == [1, 2, 3, 4, 5, 6] and sum(rows.values()) == 21
assert wins(6, 11) == [6] and wins(12, 17) == [12, 13]
assert 42 == 6 * 7 and 42 % 7 == 0 and 42 % 6 == 0              # tie
assert all((n + 42) % 7 == n % 7 and (n + 42) % 6 == n % 6 for n in range(200))
assert len(wins(1, 42)) == 21 and len(wins(43, 84)) == 21 and len(wins(1, 84)) == 42
assert 100 - 84 == 16 and wins(1, 16) == [6, 12, 13] and wins(85, 100) == [90, 96, 97]
assert 42 + 3 == 45

# Solution 2: partner trick on 0..41 (zero, like 42, is a tie)
lead = lambda n: n % 7 - n % 6
assert lead(0) == 0 == lead(42)
assert lead(6) == 6 and lead(35) == -5 and 6 + 35 == 41 and 6 + (-5) == 1
assert 41 == 5 * 7 + 6 == 6 * 6 + 5
for n in range(42):
    m = 41 - n
    assert n % 7 + m % 7 == 6 and n % 6 + m % 6 == 5 and lead(n) + lead(m) == 1
    assert (lead(n) > 0) != (lead(m) > 0)                       # exactly one winner per pair
assert len(wins(0, 41)) == 21 == 42 // 2
# "works for any two next-door divisors, like eleven and twelve": half of each block wins
for a in range(2, 30):
    b = a - 1
    L = a * b
    assert len(wins(0, L - 1, a, b)) == L // 2, a
assert len(wins(0, 131, 12, 11)) == 66

# Traps
assert len(wins(1, 84)) == 42                                   # B: stop at 84
assert 100 // 2 == 50 and 16 // 2 == 8                          # E: half of 100 (leftover would need 8, has 3)
assert 42 * 2.5 == 105 and len(wins(1, 21)) == 6 and 42 + 6 == 48   # D: two and a half blocks
lose = lambda lo, hi: wins(lo, hi, cmp=lambda x, y: x < y)
assert [len(lose(6 * k, 6 * k + 5)) for k in range(1, 6)] == [5, 4, 3, 2, 1] and len(lose(36, 41)) == 0
assert len(lose(1, 42)) == 15 and len(lose(1, 84)) == 30
assert lose(1, 16) == [7, 8, 9, 10, 11, 14, 15, 16] and len(lose(85, 100)) == 8
assert len(lose(1, 100)) == 38                                  # A: flipped comparison
ties = [n for n in range(1, 101) if n % 7 == n % 6]
assert len(ties) == 17 and 45 + 38 + 17 == 100

# Variant: remainder by 5 > remainder by 4, from 1 to 50
v = len(wins(1, 50, 5, 4))
assert 20 == 5 * 4 and all((n + 20) % 5 == n % 5 and (n + 20) % 4 == n % 4 for n in range(100))
assert [len(wins(4 * k, 4 * k + 3, 5, 4)) for k in range(1, 5)] == [1, 2, 3, 4]
assert len(wins(1, 20, 5, 4)) == 10 and len(wins(1, 40, 5, 4)) == 20
assert wins(1, 10, 5, 4) == [4, 8, 9] and wins(41, 50, 5, 4) == [44, 48, 49]
assert v == 23 == 20 + 3

print("all checks pass: answer 45 (C); variant 23")

# brief.md figure: grid row r = n // 6, column c = n % 6 for n in 0..41; partner 41 - n is the 180-degree turn
W = set(wins(0, 41))
assert all(divmod(41 - n, 6) == (6 - n // 6, 5 - n % 6) for n in range(42))
assert {41 - n for n in W} == set(range(42)) - W                # turned green cells cover exactly the non-green cells
print("grid rotation check passes")
assert [n % 7 for n in (18, 19, 20)] == [4, 5, 6] and [n % 6 for n in (18, 19, 20)] == [0, 1, 2] and (21 % 7, 21 % 6) == (0, 3)
assert [6 * k % 7 for k in range(1, 7)] == [6, 5, 4, 3, 2, 1]
print("strip checks pass")
