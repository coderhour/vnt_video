"""Verify amc_practice_amc8_number_theory_template:c1-433 and every number the narration states.
Run: python3 studio/src/videos/2026-12-21-ten-apart-lcm-gcf/verify.py"""
from math import gcd

def lcm(a, b):
    return a * b // gcd(a, b)

CHOICES = [20, 30, 40, 50, 60]
CORRECT_INDEX = 2

# --- main question: brute force (a < b, b - a = 10, lcm + gcd = 2(a + b)) ---
sols = [(a, a + 10) for a in range(1, 200000)
        if lcm(a, a + 10) + gcd(a, a + 10) == 2 * (2 * a + 10)]
assert sols == [(15, 25)], sols
assert sum(sols[0]) == 40 == CHOICES[CORRECT_INDEX]
# proof that the search bound is enough: g | 10 and (x-2)(y-2)=3 (finite), see below

# --- solution 1: cofactor equation ---
# a = g x, b = g y, gcd(x, y) = 1: g x y + g = 2 g (x + y)  ->  x y + 1 = 2x + 2y  ->  (x-2)(y-2) = 3
for x in range(-50, 50):
    for y in range(-50, 50):
        assert (x*y + 1 == 2*x + 2*y) == ((x-2)*(y-2) == 3)
        assert x*y - (2*y) - (2*x) + 4 == (x-2)*(y-2)    # rectangle: cut 2 columns, 2 rows, add the 2x2 back
pos = [(x, y) for x in range(1, 100) for y in range(x, 100) if (x-2)*(y-2) == 3]
assert pos == [(3, 5)]
neg_pairs = [(-1, -3), (-3, -1)]          # factor pairs -1*-3, -3*-1
for p, q in neg_pairs:
    x, y = p + 2, q + 2
    assert x <= 0 or y <= 0                 # "would make a number negative" (or zero)
assert (1 + 2, 3 + 2) == (3, 5) and gcd(3, 5) == 1   # x - 2 = 1 (x is the smaller), y - 2 = 3
g = 10 // (5 - 3)
assert g == 5 and 5*g - 3*g == 2*g == 10
assert (g*3, g*5) == (15, 25)
assert lcm(15, 25) == 75 and gcd(15, 25) == 5 and 75 + 5 == 80 == 2 * 40
assert 15 == 3*5 and 25 == 5*5

# --- solution 2: test the choices (small = (S - 10)/2, big = small + 10) ---
table = {}
for S in CHOICES:
    a = (S - 10) // 2; b = a + 10
    table[S] = (a, b, gcd(a, b), lcm(a, b), lcm(a, b) + gcd(a, b), 2 * S)
assert table[20] == (5, 15, 5, 15, 20, 40)
assert table[30] == (10, 20, 10, 20, 30, 60)
assert table[40] == (15, 25, 5, 75, 80, 80)
assert table[50] == (20, 30, 10, 60, 70, 100)
assert table[60] == (25, 35, 5, 175, 180, 120)
assert [S for S in CHOICES if table[S][4] == table[S][5]] == [40]

# --- traps as spoken ---
# 20 and 30: "what you'd get if you dropped the word twice": lcm + gcd equals just the sum
assert table[20][4] == 20 and table[30][4] == 30
# 60 overshoots: 180 is three times its sum 60; 50 falls short: 70 < 100
assert 180 == 3 * 60 and 70 < 100
# stopping at x and y: 3 + 5 = 8, not a choice
assert 3 + 5 == 8 and 8 not in CHOICES

# --- variant: differ by 4, lcm + gcd = 3 * sum ---
vs = [(a, a + 4) for a in range(1, 200000) if lcm(a, a + 4) + gcd(a, a + 4) == 3 * (2 * a + 4)]
assert vs == [(10, 14)], vs
assert sum(vs[0]) == 24
for x in range(-50, 50):
    for y in range(-50, 50):
        assert (x*y + 1 == 3*x + 3*y) == ((x-3)*(y-3) == 8)
vpos = [(x, y) for x in range(1, 100) for y in range(x, 100) if (x-3)*(y-3) == 8]
assert vpos == [(4, 11), (5, 7)] and gcd(4, 11) == 1 and gcd(5, 7) == 1
assert 11 - 4 == 7 and 4 % 7 != 0          # 7 can't go into 4
assert 7 - 5 == 2 and 4 // 2 == 2           # g = 2
assert (2*5, 2*7) == (10, 14)
assert lcm(10, 14) == 70 and gcd(10, 14) == 2 and 70 + 2 == 72 == 3 * 24
# negative factor pairs of 8 give a non-positive x or y
for p in (-1, -2, -4, -8):
    q = 8 // p
    assert p + 3 <= 0 or q + 3 <= 0

# --- off-scale check: nothing on screen before the pause is a ruler. The only figure is two number tiles with a
# "10 apart" arc (no 0, no scale). Assert the gap 10 is not the answer and not nearest the answer among choices.
assert min(CHOICES, key=lambda c: abs(c - 10)) != 40

print("OK: answer 40 (15, 25); variant 24 (10, 14)")
