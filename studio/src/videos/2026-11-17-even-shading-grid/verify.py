"""Verify c2-582: shade at least one square of a 3x3 grid so every row and column has an even count."""
from itertools import product, permutations, combinations


def grids(R, C):
    for bits in product((0, 1), repeat=R * C):
        yield [list(bits[r * C:(r + 1) * C]) for r in range(R)]


def ok(g):
    return all(sum(row) % 2 == 0 for row in g) and all(sum(col) % 2 == 0 for col in zip(*g))


def good(R, C):
    return [g for g in grids(R, C) if ok(g) and any(map(any, g))]


def complete(block, R, C):
    """Free top-left (R-1)x(C-1) block -> the forced full grid (Solution 1)."""
    g = [[0] * C for _ in range(R)]
    for r in range(R - 1):
        for c in range(C - 1):
            g[r][c] = block[r][c]
    for r in range(R - 1):                     # last square of each top row
        g[r][C - 1] = sum(g[r][:C - 1]) % 2
    for c in range(C - 1):                     # bottom square of each left column
        g[R - 1][c] = sum(g[r][c] for r in range(R - 1)) % 2
    g[R - 1][C - 1] = sum(g[R - 1][:C - 1]) % 2  # corner fixes the bottom row
    return g


def sol1(R, C):
    """Every block gives exactly one good grid (right column even for free), and every
    good grid comes from its own block. Returns the count of non-blank grids."""
    seen = set()
    for bits in product((0, 1), repeat=(R - 1) * (C - 1)):
        block = [list(bits[r * (C - 1):(r + 1) * (C - 1)]) for r in range(R - 1)]
        g = complete(block, R, C)
        assert ok(g), g                        # incl. right column, never set on purpose
        seen.add(tuple(map(tuple, g)))
    assert len(seen) == 2 ** ((R - 1) * (C - 1))
    all_even = {tuple(map(tuple, g)) for g in grids(R, C) if ok(g)}
    assert seen == all_even                    # bijection block <-> good grid
    return len(seen) - 1                       # minus the blank grid


# ---------- main question ----------
choices = [7, 8, 15, 16, 31]
correct_index = 2
G = good(3, 3)
ans = len(G)
assert ans == 15 and choices[correct_index] == ans, ans
assert 2 * 2 * 2 * 2 == 16 and 16 - 1 == 15
assert sol1(3, 3) == 15

# Solution 1 worked example (cells (row, col), 0-based, row 0 = top)
block = [[1, 1], [1, 0]]
g = complete(block, 3, 3)
assert g == [[1, 1, 0],
             [1, 0, 1],
             [0, 1, 1]], g
assert sum(g[0][:2]) == 2 and g[0][2] == 0     # top row has two -> third blank
assert sum(g[1][:2]) == 1 and g[1][2] == 1     # second row has one -> third shaded
assert g[0][0] + g[1][0] == 2 and g[2][0] == 0  # column one has two -> bottom blank
assert g[0][1] + g[1][1] == 1 and g[2][1] == 1  # column two has one -> bottom shaded
assert sum(g[2][:2]) == 1 and g[2][2] == 1     # bottom row has one -> corner shaded
assert sum(r[2] for r in g) == 2               # right column: two, even
assert sum(map(sum, g)) == 6                   # even total
assert complete([[1, 0], [0, 0]], 3, 3) == [[1, 0, 1], [0, 0, 0], [1, 0, 1]]  # check L4 second example
# rows L4: rows 101 + 110 fail at c = 1 and c = 2; 101 + 101 gives columns 2, 0, 2
assert [a + b for a, b in zip((1, 0, 1), (1, 1, 0))] == [2, 1, 1]

# Solution 2: rows are blank or have two shaded (leave one of three out: 3 ways)
row_types = [r for r in product((0, 1), repeat=3) if sum(r) % 2 == 0]
assert len(row_types) == 4 and sum(1 for r in row_types if sum(r) == 2) == 3
by_rows = {k: 0 for k in range(4)}
for g in G:
    k = sum(1 for row in g if any(row))
    by_rows[k] += 1
    if k == 2:                                 # the two rows shade the SAME two columns
        a, b = [tuple(row) for row in g if any(row)]
        assert a == b
    if k == 3:                                 # six shaded, every column exactly two
        assert sum(map(sum, g)) == 6 and all(sum(c) == 2 for c in zip(*g))
        blanks = tuple(row.index(0) for row in g)
        assert sorted(blanks) == [0, 1, 2]     # one blank per row and per column
assert by_rows == {0: 0, 1: 0, 2: 9, 3: 6}, by_rows
assert 3 * 3 == 9 and 3 * 2 * 1 == 6 == len(list(permutations(range(3))))
assert len(list(combinations(range(3), 2))) == 3  # pick 2 rows (or 2 columns): 3 ways
assert 9 + 6 == 15
# a column can hold at most two (even and at most three)
assert max(c for c in range(4) if c % 2 == 0) == 2

# Traps
assert sum(1 for g in grids(3, 3) if ok(g)) == 16     # D: blank grid kept
assert 2 * 2 * 2 - 1 == 7                             # A: top row "free", minus blank
assert 2 * 2 * 2 == 8                                 # B: same, blank kept
assert 2 ** 5 == 32 and 32 - 1 == 31                  # E: top row + left column = 5 squares
assert 3 + 2 == 5
# a full row is never free: shading all three makes it odd
assert 3 % 2 == 1
assert set(choices) - {ans} == {7, 8, 16, 31}

# Variant: 3 rows x 4 columns
v = len(good(3, 4))
assert v == 63, v
assert sol1(3, 4) == 63
assert 2 * 3 == 6 and 2 ** 6 == 64 and 64 - 1 == 63

print("main answer:", ans, "(choice C)")
print("solution 2 by non-blank rows:", by_rows)
print("variant 3x4:", v)
print("all checks passed")
