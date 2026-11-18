"""Verify every number and claim in the Simon's Favorite Factoring Trick video and its short (run: python3 verify.py)."""
from fractions import Fraction as F
from itertools import product
import random

random.seed(7)


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


# --- The formula: xy + ax + by + ab = (x + b)(y + a), for ANY numbers (proof2 says "any numbers") ---
for _ in range(5000):
    x, y, a, b = (F(random.randint(-60, 60), random.randint(1, 9)) for _ in range(4))
    lhs = x * y + a * x + b * y + a * b
    assert lhs == (x + b) * (y + a)
    # proof2 L2: the four products of the expansion
    assert (x + b) * (y + a) == x * y + x * a + b * y + b * a
# proof1 picture: rectangle (x + b) wide, (y + a) tall = xy + (strip x wide, a tall) + (strip b wide, y tall) + corner b x a
for x, y, a, b in product(range(1, 7), repeat=4):
    assert (x + b) * (y + a) == x * y + x * a + b * y + b * a
# brief figure P coordinates: x = 5, y = 3, a = 2, b = 1.5 (generic: no two lengths equal, so no letter is mistaken for another)
xs, ys, as_, bs = 5, 3, 2, F(3, 2)
assert len({xs, ys, as_, bs}) == 4 and (xs + bs) * (ys + as_) == xs * ys + xs * as_ + bs * ys + bs * as_

# --- Hook (own): positive integers with xy = x + y: only (2, 2) ---
sols = [(x, y) for x in range(1, 500) for y in range(1, 500) if x * y == x + y]
assert sols == [(2, 2)]
assert 2 * 2 == 4 == 2 + 2
# intro's silent red tries (brief): 3x3=9 vs 6, 1x5=5 vs 6, 2x3=6 vs 5
assert (3 * 3, 3 + 3) == (9, 6) and (1 * 5, 1 + 5) == (5, 6) and (2 * 3, 2 + 3) == (6, 5)
# check scene: xy - x - y = 0 is the trick with a = b = -1, so ab = +1: (x - 1)(y - 1) = 1
a, b = -1, -1
assert a * b == 1
for x, y in product(range(-20, 21), repeat=2):
    assert (x * y - x - y == 0) == ((x - 1) * (y - 1) == 1)
# integer pairs multiplying to 1: (1,1) and (-1,-1); (-1,-1) gives x = 0 (not positive)
assert [(p, q) for p in range(-5, 6) for q in range(-5, 6) if p * q == 1] == [(-1, -1), (1, 1)]
assert -1 + 1 == 0 and 1 + 1 == 2

# --- Example 1 (bank amc_practice_amc10_mixed_template:c1-051, d2, answer 7; shown without choices) ---
# xy + 2x + 3y = 29: a = 2 (with x), b = 3 (with y) -> (x + 3)(y + 2) = 29 + 6 = 35
a, b = 2, 3
assert a * b == 6 and 29 + 6 == 35
for x, y in product(range(-50, 50), repeat=2):
    assert (x * y + 2 * x + 3 * y == 29) == ((x + 3) * (y + 2) == 35)
sols1 = [(x, y) for x in range(1, 100) for y in range(1, 100) if x * y + 2 * x + 3 * y == 29]
assert sols1 == [(2, 5), (4, 3)] and {x + y for x, y in sols1} == {7}
# x >= 1 -> x + 3 >= 4; y >= 1 -> y + 2 >= 3; 35 = 1*35 = 5*7: only 5 and 7 fit (either order)
assert [d for d in divisors(35) if d >= 4 and 35 // d >= 3] == [5, 7]
assert (5 - 3, 7 - 2) == (2, 5) and (7 - 3, 5 - 2) == (4, 3) and 2 + 5 == 7 == 4 + 3
bank1_choices = [6, 7, 8, 9, 12]
assert bank1_choices[1] == 7   # bank correct_index 1

# --- Example 2 (bank amc_practice_amc10_mixed_template:c1-059, d3, answer 3; choices 2, 3, 4, 5, 6) ---
# garden x by y, path 2 ft wide outside -> outside (x + 4)(y + 4); path area = garden area -> (x+4)(y+4) = 2xy
for x, y in product(range(1, 60), repeat=2):
    path = (x + 4) * (y + 4) - x * y
    assert (path == x * y) == ((x + 4) * (y + 4) == 2 * x * y)
    assert (x + 4) * (y + 4) == x * y + 4 * x + 4 * y + 16
    assert (path == x * y) == (4 * x + 4 * y + 16 == x * y) == (x * y - 4 * x - 4 * y == 16) == ((x - 4) * (y - 4) == 32)
assert (-4) * (-4) == 16 and 16 + 16 == 32
gardens = sorted({tuple(sorted((x, y))) for x in range(1, 2000) for y in range(1, 2000)
                  if (x + 4) * (y + 4) - x * y == x * y})
assert gardens == [(5, 36), (6, 20), (8, 12)] and len(gardens) == 3
# both factors negative is impossible: x - 4 >= -3, y - 4 >= -3 -> product of two negatives <= 9 < 32
assert max(p * q for p in (-1, -2, -3) for q in (-1, -2, -3)) == 9 < 32
assert [(d, 32 // d) for d in divisors(32) if d <= 32 // d] == [(1, 32), (2, 16), (4, 8)]
assert (1 + 4, 32 + 4) == (5, 36) and (2 + 4, 16 + 4) == (6, 20) and (4 + 4, 8 + 4) == (8, 12)
# check line: 8 by 12 -> outside 12 by 16 = 192 = 2 * 96
assert 8 * 12 == 96 and (8 + 4, 12 + 4) == (12, 16) and 12 * 16 == 192 == 2 * 96 and 192 - 96 == 96
# wrong choices
ordered = [(x, y) for x in range(1, 2000) for y in range(1, 2000) if (x + 4) * (y + 4) == 2 * x * y]
assert len(ordered) == 6                         # 6: both orders counted
assert len([g for g in gardens if g != (5, 36)]) == 2   # 2: miss the long 5 by 36 garden
assert len(divisors(32)) == 6 and 6 // 2 == 3    # 4, 5: impossible, six divisors pair into exactly three splits (32 not a square)
assert int(32 ** 0.5) ** 2 != 32
choices2 = [2, 3, 4, 5, 6]
assert choices2[1] == 3   # bank correct_index 1

# --- Example 3 (bank amc_practice_amc10_number_theory_template:c4-089, d4, answer 22; choices 11, 12, 20, 22, 24) ---
# 1/x + 1/y + 1/(xy) = 1/12, x, y nonzero integers. Times 12xy: 12y + 12x + 12 = xy -> xy - 12x - 12y = 12
# a = b = -12, ab = 144 -> (x - 12)(y - 12) = 156
assert (-12) * (-12) == 144 and 12 + 144 == 156
for x, y in product(range(-80, 81), repeat=2):
    if x == 0 or y == 0:
        continue
    eq = F(1, x) + F(1, y) + F(1, x * y) == F(1, 12)
    assert eq == (12 * y + 12 * x + 12 == x * y) == (x * y - 12 * x - 12 * y == 12) == ((x - 12) * (y - 12) == 156)
assert 156 == 2 ** 2 * 3 * 13 and (2 + 1) * (1 + 1) * (1 + 1) == 12 == len(divisors(156))
pos = [(12 + d, 12 + 156 // d) for d in divisors(156)]
neg = [(12 - d, 12 - 156 // d) for d in divisors(156)]
assert len(pos) == 12 and len(neg) == 12 and len(pos + neg) == 24
assert (12 - 1, 12 - 156) in neg            # "minus one times minus one hundred fifty-six works too"
bad = [(x, y) for x, y in pos + neg if x == 0 or y == 0]
assert bad == [(0, -1), (-1, 0)] or sorted(bad) == sorted([(0, -1), (-1, 0)])
assert (0 - 12, -1 - 12) == (-12, -13) and (-12) * (-13) == 156
good = [(x, y) for x, y in pos + neg if x != 0 and y != 0]
assert len(good) == 22 and 24 - 2 == 22
# brute force over a wide box (|x|, |y| <= 200 covers all: |x - 12| <= 156)
brute = [(x, y) for x in range(-200, 201) for y in range(-200, 201)
         if x != 0 and y != 0 and F(1, x) + F(1, y) + F(1, x * y) == F(1, 12)]
assert sorted(brute) == sorted(good) and len(brute) == 22
# wrong choices
assert len(pos) == 12                                   # 12: positive pairs only
assert len(pos + neg) == 24                             # 24: keep the zeros
assert all(x != y for x, y in good) and len(good) // 2 == 11   # 11: ignore order (no pair has x = y)
no1213 = [(x, y) for x, y in good if {abs(x - 12), abs(y - 12)} != {12, 13}]
assert len(no1213) == 20                                # 20: skip the split 12 x 13 (loses 4 pairs, 2 of them already bad)
choices3 = [11, 12, 20, 22, 24]
assert choices3[3] == 22   # bank correct_index 3

# --- Traps ---
# Trap 1: (x + 2)(y + 3) = xy + 3x + 2y + 6 (swapped), not xy + 2x + 3y + 6
for x, y in product(range(-9, 10), repeat=2):
    assert (x + 2) * (y + 3) == x * y + 3 * x + 2 * y + 6
assert any((x + 2) * (y + 3) != x * y + 2 * x + 3 * y + 6 for x, y in product(range(-3, 4), repeat=2))
# Trap 2: adding ab to the left only: (x + 3)(y + 2) = 29, 29 prime -> no positive solution (x + 3 >= 4, y + 2 >= 3)
assert divisors(29) == [1, 29]
assert [(x, y) for x in range(1, 100) for y in range(1, 100) if (x + 3) * (y + 2) == 29] == []
# Trap 3: sign of ab: (-4)(-4) = +16
assert (-4) * (-4) == 16
for x, y in product(range(-9, 10), repeat=2):
    assert (x - 4) * (y - 4) == x * y - 4 * x - 4 * y + 16

# --- Pro tip (bank amc_practice_amc10_number_theory_template:c1-531, d2, answer 7): 3xy + x + y = 43 ---
assert 3 * 43 == 129 and 129 + 1 == 130
for x, y in product(range(-50, 51), repeat=2):
    assert (3 * x * y + x + y == 43) == (9 * x * y + 3 * x + 3 * y == 129) == ((3 * x + 1) * (3 * y + 1) == 130)
fits = [(d, 130 // d) for d in divisors(130) if d % 3 == 1 and (130 // d) % 3 == 1 and d >= 4 and 130 // d >= 4]
assert fits == [(10, 13), (13, 10)]
# brief's pair list: 1x130 (both 1 mod 3 but 1 < 4), 2x65, 5x26 fail the form, 10x13 fits
assert 1 % 3 == 1 and 130 % 3 == 1 and 2 % 3 == 2 and 5 % 3 == 2 and divisors(130) == [1, 2, 5, 10, 13, 26, 65, 130]
assert [(x, y) for x in range(1, 50) for y in range(1, 50) if 3 * x * y + x + y == 43] == [(3, 4), (4, 3)]
assert (10 - 1) // 3 == 3 and (13 - 1) // 3 == 4

# --- Short: only long-video numbers (formula; Example 1: 29 + 6 = 35 = 5 x 7, x + y = 7) ---
assert 29 + 6 == 35 == 5 * 7 and 2 + 5 == 7

print("all checks pass")
