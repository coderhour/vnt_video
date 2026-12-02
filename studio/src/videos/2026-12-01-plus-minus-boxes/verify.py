"""Verify c1-784: 1 [] 2 [] 3 [] 4 [] 5 [] 6 [] 7, each box + or -. How many different results?"""
from itertools import product, combinations

def results(n):
    out = []
    for signs in product([1, -1], repeat=n - 1):
        out.append(1 + sum(s * k for s, k in zip(signs, range(2, n + 1))))
    return out

def subset_sums(nums):
    return {sum(c) for r in range(len(nums) + 1) for c in combinations(nums, r)}

choices = [14, 26, 27, 28, 64]
correct_index = 1
R = results(7)
ans = len(set(R))
assert ans == 26 and choices[correct_index] == ans, ans

# Solution 1: all plus = 28; switching k drops by 2k; result = 28 - 2*S
assert sum(range(1, 8)) == 28
assert 28 - (28 - 5 - 5) == 10  # switching the five drops the total by ten
S = subset_sums(range(2, 8))
assert set(R) == {28 - 2 * s for s in S}
assert sum(range(2, 8)) == 27
assert S == set(range(0, 28)) - {1, 26}
assert min(range(2, 8)) == 2  # can't make 1
# pairs spoken
for s, (a, b) in {8: (2, 6), 9: (2, 7), 10: (3, 7), 11: (4, 7), 12: (5, 7), 13: (6, 7)}.items():
    assert a + b == s
assert set(range(0, 14)) - {1} <= S
# mirror: s -> 27 - s
assert all((27 - s) in S for s in S)
assert 27 - 0 == 27 and 27 - 13 == 14 and 27 - 1 == 26
assert len(range(0, 28)) == 28 and 28 - 2 == 26
# different sums -> different results (injective)
assert len({28 - 2 * s for s in S}) == len(S)

# Solution 2: range and parity
assert max(R) == 28 and min(R) == 1 - sum(range(2, 8)) == -26
assert all(r % 2 == 0 for r in R)
evens = [x for x in range(-26, 29) if x % 2 == 0]
assert len(evens) == 28
assert set(evens) - set(R) == {26, -24}
assert 28 - 26 == 2 and -24 - (-26) == 2

# Traps
assert len(R) == 2 ** 6 == 64                       # 64 sign patterns (bank note)
assert 28 - 2 * (2 + 5) == 28 - 2 * (3 + 4) == 14   # two patterns, same result (drop 14)
assert len(range(0, 28)) == 28                      # 28: every sum 0..27 (bank note)
assert 28 - 1 == 27                                 # 27: drop only the 1 gap
assert len([r for r in set(R) if r >= 0]) == 14     # 14: only results of zero or more
assert -26 in R

# Variant: 1 [] 2 [] 3 [] 4 [] 5
V = results(5)
assert len(V) == 16 and len(set(V)) == 13
assert sum(range(1, 6)) == 15 and sum(range(2, 6)) == 14
SV = subset_sums(range(2, 6))
assert SV == set(range(0, 15)) - {1, 13}
assert set(range(6, 10)) <= {a + b for a, b in combinations(range(2, 6), 2)}  # pairs give 6..9
assert all((14 - s) in SV for s in SV)
assert len(range(0, 15)) == 15 and 15 - 2 == 13
print("all checks pass: answer 26, variant 13")
