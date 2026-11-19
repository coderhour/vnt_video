"""Verify c1-775: smallest value of |x+9| + |x+4| + |x-2| + |x-5| + |x-11|."""
from fractions import Fraction as F

CHOICES = [25, 29, 30, 31, 33]
CORRECT_INDEX = 1
PTS = [-9, -4, 2, 5, 11]


def f(x, pts=PTS):
    return sum(abs(x - p) for p in pts)


# ---- brute force over a fine rational grid (piecewise linear, so kinks at the points suffice) ----
grid = [F(k, 100) for k in range(-3000, 3001)]
best = min(f(x) for x in grid)
argmins = [x for x in grid if f(x) == best]
assert best == 29, best
assert argmins == [2], argmins  # unique minimiser: the middle point
assert CHOICES[CORRECT_INDEX] == best

# ---- Solution 1: walk along the number line ----
assert [9, 4, 2, 5, 11] == [abs(0 - p) for p in PTS] and f(0) == 31
assert f(1) == 30 and f(2) == 29 and f(3) == 30
assert [abs(2 - p) for p in PTS] == [11, 6, 0, 3, 9]
# stepping right from 0 to 1 and 1 to 2: 3 points closer (2, 5, 11), 2 farther (-9, -4)
for a in (0, 1):
    closer = [p for p in PTS if abs(a + 1 - p) < abs(a - p)]
    farther = [p for p in PTS if abs(a + 1 - p) > abs(a - p)]
    assert closer == [2, 5, 11] and farther == [-9, -4], (a, closer, farther)
# stepping right from 2 to 3: 2 closer (5, 11), 3 farther
closer = [p for p in PTS if abs(3 - p) < abs(2 - p)]
assert closer == [5, 11]
# slope on each stretch: (#points left) - (#points right); grows the farther from 2 you go
def slope(x):
    return sum(1 for p in PTS if p < x) - sum(1 for p in PTS if p > x)
assert [slope(x) for x in (-20, -6, 0, 3, 8, 20)] == [-5, -3, -1, 1, 3, 5]
# "keep walking and it only grows" (both directions from 2)
xs = [F(k, 10) for k in range(20, 300)]
assert all(f(xs[i + 1]) > f(xs[i]) for i in range(len(xs) - 1))
xs = [F(k, 10) for k in range(20, -300, -1)]
assert all(f(xs[i + 1]) > f(xs[i]) for i in range(len(xs) - 1))

# ---- Solution 2: pair from the outside in ----
assert 11 - (-9) == 20 and 5 - (-4) == 9 and 20 + 9 + 0 == 29
for x in grid:
    assert abs(x + 9) + abs(x - 11) >= 20
    assert abs(x + 4) + abs(x - 5) >= 9
    if -9 <= x <= 11:
        assert abs(x + 9) + abs(x - 11) == 20
    else:
        assert abs(x + 9) + abs(x - 11) > 20
assert abs(2 + 9) + abs(2 - 11) == 20 and abs(2 + 4) + abs(2 - 5) == 9 and abs(2 - 2) == 0

# ---- Traps ----
# C 30: x at the average. Points add to 5, average 1.
assert sum(PTS) == 5 and F(sum(PTS), 5) == 1 and f(1) == 30 == CHOICES[2]
# D 31: try x = 0, i.e. just add 9 + 4 + 2 + 5 + 11
assert 9 + 4 + 2 + 5 + 11 == 31 == f(0) == CHOICES[3]
# E 33: flip the signs -> points 9, 4, -2, -5, -11; their middle is -2; real total at -2 is 33
flipped = sorted(-p for p in PTS)
assert flipped == [-11, -5, -2, 4, 9] and flipped[2] == -2
assert [abs(-2 - p) for p in PTS] == [7, 2, 4, 7, 13] and f(-2) == 33 == CHOICES[4]
# A 25: impossible (below the 29 floor). Slip story: from 2 to -9 counted as 9 - 2 = 7, not 11
assert 25 < best
assert 9 - 2 == 7 and 7 + 6 + 0 + 3 + 9 == 25 == CHOICES[0]
# 25 is not reached anywhere
assert all(f(x) != 25 for x in grid)

# ---- Variant: |x+7| + |x+2| + |x-3| + |x-9| (four points, no single middle) ----
V = [-7, -2, 3, 9]
vbest = min(f(x, V) for x in grid)
vargs = [x for x in grid if f(x, V) == vbest]
assert vbest == 21, vbest
assert 9 - (-7) == 16 and 3 - (-2) == 5 and 16 + 5 == 21
assert min(vargs) == -2 and max(vargs) == 3 and len(vargs) == 501  # every x from -2 to 3
assert [abs(0 - p) for p in V] == [7, 2, 3, 9] and f(0, V) == 21

print("answer:", best, "at x = 2 -> choice", "ABCDE"[CORRECT_INDEX])
print("f(0), f(1), f(2), f(3), f(-2):", f(0), f(1), f(2), f(3), f(-2))
print("variant:", vbest, "for every x from -2 to 3")
print("all checks pass")
