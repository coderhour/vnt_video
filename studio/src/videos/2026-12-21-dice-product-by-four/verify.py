"""verify.py for amc_practice_amc8_counting_template:c1-400 (three dice, product a multiple of 4)."""
from fractions import Fraction as F
from itertools import product

D = range(1, 7)
rolls = list(product(D, repeat=3))
assert len(rolls) == 216

def twos(n):
    c = 0
    while n % 2 == 0:
        n //= 2; c += 1
    return c

good = [r for r in rolls if (r[0]*r[1]*r[2]) % 4 == 0]
ans = F(len(good), 216)
assert ans == F(5, 8)
choices = [F(1, 2), F(5, 8), F(2, 3), F(3, 4), F(7, 8)]
assert choices.index(ans) == 1  # correct_index = 1 (B)

# Face groups by factors of two
odd = [f for f in D if twos(f) == 0]; one2 = [f for f in D if twos(f) == 1]; two2 = [f for f in D if twos(f) == 2]
assert odd == [1, 3, 5] and one2 == [2, 6] and two2 == [4]

# Solution 1: complement, cases of failure
bad = [r for r in rolls if (r[0]*r[1]*r[2]) % 4]
all_odd = [r for r in rolls if all(x % 2 for x in r)]
one_two = [r for r in rolls if sum(twos(x) for x in r) == 1]
assert len(all_odd) == 3**3 == 27
assert len(one_two) == 3 * 2 * 9 == 54 and 2 * 9 == 18 and 3 * 18 == 54
assert len(bad) == 27 + 54 == 81
assert F(81, 216) == F(3, 8) and 216 // 27 == 8 and 81 // 27 == 3
assert 1 - F(3, 8) == F(5, 8)

# Solution 2: odd/even patterns (8 equally likely), count even dice
def evens(r): return sum(1 for x in r if x % 2 == 0)
p_two_plus = F(sum(1 for r in rolls if evens(r) >= 2), 216)
assert p_two_plus == F(1, 2) == F(4, 8)            # 3 patterns with two evens + 1 with three = 4 of 8
assert all((r[0]*r[1]*r[2]) % 4 == 0 for r in rolls if evens(r) >= 2)
p_one_even = F(sum(1 for r in rolls if evens(r) == 1), 216)
assert p_one_even == F(3, 8)
p_one_even_is4 = F(sum(1 for r in rolls if evens(r) == 1 and 4 in r), 216)
assert p_one_even_is4 == F(3, 8) * F(1, 3) == F(1, 8)
assert p_two_plus + p_one_even_is4 == ans
assert 4 + 1 == 5  # four over eight plus one over eight

# Traps (as spoken)
# E 7/8: only rules out all odd (bank note) = chance the product is even
assert 1 - F(27, 216) == F(7, 8)
assert F(sum(1 for r in rolls if (r[0]*r[1]*r[2]) % 2 == 0), 216) == F(7, 8)
# A 1/2: "that's what you'd get if you thought you need two even dice" (forget a single 4)
assert p_two_plus == F(1, 2)
# D 3/4: "if you treated 6 like 4" -> only face 2 is weak: fail = 27 + 3*1*9 = 54
assert 27 + 3 * 1 * 9 == 54 and F(54, 216) == F(1, 4) and 1 - F(1, 4) == F(3, 4)
bad6 = [r for r in rolls if sum(2 if x in (4, 6) else twos(x) for x in r) < 2]
assert len(bad6) == 54
# C 2/3: "two or more even dice, one over two, plus just one over six for a four" (no 'others odd', no 'which die')
assert F(1, 2) + F(1, 6) == F(2, 3)

# Variant: TWO dice, product a multiple of 4 -> 5/12
r2 = list(product(D, repeat=2))
assert len(r2) == 36 == 6 * 6
v_bad_odd = [r for r in r2 if all(x % 2 for x in r)]
v_bad_one = [r for r in r2 if sum(twos(x) for x in r) == 1]
assert len(v_bad_odd) == 9 and len(v_bad_one) == 2 * 2 * 3 == 12
assert 9 + 12 == 21 and 36 - 21 == 15
v = F(sum(1 for a, b in r2 if a * b % 4 == 0), 36)
assert v == F(15, 36) == F(5, 12)

# Sol2 symmetry line: ">=2 even" and ">=2 odd" partition the rolls and are equally likely
two_even = {r for r in rolls if evens(r) >= 2}; two_odd = {r for r in rolls if evens(r) <= 1}
assert not (two_even & two_odd) and len(two_even | two_odd) == 216 and len(two_even) == len(two_odd) == 108
# 8 odd/even patterns, 3 with exactly one even
assert sum(1 for pat in product([0, 1], repeat=3) if sum(pat) == 1) == 3
# variant spoken: "which die, two ways. Two or six, two ways. An odd partner, three ways. Twelve."
assert 2 * 2 * 3 == 12

# Off-scale: no figure lengths (dice + tally only). Nothing to check beyond the numbers above.
print("all checks pass: answer 5/8 (B), variant 5/12")
