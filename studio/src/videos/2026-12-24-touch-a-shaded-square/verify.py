"""Verify amc_practice_amc8_geometry_template:c1-906: rectangles with at least one shaded square (56); variant 3x3 (20).
Cells are (col, row), col 0 = left, row 0 = bottom."""
from itertools import combinations


def rects(cols, rows):
    """(a, b, c, d): left/right lines a < b, bottom/top lines c < d."""
    return [(a, b, c, d) for a, b in combinations(range(cols + 1), 2) for c, d in combinations(range(rows + 1), 2)]


def holds(r, cell):
    return r[0] <= cell[0] < r[1] and r[2] <= cell[1] < r[3]


def sides(rs):
    """How many different lines each side (left, right, bottom, top) uses in a list of rectangles."""
    return [len({r[i] for r in rs}) for i in range(4)]


CHOICES = [36, 40, 56, 72, 100]
CORRECT_INDEX = 2
LEFT, RIGHT = (1, 1), (2, 2)   # bank figure: 2nd row from bottom, 2nd column; 3rd row from bottom, 3rd column

R = rects(4, 4)
A, B = [r for r in R if holds(r, LEFT)], [r for r in R if holds(r, RIGHT)]
both = [r for r in A if r in B]
answer = sum(1 for r in R if holds(r, LEFT) or holds(r, RIGHT))
assert answer == 56 == CHOICES[CORRECT_INDEX]

# the shaded squares share exactly the center point; the left one is in the 2nd column
corners = lambda c: {(c[0] + i, c[1] + j) for i in (0, 1) for j in (0, 1)}
assert corners(LEFT) & corners(RIGHT) == {(2, 2)} and LEFT[0] == 1
assert (3 - LEFT[0], 3 - LEFT[1]) == RIGHT                      # half-turn swaps the two squares

# ---- solution 1
assert len(A) == len(B) == 36 == 2 * 3 * 2 * 3
assert sides(both) == [2, 2, 2, 2] and len(both) == 16 == 2 * 2 * 2 * 2
assert all(r[0] <= 1 and r[1] >= 3 and r[2] <= 1 and r[3] >= 3 for r in both)   # both middle columns and rows
assert 36 + 36 == 72 and 72 - 16 == 56

# ---- solution 2: sort by the columns covered
P = list(combinations(range(5), 2))
assert len(P) == 10 == 5 * 4 // 2
cov = lambda p, k: p[0] <= k < p[1]
pile = lambda two, three: [p for p in P if cov(p, 1) == two and cov(p, 2) == three]
hit = lambda cp: sum(1 for r in R if (r[0], r[1]) in cp and (holds(r, LEFT) or holds(r, RIGHT)))
assert pile(False, False) == [(0, 1), (3, 4)] and hit(pile(False, False)) == 0   # only first / only last column
assert len(pile(True, False)) == 2 and hit(pile(True, False)) == 12 == 2 * 6
assert not any(holds(r, RIGHT) for r in R if (r[0], r[1]) in pile(True, False))  # can only catch the left square
assert sorted(sides(A)[2:]) == [2, 3]                           # its row: two lines on one side, three on the other
assert len(pile(False, True)) == 2 and hit(pile(False, True)) == 12
assert len(pile(True, True)) == 4 and hit(pile(True, True)) == 32 == 4 * 8
miss = [p for p in P if not cov(p, 1) and not cov(p, 2)]
assert len(miss) == 2 and 10 - 2 == 8
assert 12 + 12 + 32 == 56

# ---- traps
assert sides(A) == [2, 3, 2, 3]                                 # second row from the bottom: bottom 2 lines, top 3
assert len(A) == 36                                             # A: one square only
exactly_one = [r for r in R if holds(r, LEFT) != holds(r, RIGHT)]
assert len(exactly_one) == 40 == 72 - 32 and 2 * 16 == 32       # B: overlap taken away twice
assert len(A) + len(B) == 72                                    # D
assert len(R) == 100 == 10 * 10 and len(R) - answer > 0         # E: everything; some miss both
assert {36, 40, 72, 100} | {56} == set(CHOICES)

# ---- variant: 3 by 3, first and last squares of the middle row
V = rects(3, 3)
VL, VR = (0, 1), (2, 1)
a, b = [r for r in V if holds(r, VL)], [r for r in V if holds(r, VR)]
ab = [r for r in a if r in b]
assert sides(a) == [1, 3, 2, 2] and len(a) == 12 == 3 * 2 * 2 and len(b) == 12
assert all(r[:2] == (0, 3) for r in ab) and len(ab) == 4 == 2 * 2
v = sum(1 for r in V if holds(r, VL) or holds(r, VR))
assert v == 20 == 24 - 4 and 12 + 12 == 24
# ---- example rectangles in the brief
n_held = lambda r: holds(r, LEFT) + holds(r, RIGHT)
assert n_held((0, 1, 2, 4)) == 0 == n_held((0, 1, 3, 4)) and n_held((1, 3, 1, 3)) == 2
print("main", answer, "variant", v, "- all checks pass")
