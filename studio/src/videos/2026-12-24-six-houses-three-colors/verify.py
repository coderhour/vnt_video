"""Verify 2026-12-24-six-houses-three-colors (amc_practice_amc8_counting_template:c1-750).
Six houses, 3 colors, neighbors differ, no color more than twice. Answer 30 (choice C). Variant: 5 houses, 4 colors -> 288."""
from collections import Counter
from itertools import combinations, permutations, product
from math import factorial as F

CHOICES, CORRECT = [18, 24, 30, 36, 90], 2
def nb(t): return all(a != b for a, b in zip(t, t[1:]))
def spots(t, c): return tuple(i + 1 for i, x in enumerate(t) if x == c)
def touch(t): return {a for a, b in zip(t, t[1:]) if a == b}


FREE = [t for t in product("RBG", repeat=6) if nb(t)]
GOOD = [t for t in FREE if max(Counter(t).values()) <= 2]
ANS = len(GOOD)
assert ANS == 30 == CHOICES[CORRECT]
assert all(set(Counter(t).values()) == {2} and len(set(t)) == 3 for t in GOOD)   # each color EXACTLY twice

# ---- Solution 1: neighbor rule first, then remove
assert len(FREE) == 3 * 2**5 == 96
assert max(t.count("R") for t in FREE) == 3
red3 = Counter(spots(t, "R") for t in FREE if t.count("R") == 3)
assert red3 == {(1, 3, 5): 8, (1, 3, 6): 4, (1, 4, 6): 4, (2, 4, 6): 8}
for s in red3:                                                  # one red per pair; once on the right, always on the right
    side = [(s[k] - 1) % 2 for k in range(3)]
    assert [(h + 1) // 2 for h in s] == [1, 2, 3] and side == sorted(side)
mirror = lambda s: tuple(sorted(7 - h for h in s))
assert mirror((1, 3, 6)) == (1, 4, 6) and mirror((1, 3, 5)) == (2, 4, 6)
assert sum(red3.values()) == 8 + 4 + 4 + 8 == 24
assert all(sum(t.count(c) == 3 for t in FREE) == 24 for c in "RBG") and 3 * 24 == 72
twice = [t for t in FREE if sum(v == 3 for v in Counter(t).values()) == 2]
assert all(t == t[:2] * 3 for t in twice)                        # 3 + 3 rows alternate two colors
assert tuple("RBRBRB") in twice and len(twice) == 3 * 2 == 6
bad = [t for t in FREE if max(Counter(t).values()) > 2]
assert len(bad) == 72 - 6 == 66 and 96 - 66 == ANS

# ---- Solution 2: glue
ALL = set(permutations("RRBBGG"))
def glued(cs, pool): return sum(set(cs) <= touch(t) for t in pool)
assert F(6) == 720 and 720 // 8 == 90 == len(ALL)
assert all(glued(c, ALL) == F(5) // 4 == 30 for c in "RBG") and 90 - 3 * 30 == 0
two = [glued(p, ALL) for p in combinations("RBG", 2)]
assert two == [F(4) // 2] * 3 == [12] * 3 and sum(two) == 36
assert glued("RBG", ALL) == F(3) == 3 * 2 * 1 == 6 and 36 - 6 == ANS

# ---- Traps
assert len(ALL) == CHOICES[4]
assert 90 - 90 + 36 == CHOICES[3]
assert 36 - 2 * 6 == CHOICES[1]
assert 36 - 3 * 6 == CHOICES[0]

# ---- Variant: 5 houses, 4 colors
V = [t for t in product("RBGY", repeat=5) if nb(t)]
assert len(V) == 4 * 3**4 == 324
assert Counter(spots(t, "R") for t in V if t.count("R") >= 3) == {(1, 3, 5): 3 * 3}
vb = [t for t in V if max(Counter(t).values()) > 2]
assert len(vb) == 4 * 9 == 36
assert not any(sum(v >= 3 for v in Counter(t).values()) > 1 for t in V)
VA = sum(max(Counter(t).values()) <= 2 for t in V)
assert VA == 324 - 36 == 288
print("answer", ANS, "(C); variant", VA, "; all checks pass")
