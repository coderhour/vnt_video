"""Verify 2026-12-24-lucas-block-tower (amc_practice_amc8_counting_template:c1-253).
Tower of 2 red, 2 green, 2 yellow (same color looks alike), no equal blocks touching. Answer 30 (choice B). Variant RRGGY -> 12."""
from itertools import combinations, permutations
from math import factorial as F

CHOICES, CORRECT = [24, 30, 36, 48, 90], 1
COL = dict(red="R", green="G", yellow="Y")
word = lambda s: "".join(COL[w] for w in s.replace(",", "").replace(" or", "").split())


def towers(s): return set(permutations(s))
def touch(t): return {a for a, b in zip(t, t[1:]) if a == b}
def good(t): return not touch(t)


ALL = towers("RRGGYY")
ANS = sum(map(good, ALL))
assert ANS == 30 == CHOICES[CORRECT]
assert good(word("red, green, red, yellow, green, yellow")) and tuple(word("red, green, red, yellow, green, yellow")) in ALL

# ---- Solution 1: glue
assert F(6) == 720 and 720 // 2 // 2 // 2 == 90 == len(ALL)
def glued(cs, pool): return sum(set(cs) <= touch(t) for t in pool)
assert all(glued(c, ALL) == F(5) // 4 == 120 // 4 for c in "RGY")
one = 3 * 120 // 4
two = [glued(p, ALL) for p in combinations("RGY", 2)]
assert one == 90 and two == [F(4) // 2] * 3 == [12] * 3 and sum(two) == 36
assert glued("RGY", ALL) == F(3) == 6
run = [90, 90 - one, 90 - one + 36, 90 - one + 36 - 6]
assert run == [90, 0, 36, 30]
for t in ALL:   # net count of a tower with j touching pairs: taken away j times, added back C(j,2) times
    j = len(touch(t))
    if j == 2: assert len(list(combinations(touch(t), 2))) == 1
    if j == 3: assert len(list(combinations(touch(t), 2))) == 3

# ---- Solution 2: drop the yellows into the red/green stacks
RG = towers("RRGG")
assert len(RG) == F(4) // 4 == 24 // 4 == 6 == 2 + 2 + 2          # the three cases are all the stacks
by = {j: {"".join(t) for t in RG if len(touch(t)) == j} for j in range(3)}
assert by == {0: {"RGRG", "GRGR"}, 1: {word("red, green, green, red"), word("green, red, red, green")}, 2: {"RRGG", "GGRR"}}
def drop(s):
    out = set()
    for i, j in combinations(range(5), 2):     # different gaps
        t = s[:i] + "Y" + s[i:j] + "Y" + s[j:]
        if good(t): out.add(t)
    return out
n = {j: {len(drop(s)) for s in by[j]} for j in by}
assert n == {0: {5 * 4 // 2}, 1: {4}, 2: {1}} and 5 * 4 // 2 == 10
assert [2 * 10, 2 * 4, 2 * 1] == [20, 8, 2] and 20 + 8 + 2 == ANS
assert set().union(*(drop("".join(s)) for s in RG)) == {"".join(t) for t in ALL if good(t)}

# ---- Traps
assert len(ALL) == CHOICES[4]            # E no rule
assert run[2] == CHOICES[2]              # C stops before the last step
assert run[2] - 6 - 6 == CHOICES[0]      # A six taken away twice
assert 3 * 2**4 * 1 == CHOICES[3]        # D three, two x4, one
assert not any(good("RGRG" + e) for e in ("YY",))   # colors run out: only yellows are left

# ---- Variant RRGGY
V = towers("RRGGY")
assert len(V) == 120 // 4 == 30
assert glued("R", V) == glued("G", V) == F(4) // 2 == 12 and 12 + 12 == 24
assert glued("RG", V) == F(3) == 6
assert sum(map(good, V)) == 30 - 24 + 6 == 12
print("answer", ANS, "(B); variant", sum(map(good, V)), "; all checks pass")
