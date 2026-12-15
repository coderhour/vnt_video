"""Verify amc_practice_amc8_counting_template:c1-514 and every number the narration says.
Grid: 4 rows x 5 columns, gray = row 2 (from top), column 3 (bank SVG: x 100-140, y 60-100)."""
from itertools import product

def squares(R, C):
    # (row, col, k): top-left cell (1-based) and side k
    return [(r, c, k) for k in range(1, min(R, C) + 1)
            for r in range(1, R - k + 2) for c in range(1, C - k + 2)]

def covers(sq, cell):
    r, c, k = sq
    return r <= cell[0] <= r + k - 1 and c <= cell[1] <= c + k - 1

R, C, G = 4, 5, (2, 3)
# bank figure: gray polygon x 100..140, y 60..100; grid x 20..220, y 20..180, cell 40
assert ((100 - 20) // 40 + 1, (60 - 20) // 40 + 1) == (3, 2)  # (col, row)
allsq = squares(R, C)
by = {k: [s for s in allsq if s[2] == k] for k in range(1, 5)}
assert [len(by[k]) for k in range(1, 5)] == [20, 12, 6, 2]
assert len(allsq) == 40
# positions spoken: 2x2 top-left 3 down x 4 across; 3x3 2 x 3; 4x4 1 x 2
assert (R - 1, C - 1) == (3, 4) and (R - 2, C - 2) == (2, 3) and (R - 3, C - 3) == (1, 2)
cov = {k: [s for s in by[k] if covers(s, G)] for k in by}
assert [len(cov[k]) for k in range(1, 5)] == [1, 4, 6, 2]
assert sum(len(v) for v in cov.values()) == 13
# 2x2: gray can be in any of its 4 corners, all fit
assert len({(G[0] - r, G[1] - c) for r, c, k in cov[2]}) == 4
# 3x3: gray in top or middle row fits (2 ways), bottom row would need row 0; columns: all 3 fit
assert sorted({G[0] - r for r, c, k in cov[3]}) == [0, 1]  # offset 0 = top row, 1 = middle row
assert sorted({G[1] - c for r, c, k in cov[3]}) == [0, 1, 2]
assert G[0] - 2 == 0  # bottom-row placement starts at row 0: off the grid
assert all(covers(s, G) for s in by[3] + by[4])  # every 3x3 and 4x4 covers gray
miss = [s for s in allsq if not covers(s, G)]
ans = len(miss)
assert ans == 40 - 13 == 27
choices = [13, 26, 27, 28, 40]
assert choices[2] == ans  # correct_index 2 -> choice C
# Solution 2 as spoken: 19 little, 8 two-by-two (4 in bottom two rows, 4 more at left/right edge), 0, 0
m = {k: [s for s in miss if s[2] == k] for k in by}
assert [len(m[k]) for k in range(1, 5)] == [19, 8, 0, 0]
bottom = [s for s in m[2] if s[0] == 3]          # rows 3-4
edge = [s for s in m[2] if s[0] != 3]
assert len(bottom) == 4 and len(edge) == 4 and all(c in (1, 4) for r, c, k in edge)
assert 19 + 8 + 0 + 0 == 27
# traps as spoken
assert sum(len(v) for v in cov.values()) == 13          # A: counts the covers
assert len(allsq) == 40                                  # E: forgot to subtract
assert 40 - (13 - 1) == 28                               # D: forgot the gray square itself (40 - 12)
assert 40 - 13 - 1 == 26                                 # B: took gray away twice
# Variant: 4x4 grid, gray at row 2, column 2
V = squares(4, 4)
assert [sum(1 for s in V if s[2] == k) for k in range(1, 5)] == [16, 9, 4, 1] and len(V) == 30
vc = [sum(1 for s in V if s[2] == k and covers(s, (2, 2))) for k in range(1, 5)]
assert vc == [1, 4, 4, 1] and sum(vc) == 10
vans = sum(1 for s in V if not covers(s, (2, 2)))
assert vans == 30 - 10 == 20
# variant answer is not a main-question choice value shown? (20 is not among choices)
assert vans not in choices
print("answer", ans, "variant", vans, "OK")
