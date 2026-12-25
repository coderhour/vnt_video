"""Verify amc_practice_amc8_number_theory_template:c1-626: different numbers of trailing zeros of n!, n = 1..100. Every spoken number too."""
from math import factorial
CHOICES = [20, 21, 24, 25, 100]; CORRECT_INDEX = 1
def tz(n): t = str(factorial(n)); return len(t) - len(t.rstrip('0'))
Z = {n: tz(n) for n in range(1, 151)}
def v5(n):
    k = 0
    while n % 5 == 0: n //= 5; k += 1
    return k
counts = {Z[n] for n in range(1, 101)}
assert len(counts) == 21 == CHOICES[CORRECT_INDEX]
# solution 1
assert (Z[5], Z[10], Z[20]) == (1, 2, 4) and v5(25) == 2
assert (Z[24], Z[25], Z[49], Z[50]) == (4, 6, 10, 12)
for n in range(2, 151):
    assert Z[n] - Z[n-1] == v5(n)                       # changes only at multiples of five, always up
assert sorted(set(range(25)) - counts) == [5, 11, 17, 23]
assert (Z[74], Z[75], Z[99], Z[100]) == (16, 18, 22, 24)
assert factorial(1) == 1 and min(counts) == 0 and max(counts) == 24 == 20 + 4
assert 100 // 5 == 20 and 100 // 25 == 4 and len(range(0, 25)) == 25 and 25 - 4 == 21
assert all(Z[n] - Z[n-1] == 1 for n in range(5, 101, 5) if n % 25) and all(Z[n] - Z[n-1] == 2 for n in range(25, 101, 25))   # all the other changes add one
# solution 2
assert len({Z[n] for n in range(5, 101, 5)}) == 20 and 20 + 1 == 21
# traps
assert all(Z[n] == 0 for n in (1, 2, 3, 4)) and len(counts - {0}) == 20 == CHOICES[0]
assert Z[100] == 24 == CHOICES[2] and CHOICES[3] == 25 and len(range(1, 101)) == 100 == CHOICES[4]
assert [n for n in Z if Z[n] == 1] == [5, 6, 7, 8, 9]
# variant 1..150
cv = {Z[n] for n in range(1, 151)}
assert len(cv) == 31 == 150 // 5 + 1 and Z[150] == 37 == 30 + 6 + 1 and v5(125) == 3
skipped = sorted(set(range(38)) - cv); assert skipped == [5, 11, 17, 23, 29, 30, 36] and (Z[124], Z[125]) == (28, 31)
assert len([m for m in range(25, 151, 25) if m != 125]) == 5 and 2 + 5 == 7 and 38 - 7 == 31
print('OK: answer 21 (B), variant 31')
assert all(Z[n] == 2 for n in range(10, 15))   # flat stretch shown on screen
plus_one = sorted(Z[m] for m in range(5, 101, 5) if Z[m] - Z[m-1] == 1)   # the "+1" tags
assert plus_one == [1, 2, 3, 4, 7, 8, 9, 10, 13, 14, 15, 16, 19, 20, 21, 22]
print("ok")
