"""Verification for amc_practice_amc10_number_theory_template:c1-745.
For how many three-digit N is S(2N) = S(N)?  Bank answer: choice index 3 = 80.
"""
from math import comb
from itertools import permutations

def S(n):
    return sum(map(int, str(n)))

def big(n):  # digits 5 or more = carries when doubling
    return sum(int(d) >= 5 for d in str(n))

three = range(100, 1000)

# 1. Brute force
ans = [n for n in three if S(2 * n) == S(n)]
assert len(ans) == 80
choices = [35, 45, 70, 80, 100]
assert choices.index(len(ans)) == 3  # correct_index

# 2. The carry rule: S(2N) = 2 S(N) - 9 c, c = number of digits >= 5
for n in range(0, 100000):
    assert S(2 * n) == 2 * S(n) - 9 * big(n)

# Hook examples (which is bigger / guess first)
assert S(2 * 234) == 2 * S(234) == 18   # 468: all small digits, sum doubles 9 -> 18
assert S(345) == 12 and S(2 * 345) == 15  # 690: one carry, 24 - 9 = 15
assert S(2 * 27) == S(27) == 9            # 54
assert S(2 * 72) == S(72) == 9            # 144

# Solution 1: S(N) = 9c
by_c = {c: [n for n in three if S(n) == 9 * c and big(n) == c] for c in (1, 2, 3)}
assert [len(by_c[c]) for c in (1, 2, 3)] == [35, 44, 1]
assert by_c[3] == [999]
assert set(ans) == set(by_c[1]) | set(by_c[2]) | set(by_c[3])
# digit sum 9: 45 numbers (9+8+...+1), 10 of them all-small (digits 0..4)
sum9 = [n for n in three if S(n) == 9]
assert len(sum9) == 45 == sum(range(1, 10))
small9 = [n for n in sum9 if big(n) == 0]
assert len(small9) == 10
assert all(big(n) == 1 for n in sum9 if n not in small9)  # 5+5 = 10 > 9: never two big
# per first digit a: 10 - a numbers
assert [sum(1 for n in sum9 if n // 100 == a) for a in range(1, 10)] == list(range(9, 0, -1))
# digit sum 18: 54 numbers (2+3+...+10), 10 all-big, none with one big (9+4+4 = 17)
sum18 = [n for n in three if S(n) == 18]
assert len(sum18) == 54 == sum(range(2, 11))
assert [sum(1 for n in sum18 if n // 100 == a) for a in range(1, 10)] == list(range(2, 11))
big18 = [n for n in sum18 if big(n) == 3]
assert len(big18) == 10 == comb(5, 2)   # (x-5)+(y-5)+(z-5) = 3
assert not [n for n in sum18 if big(n) <= 1]
assert 45 - 10 == 35 and 54 - 10 == 44 and 35 + 44 + 1 == 80
assert 999 in ans and S(1998) == 27

# Solution 2: N and S(N) leave the same remainder mod 9 -> N = 2N mod 9 -> 9 | N
assert all(n % 9 == 0 for n in ans)
mult9 = [n for n in three if n % 9 == 0]
assert len(mult9) == 100 and mult9[0] == 108 and mult9[-1] == 999   # 12*9 .. 111*9
misfits = [n for n in mult9 if S(2 * n) != S(n)]
assert sorted(misfits) == sorted(small9 + big18)
assert len(misfits) == 20 and 100 - 20 == 80
assert S(333) == 9 and S(666) == 18      # small misfit: sum doubles
assert S(666) == 18 and S(1332) == 9     # big misfit: 36 - 27 = 9
# multiples of 9 have S in {9, 18, 27}
assert {S(n) for n in mult9} == {9, 18, 27}

# "Every other multiple of nine has just the right number of big digits"
assert all(S(n) == 9 * big(n) for n in mult9 if n not in misfits)
# Said on screen: the example, the orders lists, the reach of small digits
assert S(135) == S(270) == 9 and 2 * 135 == 270
nums = lambda *t: {int("".join(p)) for d in t for p in permutations(str(d))}
assert set(small9) == nums(441, 432, 333) and [len(nums(x)) for x in (441, 432, 333)] == [3, 6, 1]
assert set(big18) == nums(558, 567, 666) and [len(nums(x)) for x in (558, 567, 666)] == [3, 6, 1]
assert max(S(n) for n in three if big(n) == 0) == 12
assert max(S(n) for n in three if big(n) == 1) == 17
assert min(S(n) for n in three if big(n) == 2) == 10

# Wrong choices
assert len(by_c[1]) == choices[0]                  # A 35: stopped after the one-big-digit case
assert len(sum9) == 35 + 10 == choices[1]          # B 45: all of digit sum 9, all-small ones kept
assert 35 + 35 == choices[2]                       # C 70: 35 guessed again for two big digits, 999 forgotten
assert len(mult9) == 80 + 20 == choices[4]         # E 100: every multiple of 9, misfits kept

# Variant: three-digit N with S(2N) = S(N) - 9  ->  2S - 9c = S - 9  ->  S = 9(c - 1)
var = [n for n in three if S(2 * n) == S(n) - 9]
assert len(var) == 10 and sorted(var) == sorted(big18)
assert all(S(n) == 9 * (big(n) - 1) for n in var)
assert 666 in var and 2 * 666 == 1332
print("ALL CHECKS PASS: answer 80 (D), variant 10")
