"""Verify c1-823: whole numbers 1..1000 that are multiples of 10 or 12 but not of 15."""
from math import lcm
N = range(1, 1001)
mult = lambda k, R=N: [n for n in R if n % k == 0]
lst = [n for n in N if n % 10 == 0 or n % 12 == 0]
keep = [n for n in lst if n % 15]
choices = [117, 134, 150, 167, 183]
assert len(keep) == 134 == choices[1]            # correct_index 1

# Solution 1 (Venn), as spoken
assert 10 * 100 == 1000 and len(mult(10)) == 100
assert 12 * 83 == 996 and len(mult(12)) == 83
assert lcm(10, 12) == 60 and set(mult(10)) & set(mult(12)) == set(mult(60)) and mult(60)[0] == 60
assert 60 * 16 == 960 and len(mult(60)) == 16
assert 100 + 83 == 183 and 183 - 16 == 167 == len(lst)
assert lcm(10, 15) == 30 and lcm(12, 15) == 60
assert all(n % 30 == 0 for n in mult(60))
assert [n for n in lst if n % 15 == 0] == mult(30)   # the fifteens on the list are exactly the multiples of 30
assert 30 * 33 == 990 and len(mult(30)) == 33
assert 15 not in lst and 167 - 33 == 134

# Solution 2: clean each circle first
p1 = [n for n in mult(10) if n % 15]; p2 = [n for n in mult(12) if n % 15]
assert p1 == [n for n in mult(10) if n % 30] and len(p1) == 100 - 33 == 67
assert p2 == [n for n in mult(12) if n % 60] and len(p2) == 83 - 16 == 67
assert not set(p1) & set(p2) and sorted(p1 + p2) == keep and 67 + 67 == 134

# Traps, as spoken
assert len(mult(10)) + len(mult(12)) == 183 == choices[4]          # E: middle never removed
assert len(lst) == 167 == choices[3]                               # D: fifteens not kicked out (bank note)
assert 183 - 33 == 150 == choices[2] and 150 - len(mult(60)) == 134  # C: exactly the 16 multiples of 60 too many
assert len(mult(15)) == 66 and 183 - 66 == 117 == choices[0]       # A: all 66 fifteens taken from 183
assert all(n % 15 == 0 and n not in lst for n in (15, 45))
assert all(n not in lst for n in mult(15) if n % 2)                # every odd multiple of 15 is off the list

# Variant: 1..500, multiples of 14 or 20, not 35
M = range(1, 501)
vl = [n for n in M if n % 14 == 0 or n % 20 == 0]; vk = [n for n in vl if n % 35]
assert 14 * 35 == 490 and len(mult(14, M)) == 35 and 20 * 25 == 500 and len(mult(20, M)) == 25
assert lcm(14, 20) == 140 and len(mult(140, M)) == 3 and 35 + 25 - 3 == 57 == len(vl)
assert lcm(14, 35) == 70 and lcm(20, 35) == 140 and 140 % 70 == 0
assert [n for n in vl if n % 35 == 0] == mult(70, M) and len(mult(70, M)) == 7
assert 57 - 7 == 50 == len(vk) and 50 not in choices
print("all checks pass: answer 134 (B), variant 50")
