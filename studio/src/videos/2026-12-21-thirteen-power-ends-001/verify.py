"""Checks for 2026-12-21-thirteen-power-ends-001 (amc_practice_amc10_number_theory_template:c4-016).
Smallest n > 0 with 13^n leaving remainder 1 when divided by 1000. Choices 20, 25, 50, 100, 200; correct_index 3 (100)."""
from math import gcd

def lcm(a, b): return a * b // gcd(a, b)
def order(a, m): return next(n for n in range(1, 10 * m) if pow(a, n, m) == 1)

choices = [20, 25, 50, 100, 200]
ans = order(13, 1000)
assert ans == 100 and choices.index(ans) == 3

# hook: 13^20 ends in 801 (last two digits already 01)
assert pow(13, 20, 1000) == 801

# Solution 1, stage 1: last digits loop 3, 9, 7, 1
assert [pow(13, k, 10) for k in range(1, 5)] == [3, 9, 7, 1]
assert all((pow(13, n, 10) == 1) == (n % 4 == 0) for n in range(1, 401))
# stage 2: 13^4 = 28561; x*61 = 60x + x, x ending in 1 -> 60x ends in 60, so +60 on the last two digits
assert 13**4 == 28561
assert all((10*m + 1) * 60 % 100 == 60 for m in range(100))
two = [pow(13, 4*j, 100) for j in range(1, 6)]
assert two == [61, 21, 81, 41, 1]
assert all(two[j] == (61 + 60*j) % 100 for j in range(5))
assert all((pow(13, n, 100) == 1) == (n % 20 == 0) for n in range(1, 401))
assert order(13, 100) == 20
# stage 3: jumps of four powers with three digits: x561 products
three = [pow(13, 4*j, 1000) for j in range(1, 6)]
assert three == [561, 721, 481, 841, 801]
for a, b in zip(three, three[1:]):
    assert a * 561 % 1000 == b
assert 561*561 == 314721 and 721*561 == 404481 and 481*561 == 269841 and 841*561 == 471801
# x*801 = 800x + x, x ending in 1 -> 800x ends in 800, so +800 on the last three digits
assert all((10*m + 1) * 800 % 1000 == 800 for m in range(1000))
jumps = [pow(13, 20*j, 1000) for j in range(1, 6)]
assert jumps == [801, 601, 401, 201, 1]
assert all(jumps[j] == (801 + 800*j) % 1000 for j in range(5))

# Solution 2: 1000 = 8 * 125, coprime
assert 8 * 125 == 1000 and gcd(8, 125) == 1
assert all(((pow(13, n) - 1) % 1000 == 0) == ((pow(13, n) - 1) % 8 == 0 and (pow(13, n) - 1) % 125 == 0) for n in range(1, 300))
assert 13 % 8 == 5 and 25 % 8 == 1 and 169 % 8 == 1
assert order(13, 8) == 2
assert all((pow(13, n, 8) == 1) == (n % 2 == 0) for n in range(1, 300))
# mod 5: 3, 4, 2, 1
assert [pow(13, k, 5) for k in range(1, 5)] == [3, 4, 2, 1] and order(13, 5) == 4
# mod 25: 13^4 leaves 11; +10 per jump: 11, 21, 6, 16, 1
assert 28561 % 25 == 11
m25 = [pow(13, 4*j, 25) for j in range(1, 6)]
assert m25 == [11, 21, 6, 16, 1] and 31 - 25 == 6
assert all(m25[j] == (11 + 10*j) % 25 for j in range(5))
assert all((5*t + 1) * 10 % 25 == 10 for t in range(25))   # why +10 works: x leaves 1 by 5
assert order(13, 25) == 20
# mod 125: 13^20 ends in 801 -> leaves 51; +50 per jump: 51, 101, 26, 76, 1
assert 801 % 125 == 51 and pow(13, 20, 125) == 51
m125 = [pow(13, 20*j, 125) for j in range(1, 6)]
assert m125 == [51, 101, 26, 76, 1] and 151 - 125 == 26
assert all(m125[j] == (51 + 50*j) % 125 for j in range(5))
assert all((5*t + 1) * 50 % 125 == 50 for t in range(125))
assert order(13, 125) == 100
assert lcm(2, 100) == 100 == lcm(order(13, 8), order(13, 125))

# Traps
assert pow(13, 20, 1000) == 801          # 20: two digits only
assert pow(13, 25, 1000) == 693          # 25: not a multiple of 4, last digit 3
assert pow(13, 50, 1000) == 249          # 50: not a multiple of 4, last digit 9
assert 25 % 4 and 50 % 4
assert pow(13, 200, 1000) == 1 and 2 * 100 == 200   # 200 works but is not the smallest
for c in choices:
    assert (pow(13, c, 1000) == 1) == (c in (100, 200))

# Variant: smallest n with 11^n ending in 001 -> 50
assert order(11, 1000) == 50
assert all(pow(11, n, 10) == 1 for n in range(1, 100))
assert all(pow(11, k, 100) == (10*k + 1) % 100 for k in range(1, 30))
assert order(11, 100) == 10
assert 11**5 == 161051 and 51*51 == 2601 and pow(11, 10, 1000) == 601
vj = [pow(11, 10*j, 1000) for j in range(1, 6)]
assert vj == [601, 201, 801, 401, 1]
assert all(vj[j] == (601 + 600*j) % 1000 for j in range(5))
assert all((10*m + 1) * 600 % 1000 == 600 for m in range(1000))
assert 11 % 8 == 3 and 9 % 8 == 1 and 50 % 2 == 0   # split check: 50 even
assert lcm(order(11, 8), order(11, 125)) == 50
print("all checks pass: answer 100 (D), variant 50")
