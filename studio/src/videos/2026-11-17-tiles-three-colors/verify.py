"""Verify 2026-11-17-tiles-three-colors (amc_practice_amc8_counting_template:c1-751).

Eight tiles in a row, each red/white/blue, neighbors differ, first red, last blue.
"""
from itertools import product

C = "RWB"
CHOICES = [42, 43, 64, 85, 128]
CORRECT_INDEX = 1


def rows(n, first="R"):
    """All valid rows of n tiles starting with `first`."""
    out = []
    for r in product(C, repeat=n):
        if r[0] == first and all(r[i] != r[i + 1] for i in range(n - 1)):
            out.append(r)
    return out


# --- brute force answer
r8 = rows(8)
ans = sum(1 for r in r8 if r[-1] == "B")
assert ans == 43, ans
assert CHOICES[CORRECT_INDEX] == ans
print("answer:", ans, "-> choice", "ABCDE"[CORRECT_INDEX])

# --- Solution 1: table of counts ending in R, W, B for tiles 1..8
table = []
for n in range(1, 9):
    rs = rows(n)
    cnt = tuple(sum(1 for r in rs if r[-1] == c) for c in C)
    table.append(cnt)
expected = [(1, 0, 0), (0, 1, 1), (2, 1, 1), (2, 3, 3), (6, 5, 5),
            (10, 11, 11), (22, 21, 21), (42, 43, 43)]
assert table == expected, table
# the update rule: new red = old white + old blue, etc.
for (r0, w0, b0), (r1, w1, b1) in zip(table, table[1:]):
    assert (r1, w1, b1) == (w0 + b0, r0 + b0, r0 + w0)
# totals double: 1, 2, 4, ..., 128
assert [sum(t) for t in table] == [2 ** k for k in range(8)]
# white and blue always tie (swap white and blue)
assert all(t[1] == t[2] for t in table)
for n, t in enumerate(table, 1):
    print(f"tile {n}: red {t[0]:3d}  white {t[1]:3d}  blue {t[2]:3d}  total {sum(t)}")
print("hook: end red", table[-1][0], "vs end blue", table[-1][2], "-> blue wins by one")

# --- Solution 2: take away the bad ones. blue at tile n = (rows of n-1 tiles) - (those ending blue)
B = {2: 1}
for n in range(3, 9):
    B[n] = 2 ** (n - 2) - B[n - 1]
assert [B[n] for n in range(2, 9)] == [1, 1, 3, 5, 11, 21, 43]
assert len(rows(7)) == 64 and table[6][2] == 21 and 64 - 21 == 43
assert 64 - 32 + 16 - 8 + 4 - 2 + 1 == 43
print("solution 2: 64 - 21 = 43 ; 64-32+16-8+4-2+1 =", 64 - 32 + 16 - 8 + 4 - 2 + 1)

# --- Traps
assert sum(1 for r in r8 if r[-1] == "R") == 42           # A: rows ending in red
assert 2 ** 6 == 64 and len(rows(7)) == 64                # C: tiles 2-7 two choices each, assume blue always fits
assert sum(1 for r in rows(7) if r[-1] == "B") == 21      #    ...but 21 of them end blue, so blue can't follow
assert sum(1 for r in r8 if r[-1] != "B") == 85 == 128 - 43  # D: rows NOT ending in blue
assert len(r8) == 128 == 2 ** 7                           # E: ignore the last-tile rule
print("traps ok: 42 (end red), 64 (2^6, blue assumed to fit), 85 (128-43, not blue), 128 (2^7)")

# --- Variant: nine tiles, first red, last red
r9 = rows(9)
v = sum(1 for r in r9 if r[-1] == "R")
assert v == 86, v
# table way: red at tile 9 = white + blue at tile 8
assert table[-1][1] + table[-1][2] == 86
# take-away way: rows of 8 (128) minus those ending red (42)
assert 128 - 42 == 86
print("variant (9 tiles, red...red):", v, "= 43 + 43 = 128 - 42")
print("all checks passed")
