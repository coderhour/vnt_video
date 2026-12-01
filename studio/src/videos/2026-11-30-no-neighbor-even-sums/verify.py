"""Verify 2026-11-30-no-neighbor-even-sums (amc_practice_amc10_counting_template:c2-020).

Q: Four different numbers are chosen from 1..16 so that no two of them are consecutive.
How many such choices have an even sum?  Choices 350, 358, 365, 385, 715.
Answer 365 (choice C, index 2).
Variant: three different numbers from 1..11, no two consecutive, even sum.  Answer 40 (trap 44).
"""
from itertools import combinations
from math import comb


def no_neighbors(s):
    return all(s[i + 1] - s[i] >= 2 for i in range(len(s) - 1))


def picks(n, k):
    return [s for s in combinations(range(1, n + 1), k) if no_neighbors(s)]


def squeeze(s):
    return tuple(x - i for i, x in enumerate(s))


def unsqueeze(t):
    return tuple(x + i for i, x in enumerate(t))


# ---------- main question: brute force ----------
P = picks(16, 4)
even = [s for s in P if sum(s) % 2 == 0]
odd = [s for s in P if sum(s) % 2 == 1]
assert len(P) == 715 and len(even) == 365 and len(odd) == 350
choices = [350, 358, 365, 385, 715]
assert choices.index(len(even)) == 2  # bank correct_index = 2 (C)

# hook: "half and half? it isn't" -> 365 vs 350, 715 is odd so can't be a 50/50 split anyway
assert len(even) != len(odd) and len(even) - len(odd) == 15

# ---------- examples used on screen ----------
assert no_neighbors((2, 5, 9, 14)) and sum((2, 5, 9, 14)) == 30
assert not no_neighbors((2, 5, 6, 14))
assert squeeze((2, 5, 9, 14)) == (2, 4, 7, 11) and sum((2, 4, 7, 11)) == 24
assert unsqueeze((3, 4, 8, 13)) == (3, 5, 10, 16) and no_neighbors((3, 5, 10, 16))

# ---------- Solution 1: squeeze is a perfect match onto 4-subsets of 1..13 ----------
plain13 = list(combinations(range(1, 14), 4))
assert sorted(squeeze(s) for s in P) == sorted(plain13)  # onto, one-to-one
assert all(unsqueeze(squeeze(s)) == s for s in P)
assert all(no_neighbors(unsqueeze(t)) and max(unsqueeze(t)) <= 16 for t in plain13)
assert 0 + 1 + 2 + 3 == 6  # total taken off: even
assert all(sum(s) - sum(squeeze(s)) == 6 for s in P)  # parity kept
assert comb(13, 4) == 13 * 12 * 11 * 10 // 24 == 715
odds13 = [x for x in range(1, 14) if x % 2]
evens13 = [x for x in range(1, 14) if x % 2 == 0]
assert len(odds13) == 7 and len(evens13) == 6
c0 = comb(6, 4); c2 = comb(7, 2) * comb(6, 2); c4 = comb(7, 4)
assert c0 == 6 * 5 * 4 * 3 // 24 == 15
assert comb(7, 2) == 7 * 6 // 2 == 21 and comb(6, 2) == 6 * 5 // 2 == 15 and c2 == 315
assert c4 == 7 * 6 * 5 * 4 // 24 == 35
assert c0 + c2 + c4 == 365
for k, c in ((0, c0), (2, c2), (4, c4)):  # each case matches brute force
    assert sum(1 for t in plain13 if sum(x % 2 for x in t) == k) == c
assert sum(1 for t in plain13 if sum(t) % 2 == 0) == 365

# ---------- Solution 2: partner swap (1,2),(3,4),...,(11,12); 13 alone ----------
def partner(x):
    return None if x == 13 else (x + 1 if x % 2 else x - 1)


def swap(t):
    s = set(t)
    for lo in range(1, 12, 2):  # first split pair
        a, b = lo, lo + 1
        if (a in s) != (b in s):
            x = a if a in s else b
            return tuple(sorted((s - {x}) | {partner(x)}))
    return None  # no split pair


fixed = []
for t in plain13:
    u = swap(t)
    if u is None:
        fixed.append(t)
        continue
    assert len(set(u)) == 4 and all(1 <= x <= 13 for x in u)
    assert abs(sum(u) - sum(t)) == 1  # parity flips
    assert swap(u) == t  # swapping back undoes it (first split pair unchanged)
assert len(fixed) == 15 == comb(6, 2) == 6 * 5 // 2
assert all(13 not in t for t in fixed) and all(sum(t) % 2 == 0 for t in fixed)
assert all(a + b in (3, 7, 11, 15, 19, 23) for a, b in [(1, 2), (3, 4), (5, 6), (7, 8), (9, 10), (11, 12)])
# example on screen
assert swap((2, 3, 4, 9)) == (1, 3, 4, 9) and sum((2, 3, 4, 9)) == 18 and sum((1, 3, 4, 9)) == 17
assert (1, 2, 7, 8) in fixed
assert (715 + 15) // 2 == 365 and (715 + 15) == 730

# ---------- wrong choices ----------
assert 715 - 365 == 350  # A: odd sums
assert comb(7, 1) * comb(6, 3) + comb(7, 3) * comb(6, 1) == 140 + 210 == 350
assert round(715 / 2 + 0.01) == 358  # B: "half of 715", rounded up (357.5)
assert comb(7, 4) + c2 + c4 == 35 + 315 + 35 == 385  # D: all-even case taken from 7 numbers, not 6
assert 385 - 365 == 20
assert len(P) == 715  # E: all picks, any sum

# ---------- variant: 3 numbers from 1..11, no neighbours, even sum ----------
V = picks(11, 3)
v_even = sum(1 for s in V if sum(s) % 2 == 0)
assert len(V) == 84 == comb(9, 3) and v_even == 40
assert sorted(squeeze(s) for s in V) == sorted(combinations(range(1, 10), 3))
assert 0 + 1 + 2 == 3  # odd total taken off -> parity swaps
assert all((sum(s) - sum(squeeze(s))) == 3 for s in V)
o9 = 5; e9 = 4
assert [x for x in range(1, 10) if x % 2] == [1, 3, 5, 7, 9]
assert o9 * comb(e9, 2) == 5 * 6 == 30 and comb(4, 2) == 4 * 3 // 2 == 6
assert comb(o9, 3) == 5 * 4 * 3 // 6 == 10
assert 30 + 10 == 40
assert sum(1 for t in combinations(range(1, 10), 3) if sum(t) % 2 == 1) == 40
trap = sum(1 for t in combinations(range(1, 10), 3) if sum(t) % 2 == 0)
assert trap == 44 == 84 - 40  # forgetting the flip
assert 40 not in choices

print("main:", len(even), "of", len(P), "(odd", len(odd), ")  variant:", v_even, "(trap", trap, ")")
print("all checks passed")
