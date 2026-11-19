"""Verify c1-555: triangles on the 8 corners of a convex octagon that share no side with it.

For a convex polygon, a triangle side lies along a polygon side exactly when its two
endpoints are neighbors (adjacent corners). So we count on a ring of n corners.
Run: python3 verify.py
"""
from itertools import combinations
from math import comb

CHOICES = [8, 16, 24, 32, 48]
CORRECT_INDEX = 1


def adjacent(a, b, n):
    return (a - b) % n in (1, n - 1)


def sides_used(tri, n):
    return sum(adjacent(a, b, n) for a, b in combinations(tri, 2))


def tally(n):
    by = {0: 0, 1: 0, 2: 0, 3: 0}
    for tri in combinations(range(1, n + 1), 3):
        by[sides_used(tri, n)] += 1
    return by


# --- main question ---
n = 8
by = tally(n)
total = sum(by.values())
assert total == 8 * 7 * 6 // 6 == 336 // 6 == 56 == comb(8, 3)
assert by == {0: 16, 1: 32, 2: 8, 3: 0}, by
answer = by[0]
assert CHOICES[CORRECT_INDEX] == answer == 16

# Solution 1: fix kid 1; neighbors 2 and 8 out; kids 3..7 left (5 in a row)
row = [3, 4, 5, 6, 7]
pairs = [p for p in combinations(row, 2) if p[1] - p[0] > 1]
assert pairs == [(3, 5), (3, 6), (3, 7), (4, 6), (4, 7), (5, 7)]
assert 5 * 4 // 2 == 10 and len(row) - 1 == 4 and 10 - 4 == 6 == len(pairs)
with1 = [t for t in combinations(range(1, 9), 3) if 1 in t and sides_used(t, 8) == 0]
assert len(with1) == 6
for kid in range(1, 9):  # every kid is in 6 such triangles
    assert sum(1 for t in combinations(range(1, 9), 3) if kid in t and sides_used(t, 8) == 0) == 6
assert 8 * 6 == 48 and 48 // 3 == 16

# Solution 2: count all, subtract by sides used
ears = [t for t in combinations(range(1, 9), 3) if sides_used(t, 8) == 2]
# two sides <=> three kids in a row; one per middle kid
assert len(ears) == 8
# exactly one side: per side, third corner avoids the 2 ends + their 2 outer neighbors
for i in range(1, 9):
    j = i % 8 + 1
    bad = {i, j, (i - 2) % 8 + 1, j % 8 + 1}
    assert len(bad) == 4
    third = [k for k in range(1, 9) if k not in bad]
    assert len(third) == 8 - 4 == 4
    for k in third:
        assert sides_used((i, j, k), 8) == 1
assert 8 * 4 == 32 == by[1]
assert by[3] == 0  # three sides impossible
assert 56 - 8 - 32 == 16

# --- traps ---
assert 32 == by[1] == CHOICES[3]                 # D: count of exactly-one-side triangles
assert 56 - 32 == 24 == CHOICES[2]               # C: subtract only the one-side ones
assert 56 - 8 == 48 == CHOICES[4]                # E: subtract only the two-side ones
assert 8 * 6 == 48 == CHOICES[4]                 # E (alt): sol 1 without dividing by 3
# A: "each side + any of the 6 other corners" = 8*6 = 48 bad, removes the ears twice
assert 8 - 2 == 6 and 8 * 6 == 48 and 56 - 48 == 8 == CHOICES[0]
side_counts = sum(sides_used(t, 8) for t in combinations(range(1, 9), 3))
assert side_counts == 48  # 8 sides x 6 thirds counts each ear twice
assert 48 - 8 == 40 == by[1] + by[2] and 56 - 40 == 16

# --- variant: 10 kids, convex 10-sided shape ---
m = 10
bv = tally(m)
assert sum(bv.values()) == 10 * 9 * 8 // 6 == 120
v_answer = bv[0]
assert v_answer == 50
# way 1: kid 1, neighbors 2 and 10 out, kids 3..9 = 7 in a row
assert 7 * 6 // 2 == 21 and 7 - 1 == 6 and 21 - 6 == 15
assert len([p for p in combinations(range(3, 10), 2) if p[1] - p[0] > 1]) == 15
assert 10 * 15 // 3 == 50
# way 2: 120 - 10 ears - 10 sides * (10 - 4) one-side
assert bv[2] == 10 and 10 - 4 == 6 and bv[1] == 10 * 6 == 60
assert 120 - 10 - 60 == 50

print("main:", by, "answer", answer, "choice", "ABCDE"[CORRECT_INDEX])
print("variant (10 corners):", bv, "answer", v_answer)
print("all checks pass")
