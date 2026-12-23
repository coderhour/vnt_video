"""verify.py for amc_practice_amc8_mixed_template:c1-292 (digits 1-6 once each, divisible by 12)."""
from itertools import permutations
from math import gcd, factorial

choices = [96, 120, 144, 192, 360]
correct_index = 3

def shuffles(digits):
    return [int(''.join(p)) for p in permutations(digits)]

P = shuffles('123456')
assert len(P) == 720

# Brute force answer
ans = sum(n % 12 == 0 for n in P)
assert ans == 192 and choices[correct_index] == ans, ans

# Split 12 = 4 x 3, coprime ("share no factor but one")
assert 4 * 3 == 12 and gcd(4, 3) == 1
assert all((n % 12 == 0) == (n % 4 == 0 and n % 3 == 0) for n in range(1, 10**4))
# 2 x 6 = 12 but 2 and 6 share a factor; e.g. 18 passes 2 and 6, not 12 (only used as caution)
assert gcd(2, 6) == 2 and 18 % 2 == 0 and 18 % 6 == 0 and 18 % 12 != 0

# Test for 3: digit sum 21 = 3 x 7, same for every shuffle
assert sum(range(1, 7)) == 21 == 3 * 7
assert all(sum(map(int, str(n))) == 21 for n in P)
assert all(n % 3 == 0 for n in P)

# Test for 4: last two digits; 100 = 4 x 25
assert 100 == 4 * 25
assert all((n % 4 == 0) == ((n % 100) % 4 == 0) for n in range(1, 10**4))

# List of two-digit multiples of 4 from 12 to 64 (14 of them)
mult4 = list(range(12, 65, 4))
assert mult4 == [12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64]
bad_digit = [m for m in mult4 if set(str(m)) & set('07890')]
assert bad_digit == [20, 28, 40, 48, 60], bad_digit  # contain 0, 7, 8 or 9
endings = [m for m in mult4 if m not in bad_digit and m != 44]
assert endings == [12, 16, 24, 32, 36, 52, 56, 64] and len(endings) == 8
# endings straight from the definition
endings2 = sorted({int(a + b) for a, b in permutations('123456', 2) if int(a + b) % 4 == 0})
assert endings2 == endings

# Fronts: 4 x 3 x 2 x 1 = 24 for each ending; 8 x 24 = 192
assert 4 * 3 * 2 * 1 == 24 == factorial(4)
for e in endings:
    assert sum(n % 100 == e for n in P) == 24
assert 8 * 24 == 192

# Solution 2: each ten = 8 + 2 -> 10t + u leaves (2t + u) mod 4
assert 10 == 8 + 2 and 8 % 4 == 0
for t in range(1, 10):
    assert (10 * t) % 4 == (2 if t % 2 else 0)  # odd tens digit leaves two over, even leaves nothing
assert 30 == 3 * 8 + 6 and 6 == 4 + 2  # 'three tens leave six over, and six is four plus two'
assert all((10 * t) % 4 == 2 for t in (1, 3, 5, 7, 9))  # odd tens digit always leaves two
assert all((2 + u) % 4 == 0 for u in (2, 6))  # 'make up two more': 2+2=4, 2+6=8
odd_t = [10 * t + u for t in (1, 3, 5) for u in (2, 6)]
assert sorted(odd_t) == [12, 16, 32, 36, 52, 56] and len(odd_t) == 3 * 2 == 6
even_t = [10 * t + 4 for t in (2, 6)]  # tens digit 4 would need 44: repeat
assert even_t == [24, 64] and len(even_t) == 2
assert [u for u in range(1, 7) if u % 4 == 2] == [2, 6]
assert [u for u in range(1, 7) if u % 4 == 0] == [4]
assert sorted(odd_t + even_t) == endings and 6 + 2 == 8

# Traps (all worded "what you'd get if ...")
# E 360: only checked even (tests 2 and 3, i.e. 6)
assert sum(n % 2 == 0 for n in P) == 360 == 720 // 2
assert sum(n % 6 == 0 for n in P) == 360 and 2 * 3 == 6
# B 120: wanted the last digit to be 4: 5 x 4 x 3 x 2 x 1 = 120
assert sum(n % 10 == 4 for n in P) == 120 == factorial(5) == 5 * 4 * 3 * 2 * 1
assert 14 % 10 == 4 and 14 % 4 != 0   # fourteen ends in four, not a multiple of four
assert 16 % 10 == 6 and 16 % 4 == 0   # sixteen ends in six, is a multiple of four
# C 144: missed 24 and 64 (the even-tens endings)
assert len([e for e in endings if e not in (24, 64)]) == 6 and 6 * 24 == 144
assert sum(n % 12 == 0 and n % 100 not in (24, 64) for n in P) == 144
# A 96: four endings' worth
assert 4 * 24 == 96 and 96 * 2 == 192

# Variant: digits 1,2,3,4,6,8 once each, divisible by 12 -> 240
V = shuffles('123468')
vans = sum(n % 12 == 0 for n in V)
assert vans == 240, vans
assert 1 + 2 + 3 + 4 + 6 + 8 == 24 == 3 * 8
v_odd = [10 * t + u for t in (1, 3) for u in (2, 6)]
assert sorted(v_odd) == [12, 16, 32, 36] and len(v_odd) == 4
v_even_all = [10 * t + u for t in (2, 4, 6, 8) for u in (4, 8)]
assert len(v_even_all) == 8 and 44 in v_even_all and 88 in v_even_all
v_even = [e for e in v_even_all if e not in (44, 88)]
assert sorted(v_even) == [24, 28, 48, 64, 68, 84] and len(v_even) == 6
assert [u for u in (1, 2, 3, 4, 6, 8) if u % 4 == 0] == [4, 8]
v_end = sorted({int(a + b) for a, b in permutations('123468', 2) if int(a + b) % 4 == 0})
assert v_end == sorted(v_odd + v_even) and len(v_end) == 10 == 6 + 4
assert 10 * 24 == 240
assert vans not in choices
# the variant answer is never spoken/shown before its pause
print('all checks pass: answer', ans, '(choice D), variant', vans)
