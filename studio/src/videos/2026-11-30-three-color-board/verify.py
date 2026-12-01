"""Checks for 2026-11-30-three-color-board (amc_practice_amc10_mock_test_template:c2-108).

5x5 board, colors R/W/B (0/1/2). Side-neighbors differ; every 2x2 block uses all three colors.
Answer 768 (choice C, index 2). Variant: 4 rows x 8 columns -> 3072.
"""
from itertools import product

R, W, B = 0, 1, 2
CHOICES = [48, 384, 768, 1536, 2304]
CORRECT_INDEX = 2


def valid_block(a, b, c, d):
    # a b / c d
    return a != b and a != c and b != d and c != d and len({a, b, c, d}) == 3


def all_colorings(rows, cols):
    """Full brute force: build row by row (rows are proper), keep only boards passing every rule."""
    line = [r for r in product(range(3), repeat=cols) if all(r[i] != r[i + 1] for i in range(cols - 1))]

    def fits(top, bot):
        return all(valid_block(top[j], top[j + 1], bot[j], bot[j + 1]) for j in range(cols - 1)) and \
            all(top[j] != bot[j] for j in range(cols))

    boards = [[r] for r in line]
    for _ in range(rows - 1):
        boards = [bd + [r] for bd in boards for r in line if fits(bd[-1], r)]
    return boards


def check_board(bd):
    n, m = len(bd), len(bd[0])
    for i in range(n):
        for j in range(m):
            if j + 1 < m: assert bd[i][j] != bd[i][j + 1]
            if i + 1 < n: assert bd[i][j] != bd[i + 1][j]
            if i + 1 < n and j + 1 < m:
                assert len({bd[i][j], bd[i][j + 1], bd[i + 1][j], bd[i + 1][j + 1]}) == 3


# --- main answer, by brute force over all 3^25 via row transfer (exhaustive over proper rows) ---
boards = all_colorings(5, 5)
for bd in boards: check_board(bd)
assert len(boards) == 768
assert CHOICES[CORRECT_INDEX] == 768
# independent cross-check on a smaller board by raw 3^n brute force
def raw(rows, cols):
    cnt = 0
    for cells in product(range(3), repeat=rows * cols):
        bd = [cells[i * cols:(i + 1) * cols] for i in range(rows)]
        try:
            check_board(bd); cnt += 1
        except AssertionError:
            pass
    return cnt
assert raw(3, 3) == len(all_colorings(3, 3)) == 3 * 2**2 * 2**2 == 48
assert raw(2, 2) == 12            # 18 neighbor-proper blocks minus 6 two-color checkerboards
assert raw(3, 4) == 3 * 2**3 * 2**2

# --- Solution 1: the fourth square of a block is forced (exactly one choice, never stuck) ---
for a, b, c in product(range(3), repeat=3):
    if a == b or a == c: continue          # top-left differs from its right and lower neighbors
    opts = [d for d in range(3) if valid_block(a, b, c, d)]
    assert len(opts) == 1
    if b == c:  # case one: above and left match -> the third color
        assert opts == [3 - b - a]
    else:       # case two: all three present -> matches the corner
        assert opts == [a]
# example colors used on screen
assert [d for d in range(3) if valid_block(R, W, W, d)] == [B]      # case one: R corner, W above & left -> blue
assert [d for d in range(3) if valid_block(R, W, B, d)] == [R]      # case two: R corner, W above, B left -> red

# hook: 9 free squares (top row 5 + left column 4) determine the board, and every choice works
top_rows = [r for r in product(range(3), repeat=5) if all(r[i] != r[i + 1] for i in range(4))]
assert len(top_rows) == 3 * 2**4 == 48
key = {(bd[0], tuple(bd[i][0] for i in range(1, 5))) for bd in boards}
assert len(key) == len(boards) == 48 * 16          # bijection with (top row, left column)
assert 5 + 4 == 9 and 25 - 9 == 16

# --- Solution 2: colour wheel R -> W -> B -> R; each row = row above turned +1 or -1 everywhere ---
for bd in boards:
    for i in range(4):
        steps = {(bd[i + 1][j] - bd[i][j]) % 3 for j in range(5)}
        assert steps in ({1}, {2})
# opposite turns in a block always break a rule; same turns always work
for a, b in product(range(3), repeat=2):
    if a == b: continue
    for s, t in product((1, 2), repeat=2):
        c, d = (a + s) % 3, (b + t) % 3
        assert valid_block(a, b, c, d) == (s == t)
# on-screen examples for the two failure modes (top R W, top R B; left forward, right back)
assert ((R + 1) % 3, (W - 1) % 3) == (W, R) and len({R, W}) == 2          # checkerboard: only two colors
assert ((R + 1) % 3, (B - 1) % 3) == (W, W)                                # bottom pair matches
# every top row x every choice of turns gives a valid board
gen = set()
for top in top_rows:
    for turns in product((1, 2), repeat=4):
        bd = [top]
        for t in turns:
            bd.append(tuple((x + t) % 3 for x in bd[-1]))
        check_board(bd); gen.add(tuple(bd))
assert gen == {tuple(bd) for bd in boards}
assert 48 * 2**4 == 768

# --- traps ---
assert 3 * 2**4 == 48                     # top row only
assert 48 * 48 == 2304                    # row and column as two separate 48s (corner counted twice)
assert 48 * 2**5 == 1536                  # two choices for all five column squares (corner again)
assert 48 * 2**3 == 384                   # only three free column squares
assert sorted([48, 384, 768, 1536, 2304]) == CHOICES

# --- variant: 4 rows x 8 columns ---
v = all_colorings(4, 8)
for bd in v: check_board(bd)
assert 3 * 2**7 == 384 and 2**3 == 8
assert len(v) == 384 * 8 == 3072
assert 3072 not in CHOICES

print("all checks passed: 768, variant 3072")
