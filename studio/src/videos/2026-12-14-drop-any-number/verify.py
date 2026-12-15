"""Verify amc_practice_amc8_mixed_template:c1-208 (2026-12-14-drop-any-number).

Six different positive whole numbers sum to 150; removing any one leaves five with a whole-number mean.
Greatest possible largest number? Choices 75, 100, 125, 135, 145; correct_index 0 -> 75.
"""

CHOICES = [75, 100, 125, 135, 145]
CORRECT_INDEX = 0


def ok(nums, total, left):
    return (len(set(nums)) == len(nums) and min(nums) > 0 and sum(nums) == total
            and all((total - x) % left == 0 for x in nums))


def best_largest(total, k):
    """Brute force: k distinct positive ints summing to total, every removal -> whole mean of k-1."""
    best = None

    def rec(start, chosen, remaining, slots):
        nonlocal best
        if slots == 1:
            if remaining >= start and ok(chosen + [remaining], total, k - 1):
                if best is None or remaining > best[0]:
                    best = (remaining, chosen + [remaining])
            return
        # remaining must fit `slots` increasing numbers >= start
        v = start
        while v * slots + slots * (slots - 1) // 2 <= remaining:
            rec(v + 1, chosen + [v], remaining - v, slots - 1)
            v += 1

    rec(1, [], total, k)
    return best


# ---- main question
ans, lst = best_largest(150, 6)
assert ans == 75 and CHOICES[CORRECT_INDEX] == 75, (ans, lst)
assert lst == [5, 10, 15, 20, 25, 75], lst
print("main:", ans, lst)

# Solution 1 statements
assert all((150 - x) % 5 == 0 for x in lst)          # every removal works
assert 150 % 5 == 0
assert (150 - 7) == 143 and 143 % 5 != 0              # "if seven were on the list ... 143"
chain = [150]
for s in [5, 10, 15, 20, 25]:
    chain.append(chain[-1] - s)
assert chain == [150, 145, 135, 120, 100, 75], chain  # spoken subtraction chain
assert 5 + 10 + 15 + 20 + 25 == 75
assert (150 - 75) // 5 == 15 and (150 - 5) == 145 and 145 // 5 == 29 and 145 % 5 == 0  # check line

# Solution 2: shrink by five
assert 150 // 5 == 30 and 1 + 2 + 3 + 4 + 5 == 15 and 30 - 15 == 15 and 15 * 5 == 75
# brute force: six different positive whole numbers summing to 30 -> largest at most 15
import itertools
mx = max(max(c) for c in itertools.combinations(range(1, 31), 6) if sum(c) == 30)
assert mx == 15, mx

# Every candidate value in the 5x-shrunk world is fine: removal condition automatically holds
for x in [5, 10, 15, 20, 25, 75]:
    assert (150 - x) % 5 == 0

# Traps
# 145: take away only 5 -> other five must sum to 5: impossible (needs >= 75 as multiples of 5, >= 15 at all)
assert 150 - 5 == 145
# 135: skip the rule, others 1..5 -> 150 - 15 = 135; removing 1 leaves 149, not multiple of 5
assert 150 - (1 + 2 + 3 + 4 + 5) == 135 and (150 - 1) == 149 and 149 % 5 != 0
assert not ok([1, 2, 3, 4, 5, 135], 150, 5)
# 125: take away only 25
assert 150 - 25 == 125
# 100: take away 5, 10, 15, 20 but not 25
assert 150 - (5 + 10 + 15 + 20) == 100
# Each wrong choice is impossible: the other five (distinct multiples of 5) need at least 75
for w in [100, 125, 135, 145]:
    assert 150 - w < 75
    # brute check: no valid list has largest == w
    assert ans < w

# ---- variant: five different positive whole numbers sum to 102, removing any one -> whole mean of four
vans, vlst = best_largest(102, 5)
assert vans == 70 and vlst == [2, 6, 10, 14, 70], (vans, vlst)
assert 102 % 4 == 2
assert all(x % 4 == 2 for x in vlst)
assert 2 + 6 + 10 + 14 == 32 and 102 - 32 == 70 and 70 % 4 == 2
assert (102 - 70) // 4 == 8 and (102 - 2) // 4 == 25
print("variant:", vans, vlst)

# Recap claim: in any valid list every number leaves the same remainder as the total (divide by count left)
for total, k in [(150, 6), (102, 5), (40, 4)]:
    def gen(start, remaining, slots, chosen):
        if slots == 1:
            if remaining >= start:
                yield chosen + [remaining]
            return
        v = start
        while v * slots + slots * (slots - 1) // 2 <= remaining:
            yield from gen(v + 1, remaining - v, slots - 1, chosen + [v])
            v += 1
    for L in gen(1, total, k, []):
        if ok(L, total, k - 1):
            assert all(x % (k - 1) == total % (k - 1) for x in L)

# Off-scale: nothing drawn to scale (tiles are equal-size boxes, no lengths), nothing to check.
print("all checks passed")
