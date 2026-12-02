"""Verify amc_practice_amc8_mixed_template:c1-056 and every number the narration states."""
from fractions import Fraction as F

choices = [3, 4, 5, 8, 9]
correct_index = 1

def solutions(max_price, loss=1, pmax=99):
    out = []
    for S in range(1, max_price + 1):
        for p in range(1, pmax + 1):
            final = F(S) * (100 + p) / 100 * (100 - p) / 100
            if final == S - loss:
                out.append((S, p))
    return out

# Brute force the bank question
sol = solutions(100)
print("solutions (price, p):", sol)
assert sorted(p for _, p in sol) == [10, 20, 25, 50]
assert len(sol) == choices[correct_index] == 4
assert sorted(S for S, _ in sol) == [4, 16, 25, 100]

# sol1: difference of squares, S * p^2 = 10000
for p in range(1, 100):
    assert (1 + F(p, 100)) * (1 - F(p, 100)) == 1 - F(p * p, 10000)
for S, p in sol:
    assert S * p * p == 10000
# S <= 100 -> p^2 >= 100 -> p >= 10
assert all(p >= 10 for _, p in sol)
# p^2 | 10000 <=> p | 100 for p in 1..100
for p in range(1, 101):
    assert (10000 % (p * p) == 0) == (100 % p == 0)
divs = [d for d in range(1, 101) if 100 % d == 0]
assert divs == [1, 2, 4, 5, 10, 20, 25, 50, 100]
assert [d for d in divs if 10 <= d <= 99] == [10, 20, 25, 50]
# check line: 100 -> 110 -> down 11 -> 99
assert 100 * F(110, 100) == 110 and 110 * F(10, 100) == 11 and 110 - 11 == 99

# sol2: S = (100/p)^2, root divides 100 and <= 10
roots = [r for r in divs if r * r <= 100]
assert roots == [1, 2, 4, 5, 10]
assert [(r * r, 100 // r) for r in roots] == [(1, 100), (4, 50), (16, 25), (25, 20), (100, 10)]
# a non-whole rational squared is never whole
for p in range(1, 100):
    q = F(100, p)
    if q.denominator != 1:
        assert (q * q).denominator != 1

# traps
# A (3): leaving out 25
assert len([p for p in [10, 20, 25, 50] if p != 25]) == 3
# C (5): counting p = 100: $1 item -> 2 -> 0, one dollar less
S = 1; up = S * 2; down = up * 0
assert (up, down, S - down) == (2, 0, 1)
assert len([10, 20, 25, 50, 100]) == 5
# D (8): every divisor of 100 below 100, ignoring price limit
assert len([d for d in divs if d < 100]) == 8
assert 10000 // (1 * 1) == 10000  # p = 1 needs a $10,000 item
# E (9): all nine divisors of 100
assert len(divs) == 9

# variant: at most $400, still exactly $1 less
var = solutions(400)
print("variant:", var)
assert sorted(p for _, p in var) == [5, 10, 20, 25, 50]
assert len(var) == 5
vroots = [r for r in divs if r * r <= 400]
assert vroots == [1, 2, 4, 5, 10, 20]   # root 1 -> p = 100, out
assert [100 // r for r in vroots[1:]] == [50, 25, 20, 10, 5]
assert sorted(S for S, _ in var) == [4, 16, 25, 100, 400]

# no figure lengths: visuals are price tags; nothing drawn to scale
print("all checks passed: answer", choices[correct_index], "(choice B), variant 5")
