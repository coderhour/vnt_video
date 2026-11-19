"""Verify 2026-11-17-consecutive-sum-150 (amc_practice_amc8_number_theory_template:c1-908).

150 as a sum of consecutive positive integers: largest possible count?
Choices A 10, B 12, C 14, D 15, E 17; correct_index 3 (15).
Variant: same question for 100 (answer 8).
"""

CHOICES = [10, 12, 14, 15, 17]
CORRECT_INDEX = 3


def runs(total):
    """All (count, start) with start + ... + (start+count-1) == total, start >= 1 (brute force)."""
    out = []
    for start in range(1, total + 1):
        s, k = 0, 0
        while s < total:
            s += start + k
            k += 1
        if s == total:
            out.append((k, start))
    return sorted(out)


def stair(k):
    return k * (k + 1) // 2


# ---- the answer -------------------------------------------------------
r150 = runs(150)
print("runs of 150 (count, start):", r150)
counts = sorted({k for k, _ in r150})
assert counts == [1, 3, 4, 5, 12, 15], counts
best = max(counts)
assert best == CHOICES[CORRECT_INDEX] == 15
assert (15, 3) in r150 and sum(range(3, 18)) == 150
assert (12, 7) in r150 and sum(range(7, 19)) == 150

# ---- hook: ten? twelve? ----------------------------------------------
assert 10 not in counts and 12 in counts

# ---- Solution 1: staircase + lift ------------------------------------
# 1..k by pairing ends
assert stair(10) == 5 * 11 == 55
assert stair(12) == 6 * 13 == 78
assert stair(16) == 8 * 17 == 136
assert stair(17) == 136 + 17 == 153 > 150
assert stair(15) == 136 - 16 == 120
# k numbers starting at a = staircase(k) + k*(a-1): leftover must be a multiple of k
def lift(total, k):
    left = total - stair(k)
    return left, (left >= 0 and left % k == 0), (left // k if left >= 0 and left % k == 0 else None)
assert lift(150, 16) == (14, False, None)        # 14 left, not a multiple of 16
assert lift(150, 15) == (30, True, 2)            # 30 = 15 x 2, lift by 2 -> 3..17
assert lift(150, 10) == (95, False, None)        # 95 not a multiple of 10
assert lift(150, 12) == (72, True, 6)            # 72 = 12 x 6 -> 7..18
assert 3 + 14 == 17 and 7 + 11 == 18
# any count >= 17 has staircase >= 153
assert all(stair(k) > 150 for k in range(17, 200))

# ---- Solution 2: middle number / pairs --------------------------------
# odd count: sum = count x middle -> count divides 150
assert 3 + 4 + 5 == 3 * 4
odd_divs = [d for d in range(1, 151, 2) if 150 % d == 0]
assert odd_divs == [1, 3, 5, 15, 25, 75]
assert 150 // 15 == 10 and 10 - 7 == 3 and 10 + 7 == 17
assert 150 // 25 == 6 and 6 - 12 == -6          # 25 numbers: middle 6, 12 each side -> below 1
assert 150 // 75 == 2                            # worse
# odd counts that really work
assert [d for d in odd_divs if 150 // d - (d - 1) // 2 >= 1] == [1, 3, 5, 15]
# even count k: k/2 pairs, each pair (first+last) the same ODD sum, pairs x pairsum = 150
for k, a in r150:
    if k % 2 == 0:
        ps = a + (a + k - 1)
        assert ps % 2 == 1 and (k // 2) * ps == 150
odd_pair_sums = odd_divs[::-1]                   # 75, 25, 15, 5, 3, 1
pairs = [150 // p for p in odd_pair_sums]
assert pairs == [2, 6, 10, 30, 50, 150]
# pair sum must be at least count + 1 (first >= 1, last = first + count - 1)
ok_even = [2 * n for n, p in zip(pairs, odd_pair_sums) if p >= 2 * n + 1]
assert ok_even == [4, 12]
assert 150 // 6 == 25 and 7 + 18 == 25          # 6 pairs of 25: 7..18
assert 150 // 10 == 15 and 20 > 15              # 10 pairs of 15 -> 20 numbers, last alone >= 20
assert max([1, 3, 5, 15] + ok_even) == 15

# ---- traps -----------------------------------------------------------
# A 10: 10 divides 150 (middle "15"), but even count -> 5 pairs of 30, 30 is even
assert 150 % 10 == 0 and 150 // 10 == 15 and 150 // 5 == 30 and 30 % 2 == 0
# B 12: a real run 7..18, not the longest
assert 12 in counts and 12 < 15
# C 14: 7 pairs, 7 does not divide 150
assert 150 % 7 != 0 and 14 not in counts
# E 17: 1..17 = 153 > 150
assert stair(17) == 153 and 17 not in counts
assert 16 not in counts
# every wrong choice fails or is not maximal
for i, c in enumerate(CHOICES):
    if i != CORRECT_INDEX:
        assert c not in counts or c < best

# ---- variant: 100 ----------------------------------------------------
r100 = runs(100)
print("runs of 100 (count, start):", r100)
c100 = sorted({k for k, _ in r100})
assert c100 == [1, 5, 8], c100
assert max(c100) == 8 and (8, 9) in r100 and sum(range(9, 17)) == 100
assert (5, 18) in r100 and sum(range(18, 23)) == 100
odd100 = [d for d in range(1, 101, 2) if 100 % d == 0]
assert odd100 == [1, 5, 25]
assert 100 // 5 == 20 and 100 // 25 == 4 and 4 - 12 < 1   # 25 numbers: middle 4, too small
# even: pairs x odd pair sum = 100; pair sums 25, 5, 1 -> 4, 20, 100 pairs
assert [100 // p for p in [25, 5, 1]] == [4, 20, 100]
assert 9 + 16 == 25 and 25 >= 9                  # 4 pairs of 25: 8 numbers, 9..16
assert 5 < 2 * 20 + 1                            # 20 pairs of 5: 40 numbers, impossible
assert stair(14) == 105 > 100                    # cross-check bound
print("all checks pass: answer", best, "(choice D); variant answer", max(c100))
# variant: middle pair of 9..16 is 12, 13 (sum 25); three more each way
assert 12 + 13 == 25 and 12 - 3 == 9 and 13 + 3 == 16
print("variant middle-pair check ok")
