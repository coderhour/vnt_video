"""Verify c2-887: positive whole numbers < 1000 that are multiples of 6 or 10 (or both) but not of 15."""
N = range(1, 1000)
lst = [n for n in N if (n % 6 == 0 or n % 10 == 0)]
keep = [n for n in lst if n % 15 != 0]
choices = [166, 199, 202, 232, 265]
correct_index = 1
assert len(keep) == 199 == choices[correct_index]

# Solution 1 (Venn) numbers as spoken
six = [n for n in N if n % 6 == 0]; ten = [n for n in N if n % 10 == 0]; thirty = [n for n in N if n % 30 == 0]
assert 6 * 166 == 996 and len(six) == 166
assert 10 * 99 == 990 and len(ten) == 99
assert 30 * 33 == 990 and len(thirty) == 33
assert set(six) & set(ten) == set(thirty)          # both circles = multiples of 30 (lcm 6,10 = 30)
assert 166 + 99 == 265 and 265 - 33 == 232 == len(lst)
fifteens_on_list = [n for n in lst if n % 15 == 0]
assert fifteens_on_list == thirty                  # the fifteens on the list are exactly the multiples of 30
assert 15 not in lst                               # 15 itself is not on the list
assert 232 - 33 == 199 and 200 - 199 == 1          # "just under two hundred, by one"

# Solution 2 (two separate piles)
pile1 = [n for n in six if n % 30]; pile2 = [n for n in ten if n % 30]
assert len(pile1) == 166 - 33 == 133 and len(pile2) == 99 - 33 == 66
assert not set(pile1) & set(pile2)
assert all(n % 15 for n in pile1 + pile2)
assert sorted(pile1 + pile2) == keep and 133 + 66 == 199

# Traps as spoken
assert len(lst) == 232                              # forgot to kick out fifteens
assert len(six) + len(ten) == 265                   # never removed the middle
assert len(six) == 166                              # only the sixes
fif = [n for n in N if n % 15 == 0]
assert len(fif) == 66 and 232 - 66 == 166           # took all 66 fifteens away from 232
assert 15 in fif and 45 in fif and 15 not in lst and 45 not in lst  # odd fifteens never on the list
# no +/- combo of the counts alone gives 202 (its story is 232 - 30, the number thirty)
import itertools
vals = [166, 99, 33, 66, 199]
for r in (2, 3, 4):
    for combo in itertools.combinations(vals, r):
        for signs in itertools.product((1, -1), repeat=r):
            assert sum(s * v for s, v in zip(signs, combo)) != 202

assert 232 - 30 == 202                              # 202: took away the number 30 instead of 33 multiples of 30
assert len(keep) < 200 and 200 - len(keep) == 1     # 'just under two hundred, by one' (after the reveal)

# Variant: < 300, multiples of 6 or 14, not 21
M = range(1, 300)
vl = [n for n in M if n % 6 == 0 or n % 14 == 0]
vk = [n for n in vl if n % 21]
assert len([n for n in M if n % 6 == 0]) == 49 and len([n for n in M if n % 14 == 0]) == 21
assert len([n for n in M if n % 42 == 0]) == 7 and 49 + 21 - 7 == 63 == len(vl)
assert [n for n in vl if n % 21 == 0] == [n for n in M if n % 42 == 0]
assert 63 - 7 == 56 == len(vk)
assert 56 not in choices
# variant: 21 with 6 -> 42, 21 with 14 -> 42
from math import lcm
assert lcm(21, 6) == 42 and lcm(21, 14) == 42 and lcm(6, 14) == 42

print("all checks pass: answer 199 (choice B), variant 56")
