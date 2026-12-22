"""Verify 2026-12-22-digits-none-repeat-ten (amc_practice_amc10_mixed_template:c1-413).
Positive integers < 10,000 with all digits different and digit sum 10. Answer 144 (D)."""
from itertools import combinations
from math import factorial

def ok(n, s):
    d = str(n)
    return len(set(d)) == len(d) and sum(map(int, d)) == s

def brute(s, limit=10000):
    return [n for n in range(1, limit) if ok(n, s)]

nums = brute(10)
assert len(nums) == 144
choices = [96, 120, 136, 144, 168]
assert choices.index(len(nums)) == 3  # D

by_len = {k: sum(1 for n in nums if len(str(n)) == k) for k in range(1, 5)}
assert by_len == {1: 0, 2: 8, 3: 40, 4: 96}

def sets(s, k, zero):
    digs = range(0 if zero else 1, 10)
    return [c for c in combinations(digs, k) if sum(c) == s and (not zero or 0 in c)]

# Solution 1: by length, sets with/without zero
assert sets(10, 2, False) == [(1, 9), (2, 8), (3, 7), (4, 6)]
assert sets(10, 3, False) == [(1, 2, 7), (1, 3, 6), (1, 4, 5), (2, 3, 5)]
assert sets(10, 4, False) == [(1, 2, 3, 4)]
assert sets(10, 2, True) == []  # (0,10) is not a digit pair
assert [c[1:] for c in sets(10, 3, True)] == sets(10, 2, False)
assert [c[1:] for c in sets(10, 4, True)] == sets(10, 3, False)
assert 1 + 2 + 3 + 4 == 10  # smallest four different nonzero digits already sum to 10
two = 4 * 2; three_nz = 4 * 6; three_z = 4 * (2 * 2 * 1); four_nz = 1 * 24; four_z = 4 * (3 * 3 * 2 * 1)
assert (two, three_nz, three_z, four_nz, four_z) == (8, 24, 16, 24, 72)
assert three_nz + three_z == 40 and four_nz + four_z == 96
assert two + 40 + 96 == 144
# examples on screen
assert all(ok(n, 10) for n in [19, 91, 208, 109, 190, 901, 910, 1027])
assert not ok(505, 10)
assert sorted(n for n in nums if set(str(n)) <= set("019")) == [19, 91, 109, 190, 901, 910]
assert sorted(n for n in nums if set(str(n)) == set("019") and len(str(n)) == 3) == [109, 190, 901, 910]

# Solution 2: zero as a blank. Each zero-free set T of size k (k+1 <= 4) gives (k+1)! numbers.
def sol2(s):
    tot = 0
    for k in range(1, 5):
        for T in sets(s, k, False):
            tot += factorial(k + 1) if k + 1 <= 4 else factorial(k)
    return tot
assert sol2(10) == 24 + 96 + 24 == 144
# check the claim directly: orders of {0,1,9} -> numbers after dropping a leading zero
from itertools import permutations
got = sorted(int("".join(p)) for p in permutations("019"))
assert got == [19, 91, 109, 190, 901, 910]
# {1,2,3,4}+0: leading-zero orders = the 24 four-digit numbers, the rest have 5 digits
p5 = [int("".join(p)) for p in permutations("01234")]
assert sum(1 for x in p5 if x < 10000) == 24 and sum(1 for x in p5 if x >= 10000) == 96

# Traps
assert by_len[4] == 96                       # A: only four-digit numbers
assert 144 - 24 == 120                       # B: forgets 1,2,3,4
assert 144 - 8 == 136                        # C: forgets the two-digit numbers
four_z_lead = 4 * 24                         # E: zero allowed to lead four-digit numbers
assert 8 + 40 + 24 + four_z_lead == 168 and four_z_lead - four_z == 24

# Variant: digits all different, sum 9, below 10,000 -> 98
v = brute(9)
assert len(v) == 98
assert sets(9, 1, False) == [(9,)] and sorted(n for n in v if set(str(n)) <= set("09")) == [9, 90]
assert sets(9, 2, False) == [(1, 8), (2, 7), (3, 6), (4, 5)]
assert sets(9, 3, False) == [(1, 2, 6), (1, 3, 5), (2, 3, 4)]
assert sets(9, 4, False) == []
assert sol2(9) == 2 + 24 + 72 == 98
assert 98 not in choices
print("all checks pass: 144 (D); variant 98")
