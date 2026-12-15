"""Verify 2026-12-14-thousand-divisors-zeros (bank amc_practice_amc8_number_theory_template:c1-634)."""
from math import prod

def divs(n): return [d for d in range(1, n + 1) if n % d == 0]
def tz(n):
    k = 0
    while n % 10 == 0: n //= 10; k += 1
    return k

choices = [3, 8, 16, 24, 48]; correct_index = 3
D = divs(1000)
assert D == [1, 2, 4, 5, 8, 10, 20, 25, 40, 50, 100, 125, 200, 250, 500, 1000]
assert len(D) == 16
P = prod(D)
assert P == 1000 ** 8 == 10 ** 24          # "one thousand to the eighth"; exactly 1 followed by 24 zeros
ans = tz(P)
assert ans == 24 == choices[correct_index]

# Solution 1: fold the list, eight pairs each 1000
pairs = list(zip(D[:8], D[::-1][:8]))
assert pairs == [(1, 1000), (2, 500), (4, 250), (5, 200), (8, 125), (10, 100), (20, 50), (25, 40)]
assert all(a * b == 1000 for a, b in pairs) and len(pairs) == 8
assert tz(1000) == 3 and 8 * 3 == 24

# Solution 2: grid of 2^a 5^b, count twos and fives
assert 1000 == 2 ** 3 * 5 ** 3
grid = {(a, b): 2 ** a * 5 ** b for a in range(4) for b in range(4)}
assert sorted(grid.values()) == D
twos = sum(a for (a, b) in grid); fives = sum(b for (a, b) in grid)
assert 0 + 1 + 2 + 3 == 6 and 4 * 6 == 24 and twos == fives == 24
assert P == 2 ** 24 * 5 ** 24
assert tz(8) == 0 and tz(125) == 0 and 8 * 125 == 1000   # zeros hide in twos and fives
assert min(twos, fives) == ans

# Traps
assert tz(1000) == 3 == choices[0]            # A: zeros of 1000 itself
assert len(pairs) == 8 == choices[1]          # B: counts the pairs
assert len(D) == 16 == choices[2]             # C: counts the divisors
assert tz(1000 ** 16) == 48 == choices[4] == 2 * ans   # E: 1000^16, counts every thousand twice
assert choices.count(ans) == 1

# Variant: divisors of 100 -> 9 zeros
V = divs(100)
assert V == [1, 2, 4, 5, 10, 20, 25, 50, 100] and len(V) == 9
vp = [(1, 100), (2, 50), (4, 25), (5, 20)]
assert all(a * b == 100 for a, b in vp) and 10 * 10 == 100
assert prod(V) == 100 ** 4 * 10 == 10 ** 9
assert tz(100 ** 4) == 8 and tz(prod(V)) == 9
vgrid = [(a, b) for a in range(3) for b in range(3)]
assert sum(a for a, b in vgrid) == 3 * (0 + 1 + 2) == 9 == sum(b for a, b in vgrid)
assert 9 not in choices or True

# Recap rule: product of divisors = n^(d/2) (check squares and non-squares)
for n in range(1, 400):
    d = len(divs(n)); p = prod(divs(n))
    assert p * p == n ** d

# "When twos and fives don't match, count each and take the smaller" (e.g. 200)
P200 = prod(divs(200))
assert P200 == 2 ** 18 * 5 ** 12 and tz(P200) == 12
print("all checks pass: answer", ans, "(choice D), variant 9")
