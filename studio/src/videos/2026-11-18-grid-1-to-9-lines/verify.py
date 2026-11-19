"""Verify: 1..9 in a 3x3 grid, max number of rows+columns (of 6) with an odd sum."""
from itertools import permutations, combinations

CHOICES = [2, 3, 4, 5, 6]
CORRECT_INDEX = 4


def lines(g):  # g = 9 numbers, row by row
    rows = [g[0:3], g[3:6], g[6:9]]
    cols = [g[0::3], g[1::3], g[2::3]]
    return rows, cols


def odd_lines(g):
    rows, cols = lines(g)
    return sum(sum(r) % 2 for r in rows), sum(sum(c) % 2 for c in cols)


def even_lines(g):
    r, c = odd_lines(g)
    return 6 - r - c


# Brute force over all 9! placements
counts = set()
best = 0
best_even = 0
for p in permutations(range(1, 10)):
    r, c = odd_lines(p)
    counts.add(r + c)
    best = max(best, r + c)
    best_even = max(best_even, even_lines(p))
print("possible odd-line counts:", sorted(counts))
assert best == 6 and CHOICES[CORRECT_INDEX] == 6
assert sorted(counts) == [2, 4, 6]  # 0? never; 3 and 5 never
print("answer: 6 = choice E")

# Solution 1: example grid from the bank: top row 1 3 5, 7 and 9 below the 1
ex = (1, 3, 5,
      7, 2, 4,
      9, 6, 8)
rows, cols = lines(ex)
print("example row sums", [sum(r) for r in rows], "col sums", [sum(c) for c in cols])
assert [sum(r) for r in rows] == [9, 13, 23] and [sum(c) for c in cols] == [17, 11, 17]
assert odd_lines(ex) == (3, 3)

# Key fact: odd sum <=> odd count of odd numbers in the line
for trip in combinations(range(1, 10), 3):
    assert (sum(trip) % 2) == (sum(x % 2 for x in trip) % 2)

assert 1 + 2 + 4 == 7  # example line: one odd -> odd sum
# Five odd numbers (1,3,5,7,9), four even (2,4,6,8)
assert [x for x in range(1, 10) if x % 2] == [1, 3, 5, 7, 9]

# Solution 2: work backwards. Each row holds 1 or 3 odds, rows total 5.
row_patterns = sorted({tuple(sorted(t)) for t in
                       [(a, b, c) for a in (1, 3) for b in (1, 3) for c in (1, 3) if a + b + c == 5]})
print("row odd-count patterns:", row_patterns)
assert row_patterns == [(1, 1, 3)]
assert 1 + 1 + 1 == 3 and 3 + 3 + 1 == 7  # too few / too many
# full row + full column share one square: 3 + 3 - 1 = 5 odd numbers exactly
assert 3 + 3 - 1 == 5
# Odd-position sets (5 of 9 cells) giving all six odd lines: exactly 9 (one full row + one full column)
good = []
for cells in combinations(range(9), 5):
    g = [1 if i in cells else 0 for i in range(9)]
    if odd_lines(g) == (3, 3):
        good.append(set(cells))
shapes = [set(range(3 * r, 3 * r + 3)) | set(range(c, 9, 3)) for r in range(3) for c in range(3)]
assert len(good) == 9 and all(s in shapes for s in good)
print("odd-cell layouts with all 6 odd:", len(good), "(3 rows x 3 columns)")
# the 'plus' shape (middle row + middle column) is one of them
plus = (2, 1, 4,
        3, 5, 7,
        6, 9, 8)
assert odd_lines(plus) == (3, 3)

# Parity fact: all six sums together = 2 x 45 = 90 (even), rows alone = 45 (odd)
assert sum(range(1, 10)) == 45 and 2 * 45 == 90
# rows add to 45 (odd) -> number of odd rows is odd (1 or 3); same for columns

# Traps
# A = 2: numbers in order 1..9 -> row sums 6,15,24 ; col sums 12,15,18 -> 1 + 1 = 2
order = tuple(range(1, 10))
rows, cols = lines(order)
assert [sum(r) for r in rows] == [6, 15, 24] and [sum(c) for c in cols] == [12, 15, 18]
assert sum(odd_lines(order)) == 2
# A = 2 also: if you thought an odd sum needs ALL THREE numbers odd: best is one full row + one full column
best_all_odd = 0
for p in permutations(range(1, 10)):
    rows, cols = lines(p)
    best_all_odd = max(best_all_odd, sum(all(x % 2 for x in l) for l in rows + cols))
assert best_all_odd == 2
# B = 3: counting only rows: max odd rows = 3
assert max(odd_lines(p)[0] for p in permutations(range(1, 10))) == 3
# C = 4: top row 1 3 5, but 7 and 9 in different columns (7 under 1, 9 under 3)
near = (1, 3, 5,
        7, 2, 4,
        6, 9, 8)
assert odd_lines(near) == (3, 1) and sum(odd_lines(near)) == 4
# D = 5: impossible (odd-line count is always even, see counts)
assert 5 not in counts and 3 not in counts

# Variant: most rows and columns with an EVEN sum -> 4
print("variant (max even-sum lines):", best_even)
assert best_even == 4
# even sum <=> 0 or 2 odds; rows can't all be even (5 odds can't split into 0s and 2s)
assert all(sum(t) != 5 for t in [(a, b, c) for a in (0, 2) for b in (0, 2) for c in (0, 2)])
var = (1, 3, 2,
       5, 7, 4,
       6, 8, 9)
rows, cols = lines(var)
print("variant example row sums", [sum(r) for r in rows], "col sums", [sum(c) for c in cols])
assert [sum(r) for r in rows] == [6, 16, 23] and [sum(c) for c in cols] == [12, 18, 15]
assert even_lines(var) == 4
print("all checks pass")
