"""Verify 2026-12-14-stepped-cut-unfold (amc_practice_amc8_geometry_template:c1-945).

12x12 paper folded in half twice -> 6x6 square, folds on its left (x=0) and bottom (y=0) sides,
so the folded corner (0,0) is the CENTER of the sheet. Cut along grid lines; unfold by brute force:
every quadrant of the big sheet maps onto the folded square by (x, y) -> (|x|, |y|).
"""
from collections import deque

CHOICES = [9, 18, 27, 32, 36]
CORRECT_INDEX = 4


def path_edges(path):
    """unit edges of a grid path, as frozensets of two lattice points (folded coords)"""
    out = []
    for (x0, y0), (x1, y1) in zip(path, path[1:]):
        assert x0 == x1 or y0 == y1
        n = abs(x1 - x0) + abs(y1 - y0)
        dx, dy = (x1 - x0) // n, (y1 - y0) // n
        for k in range(n):
            out.append(frozenset({(x0 + k * dx, y0 + k * dy), (x0 + (k + 1) * dx, y0 + (k + 1) * dy)}))
    return out


def unfold(path, half):
    """cells of the (2*half)^2 sheet, centred at 0: return list of pieces (sets of cells) + cut edges"""
    cut = set()
    for e in path_edges(path):
        (a, b), (c, d) = sorted(e)
        for sx in (1, -1):
            for sy in (1, -1):
                cut.add(frozenset({(sx * a, sy * b), (sx * c, sy * d)}))
    cells = {(i, j) for i in range(-half, half) for j in range(-half, half)}  # cell (i,j) = [i,i+1]x[j,j+1]

    def wall(c1, c2):
        (i, j), (k, l) = c1, c2
        if i != k:  # vertical edge x = max(i,k), y from j to j+1
            x = max(i, k)
            return frozenset({(x, j), (x, j + 1)})
        y = max(j, l)
        return frozenset({(i, y), (i + 1, y)})

    seen, pieces = set(), []
    for s in sorted(cells):
        if s in seen:
            continue
        comp, q = set(), deque([s])
        seen.add(s)
        while q:
            c = q.popleft()
            comp.add(c)
            for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                n = (c[0] + d[0], c[1] + d[1])
                if n in cells and n not in seen and wall(c, n) not in cut:
                    seen.add(n)
                    q.append(n)
        pieces.append(comp)
    return pieces, cut


def corner_area(path, half):
    """area of the folded corner the cut snips off (cells of the folded square below/left of the path)"""
    pieces, _ = unfold(path, half)
    mid = [p for p in pieces if (0, 0) in p][0]
    return sum(1 for (i, j) in mid if i >= 0 and j >= 0), mid, pieces


def perimeter(cells):
    per = 0
    for (i, j) in cells:
        for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (i + d[0], j + d[1]) not in cells:
                per += 1
    return per


# ---------------- main question ----------------
PATH = [(0, 4), (1, 4), (1, 3), (2, 3), (2, 1), (4, 1), (4, 0)]
HALF = 6
corner, mid, pieces = corner_area(PATH, HALF)
assert corner == 9
# column counts spoken in sol1: 4, 3, 1, 1
cols = [sum(1 for (i, j) in mid if i == c and j >= 0) for c in range(4)]
assert cols == [4, 3, 1, 1], cols
assert 4 + 3 + 1 + 1 == 9
# layers: two folds -> 2 then 4
layers = 2 * 2
assert layers == 4
# unfolded: exactly 2 pieces, middle one has area 36
assert len(pieces) == 2, len(pieces)
assert len(mid) == 36 == 4 * 9
assert sorted(len(p) for p in pieces) == [36, 108]
assert CHOICES[CORRECT_INDEX] == 36 == len(mid)
# sol2: rows of the unfolded piece, top to bottom: 2,4,4,8,8,4,4,2
rows = [sum(1 for (i, j) in mid if j == r) for r in range(3, -5, -1)]
assert rows == [2, 4, 4, 8, 8, 4, 4, 2], rows
assert 2 + 4 + 4 + 8 == 18 and 18 * 2 == 36
# the middle piece is centred on the sheet's center: symmetric in both folds
assert all((-i - 1, j) in mid and (i, -j - 1) in mid for (i, j) in mid)

# ---------------- traps (as spoken) ----------------
assert 9 == corner                 # A: one layer's corner only (bank note)
assert 2 * 9 == 18                 # B: two copies, as if unfolded only once (bank note)
# C: "if you took the rest of one layer, outside the cut": folded square 6x6 = 36, minus 9
assert 6 * 6 - corner == 27
outer = [p for p in pieces if p is not mid][0]
assert sum(1 for (i, j) in outer if i >= 0 and j >= 0) == 27   # that leftover is the outer piece's part
cut_len = len(path_edges(PATH))
assert cut_len == 1 + 1 + 1 + 2 + 2 + 1 == 8   # D: the cut is eight units long
assert perimeter(mid) == 4 * 8 == 32           # four copies make the piece's edge: 32 (a length)
# COINCIDENCE (flagged): folded square's area 6*6 equals the answer. Narration calls it out after the reveal.
FOLDED_AREA = 6 * 6
assert FOLDED_AREA == CHOICES[CORRECT_INDEX] == 36
# "change the cut and the answer changes, but the folded square doesn't": another cut on the same 6x6
ALT = [(0, 5), (2, 5), (2, 0)]
alt_c = corner_area(ALT, 6)[0]
assert alt_c == 10 and 4 * alt_c == 40 != 36

# ---------------- variant ----------------
# 10x10 sheet -> 5x5. Cut: 3 up the left fold, right 1, down 1, right 2, down 2.
VPATH = [(0, 3), (1, 3), (1, 2), (3, 2), (3, 0)]
vc, vmid, vpieces = corner_area(VPATH, 5)
assert [sum(1 for (i, j) in vmid if i == c and j >= 0) for c in range(3)] == [3, 2, 2]
assert vc == 3 + 2 + 2 == 7
assert len(vpieces) == 2 and len(vmid) == 4 * 7 == 28
assert all(x <= 5 for p in VPATH for x in p)

# ---------------- figure / off-scale notes ----------------
# The grid IS the question (answer by counting squares), so it must be exact: no off-scale redraw possible.
# The only on-screen area "ruler" pre-pause is the folded 6x6 square = 36 = the answer. So: never show
# "6 x 6", "36" (outside the choice chip) or shade the whole folded square before the pause.
print("all checks pass: answer 36 (E), variant 28, unfolded rows", rows, "perimeter", perimeter(mid))
