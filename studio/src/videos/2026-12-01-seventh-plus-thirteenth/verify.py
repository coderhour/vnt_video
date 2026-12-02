"""Verify every number in 2026-12-01-seventh-plus-thirteenth (bank amc_practice_amc8_arithmetic_template:c1-153)."""
from fractions import Fraction as F


def digits(fr, n):
    """First n digits after the decimal point of a fraction in [0, 1), exact long division."""
    num, den = fr.numerator, fr.denominator
    out, r = [], num % den
    for _ in range(n):
        r *= 10
        out.append(r // den)
        r %= den
    return out


choices = [1, 16, 17, 18, 33]
correct_index = 2

s = F(1, 7) + F(1, 13)
d = digits(s, 100)
ans = d.count(9)
assert ans == 17 == choices[correct_index], ans

# hook: one seventh has no nines (check far out), the sum does
assert 9 not in digits(F(1, 7), 10000)
assert 9 in d

# Solution 1: the blocks
assert digits(F(1, 7), 6) == [1, 4, 2, 8, 5, 7]
assert digits(F(1, 13), 6) == [0, 7, 6, 9, 2, 3]
assert digits(F(1, 7), 600) == [1, 4, 2, 8, 5, 7] * 100
assert digits(F(1, 13), 600) == [0, 7, 6, 9, 2, 3] * 100
assert 142857 + 76923 == 219780 < 1_000_000          # no carry out of a block
assert d == ([2, 1, 9, 7, 8, 0] * 17)[:100]
assert [2, 1, 9, 7, 8, 0].count(9) == 1                 # one nine per block
assert 6 * 16 == 96 and 100 - 96 == 4                   # 16 full blocks, 4 left over
assert d[96:] == [2, 1, 9, 7]                           # leftover digits
assert 16 + 1 == 17

# Solution 2: one fraction, long division, nine positions
assert 7 * 13 == 91
assert F(13, 91) + F(7, 91) == F(20, 91) == s
rems, r, ds = [], 20, []
for _ in range(6):
    r *= 10
    ds.append(r // 91)
    r %= 91
    rems.append(r)
assert ds == [2, 1, 9, 7, 8, 0] and rems[-1] == 20, (ds, rems)
pos = [i + 1 for i, x in enumerate(d) if x == 9]
assert pos == list(range(3, 100, 6)) and pos[0] == 3 and pos[1] == 9 and pos[2] == 15 and pos[-1] == 99
assert 99 - 3 == 96 == 16 * 6 and 16 + 1 == 17

# Traps (as spoken)
assert [2, 1, 9, 7, 8, 0].count(9) == 1 == choices[0]  # one block only
assert 16 == choices[1]                                 # full blocks, leftover forgotten
assert 17 * 6 == 102 > 100                              # 17 blocks need 102 digits
assert 17 + 1 == 18 == choices[3]                       # rounded up to 17 blocks + leftover nine
assert 100 // 3 == 33 == choices[4] and 100 % 3 == 1    # "a nine every three digits"
assert digits(F(1, 13), 100).count(9) == 17             # 1/13 alone: 17 nines too (luck)

# Variant: first 40 digits of 1/7 + 1/11, how many are 3?
v = digits(F(1, 7) + F(1, 11), 40)
assert digits(F(1, 11), 6) == [0, 9, 0, 9, 0, 9]
assert 142857 + 90909 == 233766 < 1_000_000
assert v == ([2, 3, 3, 7, 6, 6] * 7)[:40]
assert [2, 3, 3, 7, 6, 6].count(3) == 2
assert 6 * 6 == 36 and 6 * 2 == 12 and v[36:] == [2, 3, 3, 7]
assert v.count(3) == 14 == 12 + 2
assert v.count(3) not in (17,)

print("all checks pass: answer 17 (choice C), variant 14")
