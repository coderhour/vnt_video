"""Verify amc_practice_amc8_arithmetic_template:c1-295 (answer 4, index 3) and every spoken number."""
from fractions import Fraction as F

CHOICES = [1, 2, 3, 4, 5]
CORRECT_INDEX = 3


def solutions(adult, child, min_size, paid, off=F(1, 4), size_ok=lambda n, m: n >= m):
    """All (a, c) with a>=1, c>=1 (a group of adults AND children) that pay exactly `paid`."""
    out = []
    for a in range(0, 200):
        for c in range(0, 200):
            full = adult * a + child * c
            n = a + c
            price = full * (1 - off) if size_ok(n, min_size) else full
            if price == paid:
                out.append((a, c))
    return out


# Main problem: brute force
sols = solutions(12, 8, 10, 81)
real = [(a, c) for a, c in sols if a >= 1 and c >= 1]
assert real == [(1, 12), (3, 9), (5, 6), (7, 3)], real
assert sols == real  # a=0 or c=0 never sneaks in
ans = len({a for a, _ in real})
assert ans == 4 and CHOICES[CORRECT_INDEX] == ans

# Solution 1 (as spoken)
assert 81 % 2 == 1 and 12 % 2 == 0 and 8 % 2 == 0          # even prices, odd total
assert 81 // 3 == 27 and 27 * 4 == 108 and F(3, 4) * 108 == 81
assert 108 // 4 == 27 and 12 // 4 == 3 and 8 // 4 == 2      # 3a + 2c = 27
lst = []
for a in [1, 3, 5, 7, 9]:
    left = 27 - 3 * a
    assert left % 2 == 0
    lst.append((a, left, left // 2, a + left // 2))
assert lst == [(1, 24, 12, 13), (3, 18, 9, 12), (5, 12, 6, 11), (7, 6, 3, 10), (9, 0, 0, 9)]
assert all((27 - 3 * a) % 2 == 1 for a in [0, 2, 4, 6, 8])  # even adult counts fail
# 9 adults, 0 children: 9 people, no discount: full price 108 (even), not 81
assert 12 * 9 == 108 and 9 < 10

# Solution 2 (as spoken)
assert F(3, 4) * 12 == 9 and F(3, 4) * 8 == 6
assert 9 * 9 == 81
assert 2 * 9 == 18 and 3 * 6 == 18
chain = [(9 - 2 * k, 3 * k) for k in range(5)]
assert [a for a, _ in chain] == [9, 7, 5, 3, 1]
assert [a + c for a, c in chain] == [9, 10, 11, 12, 13]
assert all(9 * a + 6 * c == 81 for a, c in chain)
# children must come in threes: 6c divisible by 9 <=> c multiple of 3
assert all((6 * c) % 9 == 0 for _, c in real) and all(c % 3 == 0 for _, c in real)

# Traps (as spoken)
no_size = {a for a in range(0, 30) for c in range(0, 30) if 9 * a + 6 * c == 81}
assert len(no_size) == 5                                     # forget size rule -> 5 (adds 9 adults, 0 children)
strict = {a for a, c in real if a + c > 10}
assert len(strict) == 3                                      # "more than ten" -> 3
exact = [(a, c) for a, c in real if a + c == 10]
assert exact == [(7, 3)] and len(exact) == 1                 # exactly ten -> 1
assert 2 < ans                                               # two: too few

# Variant: adults 20, children 12, 25% off for 12+, paid 141 -> 2
vs = solutions(20, 12, 12, 141)
assert vs == [(1, 14), (4, 9)], vs
vans = len({a for a, _ in vs})
assert vans == 2
assert 141 % 2 == 1 and 20 % 2 == 0 and 12 % 2 == 0
assert F(3, 4) * 20 == 15 and F(3, 4) * 12 == 9
assert 141 // 3 == 47 and 15 // 3 == 5 and 9 // 3 == 3
vl = [(a, 47 - 5 * a, (47 - 5 * a) // 3) for a in range(0, 10) if 47 - 5 * a >= 0 and (47 - 5 * a) % 3 == 0]
assert vl == [(1, 42, 14), (4, 27, 9), (7, 12, 4)], vl
assert [a + c for a, _, c in vl] == [15, 13, 11] and 11 < 12
assert 5 * 10 > 47

print("all checks pass: answer 4 (choice D), variant 2")
