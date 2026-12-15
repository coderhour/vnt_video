"""Verify 2026-12-15-no-pair-sums-to-five.

Question amc_practice_amc10_mock_test_template:c2-025: how many subsets of {1..20} (empty set included)
have no two different elements whose sum is divisible by 5?  Choices 4804, 4805, 4960, 5120, 15376; correct_index 1.
"""
from itertools import combinations
from math import comb


def good(sub, m):
    return all((a + b) % m for a, b in combinations(sub, 2))


def brute(n, m):
    nums = list(range(1, n + 1))
    count = 0
    for mask in range(1 << n):
        sub = [nums[i] for i in range(n) if mask >> i & 1]
        if good(sub, m):
            count += 1
    return count


# ---- the question -------------------------------------------------------
N, M = 20, 5
total = brute(N, M)
assert total == 4805, total
choices = [4804, 4805, 4960, 5120, 15376]
assert choices.index(total) == 1  # bank correct_index

# remainder classes: 4 numbers each
cls = {r: [x for x in range(1, N + 1) if x % M == r] for r in range(M)}
assert cls[0] == [5, 10, 15, 20] and cls[1] == [1, 6, 11, 16] and cls[4] == [4, 9, 14, 19]
assert cls[2] == [2, 7, 12, 17] and cls[3] == [3, 8, 13, 18]
assert all(len(v) == 4 for v in cls.values())
# which remainder pairs add to a multiple of 5
bad_pairs = {(r, s) for r in range(M) for s in range(r, M) if (r + s) % M == 0}
assert bad_pairs == {(0, 0), (1, 4), (2, 3)}
# same class 1+1=2, 2+2=4, 3+3=6->1, 4+4=8->3: never 0
assert [(2 * r) % 5 for r in range(1, 5)] == [2, 4, 1, 3]
# examples on screen: 1+4=5, 6+9=15, 11+19=30, 5+10=15, 2+3=5, 7+13=20; 1+6=7 is fine
for a, b in [(1, 4), (6, 9), (11, 19), (5, 10), (2, 3), (7, 13)]:
    assert (a + b) % 5 == 0
assert (1 + 6) % 5 != 0 and (2 + 7) % 5 != 0

# multiples of 5: none or exactly one -> 1 + 4 = 5
zero_ways = sum(1 for k in range(5) for s in combinations(cls[0], k) if good(s, M))
assert zero_ways == 5 == 1 + 4
# pair (1,4): pick a side.  empty 1, only-1s 15, only-4s 15 -> 31
side = 2 ** 4 - 1
assert side == 15
pair_ways = sum(1 for mask in range(1 << 8)
                if good([v for i, v in enumerate(cls[1] + cls[4]) if mask >> i & 1], M))
assert pair_ways == 31 == 1 + 15 + 15 == 16 + 16 - 1
pair23 = sum(1 for mask in range(1 << 8)
             if good([v for i, v in enumerate(cls[2] + cls[3]) if mask >> i & 1], M))
assert pair23 == 31
assert 5 * 31 * 31 == 4805 and 31 * 31 == 961 and 5 * 961 == 4805
# groups are independent: brute count == product
assert total == zero_ways * pair_ways * pair23

# ---- solution 2: count the banned, subtract (per group) --------------------
# multiples of 5: 16 subsets, 11 have two or more (6 + 4 + 1)
assert 2 ** 4 == 16 and comb(4, 2) + comb(4, 3) + comb(4, 4) == 11 and 16 - 11 == 5
# pair (1,4): 2^8 = 256 subsets; banned = at least one 1-number AND at least one 4-number = 15*15 = 225
assert 2 ** 8 == 256 and 15 * 15 == 225 and 256 - 225 == 31
# check 225 by brute force
assert sum(1 for mask in range(1 << 8) if (mask & 0b1111) and (mask >> 4)) == 225

# ---- the hook: over a million subsets, more or fewer than 5000 survive? ------------
assert 2 ** 20 == 1048576 and total < 5000

# ---- traps --------------------------------------------------------------
assert total - 1 == 4804                      # A: forgot the empty set
assert 5 * 31 * 32 == 4960                    # C: one pair counted as 2^5 = 32
assert 2 ** 5 == 32
assert 5 * 32 * 32 == 5120                    # D: empty choice counted twice in both pairs (16 + 16 = 32)
assert 16 + 16 == 32
assert 16 * 31 * 31 == 15376                  # E: any number of multiples of 5 (2^4 = 16)
# a tempting "multiples of 5 can't be used at all" slip -> 961 (not a choice, mention only if needed)
assert 31 * 31 == 961 and 961 not in choices

# ---- variant: subsets of {1..12}, no two different elements summing to a multiple of 6 -----
VN, VM = 12, 6
v = brute(VN, VM)
assert v == 441, v
vcls = {r: [x for x in range(1, VN + 1) if x % VM == r] for r in range(VM)}
assert vcls[0] == [6, 12] and vcls[3] == [3, 9] and vcls[1] == [1, 7] and vcls[5] == [5, 11]
assert vcls[2] == [2, 8] and vcls[4] == [4, 10]
vbad = {(r, s) for r in range(VM) for s in range(r, VM) if (r + s) % VM == 0}
assert vbad == {(0, 0), (3, 3), (1, 5), (2, 4)}   # twist: 3 + 3 = 6 too
assert 1 + 2 == 3                                  # at most one of {6,12}; at most one of {3,9}
assert 2 ** 2 + 2 ** 2 - 1 == 7 == 1 + 3 + 3        # each opposite pair
assert 3 * 3 * 7 * 7 == 441 == 21 ** 2
# the trap inside the variant: forgetting 3+3 gives 4 * 3 * 7 * 7
assert 4 * 3 * 7 * 7 == 588 and brute(VN, VM) != 588

print("all checks pass: answer 4805 (choice B), variant 441")
