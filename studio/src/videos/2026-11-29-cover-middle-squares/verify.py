"""verify.py for 2026-11-29-cover-middle-squares
Question amc_practice_amc8_mock_test_template:c2-278: rectangles in a 4x4 grid that contain at least one
of the four middle squares. Choices 16, 36, 60, 64, 84; correct_index 3 -> 64.
Every number the narration states is checked here (traps as spoken). Brute force over all rectangles."""
from itertools import combinations
from math import comb

CHOICES = [16, 36, 60, 64, 84]
CORRECT_INDEX = 3


def blocks(n):
    """all runs of consecutive rows (1-based, inclusive) in an n-row grid = pairs of the n+1 lines"""
    return [(a + 1, b) for a, b in combinations(range(n + 1), 2)]


def rects(n):
    return [(r, c) for r in blocks(n) for c in blocks(n)]


def cells(rect):
    (r1, r2), (c1, c2) = rect
    return {(r, c) for r in range(r1, r2 + 1) for c in range(c1, c2 + 1)}


def solve(n, mid):
    """mid = set of shaded (row, col) cells"""
    allr = rects(n)
    hit = [R for R in allr if cells(R) & mid]
    miss = [R for R in allr if not cells(R) & mid]
    return allr, hit, miss


# ---- main question: 4x4, middle 2x2 (rows 2-3, cols 2-3)
MID4 = {(r, c) for r in (2, 3) for c in (2, 3)}
allr, hit, miss = solve(4, MID4)
assert len(allr) == 100 and len(hit) == 64 and len(miss) == 36
assert CHOICES[CORRECT_INDEX] == len(hit) == 64

# sol1: row blocks = pairs of 5 lines; 5*4 = 20, /2 = 10
assert 4 + 3 + 2 + 1 == 10 == len(blocks(4)) == comb(5, 2)
row_hit = [b for b in blocks(4) if set(range(b[0], b[1] + 1)) & {2, 3}]
row_miss = [b for b in blocks(4) if not set(range(b[0], b[1] + 1)) & {2, 3}]
assert row_miss == [(1, 1), (4, 4)]          # only the top row alone, or the bottom row alone
assert 10 - 2 == 8 == len(row_hit)
# the "rows reach AND columns reach" rule is exactly right
for R in allr:
    rr = set(range(R[0][0], R[0][1] + 1)); cc = set(range(R[1][0], R[1][1] + 1))
    assert bool(cells(R) & MID4) == (bool(rr & {2, 3}) and bool(cc & {2, 3}))
assert 8 * 8 == 64

# sol2: 10 * 10 = 100; misses = rows in one edge row (2 * 10 = 20) or cols in one edge col (20); both = 4 corners
rows_edge = [R for R in allr if R[0] in [(1, 1), (4, 4)]]
cols_edge = [R for R in allr if R[1] in [(1, 1), (4, 4)]]
both = [R for R in rows_edge if R in cols_edge]
assert 10 * 10 == 100 and 2 * 10 == 20 == len(rows_edge) == len(cols_edge)
assert len(both) == 4 and all(len(cells(R)) == 1 for R in both)
assert sorted(cells(R).pop() for R in both) == [(1, 1), (1, 4), (4, 1), (4, 4)]   # the four corner squares
assert set(rows_edge) | set(cols_edge) == set(miss)
assert 20 + 20 - 4 == 36 and 100 - 36 == 64

# traps as spoken
# 36: the rectangles that MISS the middle
assert len(miss) == 36
# 60: take away twenty and twenty, never add back the four corners: 100 - 40 = 60, four too many
assert 20 + 20 == 40 and 100 - 40 == 60 and 64 - 60 == 4
# 84: take away only the sixteen little squares from one hundred
singles = [R for R in allr if len(cells(R)) == 1]
assert len(singles) == 16 and 100 - 16 == 84
single_miss = [R for R in singles if not cells(R) & MID4]
assert len(single_miss) == 12                  # "twelve of those little squares miss the middle"
assert len([R for R in miss if len(cells(R)) > 1]) == 24   # "twenty-four bigger rectangles miss it too"
# 16: count only the one by one squares, all sixteen; only four little squares touch the middle
assert len(singles) == 16 and len([R for R in singles if cells(R) & MID4]) == 4

# example rectangle shown in sol1 (rows 1-2, cols 3-4) covers the middle square row 2, col 3
ex = ((1, 2), (3, 4))
assert cells(ex) & MID4 == {(2, 3)}

# ---- variant: 5x5, middle 3x3 block (rows 2-4, cols 2-4) shaded
MID5 = {(r, c) for r in (2, 3, 4) for c in (2, 3, 4)}
allv, hitv, missv = solve(5, MID5)
assert 5 + 4 + 3 + 2 + 1 == 15 == len(blocks(5))
rmiss5 = [b for b in blocks(5) if not set(range(b[0], b[1] + 1)) & {2, 3, 4}]
assert rmiss5 == [(1, 1), (5, 5)] and 15 - 2 == 13
assert 13 * 13 == 169 == len(hitv)
assert 15 * 15 == 225 == len(allv)
assert 2 * 15 == 30 and 30 + 30 - 4 == 56 == len(missv)
assert 225 - 56 == 169
assert 169 not in CHOICES

# off-scale: no lengths in this figure (pure counting grid), nothing to check against a ruler
print("OK: answer 64 (choice D, index 3); variant 169; misses 36; traps 16/36/60/84 verified")
