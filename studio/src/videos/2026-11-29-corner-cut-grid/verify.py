#!/usr/bin/env python3
"""Brute-force checks for 2026-11-29-corner-cut-grid (amc_practice_amc8_geometry_template:c1-908).
Cells are (col, row), col 0 = left, row 0 = bottom. A grid rectangle = column lines a<b, row lines c<d;
it is in a shape iff every cell it covers is in the shape."""
from itertools import combinations

CHOICES = [30, 42, 51, 60, 100]
CORRECT_INDEX = 2


def rects(cols, rows):
    return [(a, b, c, d) for a, b in combinations(range(cols + 1), 2) for c, d in combinations(range(rows + 1), 2)]


def cells(r):
    a, b, c, d = r
    return {(x, y) for x in range(a, b) for y in range(c, d)}


def inside(shape, cols, rows):
    return [r for r in rects(cols, rows) if cells(r) <= shape]


# ---- main: 4x4 grid, top-right 2x2 block (cols 2-3, rows 2-3) removed
FULL = {(x, y) for x in range(4) for y in range(4)}
MISSING = {(x, y) for x in (2, 3) for y in (2, 3)}
L = FULL - MISSING
good = inside(L, 4, 4)
answer = len(good)
assert answer == 51 and CHOICES[CORRECT_INDEX] == answer

# Solution 1: two arms + overlap
BOTTOM = {(x, y) for x in range(4) for y in range(2)}      # bottom two rows (2 tall, 4 wide)
LEFT = {(x, y) for x in range(2) for y in range(4)}        # left two columns (4 tall, 2 wide)
CORNER = BOTTOM & LEFT                                     # bottom-left 2x2
assert BOTTOM | LEFT == L
in_b = [r for r in good if cells(r) <= BOTTOM]
in_l = [r for r in good if cells(r) <= LEFT]
in_c = [r for r in good if cells(r) <= CORNER]
assert all(cells(r) <= BOTTOM or cells(r) <= LEFT for r in good)          # every rectangle fits in an arm
# "reaches into the top two rows -> stays in the left two columns"
assert all(cells(r) <= LEFT for r in good if r[3] > 2)
assert len(list(combinations(range(3), 2))) == 3                           # three across lines -> three pairs
assert 5 * 4 == 20 and 20 // 2 == 10 == len(list(combinations(range(5), 2)))
assert len(in_b) == 30 == 3 * 10 and len(in_l) == 30 and 30 + 30 == 60
assert len(in_c) == 9 == 3 * 3
assert 30 + 30 - 9 == 51

# Solution 2: short (rows 0-1 only) vs tall (reach row 2 or 3)
short = [r for r in good if r[3] <= 2]
tall = [r for r in good if r[3] > 2]
assert len(short) == 30
assert all(r[1] <= 2 for r in tall)                                         # left two columns -> 3 column lines, 3 pairs
top_on_3 = [p for p in combinations(range(5), 2) if p[1] == 3]
top_on_4 = [p for p in combinations(range(5), 2) if p[1] == 4]
assert len(top_on_3) == 3 and len(top_on_4) == 4 and 3 + 4 == 7
assert len(tall) == 21 == 7 * 3
assert 30 + 21 == 51

# Traps
assert len(in_b) == 30 and len(tall) == 21                                  # 30: only bottom rows; misses all 21 tall ones
assert 30 + 30 == 60                                                        # 60: no overlap taken away
assert 60 - 9 - 9 == 42                                                     # 42: overlap taken away twice
assert len(rects(4, 4)) == 100                                              # 100: the full grid
touch_missing = [r for r in rects(4, 4) if cells(r) & MISSING]
assert len(touch_missing) == 49 and 100 - 49 == 51

# ---- variant: bottom arm 2 rows x 5 wide, left arm 2 cols x 4 tall (5x4 grid minus cols 2-4, rows 2-3)
VB = {(x, y) for x in range(5) for y in range(2)}
VL = {(x, y) for x in range(2) for y in range(4)}
V = VB | VL
vgood = inside(V, 5, 4)
assert 6 * 5 // 2 == 15 == len(list(combinations(range(6), 2)))
assert len([r for r in vgood if cells(r) <= VB]) == 45 == 3 * 15
assert len(list(combinations(range(5), 2))) == 10
assert len([r for r in vgood if cells(r) <= VL]) == 30 == 10 * 3
assert len([r for r in vgood if cells(r) <= VB & VL]) == 9
assert len(vgood) == 66 == 45 + 30 - 9
assert len(vgood) not in CHOICES

# ---- figure: a grid has no lengths/areas labelled; nothing acts as a ruler. Pre-pause shows only 4, 4, 2, 2 and choices.
print("all checks pass: answer", answer, "(choice C), variant", len(vgood))
