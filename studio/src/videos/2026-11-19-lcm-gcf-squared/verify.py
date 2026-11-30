"""Verify 2026-11-19-lcm-gcf-squared (amc_practice_amc8_number_theory_template:c1-430).
Two positive integers add to 120 and lcm = gcd^2. Find the lcm. Answer 225 (choice C, index 2)."""
import json
from math import gcd
from pathlib import Path

def lcm(a, b): return a * b // gcd(a, b)

CHOICES = [120, 144, 225, 400, 900]
CORRECT_INDEX = 2

def passing(S):
    return [(a, S - a) for a in range(1, S // 2 + 1) if lcm(a, S - a) == gcd(a, S - a) ** 2]

# Hook: sixty pairs (1+119 ... 60+60), exactly one passes
pairs = [(a, 120 - a) for a in range(1, 61)]
assert len(pairs) == 60 and pairs[0] == (1, 119) and pairs[1] == (2, 118) and pairs[-1] == (60, 60)
sols = passing(120)
assert sols == [(45, 75)], sols
ans = lcm(45, 75)
assert ans == 225 == CHOICES[CORRECT_INDEX]

# Bank cross-check
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json')
if bank.exists():
    data = json.loads(bank.read_text())
    qs = data if isinstance(data, list) else data.get('questions', data)
    q = next(q for q in qs if q.get('id') == 'c1-430')
    assert q['correct_index'] == CORRECT_INDEX
    print('bank correct_index matches')

# Solution 1: a = g x, b = g y, gcd(x,y)=1, lcm = g x y = g^2 -> g = x y, x y (x + y) = 120
for a, b in [(45, 75), (12, 108), (20, 100), (30, 90), (48, 72)]:
    g = gcd(a, b); x, y = a // g, b // g
    assert gcd(x, y) == 1 and lcm(a, b) == g * x * y
# x = 1: y(y+1) = 120 has no solution; 10*11=110, 11*12=132
assert 10 * 11 == 110 and 11 * 12 == 132 and all(y * (y + 1) != 120 for y in range(1, 200))
# x = 2: y(y+2) = 60; 6*8=48, 7*9=63
assert 120 // 2 == 60 and 6 * 8 == 48 and 7 * 9 == 63 and all(y * (y + 2) != 60 for y in range(1, 200))
# x = 3: y(y+3) = 40 -> y = 5; coprime
assert 120 // 3 == 40 and 5 * 8 == 40 and gcd(3, 5) == 1
# x >= 4: y > x (coprime, x>1), smallest value 4*5*9 = 180 > 120
assert 4 * 5 * 9 == 180
for x in range(4, 50):
    for y in range(x + 1, 200):
        if gcd(x, y) == 1:
            assert x * y * (x + y) >= 180
# all coprime x <= y with x y (x+y) = 120
found = [(x, y) for x in range(1, 121) for y in range(x, 121) if gcd(x, y) == 1 and x * y * (x + y) == 120]
assert found == [(3, 5)]
g = 15
assert 3 * 5 == g and g * 3 == 45 and g * 5 == 75 and 45 + 75 == 120
assert g * 3 * 5 == 225 == 15 * 15 == lcm(45, 75) and gcd(45, 75) == 15

# Solution 2: test choices. x + y = 120 / g, x y = g
import math
def root(n):
    r = math.isqrt(n); return r if r * r == n else None
assert root(120) is None
tests = {}
for c in CHOICES[1:]:
    r = root(c); assert r and 120 % r == 0
    s = 120 // r
    prods = sorted({p * (s - p) for p in range(1, s // 2 + 1)})
    tests[c] = (r, s, prods, r in prods)
assert tests[144] == (12, 10, [9, 16, 21, 24, 25], False)
assert tests[225][:2] == (15, 8) and tests[225][3] and 3 + 5 == 8 and 3 * 5 == 15
assert tests[400][:2] == (20, 6) and max(tests[400][2]) == 9 == 3 * 3 and not tests[400][3]
assert tests[900][:2] == (30, 4) and max(tests[900][2]) == 4 == 2 * 2 and not tests[900][3]

# Traps (as spoken)
assert CHOICES[0] == 45 + 75 == 120                       # A: the sum
for (a, b, c) in [(12, 108, 144), (20, 100, 400), (30, 90, 900)]:  # B, D, E: square the gcf, never check lcm
    assert a + b == 120 and b % a == 0 and gcd(a, b) == a and a * a == c and lcm(a, b) == b and lcm(a, b) != c
assert lcm(12, 108) == 108 and lcm(20, 100) == 100 and lcm(30, 90) == 90

# Variant: sum 70 -> 20 and 50, lcm 100
assert passing(70) == [(20, 50)]
assert 7 * 8 == 56 and 8 * 9 == 72 and all(y * (y + 1) != 70 for y in range(1, 100))
assert 70 // 2 == 35 and 5 * 7 == 35 and gcd(2, 5) == 1
assert 2 * 5 == 10 and 10 * 2 == 20 and 10 * 5 == 50 and 20 + 50 == 70
assert 10 * 2 * 5 == 100 == 10 * 10 == lcm(20, 50) and gcd(20, 50) == 10
assert [(x, y) for x in range(1, 71) for y in range(x, 71) if gcd(x, y) == 1 and x * y * (x + y) == 70] == [(2, 5)]

print('answer', ans, '(choice C) and variant 100: all checks pass')
