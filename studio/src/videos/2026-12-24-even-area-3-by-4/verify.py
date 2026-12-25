"""Verify amc_practice_amc8_geometry_template:c1-912: 3 rows x 4 columns, rectangles with even area (36); variant 2 x 5 (27)."""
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


CHOICES = [24, 30, 36, 40, 60]
CORRECT_INDEX = 2
R = rects(4, 3)
size = lambda r: (r[1] - r[0], r[3] - r[2])
even = [r for r in R if size(r)[0] * size(r)[1] % 2 == 0]
odd = [r for r in R if r not in even]
assert len(even) == 36 == CHOICES[CORRECT_INDEX]
assert all(w % 2 and h % 2 for w, h in map(size, odd))          # odd area <=> both sides odd
assert {2, 4, 6} <= {w * h for w, h in map(size, even)}         # spoken examples exist in the grid
assert (1, 3) in map(size, R) and 1 * 3 == 3                    # spoken odd example

# widths and heights
W, H = by_len(4), by_len(3)
assert W == {4: 1, 3: 2, 2: 3, 1: 4} and sum(W.values()) == 1 + 2 + 3 + 4 == 10
assert H == {3: 1, 2: 2, 1: 3} and sum(H.values()) == 6

# solution 1
even_w, odd_w = sum(v for k, v in W.items() if k % 2 == 0), sum(v for k, v in W.items() if k % 2)
even_h, odd_h = sum(v for k, v in H.items() if k % 2 == 0), sum(v for k, v in H.items() if k % 2)
assert (even_w, odd_w, even_h, odd_h) == (4, 6, 2, 4) and [k for k in H if k % 2 == 0] == [2]
case1 = sum(1 for r in R if size(r)[0] % 2 == 0)
case2 = sum(1 for r in even if size(r)[0] % 2)
assert case1 == even_w * 6 == 24 and case2 == odd_w * even_h == 12 and case1 + case2 == 36

# solution 2: colored lines
assert colors(4) == (3, 2) and 3 * 2 == odd_w
assert colors(3) == (2, 2) and 2 * 2 == odd_h
assert all(((b - a) % 2 == 1) == (a % 2 != b % 2) for a, b in pairs(4) + pairs(3))
assert len(R) == 60 == 10 * 6 and len(odd) == 24 == 6 * 4 and 60 - 24 == 36
assert len(odd) < len(even)                                     # "rarer"

# traps
assert CHOICES[0] == len(odd) == case1                          # A 24: the odd ones; also case one alone
assert CHOICES[1] == len(R) // 2 == 30                          # B 30: half
assert len(R) - CHOICES[3] == 20 != len(odd)                    # D 40: would leave 20 odd ones
assert CHOICES[4] == len(R)                                     # E 60: everything

# variant: 2 rows, 5 columns
V = rects(5, 2)
v_odd = sum(1 for r in V if size(r)[0] % 2 and size(r)[1] % 2)
assert colors(5) == (3, 3) and 3 * 3 == 9 == sum(v for k, v in by_len(5).items() if k % 2)
assert by_len(2) == {1: 2, 2: 1} and v_odd == 9 * 2 == 18
assert [by_len(5)[k] for k in (5, 4, 3, 2, 1)] == [1, 2, 3, 4, 5] and len(pairs(5)) == 15 and len(pairs(2)) == 3
v = len(V) - v_odd
assert len(V) == 45 == 15 * 3 and v == 27 == sum(1 for r in V if size(r)[0] * size(r)[1] % 2 == 0)

# brief: example rectangles (left, right, bottom, top)
assert size((0, 2, 0, 3)) == (2, 3) and size((3, 4, 0, 3)) == (1, 3) and (0, 2, 0, 3) in R and (3, 4, 0, 3) in R
assert len(odd) == 24 and len(R) == 60 and 2 * len(odd) != len(R)     # trap B as spoken: 24 of the 60 are odd, not half

print("main", len(even), "variant", v, "- all checks pass")
