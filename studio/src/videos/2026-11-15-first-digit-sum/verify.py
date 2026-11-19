"""Verify 2026-11-15-first-digit-sum (amc_practice_amc8_counting_template:c1-124).

How many four-digit numbers have a first digit equal to the sum of the other three digits?
Choices: 165, 210, 219, 220, 285; correct_index = 2 (219).
"""
from itertools import product
from math import comb

CHOICES = [165, 210, 219, 220, 285]
CORRECT_INDEX = 2

def digits(n):
    return [int(c) for c in str(n)]

# --- brute force -----------------------------------------------------------
good = [n for n in range(1000, 10000) if digits(n)[0] == sum(digits(n)[1:])]
answer = len(good)
assert answer == 219 == CHOICES[CORRECT_INDEX], answer
assert 7340 in good

# hook: only 3 start with 1, 55 start with 9
rows = {a: sum(1 for n in good if n // 1000 == a) for a in range(1, 10)}
assert rows[1] == 3 and rows[9] == 55
assert sorted(n for n in good if n // 1000 == 1) == [1001, 1010, 1100]
assert sorted(n for n in good if n // 1000 == 2) == [2002, 2011, 2020, 2101, 2110, 2200]

# --- solution 1: fix the first digit, split by the second digit -------------
for a in range(1, 10):
    by_b = [sum(1 for c in range(10) for d in range(10) if c + d == a - b) for b in range(a + 1)]
    assert by_b == list(range(a + 1, 0, -1)), (a, by_b)        # a+1, a, ..., 1
    assert rows[a] == sum(by_b) == comb(a + 2, 2)               # triangle number
assert [sum(1 for c in range(10) for d in range(10) if c + d == 7 - b) for b in range(8)] == [8, 7, 6, 5, 4, 3, 2, 1]
assert sum(range(1, 9)) == 36 == rows[7]
table = [rows[a] for a in range(1, 10)]
assert table == [3, 6, 10, 15, 21, 28, 36, 45, 55], table
running = [sum(table[:k + 1]) for k in range(9)]
assert running == [3, 9, 19, 34, 55, 83, 119, 164, 219], running
# no digit ever needs to exceed 9: the three digits sum to at most 9
assert all(max(digits(n)[1:]) <= 9 for n in good)

# --- solution 2: last three digits free, sum 1..9; stars and bars ----------
triples_le9 = sum(1 for b, c, d in product(range(10), repeat=3) if b + c + d <= 9)
assert triples_le9 == 220 == comb(12, 3) == 12 * 11 * 10 // 6
assert 12 * 11 * 10 == 1320 and 1320 // 6 == 220
# with leftover e: b+c+d+e = 9 exactly, all >= 0
assert sum(1 for b, c, d, e in product(range(10), repeat=4) if b + c + d + e == 9) == 220
# example 7340: 3+4+0 = 7, leftover 2; bars pattern *** | **** | | **
b, c, d = 3, 4, 0
assert b + c + d == 7 and 9 - (b + c + d) == 2
pattern = "*" * 3 + "|" + "*" * 4 + "|" + "|" + "*" * 2
assert len(pattern) == 12 and pattern.count("|") == 3 and pattern.count("*") == 9
assert [len(g) for g in pattern.split("|")] == [3, 4, 0, 2]
assert triples_le9 - 1 == 219   # remove 000 -> 0000

# --- traps -----------------------------------------------------------------
# 220: allowing first digit 0 adds 0000
assert sum(1 for n in range(0, 10000) if digits(n + 10000)[1] == sum(digits(n + 10000)[2:])) == 220
# 165: "two digits adding to m have m ways" (forgetting one pair, like 0+7), so row a = 0+1+...+a
trap165_rows = [sum(a - b for b in range(a + 1)) for a in range(1, 10)]
assert trap165_rows == [1, 3, 6, 10, 15, 21, 28, 36, 45]
assert sum(trap165_rows) == 165
# 210: one number missed per first digit (e.g. a a 0 0: 1100, ..., 7700, ..., 9900)
aa00 = [n for n in good if n % 100 == 0 and n // 1000 == (n // 100) % 10]
assert len(aa00) == 9 and 7700 in aa00 and answer - len(aa00) == 210
# 285: more than the 220 triples with sum <= 9 that exist at all
assert 285 > triples_le9

# --- variant: three-digit numbers, first digit = sum of the other two ------
var = [n for n in range(100, 1000) if digits(n)[0] == sum(digits(n)[1:])]
assert 734 in var
vrows = [sum(1 for n in var if n // 100 == a) for a in range(1, 10)]
assert vrows == list(range(2, 11)), vrows
assert len(var) == sum(range(2, 11)) == 54
assert sum(1 for c, d in product(range(10), repeat=2) if c + d <= 9) == 55 == comb(11, 2) == 11 * 10 // 2
assert 55 - 1 == 54

print("answer", answer, "= choice", CORRECT_INDEX, "| rows", table, "| running", running)
print("traps: 165 =", sum(trap165_rows), "210 =", answer - 9, "220 = with 0000, 285 > 220")
print("variant:", len(var))
print("all checks pass")
