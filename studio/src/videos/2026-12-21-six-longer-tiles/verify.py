# verify.py for 2026-12-21-six-longer-tiles
# Bank amc_practice_amc8_number_theory_template:c1-332
# For how many n in 1..50 is 3 the side of the largest whole-number square tile covering an n by (n+6) rectangle exactly?
from math import gcd


def largest_tile(a, b):
    # brute force: biggest whole-number side s that divides both a and b
    return max(s for s in range(1, min(a, b) + 1) if a % s == 0 and b % s == 0)


choices = [8, 9, 16, 17, 25]
correct_index = 0

good = [n for n in range(1, 51) if largest_tile(n, n + 6) == 3]
assert good == [3, 9, 15, 21, 27, 33, 39, 45], good
assert len(good) == 8 == choices[correct_index]
# no other choice matches
assert [c for c in choices if c == len(good)] == [8]

# Solution 1: the tile divides the gap 6, so it's 1, 2, 3 or 6
for n in range(1, 1000):
    t = largest_tile(n, n + 6) if n < 200 else gcd(n, n + 6)
    assert 6 % t == 0 and t in (1, 2, 3, 6)
    assert t == gcd(n, 6)
assert [d for d in range(1, 7) if 6 % d == 0] == [1, 2, 3, 6]
# tile 3 <=> 3 | n and n odd
assert good == [n for n in range(1, 51) if n % 3 == 0 and n % 2 == 1]
# odd multiples: start at 3, add 6; next one 51 is past 50
assert good == list(range(3, 50, 6)) and 45 + 6 == 51 and 51 > 50
# examples spoken
assert largest_tile(6, 12) == 6 and 12 // 6 == 2          # six by twelve: 2 tiles of side six
assert largest_tile(9, 15) == 3 and 9 % 2 and 9 % 6        # nine by fifteen: 2 and 6 don't fit nine
assert largest_tile(3, 9) == 3 and (3 // 3) * (9 // 3) == 3  # three by nine: three tiles

# Solution 2: table n = 1..12
row1 = [largest_tile(n, n + 6) for n in range(1, 7)]
row2 = [largest_tile(n, n + 6) for n in range(7, 13)]
assert row1 == [1, 2, 3, 2, 1, 6] and row2 == row1
# period 6 everywhere
assert all(gcd(n, n + 6) == gcd(n + 6, n + 12) for n in range(1, 500))
# one 3 per block of six
assert all(sum(1 for n in range(6 * k + 1, 6 * k + 7) if gcd(n, n + 6) == 3) == 1 for k in range(100))
# fifty = 8 full blocks (to 48) + 49, 50
assert 6 * 8 == 48 and 50 - 48 == 2
assert largest_tile(49, 55) == 1 and largest_tile(50, 56) == 2

# Traps
mult3 = [n for n in range(1, 51) if n % 3 == 0]
assert len(mult3) == 16 and mult3[0] == 3 and mult3[-1] == 48            # choice 16
assert largest_tile(6, 12) == 6 and largest_tile(12, 18) == 6 and largest_tile(18, 24) == 6
odds = [n for n in range(1, 51) if n % 2]
assert len(odds) == 25                                                     # choice 25
assert largest_tile(1, 7) == 1 and largest_tile(5, 11) == 1 and largest_tile(7, 13) == 1
flipped = [n for n in odds if n % 3 != 0]
assert len(flipped) == 17 == 25 - 8                                        # choice 17
assert flipped == [n for n in range(1, 51) if largest_tile(n, n + 6) == 1]  # exactly the tile-1 values
assert 8 < 50 / 6 < 9 and -(-50 // 6) == 9                                 # choice 9: 50/6 = 8 and a bit, rounded up
odd_mult3 = [n for n in range(1, 200) if n % 6 == 3]
assert odd_mult3[8] == 51 and 51 > 50                                      # ninth odd multiple of 3 is 51

# Variant: n by (n+10), n from 1 to 70, largest tile exactly 5
v = [n for n in range(1, 71) if largest_tile(n, n + 10) == 5]
assert v == [5, 15, 25, 35, 45, 55, 65] and len(v) == 7
assert [d for d in range(1, 11) if 10 % d == 0] == [1, 2, 5, 10]
assert v == [n for n in range(1, 71) if n % 5 == 0 and n % 2 == 1]
assert 70 % 2 == 0 and largest_tile(70, 80) == 10                          # seventy is even: tile 10
assert largest_tile(15, 25) == 5 and 15 % 10 != 0                           # fifteen by twenty-five: five fits, ten doesn't

# Off-scale figure check (pre-pause rectangle drawn 380 x 560 px; no numeric labels, only n and n+6)
w, h = 380, 560
assert abs(h / w - (9 + 6) / 9) > 0.05 and abs(h / w - (3 + 6) / 3) > 0.05  # not to scale with any answer rectangle 3x9/9x15
print("all checks pass: answer 8 (index 0), variant 7")
