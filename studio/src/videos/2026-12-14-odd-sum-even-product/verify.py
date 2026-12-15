"""Verify c1-862: three dice, P(product even AND sum odd) = 3/8 (choice C, index 2)."""
from fractions import Fraction as F
from itertools import product, combinations
import json, subprocess

faces = range(1, 7)
rolls3 = list(product(faces, repeat=3))
assert len(rolls3) == 216 == 6 * 6 * 6

def p(cond, rolls):
    return F(sum(1 for r in rolls if cond(r)), len(rolls))

prod = lambda r: r[0] * r[1] * r[2] if len(r) == 3 else r[0] * r[1] * r[2] * r[3]
even_prod = lambda r: prod(r) % 2 == 0
odd_sum = lambda r: sum(r) % 2 == 1

ans = p(lambda r: even_prod(r) and odd_sum(r), rolls3)
assert ans == F(3, 8)
choices = [F(1, 8), F(1, 4), F(3, 8), F(1, 2), F(7, 8)]
assert choices.index(ans) == 2  # correct_index

# hook: even product (7/8) beats odd sum (1/2)
assert p(even_prod, rolls3) == F(7, 8)          # choice E trap
assert p(odd_sum, rolls3) == F(1, 2)            # choice D trap
assert p(even_prod, rolls3) > p(odd_sum, rolls3)
assert p(lambda r: all(x % 2 for x in r), rolls3) == F(1, 8)  # choice A: all odd
# all-odd case: sum odd but product odd (fails)
assert all(odd_sum(r) and not even_prod(r) for r in rolls3 if all(x % 2 for x in r))

# odd faces 1,3,5 -> chance 1/2
assert [x for x in faces if x % 2] == [1, 3, 5]

# parity patterns: 2*2*2 = 8 equally likely
pats = list(product("OE", repeat=3))
assert len(pats) == 8 == 2 * 2 * 2
no_even = [q for q in pats if "E" not in q]
assert len(no_even) == 1 and len(pats) - 1 == 7
odd_sum_pats = [q for q in pats if q.count("O") % 2 == 1]
assert len(odd_sum_pats) == 4  # one odd die (3) or all three (1)
both = [q for q in odd_sum_pats if "E" in q]
assert len(both) == 3 and all(q.count("O") == 1 for q in both)

# face count: 3*3*3 = 27 per choice of odd die, 3*27 = 81, 81/216 = 3/8
assert 3 * 3 * 3 == 27 and 3 * 27 == 81
assert sum(1 for r in rolls3 if even_prod(r) and odd_sum(r)) == 81
assert F(81, 216) == F(3, 8) and 81 // 27 == 3 and 216 // 27 == 8

# solution 2: 1/2 - 1/8 = 4/8 - 1/8 = 3/8; all odd = (1/2)^3
assert F(1, 2) ** 3 == F(1, 8)
assert F(1, 2) == F(4, 8) and F(4, 8) - F(1, 8) == F(3, 8)

# trap B (not in choice_notes, worded "what you'd get if"): treat 0,1,2,3 odd dice as equally likely -> 1 of 4
assert F(1, 4) == F(1, len(range(0, 4)))
# real weights by number of odd dice: 1,3,3,1
assert [sum(1 for q in pats if q.count("O") == k) for k in range(4)] == [1, 3, 3, 1]

# variant: four dice, product even AND sum even = 7/16
rolls4 = list(product(faces, repeat=4))
v = p(lambda r: prod(r) % 2 == 0 and sum(r) % 2 == 0, rolls4)
assert v == F(7, 16)
pats4 = list(product("OE", repeat=4))
assert len(pats4) == 16 == 2 ** 4
assert sum(1 for q in pats4 if q.count("O") == 0) == 1
assert len(list(combinations(range(4), 2))) == 6 == sum(1 for q in pats4 if q.count("O") == 2)
assert 1 + 6 == 7
assert p(lambda r: sum(r) % 2 == 0, rolls4) == F(1, 2)
assert p(lambda r: all(x % 2 for x in r), rolls4) == F(1, 16)
assert F(1, 2) - F(1, 16) == F(7, 16) == F(8, 16) - F(1, 16)
assert v not in choices

print("all checks pass: answer 3/8 (C), variant 7/16")
