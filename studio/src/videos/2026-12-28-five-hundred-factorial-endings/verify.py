"""Verify amc_practice_amc10_number_theory_template:c1-662: different numbers of trailing zeros of n!, n = 1..500. Every spoken number too."""
from math import factorial
CHOICES = [100, 101, 120, 124, 125]; CORRECT_INDEX = 1
def tz(n): t = str(factorial(n)); return len(t) - len(t.rstrip('0'))
Z = {n: tz(n) for n in range(1, 501)}
def v5(n):
    k = 0
    while n % 5 == 0: n //= 5; k += 1
    return k
counts = {Z[n] for n in range(1, 501)}
assert len(counts) == 101 == CHOICES[CORRECT_INDEX]
# solution 1
assert (Z[5], Z[10], Z[20]) == (1, 2, 4) and v5(25) == 2 and v5(125) == 3
assert (Z[24], Z[25], Z[49], Z[50]) == (4, 6, 10, 12)
assert (Z[74], Z[75], Z[99], Z[100], Z[124], Z[125]) == (16, 18, 22, 24, 28, 31)   # skip 17, 23, then 29 and 30
for n in range(2, 501):
    assert Z[n] - Z[n-1] == v5(n)   # changes only at multiples of five, always up; k fives skip k - 1 numbers
assert all(Z[n] == 2 for n in range(10, 15))   # flat stretch shown on screen
skipped = sorted(set(range(125)) - counts)
assert skipped == [5, 11, 17, 23, 29, 30, 36, 42, 48, 54, 60, 61, 67, 73, 79, 85, 91, 92, 98, 104, 110, 116, 122, 123]
assert factorial(1) == 1 and min(counts) == 0 and max(counts) == Z[500] == 124 == 100 + 20 + 4
assert (500 // 5, 500 // 25, 500 // 125) == (100, 20, 4) and 5 ** 4 == 625 > 500
assert len(range(0, 125)) == 125 and len(skipped) == 24 == 20 + 4 and 125 - 24 == 101
# solution 2
assert len({Z[n] for n in range(5, 501, 5)}) == 100 == 500 // 5 and 100 + 1 == 101
# traps
assert all(Z[n] == 0 for n in (1, 2, 3, 4)) and len(counts - {0}) == 100 == CHOICES[0]
assert 100 + 20 == CHOICES[2] == Z[500] - 4   # the four extra fives of 125, 250, 375, 500 missed
assert Z[500] == CHOICES[3] and max(counts) + 1 == CHOICES[4]
# variant 50..300
cv = {Z[n] for n in range(50, 301)}
assert len(cv) == 51 and min(cv) == Z[50] == 12 and max(cv) == Z[300] == 74 == 60 + 12 + 2
assert 300 // 5 == 60 and 50 // 5 == 10 and 60 - 10 == 50 == len(range(55, 301, 5)) and 50 + 1 == 51
assert (300 // 25, 300 // 125) == (12, 2) and len(range(12, 75)) == 63
vs = sorted(set(range(12, 75)) - cv)
assert vs == [17, 23, 29, 30, 36, 42, 48, 54, 60, 61, 67, 73] and len(vs) == 12 and 63 - 12 == 51
assert len(range(75, 301, 25)) == 10 and list(range(125, 301, 125)) == [125, 250] and 10 + 2 == 12
print('OK: answer 101 (B), variant 51')
