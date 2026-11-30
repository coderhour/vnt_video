#!/usr/bin/env python3
"""Brute-force checks for 2026-11-29-rectangles-dodge-corners (amc_practice_amc8_geometry_template:c1-913).
Cells are (col, row), col 0 = left, row 0 = bottom. A grid rectangle = column lines a<b, row lines c<d."""
from itertools import combinations

CHOICES = [36, 68, 69, 70, 84]
CORRECT_INDEX = 2


def rects(cols, rows):
    return [(a, b, c, d) for a, b in combinations(range(cols + 1), 2) for c, d in combinations(range(rows + 1), 2)]


def holds(r, cell):
    a, b, c, d = r
    x, y = cell
    return a <= x < b and c <= y < d


# ---- main question: 4 by 4, shaded bottom-left (0,0) and top-right (3,3)
R = rects(4, 4)
BL, TR = (0, 0), (3, 3)
assert len(R) == 100
assert len(list(combinations(range(5), 2))) == 10 and 5 * 4 // 2 == 10   # "five times four is twenty, ... twice. So ten"
with_bl = [r for r in R if holds(r, BL)]
with_tr = [r for r in R if holds(r, TR)]
both = [r for r in R if holds(r, BL) and holds(r, TR)]
assert len(with_bl) == 16 == 4 * 4 and len(with_tr) == 16
assert all(r[0] == 0 and r[2] == 0 for r in with_bl)          # left edge and bottom edge forced
assert both == [(0, 4, 0, 4)]                                  # only the whole grid
good = [r for r in R if not holds(r, BL) and not holds(r, TR)]
answer = len(good)
assert answer == 69 == 100 - (16 + 16 - 1)
assert 16 + 16 - 1 == 31 and 100 - 31 == 69
assert CHOICES[CORRECT_INDEX] == answer

# ---- solution 2: sort by which side edges the column pair touches
colpairs = list(combinations(range(5), 2))
left_only = [p for p in colpairs if p[0] == 0 and p[1] < 4]
right_only = [p for p in colpairs if p[1] == 4 and p[0] > 0]
full = [p for p in colpairs if p == (0, 4)]
neither = [p for p in colpairs if p[0] > 0 and p[1] < 4]
assert (len(left_only), len(right_only), len(full), len(neither)) == (3, 3, 1, 3)
rowpairs = colpairs
skip_bottom = [p for p in rowpairs if p[0] > 0]
skip_top = [p for p in rowpairs if p[1] < 4]
skip_both = [p for p in rowpairs if p[0] > 0 and p[1] < 4]
assert (len(skip_bottom), len(skip_top), len(skip_both)) == (6, 6, 3)


def count(cp):
    return sum(1 for r in good if (r[0], r[1]) in cp)


assert count(neither) == 30 == 3 * 10
assert count(left_only) == 18 == 3 * 6
assert count(right_only) == 18 == 3 * 6
assert count(full) == 3
assert 30 + 18 + 18 + 3 == 69

# ---- traps
assert 100 - 16 - 16 == 68                                    # 68: never add the whole grid back
exactly_one = [r for r in R if holds(r, BL) != holds(r, TR)]
assert len(exactly_one) == 30 and 100 - 30 == 70               # 70: take away only "exactly one" rectangles
assert 100 - 16 == 84                                          # 84: only one corner's sixteen
top_left_block = [r for r in R if r[1] <= 3 and r[2] >= 1]     # columns 0-2, rows 1-3
assert len(top_left_block) == 36                               # 36: only the top-left 3x3 block
assert all(r in good for r in top_left_block)                  # ...and they really all avoid both corners
example = (1, 3, 0, 1)                                         # bottom row, 2nd-3rd squares
assert example in good and example not in top_left_block       # a good rectangle the block misses
assert len(good) - len(top_left_block) == 33

# ---- variant: 3 rows, 5 columns, shaded bottom-left (0,0) and bottom-right (4,0)
V = rects(5, 3)
assert len(V) == 90 == 15 * 6
vl, vr = (0, 0), (4, 0)
v_bl = [r for r in V if holds(r, vl)]
v_br = [r for r in V if holds(r, vr)]
v_both = [r for r in V if holds(r, vl) and holds(r, vr)]
assert len(v_bl) == 15 == 5 * 3 and len(v_br) == 15
assert len(v_both) == 3 and all(r[:3] == (0, 5, 0) for r in v_both)
v_answer = sum(1 for r in V if not holds(r, vl) and not holds(r, vr))
assert v_answer == 63 == 90 - (15 + 15 - 3)
assert 15 + 15 - 3 == 27 and 90 - 27 == 63
assert 90 - 30 == 60 and 90 - 29 == 61   # adding back only one (60+1=61) would be wrong: overlap is 3

# ---- figure: a grid has no lengths, nothing can act as a ruler; squares must be equal
print("answer", answer, "-> choice", "ABCDE"[CORRECT_INDEX], "| variant", v_answer, "| all checks pass")
