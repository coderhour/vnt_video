"""Verify 2026-11-18-multiples-9-increasing (amc_practice_amc8_number_theory_template:c1-055).
How many four-digit multiples of 9 have digits that increase from left to right, like 1357?
Choices: 3, 11, 12, 14, 15; correct_index 3 -> 14."""
from itertools import combinations as C

CHOICES = [3, 11, 12, 14, 15]
CORRECT_INDEX = 3

def rising(n):
    s = str(n)
    return all(a < b for a, b in zip(s, s[1:]))

def falling(n):
    s = str(n)
    return all(a > b for a, b in zip(s, s[1:]))

# Brute force over all four-digit numbers
ans = [n for n in range(1000, 10000) if n % 9 == 0 and rising(n)]
assert len(ans) == 14 == CHOICES[CORRECT_INDEX], len(ans)
assert rising(1357) and 1357 % 9 != 0  # example in the prompt is not itself an answer

# Asked: no zero (it would have to lead), no repeats
assert all('0' not in str(n) for n in ans)
# Solution 1: each set -> one number
sets = [tuple(sorted(int(c) for c in str(n))) for n in ans]
assert len(set(sets)) == len(sets) == 14
assert sorted([6, 9, 2, 1]) == [1, 2, 6, 9] and 1269 in ans
assert 1 + 2 + 3 + 4 == 10 and 6 + 7 + 8 + 9 == 30
assert [m for m in range(10, 31) if m % 9 == 0] == [18, 27]

s18 = [c for c in C(range(1, 10), 4) if sum(c) == 18]
s27 = [c for c in C(range(1, 10), 4) if sum(c) == 27]
assert len(s18) == 11 and len(s27) == 3
by_max = {m: sorted(c[:3] for c in s18 if c[3] == m) for m in range(4, 10)}
assert by_max[9] == [(1, 2, 6), (1, 3, 5), (2, 3, 4)]                 # others add to 9
assert by_max[8] == [(1, 2, 7), (1, 3, 6), (1, 4, 5), (2, 3, 5)]      # others add to 10
assert by_max[7] == [(1, 4, 6), (2, 3, 6), (2, 4, 5)]                 # others add to 11
assert by_max[6] == [(3, 4, 5)]                                       # others add to 12
assert by_max[5] == [] and 5 + 4 + 3 + 2 == 14
assert 3 + 4 + 3 + 1 == 11
# sum 27: must contain 9
assert 8 + 7 + 6 + 5 == 26
assert all(9 in c for c in s27)
assert sorted(c[:3] for c in s27) == [(3, 7, 8), (4, 6, 8), (5, 6, 7)]  # others add to 18
assert 11 + 3 == 14

# Solution 2: staircase. Extras over 1234 are non-decreasing, each <= 5.
def splits(total, parts, cap):
    """non-decreasing tuples of length `parts`, entries 0..cap, summing to total"""
    out = []
    def rec(pre, lo):
        if len(pre) == parts:
            if sum(pre) == total:
                out.append(tuple(pre))
            return
        for v in range(lo, cap + 1):
            if sum(pre) + v * (parts - len(pre)) <= total:
                rec(pre + [v], v)
    rec([], 0)
    return out
assert 4 + 5 == 9 and 18 - 10 == 8
ext8 = splits(8, 4, 5)
assert len(ext8) == 11
from_ext = sorted(tuple(i + 1 + e for i, e in enumerate(x)) for x in ext8)
assert from_ext == sorted(s18)
spoken = [(5, 3), (4, 4), (5, 2, 1), (4, 3, 1), (4, 2, 2), (3, 3, 2),
          (5, 1, 1, 1), (4, 2, 1, 1), (3, 3, 1, 1), (3, 2, 2, 1), (2, 2, 2, 2)]
assert sorted(tuple(sorted(p, reverse=True)) for p in spoken) == sorted(
    tuple(sorted([v for v in x if v], reverse=True)) for x in ext8)
# example: 4,2,2 -> extras (0,2,2,4) -> 1458
assert tuple(i + 1 + e for i, e in enumerate((0, 2, 2, 4))) == (1, 4, 5, 8) and 1458 in ans
# forbidden splits (a part over 5): 8 ; 7+1 ; 6+2 ; 6+1+1  -> 15 - 4 = 11
assert len(splits(8, 4, 8)) == 15
# sum 27: down from 6789 (sum 30) by 3, taking more from the left
assert 30 - 27 == 3
def down(t):
    d = [6, 7, 8, 9]
    for i, v in enumerate(t):
        d[i] -= v
    return tuple(d)
assert sorted([down((3,)), down((2, 1)), down((1, 1, 1))]) == sorted(s27)
assert down((3,)) == (3, 7, 8, 9) and down((2, 1)) == (4, 6, 8, 9) and down((1, 1, 1)) == (5, 6, 7, 9)

# Traps
assert len(s27) == 3 == CHOICES[0]                    # A: only sum 27
assert len(s18) == 11 == CHOICES[1]                   # B: only sum 18
assert 11 + 1 == CHOICES[2] and (3, 7, 8, 9) in s27   # C: found only 3789 for 27
assert 5 + 5 + 8 + 9 == 27 and not rising(5589)       # E: let in 5589 (repeat)
wrong27 = s27 + [(5, 5, 8, 9)]
assert len(s18) + len(wrong27) == 11 + 4 == CHOICES[4]

# Solution 2 for 27: three ways to split 3
assert len(splits(3, 4, 3)) == 3

# Variant: falling digits (zero may end the number), like 9640
assert falling(9640)
var = [n for n in range(1000, 10000) if n % 9 == 0 and falling(n)]
assert len(var) == 24
assert 0 + 1 + 2 + 3 == 6 and [m for m in range(6, 31) if m % 9 == 0] == [9, 18, 27]
z9 = [c for c in C(range(1, 10), 3) if sum(c) == 9]
z18 = [c for c in C(range(1, 10), 3) if sum(c) == 18]
assert z9 == [(1, 2, 6), (1, 3, 5), (2, 3, 4)]
assert z18 == [(1, 8, 9), (2, 7, 9), (3, 6, 9), (3, 7, 8), (4, 5, 9), (4, 6, 8), (5, 6, 7)]
assert 9 + 8 + 7 == 24
no_zero = [n for n in var if '0' not in str(n)]
assert len(no_zero) == 14
assert 14 + 3 + 7 == 24

# Hook + recap: four digits vs five digits -> a tie, by leftovers (1..9 add to 45)
assert sum(range(1, 10)) == 45
five = [c for c in C(range(1, 10), 5) if sum(c) % 9 == 0]
assert sorted(tuple(sorted(set(range(1, 10)) - set(c))) for c in five) == sorted(s18 + s27)
assert len([n for n in range(10000, 100000) if n % 9 == 0 and rising(n)]) == 14

print("answer", len(ans), ans)
print("variant", len(var))
print("all checks passed")
