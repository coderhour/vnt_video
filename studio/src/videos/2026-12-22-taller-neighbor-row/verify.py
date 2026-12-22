"""Checks for amc_practice_amc10_counting_template:c1-107 (answer D = 64)."""
from itertools import permutations, product


def ok(row):
    """Every kid except the tallest stands right next to someone taller."""
    n = len(row)
    for i, h in enumerate(row):
        if h == n:
            continue
        nb = [row[j] for j in (i - 1, i + 1) if 0 <= j < n]
        if not any(x > h for x in nb):
            return False
    return True


def mountain(row):
    """Heights rise to the tallest, then fall."""
    k = row.index(max(row))
    return all(row[i] < row[i + 1] for i in range(k)) and all(
        row[i] > row[i + 1] for i in range(k, len(row) - 1))


# --- main question: brute force all 5040 rows of heights 1..7 ---
good = [p for p in permutations(range(1, 8)) if ok(p)]
assert len(good) == 64
choices = [30, 32, 62, 64, 128]
assert choices.index(len(good)) == 3  # correct_index 3 = D

# Solution 1: the rule is exactly "a mountain" (rise to the tallest, then fall)
for p in permutations(range(1, 8)):
    assert ok(p) == mountain(p)
# a non-tallest "hilltop" (taller than both neighbours) breaks the rule
assert not ok((1, 3, 2, 7, 6, 5, 4))      # 3 is a hilltop
# each of the 6 shorter kids picks a side; sides fix the order -> 2^6
def from_sides(sides):  # sides[h-1] = 'L' or 'R' for kid h = 1..6
    left = sorted(h for h in range(1, 7) if sides[h - 1] == 'L')
    right = sorted((h for h in range(1, 7) if sides[h - 1] == 'R'), reverse=True)
    return tuple(left + [7] + right)
built = {from_sides(s) for s in product('LR', repeat=6)}
assert built == set(good) and len(built) == 2 ** 6
# example used on screen: left = {2, 5, 6}, right = {1, 3, 4}
assert from_sides('RLRRLL') == (2, 5, 6, 7, 4, 3, 1) and ok((2, 5, 6, 7, 4, 3, 1))

# Solution 2: fill seats from the outside in, shortest kid first
# (shortest of the remaining kids always sits at an end of the remaining seats)
for p in good:
    lo, hi, rest = 0, 6, list(p)
    for h in range(1, 7):
        assert rest[0] == h or rest[-1] == h
        rest.remove(h)
    assert rest == [7]
def fill(choices_lr):
    seats = [None] * 7
    lo, hi = 0, 6
    for h, c in zip(range(1, 7), choices_lr):
        if c == 'L':
            seats[lo] = h; lo += 1
        else:
            seats[hi] = h; hi -= 1
    assert lo == hi
    seats[lo] = 7
    return tuple(seats)
filled = {fill(c) for c in product('LR', repeat=6)}
assert filled == set(good)
# the shortest kid can't stand inside the row
assert all(p[0] == 1 or p[-1] == 1 for p in good)
# kid 6 always stands right next to kid 7 (only 7 is taller), on either side
assert all(abs(p.index(6) - p.index(7)) == 1 for p in good)
assert {p.index(6) < p.index(7) for p in good} == {True, False}

# --- traps ---
assert 2 ** 7 == 128                     # E: tallest picks a side too
ends = [p for p in good if p[0] == 7 or p[-1] == 7]
assert len(ends) == 2 and (7, 6, 5, 4, 3, 2, 1) in ends and (1, 2, 3, 4, 5, 6, 7) in ends
assert 2 ** 6 - 2 == 62                  # C: throwing out the 2 rows with the tallest at an end
assert 2 ** 5 == 32                      # B: freezing kid 6 in place (it still has 2 sides)
assert 2 ** 5 - 2 == 30                  # A: both mistakes together
assert all(ok(p) for p in ends)          # those two rows really are allowed

# --- variant: 8 kids, same rule, tallest NOT at either end -> 2^7 - 2 = 126 ---
v = [p for p in permutations(range(1, 9)) if ok(p) and p[0] != 8 and p[-1] != 8]
assert len(v) == 2 ** 7 - 2 == 126
assert sum(1 for p in permutations(range(1, 9)) if ok(p)) == 128

# on-screen rows
assert ok((1, 3, 5, 7, 6, 4, 2))                       # "this row works"
bad = (3, 1, 2, 7, 6, 5, 4)                              # "this one fails": only kid 3 fails
assert not ok(bad) and [h for i, h in enumerate(bad) if h != 7 and not any(
    bad[j] > h for j in (i - 1, i + 1) if 0 <= j < 7)] == [3]
hill = (1, 4, 6, 3, 7, 5, 2)                             # walk left from 7: 3, then 6 rises, stops -> hilltop 6
assert not ok(hill) and [h for i, h in enumerate(hill) if h != 7 and not any(
    hill[j] > h for j in (i - 1, i + 1) if 0 <= j < 7)] == [6]
assert fill('RLRRLL') == (2, 5, 6, 7, 4, 3, 1)           # sol 2 fill example = sol 1 example row

# general n: 2^(n-1)
for n in range(1, 8):
    assert sum(1 for p in permutations(range(1, n + 1)) if ok(p)) == 2 ** (n - 1)
print("all checks pass: 64, variant 126")
