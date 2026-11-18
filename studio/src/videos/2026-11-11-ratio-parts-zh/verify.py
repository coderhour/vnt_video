"""Verify every number in the ratio-and-proportion formula video (run: python3 verify.py)."""
from fractions import Fraction as F
from itertools import product


def split(total, *parts):
    """Bar model: total into sum(parts) equal blocks; returns (block, shares) or None if not whole."""
    n = sum(parts)
    if total % n:
        return None
    blk = total // n
    return blk, [p * blk for p in parts]


# --- Hook / proof: boys:girls = 3:5, 40 kids (original) ---
assert 3 + 5 == 8 and 40 // 8 == 5 and 40 % 8 == 0
blk, (boys, girls) = split(40, 3, 5)
assert blk == 5 and boys == 15 and girls == 25 and boys + girls == 40
assert F(boys, girls) == F(3, 5) and F(3, 8) * 40 == 15 and F(5, 8) * 40 == 25
# brute force: the only (boys, girls) with sum 40 and ratio 3:5
assert [(b, 40 - b) for b in range(41) if 5 * b == 3 * (40 - b)] == [(15, 25)]
# groups argument: 40 kids / 8 per group = 5 groups; each group puts 1 kid in each of 8 blocks
assert 40 // (3 + 5) == 5
# difference: girls - boys = (5 - 3) blocks = 2 blocks = 10 kids
assert 5 - 3 == 2 and 2 * 5 == 10 == girls - boys
# scaling: cut each block in half -> 6:10, same ratio; backwards 15:25 / 5 = 3:5
assert F(6, 10) == F(3, 5) and (3 * 2, 5 * 2) == (6, 10) and (15 // 5, 25 // 5) == (3, 5)
# "What it says" check: 1:1 of 10 -> 1/2 * 10 = 5 each
assert F(1, 1 + 1) * 10 == 5

# --- Proof identities over many values ---
for m, n, t, k in product(range(1, 9), range(1, 9), range(1, 9), range(1, 6)):
    a, b = m * t, n * t                      # m blocks and n blocks of size t
    total = a + b
    assert total == (m + n) * t
    assert F(m, m + n) * total == a and F(n, m + n) * total == b
    assert b - a == (n - m) * t              # gap = (n - m) blocks (signed)
    assert F(k * a, k * b) == F(a, b) == F(m, n)   # a:b = ka:kb
    # adding the same number keeps the ratio only when m == n
    assert (F(a + 1, b + 1) == F(a, b)) == (m == n)
    # adding the same number keeps the difference
    assert (b + 1) - (a + 1) == b - a

# --- Example 1 (bank amc_practice_amc8_arithmetic_template:c1-310, "Ann" renamed "Ava"): 120 dollars, 1:2:5 ---
blk, (ava, ben, cara) = split(120, 1, 2, 5)
assert 1 + 2 + 5 == 8 and blk == 15 and (ava, ben, cara) == (15, 30, 75)
assert 5 - 1 == 4 and 4 * 15 == 60 == cara - ava
# bank choices 8, 15, 30, 45, 60 (not shown: Example 1 has no choices); bank answer index 4 = 60 ok

# --- Example 2 (bank amc_practice_amc8_arithmetic_template:c1-325): Ali:Bea 7:3 vs 3:2, Bea +12 ---
def bea_gain(T):
    return F(2, 5) * T - F(3, 10) * T
sols = [T for T in range(1, 1000) if T % 10 == 0 and T % 5 == 0 and bea_gain(T) == 12]
assert sols == [120]
assert 7 + 3 == 10 and 3 + 2 == 5 and (3 * 2, 2 * 2) == (6, 4) and 6 + 4 == 10
assert 4 - 3 == 1 and 10 * 12 == 120
assert F(3, 10) * 120 == 36 and F(4, 10) * 120 == 48 and 48 - 36 == 12
# wrong choices
assert 12 // 3 == 4 and 10 * 4 == 40          # 40: if 12 were Bea's first share (3 blocks of 4)
assert 5 * 12 == 60                            # 60: skip doubling, 3:2 has 5 blocks of 12
assert F(3, 10) * 100 == 30 and F(2, 5) * 100 == 40 and 40 - 30 == 10   # 100: only 10 more
assert F(3, 10) * 150 == 45 and F(2, 5) * 150 == 60 and 60 - 45 == 15   # 150: 15 more
# bank answer index 3 = 120 ok

# --- Example 3 (bank amc_practice_amc8_arithmetic_template:c1-345): 3:5, +4 each -> 2:3, +x each -> 3:4 ---
sols = []
for blk in range(1, 100):
    b0, g0 = 3 * blk, 5 * blk
    b1, g1 = b0 + 4, g0 + 4
    if 3 * b1 != 2 * g1:
        continue
    for x in range(1, 200):
        if 4 * (b1 + x) == 3 * (g1 + x):
            sols.append((b0, g0, b1, g1, x))
assert sols == [(12, 20, 16, 24, 8)]
# gaps: 3:5 -> 2 blocks, 2:3 -> 1, 3:4 -> 1; scale to 2 blocks: 4:6, 6:8
assert (5 - 3, 3 - 2, 4 - 3) == (2, 1, 1)
assert (2 * 2, 3 * 2) == (4, 6) and (3 * 2, 4 * 2) == (6, 8) and 6 - 4 == 2 and 8 - 6 == 2
# boys 3 -> 4 -> 6 blocks; first join = 1 block = 4 boys; block = 4
assert 4 - 3 == 1 and 4 // 1 == 4
assert (3 * 4, 5 * 4) == (12, 20) and (12 + 4, 20 + 4) == (16, 24) and F(16, 24) == F(2, 3)
assert 6 - 4 == 2 and 2 * 4 == 8 and 8 + 8 == 16
assert (6 * 4, 8 * 4) == (24, 32) and F(24, 32) == F(3, 4)
# gap in kids stays 8 = 2 blocks of 4 throughout
assert 20 - 12 == 24 - 16 == 32 - 24 == 8 == 2 * 4
# wrong choices: 8 = boys (or girls) alone in 2nd join; 12 = boys at start; 20 = girls at start;
# 24 = girls before the 2nd join (also boys at the end)
b0, g0, b1, g1, x = sols[0]
assert x == 8 and b0 == 12 and g0 == 20 and g1 == 24 == b1 + x and 2 * x == 16

# --- Traps (on the 3:5, 40 class) ---
assert F(5, 8) * 40 == 25                      # backwards order: 25 "boys"
assert F(3, 5) * 40 == 24                      # 3:5 read as 3/5 of the class
assert F(3 + 1, 5 + 1) == F(4, 6) == F(2, 3) != F(3, 5)   # adding 1 each breaks 3:5

# --- Pro tips ---
# lowest terms + whole numbers => total is a multiple of m + n: 3:5 class of 40 yes, 42 no
assert split(40, 3, 5) is not None and split(42, 3, 5) is None
assert [T for T in range(1, 100) if any(5 * b == 3 * (T - b) for b in range(T + 1))] == list(range(8, 100, 8))
print("all checks pass")
