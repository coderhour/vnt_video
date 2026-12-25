"""Verify amc_practice_amc8_mixed_template:c1-585: 6 x 6 grid, at least one side of even length (297); variant 3 x 7 (104)."""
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


CHOICES = [144, 225, 288, 297, 441]
CORRECT_INDEX = 3
size = lambda r: (r[1] - r[0], r[3] - r[2])
good = lambda r: size(r)[0] % 2 == 0 or size(r)[1] % 2 == 0
R = rects(6, 6)
answer = sum(map(good, R))
both_odd = len(R) - answer
assert answer == 297 == CHOICES[CORRECT_INDEX]
assert {s for r in R for s in size(r)} == {1, 2, 3, 4, 5, 6}    # sides go from one to six

# widths
W = by_len(6)
assert W == {6: 1, 5: 2, 4: 3, 3: 4, 2: 5, 1: 6} and sum(W.values()) == 1 + 2 + 3 + 4 + 5 + 6 == 21

# solution 1
even_w, odd_w = W[2] + W[4] + W[6], W[1] + W[3] + W[5]
assert (W[2], W[4], W[6], even_w) == (5, 3, 1, 9) and (W[1], W[3], W[5], odd_w) == (6, 4, 2, 12)
case1 = sum(1 for r in R if size(r)[0] % 2 == 0)
case2 = sum(1 for r in R if size(r)[0] % 2 and size(r)[1] % 2 == 0)
assert case1 == 9 * 21 == 189 and case2 == 12 * 9 == 108 and case1 + case2 == 297

# solution 2
assert colors(6) == (4, 3) and 4 * 3 == odd_w
assert all(((b - a) % 2 == 1) == (a % 2 != b % 2) for a, b in pairs(6))
assert len(R) == 441 == 21 * 21 and both_odd == 144 == 12 * 12 and 441 - 144 == 297

# traps
assert CHOICES[0] == both_odd                                   # A 144
six_lines = list(combinations(range(6), 2))                     # B 225: six lines instead of seven, every rectangle
assert len(six_lines) == 15 and CHOICES[1] == len(six_lines) ** 2
assert len(R) - CHOICES[2] == 153 != both_odd                   # C 288
assert CHOICES[4] == len(R)                                     # E 441

# variant: 3 rows, 7 columns
V = rects(7, 3)
assert colors(7) == (4, 4) and colors(3) == (2, 2)
odd_blocks = lambda n: sum(v for k, v in by_len(n).items() if k % 2)
assert odd_blocks(7) == 16 == 4 * 4 and odd_blocks(3) == 4 == 2 * 2
v = sum(map(good, V))
assert len(V) - v == 64 == 16 * 4
assert len(pairs(7)) == 28 == sum(range(1, 8)) and len(pairs(3)) == 6 == 1 + 2 + 3
assert len(V) == 168 == 28 * 6 and v == 104 == 168 - 64

# brief: example rectangles
assert size((0, 2, 0, 3)) == (2, 3) and size((3, 6, 4, 5)) == (3, 1) and size((1, 3, 1, 5)) == (2, 4)
print("main", answer, "variant", v, "- all checks pass")
