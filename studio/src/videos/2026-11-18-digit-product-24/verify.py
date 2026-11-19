"""Verify 2026-11-18-digit-product-24 (amc_practice_amc8_mixed_template:c1-447).

How many whole numbers from 1 to 999 have digits whose product is 24?
Choices: A 19, B 21, C 24, D 25, E 27. correct_index 3 (D = 25).
"""
import json
import subprocess
from itertools import product
from math import prod

CHOICES = [19, 21, 24, 25, 27]
CORRECT_INDEX = 3


def dprod(n):
    return prod(int(c) for c in str(n))


def hits(target, lo=1, hi=999):
    return [n for n in range(lo, hi + 1) if dprod(n) == target]


# ---- brute force ----
nums = hits(24)
answer = len(nums)
assert answer == 25 and CHOICES[CORRECT_INDEX] == answer, (answer, nums)

# check the bank's correct_index from the bank file itself
try:
    out = subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
                          "amc_practice_amc8_mixed_template:c1-447"], capture_output=True, text=True,
                         cwd="/home/brad/code/vnt_video", check=True).stdout
    q = json.loads(out)
    assert q["correct_index"] == CORRECT_INDEX
    assert [int(c.strip("\\()")) for c in q["choices"]] == CHOICES
    print("bank: correct_index and choices match")
except (OSError, subprocess.CalledProcessError, json.JSONDecodeError) as e:
    print("bank check skipped:", e)

# ---- Solution 1: split by number of digits ----
one = [n for n in nums if n < 10]
two = [n for n in nums if 10 <= n < 100]
three = [n for n in nums if n >= 100]
assert one == []                       # no single digit is 24
assert two == [38, 46, 64, 83]         # 3x8, 4x6, each in two orders
assert len(two) == 4
assert 24 // 2 == 12 and 12 > 9        # 2 x 12: twelve is not a digit

# digit sets (sorted multisets) for three digits, listed by biggest digit
sets = sorted({tuple(sorted(str(n))) for n in three}, key=lambda s: (-int(s[2]), s))
sets = [tuple(int(c) for c in s) for s in sets]
assert sets == [(1, 3, 8), (1, 4, 6), (2, 2, 6), (2, 3, 4)], sets
# biggest-digit walk
assert 24 // 8 == 3        # biggest 8: others make 3 -> 1,3
assert 24 // 6 == 4        # biggest 6: others make 4 -> 1,4 or 2,2
assert 24 % 7 and 24 % 5   # 7, 5 don't divide 24
assert 24 // 4 == 6        # biggest 4: others make 6, both <= 4 -> 2,3
assert 24 // 3 == 8 and 8 not in {a * b for a in (1, 2, 3) for b in (1, 2, 3)}  # biggest 3: no pair makes 8
assert 2 * 2 * 2 == 8      # biggest digit <= 2: at most 8
for big in (1, 2, 3):
    assert not any(a * b * c == 24 for a, b, c in product(range(1, big + 1), repeat=3))
# orders
orders = {s: sum(1 for n in three if tuple(sorted(int(c) for c in str(n))) == s) for s in sets}
assert orders == {(1, 3, 8): 6, (1, 4, 6): 6, (2, 2, 6): 3, (2, 3, 4): 6}
assert 3 * 2 * 1 == 6
assert sorted(n for n in three if sorted(str(n)) == list("138")) == [138, 183, 318, 381, 813, 831]
assert sorted(n for n in three if sorted(str(n)) == list("226")) == [226, 262, 622]
assert 6 + 6 + 6 + 3 == 21 == len(three)
assert 21 + 4 == 25

# ---- Solution 2: share the factors 2,2,2,3 among digit boxes ----
assert 2 * 2 * 2 * 3 == 24
assert 3 * 4 == 12 > 9     # the box with the 3 can take at most one 2


def ways(boxes, twos):
    """ordered ways to split `twos` 2s among `boxes` boxes, each box <= 3 twos (8 max)."""
    return sum(1 for t in product(range(4), repeat=boxes) if sum(t) == twos)


three_alone = ways(2, 3)        # 3-0, 2-1, 1-2, 0-3
three_with_two = ways(2, 2)     # 2-0, 1-1, 0-2
assert (three_alone, three_with_two) == (4, 3)
assert 3 * (4 + 3) == 21 == len(three)
# two boxes: 2 spots for the 3; alone -> other is 8 (1 way); with a 2 -> 6, other is 4 (1 way)
assert 2 * (ways(1, 3) + ways(1, 2)) == 4 == len(two)

# ---- traps ----
trap = {}
trap["B"] = len(three)                                       # only three-digit numbers
trap["A"] = len(two) + 6 + 6 + 3                             # missed {2,3,4}: 4 + 6 + 6 + 3
assert trap["A"] == len(two) + len(three) - orders[(2, 3, 4)]
trap["C"] = 4 * 6                                            # only three-digit, six orders for every set
assert len(sets) == 4
assert 2 * 12 == 24 and 12 > 9                              # 2 x 12 is not a valid digit pair
trap["E"] = 3 * 2 + len(three)                               # kept 2x12 as a 3rd pair: 3 pairs x 2 orders = 6, + 21
assert 3 * 2 + 21 == 27
assert trap == {"A": 19, "B": 21, "C": 24, "E": 27}, trap
assert sorted(trap.values()) == [c for c in CHOICES if c != answer]

# ---- variant: digit product 16 ----
v = hits(16)
vtwo = [n for n in v if n < 100]
vthree = [n for n in v if n >= 100]
assert [n for n in v if n < 10] == []
assert vtwo == [28, 44, 82]                                  # 2x8 two ways, 4x4 once
vsets = sorted({tuple(sorted(int(c) for c in str(n))) for n in vthree})
assert vsets == [(1, 2, 8), (1, 4, 4), (2, 2, 4)]
vorders = {s: sum(1 for n in vthree if tuple(sorted(int(c) for c in str(n))) == s) for s in vsets}
assert vorders == {(1, 2, 8): 6, (1, 4, 4): 3, (2, 2, 4): 3}
assert 6 + 3 + 3 == 12 == len(vthree)
assert 12 + 3 == 15 == len(v)
assert 16 // 8 == 2 and 16 // 4 == 4 and 16 % 7 and 16 % 6 and 16 % 5 and 16 % 3
assert not any(a * b * c == 16 for a, b, c in product(range(1, 3), repeat=3))  # digits <= 2: max 8
# factor-sharing check for the variant: 16 = 2^4 among 3 boxes, each <= 3 twos
assert ways(3, 4) == 12 and ways(2, 4) == 3

print("answer:", answer, "->", "ABCDE"[CORRECT_INDEX])
print("two-digit:", two, " three-digit sets:", orders)
print("traps:", trap)
print("variant (product 16):", len(v), v)
print("all checks pass")
