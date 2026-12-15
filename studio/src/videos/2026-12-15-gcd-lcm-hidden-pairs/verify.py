"""Checks for 2026-12-15-gcd-lcm-hidden-pairs (amc_practice_amc10_number_theory_template:c3-002).

lcm(a,b) + 6(a+b) = 2ab + 9 gcd(a,b), a <= b positive. Sum a+b over all pairs. Bank: 56 (E, index 4).
Run: python3 verify.py  (asserts everything the narration claims)."""
from math import gcd
from fractions import Fraction

def lcm(a, b):
    return a * b // gcd(a, b)

def brute(p, r, N=3000):
    return [(a, b) for a in range(1, N) for b in range(a, N)
            if lcm(a, b) + p * (a + b) == 2 * a * b + r * gcd(a, b)]

# ---- 1. brute force (finiteness proved algebraically in section 3) ----
sols = brute(6, 9)
assert sols == [(2, 2), (3, 9), (7, 33)], sols
total = sum(a + b for a, b in sols)
assert total == 56
choices = [40, 44, 48, 52, 56]
assert choices.index(total) == 4  # correct_index 4 = E

# ---- 2. setup: a = g x, b = g y, gcd(x,y)=1, lcm = g x y; divide by g ----
assert gcd(12, 18) == 6 and lcm(12, 18) == 36 == 6 * 2 * 3
# key equation: (2g-1) x y = 6x + 6y - 9, equivalent to the original
for a in range(1, 300):
    for b in range(a, 300):
        g = gcd(a, b); x, y = a // g, b // g
        orig = lcm(a, b) + 6 * (a + b) == 2 * a * b + 9 * g
        key = (2 * g - 1) * x * y == 6 * x + 6 * y - 9
        assert orig == key

# ---- 3. Solution 1: multiply by k = 2g-1, add 36: (kx-6)(ky-6) = 36 - 9k = 45 - 18g ----
rhs = {g: 36 - 9 * (2 * g - 1) for g in range(1, 8)}
assert rhs[1] == 27 and rhs[2] == 9 and rhs[3] == -9 and rhs[4] == -27
assert all(rhs[g] - rhs[g + 1] == 18 for g in range(1, 7))  # drops by 18
for g in range(1, 8):
    k = 2 * g - 1
    # identity: k*(k x y - 6x - 6y + 9) = (kx-6)(ky-6) - (36 - 9k)
    for x in range(-5, 6):
        for y in range(-5, 6):
            assert k * (k * x * y - 6 * x - 6 * y + 9) == (k * x - 6) * (k * y - 6) - rhs[g]
# g >= 4: each factor kx-6 >= 7-6 = 1 > 0, right side < 0 -> no solutions
for g in range(4, 200):
    k = 2 * g - 1
    assert k * 1 - 6 >= 1 and 36 - 9 * k < 0

def factor_case(g):
    """all (x, y), x <= y positive, from (kx-6)(ky-6) = 36-9k; returns (kept, crossed)"""
    k = 2 * g - 1; R = 36 - 9 * k
    kept, crossed = [], []
    for u in range(-abs(R), abs(R) + 1):
        if u == 0 or R % u: continue
        v = R // u
        if (u + 6) % k or (v + 6) % k: continue
        x, y = (u + 6) // k, (v + 6) // k
        if x < 1 or y < 1 or x > y: continue
        (kept if gcd(x, y) == 1 else crossed).append((x, y))
    return kept, crossed

assert factor_case(1) == ([(7, 33)], [(9, 15)])   # 1*27 -> (7,33); 3*9 -> (9,15) shares 3
assert factor_case(2) == ([(1, 1)], [(3, 3)])     # (-1)(-1) -> (1,1); 1*1 -> (3,3) shares 3
assert factor_case(3) == ([(1, 3)], [])           # 5x-6 = -1, 5y-6 = 9
# g=1 negative factor pairs make a number negative: (x-6) in {-1,-3,-9,-27} -> partner y-6 in {-27,-9,-3,-1}
for u in (-1, -3, -9, -27):
    assert min(u + 6, 27 // u + 6) < 1
# g=2: (3x-6)(3y-6)=9  <=> (x-2)(y-2)=1
for x in range(-5, 9):
    for y in range(-5, 9):
        assert ((3 * x - 6) * (3 * y - 6) == 9) == ((x - 2) * (y - 2) == 1)
# g=3 working rows: 5(5xy-6x-6y) = 25xy-30x-30y = -45; 36-45 = -9
assert 5 * -9 == -45 and 36 - 45 == -9
# 5x-6 negative only for x = 1
assert [x for x in range(1, 50) if 5 * x - 6 < 0] == [1]
# pairs (a,b) = g*(x,y)
assert [(1 * 7, 1 * 33), (2 * 1, 2 * 1), (3 * 1, 3 * 3)] == [(7, 33), (2, 2), (3, 9)]
assert 40 + 4 + 12 == 56
# checks of (2,2) said aloud: lcm 2 + 6*4 = 26 ; 2*2*2 + 9*2 = 8 + 18 = 26
assert lcm(2, 2) + 6 * 4 == 26 == 8 + 18 == 2 * 2 * 2 + 9 * 2
# check of (3,9) and (7,33)
assert lcm(3, 9) + 6 * 12 == 81 == 2 * 27 + 9 * 3
assert lcm(7, 33) + 6 * 40 == 471 == 2 * 231 + 9 * 1

# ---- 4. Solution 2: squeeze. x <= y -> 6x+6y-9 < 12y -> (2g-1) x < 12 ----
cands = [(g, x) for g in range(1, 50) for x in range(1, 50) if (2 * g - 1) * x < 12]
found = []
for g, x in cands:
    k = 2 * g - 1
    # k x y = 6x + 6y - 9  ->  y (kx - 6) = 6x - 9
    den, num = k * x - 6, 6 * x - 9
    if den == 0:
        assert num != 0; continue
    y = Fraction(num, den)
    if y.denominator == 1 and y >= x:
        found.append((g, x, int(y), gcd(x, int(y)) == 1))
assert sorted(found) == [(1, 7, 33, True), (1, 9, 15, False), (2, 1, 1, True), (2, 3, 3, False), (3, 1, 3, True)], found
# x = 1: k y = 6y - 3 -> (7 - 2g) y = 3 -> 7-2g in {1, 3}: g=3,y=3 or g=2,y=1
x1 = [(g, y) for g in range(1, 50) for y in range(1, 50) if (2 * g - 1) * y == 6 + 6 * y - 9]
assert x1 == [(2, 1), (3, 3)]
# x >= 2: (2g-1)*2 < 12 -> 2g-1 < 6 -> g <= 3
assert max(g for g, x in cands if x >= 2) == 3
# the squeeze table rows the brief shows (x >= 2): y = (6x-9)/((2g-1)x-6)
table = {}
for g, x in cands:
    if x < 2: continue
    den = (2 * g - 1) * x - 6
    table[(g, x)] = None if den == 0 else Fraction(6 * x - 9, den)
assert table[(3, 2)] == Fraction(3, 4) and table[(2, 2)] is None and table[(2, 3)] == 3
assert all(table[(1, x)] <= 0 for x in range(2, 6)) and table[(1, 6)] is None   # x <= 6: y would be <= 0 (x=6: no solution)
assert [table[(1, x)] for x in range(7, 12)] == [33, Fraction(39, 2), 15, Fraction(51, 4), Fraction(57, 5)]

# ---- 5. traps ----
assert 40 == 7 + 33                       # A: only g = 1
assert 44 == 40 + 4                       # B: stop at g = 2 (right side -9 at g = 3)
assert 48 == 40 + 4 + (1 + 3)             # C: x + y = 4 instead of a + b = 12
assert 52 == 40 + 12                      # D: miss (-1)(-1) for g = 2 -> lose (2, 2)
assert 40 + 4 + 12 + (9 + 15) == 80 and 80 not in choices   # keeping (9,15)
assert gcd(9, 15) == 3 and gcd(3, 3) == 3
# (9,15) really fails the original equation
assert lcm(9, 15) + 6 * 24 != 2 * 135 + 9 * 3

# ---- 6. variant: lcm(a,b) + 2(a+b) = 2ab + gcd(a,b), a <= b ----
v = brute(2, 1)
assert v == [(2, 2), (3, 5)], v
assert sum(a + b for a, b in v) == 12
# key: (2g-1) x y = 2x + 2y - 1 ; times k, add 4: (kx-2)(ky-2) = 4 - k
for g in range(1, 30):
    k = 2 * g - 1
    for x in range(-4, 5):
        for y in range(-4, 5):
            assert k * (k * x * y - 2 * x - 2 * y + 1) == (k * x - 2) * (k * y - 2) - (4 - k)
assert 4 - 1 == 3 and 4 - 3 == 1 and 4 - 5 == -1
# g=1: (x-2)(y-2)=3 -> (3,5); g=2: (3x-2)(3y-2)=1 -> x=y=1 -> (2,2); g>=3: kx-2 >= 3 > 0 but 4-k < 0
assert (3 - 2) * (5 - 2) == 3 and gcd(3, 5) == 1
assert (3 * 1 - 2) ** 2 == 1
assert all(2 * g - 1 - 2 >= 3 and 4 - (2 * g - 1) < 0 for g in range(3, 100))
assert lcm(3, 5) + 2 * 8 == 31 == 2 * 15 + 1
assert lcm(2, 2) + 2 * 4 == 10 == 2 * 4 + 2
assert 8 + 4 == 12
print("all checks pass: answer 56 (E); variant 12")
