"""Verify amc_practice_amc8_mixed_template:c1-575: 4 wide x 3 tall, at least one shaded corner square (35); variant 5 x 5 (81).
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


def corners(cols, rows):
    return [(x, y) for x in (0, cols - 1) for y in (0, rows - 1)]


CHOICES = [12, 25, 35, 48, 60]
CORRECT_INDEX = 2
# bank figure: shaded rects at x 30/180, y 30/130, cell 50, grid x 30..230, y 30..180
assert sorted(((x - 30) // 50, (130 - y) // 50) for x in (30, 180) for y in (30, 130)) == sorted(corners(4, 3))

C = corners(4, 3)
R = rects(4, 3)
held = lambda r, cs=C: sum(holds(r, c) for c in cs)
answer = sum(1 for r in R if held(r))
assert answer == 35 == CHOICES[CORRECT_INDEX]
assert {held(r) for r in R} == {0, 1, 2, 4}                     # "one, or two, or all four"

# solution 1: columns times rows
touch = lambda p, n: p[0] == 0 or p[1] == n
assert all((held(r) > 0) == (touch(r[:2], 4) and touch(r[2:], 3)) for r in R)
P, Q = pairs(4), pairs(3)
assert len(P) == 10 == 5 * 4 // 2 and len(Q) == 6 == 4 * 3 // 2
in_c, in_r = [p for p in P if not touch(p, 4)], [q for q in Q if not touch(q, 3)]
assert in_c == [(1, 2), (1, 3), (2, 3)]                         # second alone, both, third alone
assert in_r == [(1, 2)]                                         # the middle row alone
assert 10 - 3 == 7 and 6 - 1 == 5 and 7 * 5 == 35

# solution 2: misses
m1 = [r for r in R if r[:2] in in_c]
m2 = [r for r in R if r[2:] in in_r]
both = [r for r in m1 if r in m2]
misses = [r for r in R if not held(r)]
assert len(R) == 60 == 10 * 6 and len(m1) == 18 == 3 * 6 and len(m2) == 10 and len(both) == 3
assert set(misses) == set(m1) | set(m2) and len(misses) == 25 == 18 + 10 - 3 and 60 - 25 == 35

# traps
per = [[r for r in R if holds(r, c)] for c in C]
assert CHOICES[1] == len(misses)                                # B 25
bl = per[C.index((0, 0))]
assert CHOICES[0] == len(bl) == 12 and len({r[1] for r in bl}) == 4 and len({r[3] for r in bl}) == 3   # A 12
assert CHOICES[3] == sum(map(len, per)) == 48                   # D 48: twelve for all four corners
assert held((0, 4, 2, 3)) == 2 and held((0, 4, 0, 3)) == 4      # full top row twice, whole grid four times
assert CHOICES[4] == len(R) and held((1, 3, 1, 2)) == 0         # E 60; the middle example holds none

# variant: 5 by 5
V, VC = rects(5, 5), corners(5, 5)
ins = [p for p in pairs(5) if not touch(p, 5)]
assert len(pairs(5)) == 15 == 6 * 5 // 2
assert [sum(b - a == k for a, b in ins) for k in (1, 2, 3)] == [3, 2, 1] and len(ins) == 6 and 15 - 6 == 9
v = sum(1 for r in V if held(r, VC))
assert v == 81 == 9 * 9

# brief: example rectangles
assert held((1, 2, 1, 2)) == 0 and held((0, 2, 1, 3)) == 1 and held((0, 1, 0, 3)) == 2
assert (1, 3, 1, 2) in R and [c for c in ((x, y) for x in range(4) for y in range(3)) if holds((1, 3, 1, 2), c)] == [(1, 1), (2, 1)]   # trap E: the two middle squares

print("main", answer, "variant", v, "- all checks pass")
