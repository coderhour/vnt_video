"""Verify amc_practice_amc8_counting_template:c1-517: 2 rows x 5 columns, rectangles with neither shaded square (17); variant 2 x 6 (24).
Cells are (col, row), col 0 = left, row 0 = bottom."""
from itertools import combinations


def pairs(n):
    """Blocks of columns (or rows) in a strip of n: two of the n + 1 lines, a < b."""
    return list(combinations(range(n + 1), 2))


def rects(cols, rows):
    """(a, b, c, d): left/right lines a < b, bottom/top lines c < d."""
    return [(a, b, c, d) for a, b in pairs(cols) for c, d in pairs(rows)]


def by_len(n):
    """{length: number of spots} in a strip of n."""
    L = [b - a for a, b in pairs(n)]
    return {k: L.count(k) for k in range(1, n + 1)}


def colors(n):
    """Lines 0..n: (even = blue, odd = orange)."""
    return sum(i % 2 == 0 for i in range(n + 1)), sum(i % 2 for i in range(n + 1))


def holds(r, cell):
    return r[0] <= cell[0] < r[1] and r[2] <= cell[1] < r[3]


def half_turn(cell, cols):
    return cols - 1 - cell[0], 1 - cell[1]


def piles(cols, shaded):
    """Good rectangles sorted by rows used: (top alone, bottom alone, both rows)."""
    good = [r for r in rects(cols, 2) if not any(holds(r, s) for s in shaded)]
    return [[r for r in good if r[2:] == rows] for rows in ((1, 2), (0, 1), (0, 2))]


CHOICES = [13, 15, 17, 19, 28]
CORRECT_INDEX = 2
# bank figure: shaded polygons start at (60, 60)-(100, 20) and (140, 100)-(180, 60); cell 40, grid x 20..220, y 20..100
TOP, BOT = ((60 - 20) // 40, (100 - 60) // 40), ((140 - 20) // 40, (100 - 100) // 40)
assert TOP == (1, 1) and BOT == (3, 0)                          # second square on top, fourth at the bottom
assert half_turn(TOP, 5) == BOT                                 # the half-turn swaps them

R = rects(5, 2)
top, bottom, tall = piles(5, (TOP, BOT))
answer = len(top) + len(bottom) + len(tall)
assert answer == 17 == CHOICES[CORRECT_INDEX] == sum(1 for r in R if not holds(r, TOP) and not holds(r, BOT))

# solution 1
left = [r for r in top if r[1] <= TOP[0]]
right = [r for r in top if r[0] > TOP[0]]
assert len(left) == 1 and len(right) == 6 and len(top) == 7 == len(bottom)
assert [sum(r[1] - r[0] == k for r in right) for k in (1, 2, 3)] == [3, 2, 1]
assert [r[:2] for r in tall] == [(0, 1), (2, 3), (4, 5)]        # first, third, fifth columns, each one wide
assert 7 + 7 + 3 == 17

# solution 2
A, B = [r for r in R if holds(r, TOP)], [r for r in R if holds(r, BOT)]
AB = [r for r in A if r in B]
lines = lambda rs, i: len({r[i] for r in rs})
assert len(pairs(5)) == 15 == 6 * 5 // 2 and len(pairs(2)) == 3 and len(R) == 45 == 15 * 3
assert (lines(A, 0), lines(A, 1)) == (2, 4) and len({r[:2] for r in A}) == 8
assert {r[2:] for r in A} == {(1, 2), (0, 2)} and len(A) == 16 == 8 * 2 == len(B)
assert {r[2:] for r in AB} == {(0, 2)} and (lines(AB, 0), lines(AB, 1)) == (2, 2) and len(AB) == 4
bad = [r for r in R if holds(r, TOP) or holds(r, BOT)]
assert len(bad) == 28 == 16 + 16 - 4 and 45 - 28 == 17

# traps
assert CHOICES[4] == len(bad)                                   # E 28
assert CHOICES[0] == len(R) - len(A) - len(B) == 45 - 32        # A 13: the four taken away twice
assert CHOICES[3] == len(top) + len(bottom) + 5 == 7 + 7 + 5    # D 19: all five columns two rows tall
assert 5 - len(tall) == 2                                       # ... second and fourth are out
lone = [r for r in top if r[1] <= TOP[0]] + [r for r in bottom if r[0] > BOT[0]]
assert lone == [(0, 1, 1, 2), (4, 5, 0, 1)] and CHOICES[1] == answer - len(lone)   # B 15

# variant: 2 rows, 6 columns, third on top, fourth at the bottom
VT, VB = (2, 1), (3, 0)
assert half_turn(VT, 6) == VB
vt, vb, vtall = piles(6, (VT, VB))
v = len(vt) + len(vb) + len(vtall)
assert len([r for r in vt if r[1] <= 2]) == 3 and len([r for r in vt if r[0] >= 3]) == 6 and len(vt) == 9 == len(vb)
assert len(vtall) == 6 and sum(r[1] <= 2 for r in vtall) == 3 == sum(r[0] >= 4 for r in vtall)
assert v == 24 == 9 + 9 + 6

# brief: example rectangles
n = lambda r: holds(r, TOP) + holds(r, BOT)
assert n((2, 4, 1, 2)) == 0 and n((2, 3, 0, 2)) == 0 and n((0, 3, 0, 1)) == 0 and n((0, 5, 0, 2)) == 2 and n((0, 1, 0, 1)) == 0
print("main", answer, "variant", v, "- all checks pass")
