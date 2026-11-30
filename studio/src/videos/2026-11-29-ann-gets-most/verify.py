"""Verify every number in narration.json for 2026-11-29-ann-gets-most.

Question amc_practice_amc8_counting_template:c1-618: Ann, Ben, Cy, Dee share 10 identical
candies (none allowed). Ways with Ann > each of the other three? Choices 48, 63, 66, 72, 286;
correct_index 1 (63). Variant: same with 8 candies -> 35.
Run: python3 studio/src/videos/2026-11-29-ann-gets-most/verify.py
"""
from itertools import product
from math import comb

CHOICES = [48, 63, 66, 72, 286]
CORRECT_INDEX = 1


def splits(total, kids):
    return [t for t in product(range(total + 1), repeat=kids) if sum(t) == total]


def count(total, rule):
    return sum(1 for a, *rest in splits(total, 4) if rule(a, rest))


ALL10 = splits(10, 4)

# --- the answer -------------------------------------------------------------
ans = count(10, lambda a, r: a > max(r))
assert ans == 63 == CHOICES[CORRECT_INDEX]
# the only other reading (ties allowed) is not a choice -> no ambiguity
assert count(10, lambda a, r: a >= max(r)) == 81 and 81 not in CHOICES

# --- sol1: cases on Ann -----------------------------------------------------
case = {k: count(10, lambda a, r, k=k: a == k and a > max(r)) for k in range(11)}
# Ann = 3: others <= 2 each -> at most 3+2+2+2 = 9 < 10
assert 3 + 2 + 2 + 2 == 9 and all(case[k] == 0 for k in range(4))
assert [case[k] for k in range(4, 11)] == [10, 18, 15, 10, 6, 3, 1]

# share counts for three kids (Ben, Cy, Dee), uncapped
def share3(n):
    return len(splits(n, 3))

# three left: Ben takes 0..3, Cy & Dee split the rest in 4, 3, 2, 1 ways -> 10
assert [len(splits(3 - b, 2)) for b in range(4)] == [4, 3, 2, 1] and share3(3) == 10
assert [share3(n) for n in range(7)] == [1, 3, 6, 10, 15, 21, 28]
assert all(share3(n) == sum(range(1, n + 2)) for n in range(7))  # "the same adding"

# big cases: Ann 10, 9, 8, 7 -> 0..3 left, nobody reaches Ann; Ann 6 -> 4 left
for k in (10, 9, 8, 7, 6):
    assert case[k] == share3(10 - k)
assert [case[k] for k in (10, 9, 8, 7)] == [1, 3, 6, 10] and case[6] == 15

# Ann 5: 21 splits of 5, ties = one kid takes all five (3 ways)
ties5 = [t for t in splits(5, 3) if max(t) >= 5]
assert share3(5) == 21 and len(ties5) == 3 and sorted(ties5) == [(0, 0, 5), (0, 5, 0), (5, 0, 0)]
assert 21 - 3 == 18 == case[5]

# Ann 4: 28 splits of 6, a kid with >= 4 is trouble. Give Ben 4, share last 2 among all three: 6
assert share3(6) == 28
ben4 = [t for t in splits(6, 3) if t[0] >= 4]
assert len(ben4) == share3(2) == 6
assert not any(sum(1 for x in t if x >= 4) >= 2 for t in splits(6, 3))  # 4+4 = 8 > 6
bad4 = [t for t in splits(6, 3) if max(t) >= 4]
assert len(bad4) == 3 * 6 == 18 and 28 - 18 == 10 == case[4]

total_cases = [10, 18, 15, 10, 6, 3, 1]
assert sum(total_cases) == 63

# --- sol2: patterns ---------------------------------------------------------
def patterns(n, cap):
    return sorted({tuple(sorted(t, reverse=True)) for t in splits(n, 3) if max(t) <= cap}, reverse=True)

def orders(p):
    return len(set(t for t in product(p, repeat=3) if sorted(t) == sorted(p)))

assert patterns(6, 3) == [(3, 3, 0), (3, 2, 1), (2, 2, 2)]
assert [orders(p) for p in patterns(6, 3)] == [3, 6, 1] and 3 + 6 + 1 == 10
assert patterns(5, 4) == [(4, 1, 0), (3, 2, 0), (3, 1, 1), (2, 2, 1)]
assert [orders(p) for p in patterns(5, 4)] == [6, 6, 3, 3] and 6 + 6 + 3 + 3 == 18

# --- traps (each simulates the wrong rule) ---------------------------------
# 286: no rule for Ann at all
assert len(ALL10) == 286 == comb(13, 3)
# 66: forget the ties when Ann gets five (a kid may equal Ann only when Ann = 5)
t66 = count(10, lambda a, r: a > max(r) or (a == 5 and max(r) == 5))
assert t66 == 66 and t66 - 63 == 3
# 72: when Ann gets four, remove only kids with five or six (keep exactly-four kids)
t72 = count(10, lambda a, r: (a > max(r)) if a != 4 else max(r) <= 4)
assert t72 == 72
exact4 = [r for a, *r in ALL10 if a == 4 and max(r) == 4]
assert len(exact4) == 9 and all(sum(1 for x in r if x == 4) == 1 for r in exact4)
assert [sum(1 for r in exact4 if r[i] == 4) for i in range(3)] == [3, 3, 3]  # three ways per kid
# 48: Ann must beat everyone by at least two
t48 = count(10, lambda a, r: a >= max(r) + 2)
assert t48 == 48
assert 4 > 3  # "four beats three"

# --- variant: 8 candies -----------------------------------------------------
var = count(8, lambda a, r: a > max(r))
assert var == 35
vcase = {k: count(8, lambda a, r, k=k: a == k and a > max(r)) for k in range(9)}
assert 2 + 1 + 1 + 1 == 5 and vcase[2] == vcase[1] == vcase[0] == 0  # Ann 2: at most 5
assert patterns(5, 2) == [(2, 2, 1)] and orders((2, 2, 1)) == 3 == vcase[3]
assert share3(4) == 15 and len([t for t in splits(4, 3) if max(t) >= 4]) == 3 and vcase[4] == 12
assert [vcase[k] for k in (5, 6, 7, 8)] == [10, 6, 3, 1]
assert 3 + 12 + 10 + 6 + 3 + 1 == 35

print("all checks pass: answer", ans, "variant", var)
