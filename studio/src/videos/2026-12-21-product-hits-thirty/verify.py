"""Checks for 2026-12-21-product-hits-thirty (amc_practice_amc10_mixed_template:c4-117).
3-element subsets of {1..30} whose product is divisible by 30. Answer 1285 (choice C)."""
from itertools import combinations
from math import comb, prod

N = 30
nums = range(1, N + 1)
choices = [406, 441, 1285, 1341, 2775]
correct_index = 2

# Brute force
good = sum(1 for t in combinations(nums, 3) if prod(t) % 30 == 0)
total = comb(N, 3)
assert total == 4060 == 30 * 29 * 28 // 6
assert good == 1285 == choices[correct_index]
bad = total - good
assert bad == 2775

# Why: 30 = 2 x 3 x 5 (each once), so product divisible by 30 <=> some element even, some mult of 3, some mult of 5
for t in combinations(nums, 3):
    p = prod(t)
    assert (p % 30 == 0) == (p % 2 == 0 and p % 3 == 0 and p % 5 == 0)

def avoid(ps, n=N):
    return [k for k in range(1, n + 1) if all(k % p for p in ps)]

# counts of numbers avoiding each set of primes
cnt = {ps: len(avoid(ps)) for ps in [(2,), (3,), (5,), (2, 3), (2, 5), (3, 5), (2, 3, 5)]}
assert cnt == {(2,): 15, (3,): 20, (5,): 24, (2, 3): 10, (2, 5): 12, (3, 5): 16, (2, 3, 5): 8}
# block reasoning: per 6 -> {1,5}, per 10 -> {1,3,7,9}, per 15 -> {1,2,4,7,8,11,13,14}
assert avoid((2, 3), 6) == [1, 5] and 5 * 2 == 10
assert avoid((2, 5), 10) == [1, 3, 7, 9] and 3 * 4 == 12
assert avoid((3, 5), 15) == [1, 2, 4, 7, 8, 11, 13, 14] and 2 * 8 == 16
assert avoid((2, 3, 5)) == [1, 7, 11, 13, 17, 19, 23, 29]
# multiples counts used on screen
assert N // 2 == 15 and N // 3 == 10 and N // 5 == 6

C = {ps: comb(c, 3) for ps, c in cnt.items()}
assert C == {(2,): 455, (3,): 1140, (5,): 2024, (2, 3): 120, (2, 5): 220, (3, 5): 560, (2, 3, 5): 56}
assert 15 * 14 * 13 // 6 == 455 and 20 * 19 * 18 // 6 == 1140 and 24 * 23 * 22 // 6 == 2024
assert 10 * 9 * 8 // 6 == 120 and 12 * 11 * 10 // 6 == 220 and 16 * 15 * 14 // 6 == 560 and 8 * 7 * 6 // 6 == 56

# each "avoid" count by brute force over triples
for ps, c in C.items():
    assert c == sum(1 for t in combinations(nums, 3) if all(prod(t) % p for p in ps))

singles = 455 + 1140 + 2024
pairs = 120 + 220 + 560
assert singles == 3619 and pairs == 900
assert singles - pairs + 56 == 2775
assert 4060 - 2775 == 1285

# Venn regions (bad triples by EXACTLY which primes are missing), filled from the middle
def missing(t):
    return tuple(p for p in (2, 3, 5) if prod(t) % p)
from collections import Counter
reg = Counter(missing(t) for t in combinations(nums, 3))
assert reg[(2, 3, 5)] == 56
assert reg[(2, 3)] == 120 - 56 == 64
assert reg[(2, 5)] == 220 - 56 == 164
assert reg[(3, 5)] == 560 - 56 == 504
assert reg[(2,)] == 455 - 64 - 164 - 56 == 171
assert reg[(3,)] == 1140 - 64 - 504 - 56 == 516
assert reg[(5,)] == 2024 - 164 - 504 - 56 == 1300
assert 56 + 64 + 164 + 504 + 171 + 516 + 1300 == 2775
assert reg[()] == 1285
# grouped sums used on screen
assert 56 + 64 + 164 + 504 == 788 and 171 + 516 + 1300 == 1987 and 788 + 1987 == 2775

# Traps
assert comb(29, 2) == 406                     # A: only subsets containing 30
assert sum(1 for t in combinations(nums, 3) if 30 in t) == 406
assert 4060 - singles == 441                  # B: subtract singles only
assert 4060 - (singles - pairs) == 1341       # D: forgot the +56
assert bad == 2775                            # E: the complement itself
# A is too small: e.g. {5, 6, 7} works without 30
assert 5 * 6 * 7 == 210 and 210 % 30 == 0

# Variant: 3-element subsets of {1..10}, product divisible by 30
V = 10
vt = comb(V, 3)
assert vt == 120
vc = {ps: len(avoid(ps, V)) for ps in [(2,), (3,), (5,), (2, 3), (2, 5), (3, 5), (2, 3, 5)]}
assert vc == {(2,): 5, (3,): 7, (5,): 8, (2, 3): 3, (2, 5): 4, (3, 5): 5, (2, 3, 5): 2}
assert avoid((2, 3), V) == [1, 5, 7] and avoid((2, 5), V) == [1, 3, 7, 9]
assert avoid((3, 5), V) == [1, 2, 4, 7, 8] and avoid((2, 3, 5), V) == [1, 7]
vC = {ps: comb(c, 3) for ps, c in vc.items()}
assert vC == {(2,): 10, (3,): 35, (5,): 56, (2, 3): 1, (2, 5): 4, (3, 5): 10, (2, 3, 5): 0}
vbad = 10 + 35 + 56 - 1 - 4 - 10 + 0
assert vbad == 86 and 10 + 35 + 56 == 101 and 1 + 4 + 10 == 15
vgood = sum(1 for t in combinations(range(1, V + 1), 3) if prod(t) % 30 == 0)
assert vgood == vt - vbad == 34
# variant direct check: must contain 5 or 10
print("all checks pass: answer 1285 (C), variant 34")
