"""Checks for 2026-12-22-strips-on-six-board (amc_practice_amc10_mock_test_template:c1-990).
Rows/cols are 0-indexed here, row 0 = top, col 0 = left (screen layout)."""

def strip(r, c, d):
    """1x4 strip starting at (r, c), d = 'h' (right) or 'v' (down)."""
    return frozenset((r, c + i) if d == 'h' else (r + i, c) for i in range(4))

def placements(R, C):
    return [strip(r, c, d) for r in range(R) for c in range(C) for d in 'hv'
            if (d == 'h' and c + 4 <= C) or (d == 'v' and r + 4 <= R)]

def valid(R, C, layout):
    cells = [x for s in layout for x in s]
    return len(cells) == len(set(cells)) and all(0 <= r < R and 0 <= c < C for r, c in cells)

def maximal(R, C, layout):
    used = set().union(*layout)
    return all(p & used for p in placements(R, C))

# 1. Brute force: the true maximum on 6x6 is 8 (exhaustive search).
def maxpack(R, C):
    P = placements(R, C); cells = [(r, c) for r in range(R) for c in range(C)]
    best = [0]
    def dfs(i, used, n):
        if n + (R * C - i) // 4 <= best[0]:
            return
        if i == len(cells):
            best[0] = max(best[0], n); return
        cell = cells[i]
        if cell not in used:
            for p in P:
                if min(p) == cell and not (p & used):
                    dfs(i + 1, used | p, n + 1)
        dfs(i + 1, used, n)
    dfs(0, frozenset(), 0)
    return best[0]

assert maxpack(6, 6) == 8
choices = [6, 7, 8, 9, 10]; correct_index = 2
assert choices[correct_index] == 8
assert 36 // 4 == 9 and 10 * 4 == 40 > 36   # area bound 9; ten needs 40 squares

# 2. Rainbow diagonals: color (r+c) mod 4. 0 green, 1 purple, 2 yellow, 3 blue.
NAMES = ['green', 'purple', 'yellow', 'blue']
def rainbow_counts(n):
    cnt = [0] * 4
    for r in range(n):
        for c in range(n):
            cnt[(r + c) % 4] += 1
    return cnt
assert rainbow_counts(6) == [9, 10, 9, 8]          # green 9, purple 10, yellow 9, blue 8
assert sum(rainbow_counts(6)) == 36
for p in placements(6, 6):                           # every strip: one of each color
    assert sorted((r + c) % 4 for r, c in p) == [0, 1, 2, 3]
# blue = diagonals r+c = 3 and r+c = 7, four squares each
assert sum(1 for r in range(6) for c in range(6) if r + c == 3) == 4
assert sum(1 for r in range(6) for c in range(6) if r + c == 7) == 4

# 3. Big checkerboard: 2x2 blocks, block (r//2, c//2); green if block row+col even.
def block_green(r, c):
    return (r // 2 + c // 2) % 2 == 0
green = sum(block_green(r, c) for r in range(6) for c in range(6))
assert green == 20 and 36 - green == 16             # 5 green blocks, 4 purple blocks
for p in placements(6, 6):                           # every strip: 2 green + 2 purple
    assert sum(block_green(r, c) for r, c in p) == 2
# along a row: start at block edge -> 2+2 of two blocks; start mid-block -> 1,2,1
assert [c // 2 for c in range(0, 4)] == [0, 0, 1, 1]
assert [c // 2 for c in range(1, 5)] == [0, 1, 1, 2]
assert 16 // 2 == 8

# 4. Construction of 8: a flat strip in columns 0-3 of every row, standing strips in
#    columns 4 and 5 over rows 0-3; the 2x2 corner rows 4-5, cols 4-5 stays empty.
eight = [strip(r, 0, 'h') for r in range(6)] + [strip(0, 4, 'v'), strip(0, 5, 'v')]
assert len(eight) == 8 and valid(6, 6, eight)
hole = {(r, c) for r in range(6) for c in range(6)} - set().union(*eight)
assert hole == {(4, 4), (4, 5), (5, 4), (5, 5)}
assert sorted((r + c) % 4 for r, c in hole) == [0, 1, 1, 2]   # no blue in the hole
assert all(block_green(r, c) for r, c in hole)                 # the hole is a green corner block

# 5. Trap A (6): one strip per row is not maximal (the two leftover columns hold two more).
six = [strip(r, 0, 'h') for r in range(6)]
assert valid(6, 6, six) and not maximal(6, 6, six)
# Trap B (7): a jammed layout - seven strips, no eighth fits anywhere.
seven = [strip(0, 0, 'v'), strip(0, 2, 'h'), strip(1, 2, 'v'), strip(1, 4, 'v'),
         strip(2, 1, 'v'), strip(2, 3, 'v'), strip(2, 5, 'v')]
assert len(seven) == 7 and valid(6, 6, seven) and maximal(6, 6, seven)
gaps = {(r, c) for r in range(6) for c in range(6)} - set().union(*seven)
assert gaps == {(0, 1), (1, 1), (1, 3), (1, 5), (4, 0), (5, 0), (5, 2), (5, 4)}

# 6. Variant: 1x4 strips on a 10x10 board. Area says 25; the answer is 24.
assert 100 // 4 == 25
assert rainbow_counts(10) == [25, 26, 25, 24]
for p in placements(10, 10):
    assert sorted((r + c) % 4 for r, c in p) == [0, 1, 2, 3]
green10 = sum(block_green(r, c) for r in range(10) for c in range(10))
assert 100 - green10 == 48 and 48 // 2 == 24       # checkerboard agrees: 12 purple blocks
var = [strip(r, c, 'h') for r in range(10) for c in (0, 4)] + \
      [strip(r, c, 'v') for r in (0, 4) for c in (8, 9)]
assert len(var) == 24 and valid(10, 10, var)
assert {(r, c) for r in range(10) for c in range(10)} - set().union(*var) == \
       {(8, 8), (8, 9), (9, 8), (9, 9)}
print("all checks pass: answer 8 (C); variant 24")
