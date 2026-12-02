"""Verify amc_practice_amc10_mixed_template:c4-115 (answer B = 112) and the variant (22)."""
from itertools import product

def S(m):
    return sum(map(int, str(m)))

# --- main question: brute force -------------------------------------------
good = [n for n in range(1, 10000) if S(n) % 8 == 0 and S(n + 1) % 8 == 0]
assert len(good) == 112
choices = [11, 112, 124, 156, 1248]
assert choices.index(len(good)) == 1  # correct_index = 1

# carry rule: n ends in exactly j nines -> S(n+1) = S(n) + 1 - 9j
for n in range(1, 10000):
    j = len(str(n)) - len(str(n).rstrip('9'))
    assert S(n + 1) == S(n) + 1 - 9 * j
# changes for j = 0..4: +1, -8, -17, -26, -35; only j = 1 is a multiple of 8
assert [1 - 9 * j for j in range(5)] == [1, -8, -17, -26, -35]
assert [j for j in range(5) if (1 - 9 * j) % 8 == 0] == [1]
# every good n ends in exactly one 9
assert all(n % 10 == 9 and (n // 10) % 10 != 9 for n in good)

# examples used on screen
assert (S(23), S(24)) == (5, 6)
assert (S(39), S(40)) == (12, 4)
assert (S(99), S(100)) == (18, 1)
assert (S(999), S(1000)) == (27, 1)
assert (S(9999), S(10000)) == (36, 1)
assert (S(699), S(700)) == (24, 7)
assert (S(2679), S(2680)) == (24, 16) and 2679 in good  # thumbnail example

# n = abc9 (leading zeros), c in 0..8, a+b+c in {7,15,23}; max 9+9+8 = 26
def pairs(t):  # ways two digits 0..9 add to t
    return sum(1 for a, b in product(range(10), repeat=2) if a + b == t)
for t in range(19):
    assert pairs(t) == (t + 1 if t <= 9 else 19 - t)
assert pairs(7) == 8 and pairs(15) == 4

# Solution 1: sum by sum, c from 0..8
s7 = [pairs(7 - c) for c in range(0, 8)]
assert s7 == [8, 7, 6, 5, 4, 3, 2, 1] and sum(s7) == 36
s15 = [pairs(15 - c) for c in range(0, 9)]
assert s15 == [4, 5, 6, 7, 8, 9, 10, 9, 8] and sum(s15) == 66
s23 = [pairs(23 - c) for c in range(5, 9)]
assert s23 == [1, 2, 3, 4] and sum(s23) == 10
assert all(pairs(23 - c) == 0 for c in range(0, 5))
assert 36 + 66 + 10 == 112

# Solution 2: fix a, b (100 ways); exactly one c in 0..8 works, two when c may be 0 or 8
total = 0
for a, b in product(range(10), repeat=2):
    ok = [c for c in range(9) if (a + b + c + 9) % 8 == 0]
    assert len(ok) == (2 if (a + b) % 8 == 7 else 1)
    total += len(ok)
assert total == 112
bonus = sum(1 for a, b in product(range(10), repeat=2) if a + b in (7, 15))
assert bonus == 12 and 100 + bonus == 112

# --- traps -----------------------------------------------------------------
# E: only S(n) divisible by 8
assert sum(1 for n in range(1, 10000) if S(n) % 8 == 0) == 1248
# D: one eighth of 1248
assert 1248 // 8 == 156 and 1248 % 8 == 0
# C: allow tens digit 9 (n = abc9 with c = 0..9, digit sum multiple of 8)
loose = [n for n in range(1, 10000) if n % 10 == 9 and S(n) % 8 == 0]
assert len(loose) == 124 and len(loose) - len(good) == 12
extra = [n for n in loose if n not in good]
assert all(n % 100 == 99 for n in extra) and 699 in extra
assert sorted({S(n + 1) - S(n) for n in extra}) == [-26, -17]  # 5999 drops 26, the rest 17
assert [n for n in extra if n % 1000 == 999] == [5999]
# A: only n below 1000
assert sum(1 for n in good if n < 1000) == 11

# --- variant: n < 1000, both divisible by 4 -> 22 ----------------------------
var = [n for n in range(1, 1000) if S(n) % 4 == 0 and S(n + 1) % 4 == 0]
assert len(var) == 22
assert [j for j in range(4) if (1 - 9 * j) % 4 == 0] == [1]
assert all(n % 10 == 9 and (n // 10) % 10 != 9 for n in var)
vt = 0
for b in range(10):
    ok = [c for c in range(9) if (b + c + 1) % 4 == 0]
    assert len(ok) == (3 if b in (3, 7) else 2)
    vt += len(ok)
assert vt == 22
print("all checks pass: answer 112 (B), variant 22")
