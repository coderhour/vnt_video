"""Verify 2026-11-29-zero-one-even-grid (amc_practice_amc8_number_theory_template:c1-873).
Each square of a 4x4 grid gets 0 or 1; every row and column has an even sum. Count the grids."""
from itertools import product

CHOICES = [16, 64, 256, 512, 4096]
CORRECT_INDEX = 3


def count(rows, cols):
    n = 0
    for bits in product((0, 1), repeat=rows * cols):
        g = [bits[r * cols:(r + 1) * cols] for r in range(rows)]
        if all(sum(r) % 2 == 0 for r in g) and all(sum(g[r][c] for r in range(rows)) % 2 == 0 for c in range(cols)):
            n += 1
    return n


def complete(block):
    """Free (r-1)x(c-1) block -> forced full grid (last column by rows, last row by columns, corner by bottom row)."""
    g = [list(r) + [sum(r) % 2] for r in block]
    bottom = [sum(g[r][c] for r in range(len(g))) % 2 for c in range(len(block[0]))]
    bottom.append(sum(bottom) % 2)          # corner set so the bottom row is even
    g.append(bottom)
    return g


def ok(g):
    return all(sum(r) % 2 == 0 for r in g) and all(sum(col) % 2 == 0 for col in zip(*g))


# --- main answer: brute force over all 2^16 grids
ans = count(4, 4)
assert ans == 512 == CHOICES[CORRECT_INDEX], ans
assert 2 ** 9 == 512

# --- solution 1: every 3x3 block completes to a valid grid (column four always works), bijection
grids = set()
for bits in product((0, 1), repeat=9):
    block = [bits[0:3], bits[3:6], bits[6:9]]
    g = complete(block)
    assert ok(g)                                   # right column automatically even
    # corner agrees: by row four == by column four
    assert g[3][3] == sum(g[r][3] for r in range(3)) % 2
    grids.add(tuple(map(tuple, g)))
assert len(grids) == 512

# the on-screen example block
ex = complete([(1, 1, 0), (0, 1, 0), (1, 0, 1)])
assert ex == [[1, 1, 0, 0], [0, 1, 0, 1], [1, 0, 1, 0], [0, 0, 1, 1]], ex
assert [r[3] for r in ex[:3]] == [0, 1, 0]          # forced right squares
assert ex[3][:3] == [0, 0, 1]                       # forced bottom squares
assert ex[3][3] == 1                                # corner
assert sum(sum(r) for r in ex) == 8                 # even grand total

# --- solution 2: row by row
even_rows = [r for r in product((0, 1), repeat=4) if sum(r) % 2 == 0]
assert len(even_rows) == 8 == 2 ** 3                # first three free, fourth forced
n2 = 0
for a, b, c in product(even_rows, repeat=3):
    d = tuple((a[i] + b[i] + c[i]) % 2 for i in range(4))   # columns force row four
    assert sum(d) % 2 == 0                          # row four is automatically even
    n2 += 1
assert n2 == 8 * 8 * 8 == 512

# "zero, two, or four" ones in an even row
assert sorted({sum(r) for r in even_rows}) == [0, 2, 4]

# --- traps (as spoken)
assert 2 * 2 * 2 * 2 == 16 == CHOICES[0]            # top row only, four free squares (bank note)
assert 2 ** 8 == 256 == CHOICES[2]                  # top two rows filled freely, eight twos (bank note)
assert 8 * 8 == 64 == CHOICES[1]                    # two even rows, eight ways each, then stop
assert 2 ** 12 == 4096 == CHOICES[4]                # top three rows anything, twelve twos
# "row three is still free: eight more ways" -> 64 * 8 = 512
assert 64 * 8 == 512

# --- variant: 3 rows x 6 columns
v = count(3, 6)
assert v == 2 ** ((3 - 1) * (6 - 1)) == 2 ** 10 == 1024, v
assert (3 - 1) * (6 - 1) == 10
assert v not in CHOICES

# recap rule "free part = everything except the last row and last column" holds for small grids
for r in range(1, 5):
    for c in range(1, 5):
        if r * c <= 16:
            assert count(r, c) == 2 ** ((r - 1) * (c - 1)), (r, c)

# eight checks: four rows + four columns
assert 4 + 4 == 8

# spoken numbers: 3x3 block = nine squares, nine twos; variant block two rows by five columns = ten squares, ten twos
assert 3 * 3 == 9 and 2 ** 9 == 512
assert (3 - 1, 6 - 1) == (2, 5) and 2 * 5 == 10 and 2 ** 10 == 1024
# trap 16: the top row alone, if it must be even, has just eight choices
assert sum(1 for r in product((0, 1), repeat=4) if sum(r) % 2 == 0) == 8

print("all checks pass: answer 512 (choice D), variant 1024")
