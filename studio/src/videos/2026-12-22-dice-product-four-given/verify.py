"""Checks for 2026-12-22-dice-product-four-given (amc_practice_amc10_counting_template:c1-891).
Three fair dice. Given the product is a multiple of 4, P(at least one die shows a 4)?
Choices: 91/216, 1/2, 2/3, 91/135, 3/4; bank correct_index 3 (91/135)."""
from fractions import Fraction as F
from itertools import product

rolls = list(product(range(1, 7), repeat=3))
assert len(rolls) == 216

good = [r for r in rolls if (r[0] * r[1] * r[2]) % 4 == 0]
with4 = [r for r in good if 4 in r]
ans = F(len(with4), len(good))
assert (len(good), len(with4)) == (135, 91)
assert ans == F(91, 135)
choices = [F(91, 216), F(1, 2), F(2, 3), F(91, 135), F(3, 4)]
assert choices.index(ans) == 3

# Hook fact: product is a multiple of 4 in 5 of every 8 rolls
assert F(len(good), 216) == F(5, 8)

# Die types by factors of 2: odd {1,3,5} -> 0 twos (3 faces), "2 or 6" -> 1 two (2 faces), 4 -> 2 twos (1 face)
def twos(n):
    c = 0
    while n % 2 == 0:
        n //= 2; c += 1
    return c
assert [twos(n) for n in range(1, 7)] == [0, 1, 0, 2, 0, 1]
# multiple of 4 <=> total twos >= 2
assert all(((a*b*c) % 4 == 0) == (twos(a)+twos(b)+twos(c) >= 2) for a, b, c in rolls)

# Solution 1 (complement): fail = all odd (3^3 = 27) + exactly one "2 or 6", others odd (3 spots * 2 * 3*3 = 54)
all_odd = [r for r in rolls if all(x % 2 for x in r)]
one_26 = [r for r in rolls if sum(x in (2, 6) for x in r) == 1 and sum(x % 2 for x in r) == 2]
assert len(all_odd) == 27 == 3**3
assert len(one_26) == 54 == 3 * 2 * 9
fail = [r for r in rolls if r not in good]
assert set(fail) == set(all_odd) | set(one_26) and len(fail) == 81
assert 216 - 81 == 135
# rolls with a 4: complement of "no 4" (5^3 = 125)
assert len([r for r in rolls if 4 not in r]) == 125
assert len([r for r in rolls if 4 in r]) == 216 - 125 == 91
# every roll with a 4 is already a multiple of 4
assert all((a*b*c) % 4 == 0 for a, b, c in rolls if 4 in (a, b, c))
# exactly one / two / three 4s
k = lambda n: len([r for r in rolls if r.count(4) == n])
assert (k(1), k(2), k(3)) == (75, 15, 1) and 3*25 == 75 and 3*5 == 15

# Solution 2 (direct split): no 4 but product multiple of 4 -> at least two dice from {2,6}
no4_good = [r for r in good if 4 not in r]
two_26 = [r for r in no4_good if sum(x in (2, 6) for x in r) == 2]
three_26 = [r for r in no4_good if sum(x in (2, 6) for x in r) == 3]
assert len(two_26) == 36 == 3 * 2 * 2 * 3  # 3 spots for the odd die, 2*2 for the evens, 3 odd faces
assert len(three_26) == 8 == 2**3
assert len(no4_good) == 44 == 36 + 8
assert 91 + 44 == 135

# Traps
assert F(91, 216) == choices[0]                    # forgot "given": divided by all 216
assert F(90, 135) == F(2, 3)                       # missed (4,4,4): 75 + 15 = 90
assert F(135, 2) < 91                              # 1/2 too small: half of 135 is 67.5
assert F(3, 4) * 135 == F(405, 4) and F(405, 4) > 91  # 3/4 too big: 101.25 > 91
assert F(91, 135) != F(2, 3) and abs(float(F(91, 135)) - 0.674) < 0.001

# Variant: two dice, given product multiple of 4, P(at least one 4) = 11/15
r2 = list(product(range(1, 7), repeat=2))
g2 = [r for r in r2 if (r[0]*r[1]) % 4 == 0]
w2 = [r for r in g2 if 4 in r]
assert (len(g2), len(w2)) == (15, 11)
assert F(len(w2), len(g2)) == F(11, 15)
# variant via solution 1: fail = both odd 9 + one "2 or 6" and one odd (2 spots * 2 * 3 = 12) = 21
assert 9 + 2*2*3 == 21 and 36 - 21 == 15 and 36 - 25 == 11
# variant via solution 2: no 4 but both from {2,6}: 4
assert len([r for r in g2 if 4 not in r]) == 4 and 11 + 4 == 15
print("all checks pass: answer 91/135, variant 11/15")
