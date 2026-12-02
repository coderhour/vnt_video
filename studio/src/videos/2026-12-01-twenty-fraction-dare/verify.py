"""Verify 2026-12-01-twenty-fraction-dare (amc_practice_amc10_mixed_template:c4-127).

Product over n = 1..20 of (n^4 + 4) / (n^2 + 1)^2.  Bank answer: index 1 = 221/401.
"""
from fractions import Fraction as F
from math import prod

g = lambda k: k * k + 1  # "square-plus-one" numbers

def P(a, b):
    return prod((F(n**4 + 4, (n * n + 1) ** 2) for n in range(a, b + 1)), start=F(1))

# 1. Brute force, exact fractions
ans = P(1, 20)
assert ans == F(221, 401), ans
choices = [F(1, 401), F(221, 401), F(401, 724), F(442, 401), F(221)]
assert choices.index(ans) == 1  # correct_index 1, choice B
assert len(set(choices)) == 5

# 2. Solution 1: the list and the neighbour pattern
assert [g(k) for k in range(6)] == [1, 2, 5, 10, 17, 26]
assert [n**4 + 4 for n in range(1, 5)] == [5, 20, 85, 260]
for n in range(1, 200):
    assert n**4 + 4 == g(n - 1) * g(n + 1)          # top = left neighbour * right neighbour
assert F(20, 25) == F(2, 5) * F(10, 5)                # n = 2 example
assert 20**4 == 160000
# left chain: prod g(n-1)/g(n) = g(0)/g(20) = 1/401
left = prod((F(g(n - 1), g(n)) for n in range(1, 21)), start=F(1))
assert left == F(1, 401) and g(20) == 401
# right chain: prod g(n+1)/g(n) = g(21)/g(1) = 442/2 = 221
right = prod((F(g(n + 1), g(n)) for n in range(1, 21)), start=F(1))
assert right == 221 and g(21) == 442 and g(1) == 2
assert left * right == ans
# 401 is prime, so 221/401 is in lowest terms (221 = 13 * 17)
assert all(401 % d for d in range(2, 21)) and 221 == 13 * 17

# 3. Solution 2: add and subtract 4n^2 (symbolic check on many n)
for n in range(-50, 51):
    assert n**4 + 4 * n * n + 4 == (n * n + 2) ** 2
    assert (n * n + 2) ** 2 - (2 * n) ** 2 == n**4 + 4
    assert n**4 + 4 == (n * n - 2 * n + 2) * (n * n + 2 * n + 2)
    assert n * n - 2 * n + 2 == (n - 1) ** 2 + 1
    assert n * n + 2 * n + 2 == (n + 1) ** 2 + 1

# 4. Traps
assert left == choices[0]                              # A: left chain only
assert right == choices[4]                             # E: right chain only
assert left * g(21) == choices[3]                      # D: forgot to divide by g(1) = 2
assert P(1, 19) == choices[2] == F(g(20), 2 * g(19))   # C: stopped at n = 19
assert g(19) == 362 and 2 * 362 == 724

# 5. Closed form P(1, N) = g(N+1) / (2 g(N))
for N in range(1, 40):
    assert P(1, N) == F(g(N + 1), 2 * g(N))

# 6. Variant: n = 1..10
var = P(1, 10)
assert var == F(61, 101), var
assert g(10) == 101 and g(11) == 122 and 122 // 2 == 61
assert F(1, 101) * F(122, 2) == var

print("all checks pass: answer 221/401 (B), variant 61/101")
