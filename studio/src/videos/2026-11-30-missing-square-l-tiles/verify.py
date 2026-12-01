"""Verify 2026-11-30-missing-square-l-tiles
Question amc_practice_amc10_mock_test_template:c1-982: a 5x5 board with one square removed;
for how many removed squares can the other 24 be covered by 8 L-trominoes?  Answer 9 (index 2).
Variant: same board, cover the other 24 with 12 dominoes. Answer 13.
Coordinates: (row, col), 0-indexed here; the video says row/column 1..5 (marked = odd/odd 1-indexed).
"""
import itertools

N = 5
ALL = [(r, c) for r in range(N) for c in range(N)]
CHOICES = [1, 4, 9, 13, 25]
CORRECT_INDEX = 2


def l_tiles(n):
    out = []
    for r in range(n - 1):
        for c in range(n - 1):
            blk = [(r, c), (r, c + 1), (r + 1, c), (r + 1, c + 1)]
            for k in range(4):
                out.append(frozenset(blk[:k] + blk[k + 1:]))
    return out


def dominoes(n):
    out = []
    for r in range(n):
        for c in range(n):
            if c + 1 < n:
                out.append(frozenset([(r, c), (r, c + 1)]))
            if r + 1 < n:
                out.append(frozenset([(r, c), (r + 1, c)]))
    return out


def tilings(cells, pieces, limit=None):
    by = {}
    for p in pieces:
        for x in p:
            by.setdefault(x, []).append(p)
    res = []

    def rec(rem, acc):
        if limit and len(res) >= limit:
            return
        if not rem:
            res.append(list(acc))
            return
        x = min(rem)
        for p in by.get(x, []):
            if p <= rem:
                acc.append(p)
                rec(rem - p, acc)
                acc.pop()

    rec(frozenset(cells), [])
    return res


def is_tiling(tiles, hole, pieces):
    pieces = set(pieces)
    cover = [x for t in tiles for x in t]
    return (all(t in pieces for t in tiles) and len(cover) == len(set(cover))
            and set(cover) == set(ALL) - {hole})


# ---- main question: brute force ----
L = l_tiles(N)
assert len(L) == 64  # 16 blocks x 4 orientations
works = [x for x in ALL if tilings([y for y in ALL if y != x], L, limit=1)]
MARKED = [(r, c) for r in range(0, N, 2) for c in range(0, N, 2)]  # rows/cols 1,3,5 in the video
assert len(MARKED) == 9
assert sorted(works) == sorted(MARKED), works
assert CHOICES[CORRECT_INDEX] == len(works) == 9
print("main answer:", len(works), "works exactly at the 9 marked squares")

# ---- the marking argument ----
# every L sits inside a 2x2 block, and every 2x2 block holds exactly ONE marked square
for r in range(N - 1):
    for c in range(N - 1):
        blk = {(r, c), (r, c + 1), (r + 1, c), (r + 1, c + 1)}
        assert len(blk & set(MARKED)) == 1
for t in L:
    assert len(t & set(MARKED)) <= 1
# so 8 tiles cover at most 8 marked squares; 9 marked -> one marked square is left out = the hole
assert 8 * 1 < len(MARKED)
assert 24 == 8 * 3

# ---- the three tilings shown on screen (one per symmetry type) ----
def parse(rows):
    tiles = {}
    hole = None
    for r, row in enumerate(rows):
        for c, ch in enumerate(row):
            if ch == '.':
                hole = (r, c)
            else:
                tiles.setdefault(ch, set()).add((r, c))
    return hole, [frozenset(v) for _, v in sorted(tiles.items())]

CENTER = ["AABCC",   # pinwheel: four 2x3 rectangles, each = 2 L-tiles
          "ABBDC",
          "HH.DD",
          "GHFEE",
          "GGFFE"]
CORNER = [".AABB",
          "CCADB",
          "CEEDD",
          "FEGGH",
          "FFGHH"]
EDGE = ["AA.BB",
        "CADDB",
        "CCDEE",
        "FGGHE",
        "FFGHH"]
for name, rows, hole in [("center", CENTER, (2, 2)), ("corner", CORNER, (0, 0)), ("edge", EDGE, (0, 2))]:
    h, tiles = parse(rows)
    assert h == hole and len(tiles) == 8 and is_tiling(tiles, hole, L), name
    print(name, "tiling ok")

# pinwheel: the 4 rectangles (rows r0..r1, cols c0..c1), each is two L-tiles
PIN = [((0, 1), (0, 2)), ((0, 2), (3, 4)), ((3, 4), (2, 4)), ((2, 4), (0, 1))]
cells = set()
for (r0, r1), (c0, c1) in PIN:
    rect = {(r, c) for r in range(r0, r1 + 1) for c in range(c0, c1 + 1)}
    assert len(rect) == 6 and not (rect & cells)
    cells |= rect
    assert len(tilings(rect, L)) == 2  # a 2x3 rectangle splits into two L's (2 ways)
assert cells == set(ALL) - {(2, 2)}

# symmetry: the 9 marked squares fall into 3 types: 4 corners, 4 edge middles, 1 center
def sym(x):
    r, c = x
    imgs = set()
    for _ in range(4):
        r, c = c, N - 1 - r
        imgs.add((r, c)); imgs.add((r, N - 1 - c))
    return frozenset(imgs)
classes = {sym(x) for x in MARKED}
assert sorted(len(k) for k in classes) == [1, 4, 4]

# ---- traps ----
dark = [(r, c) for r, c in ALL if (r + c) % 2 == 0]
assert len(dark) == 13  # choice 13: checkerboard squares colored like the corners
# a checkerboard does not limit L's: some L covers 2 dark squares, some covers 1
assert {len(t & set(dark)) for t in L} == {1, 2}
# a dark square that fails: (1,1) in 0-index = row 2, col 2
assert (1, 1) in dark and (1, 1) not in works
corners = [(0, 0), (0, 4), (4, 0), (4, 4)]
assert all(x in works for x in corners) and len(corners) == 4  # choice 4: true but incomplete
assert (2, 2) in works  # choice 1: the center works, but not alone
assert (0, 1) not in works  # choice 25 / hook: next to a corner fails
assert (0, 0) in works  # hook: the corner works

# ---- variant: dominoes ----
D = dominoes(N)
works_d = [x for x in ALL if tilings([y for y in ALL if y != x], D, limit=1)]
assert sorted(works_d) == sorted(dark) and len(works_d) == 13
for t in D:
    assert len(t & set(dark)) == 1  # each domino covers exactly one dark square
assert 12 * 1 < 13
# snake path argument: row by row, alternating direction, every step to a neighbor
snake = []
for r in range(N):
    cols = range(N) if r % 2 == 0 else range(N - 1, -1, -1)
    snake += [(r, c) for c in cols]
for a, b in zip(snake, snake[1:]):
    assert abs(a[0] - b[0]) + abs(a[1] - b[1]) == 1
for i, x in enumerate(snake):  # position i+1 in the snake
    assert (x in dark) == ((i + 1) % 2 == 1)
for x in dark:
    i = snake.index(x)
    before, after = snake[:i], snake[i + 1:]
    assert len(before) % 2 == 0 and len(after) % 2 == 0
    tiles = [frozenset(before[k:k + 2]) for k in range(0, len(before), 2)] + \
            [frozenset(after[k:k + 2]) for k in range(0, len(after), 2)]
    assert is_tiling(tiles, x, D)
# example on screen: remove row 3, column 3 (center, snake position 13): 12 before, 12 after
assert snake.index((2, 2)) + 1 == 13
print("variant answer:", len(works_d))
print("ALL CHECKS PASSED")
