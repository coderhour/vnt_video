"""Verify every number in the Grid Rectangles (counting squares and rectangles in a grid) video. Run: python3 verify.py

Sources:
  hook / formula check (3 by 3 grid: 36 rectangles, 14 squares), proof (3 wide by 2 tall grid: 18), traps, tips = own.
  Example 1 = bank amc_practice_amc8_mixed_template:c1-548 (d2, 4 by 2 grid, all rectangles: 30; shown WITHOUT choices).
  Example 2 = bank amc_practice_amc8_mock_test_template:c2-323 (d3, 4 by 3, rectangles that are not squares: 40;
              bank choices kept: 20, 30, 40, 60, 80).
  Example 3 = bank amc_practice_amc8_mock_test_template:c2-584 (d5, 6 by 6, P(random rectangle is a square) = 13/63;
              bank choices kept: 4/49, 1/6, 13/63, 11/45, 91/225).
None of these is a real AMC problem.
"""
from fractions import Fraction as F
from itertools import combinations
from math import comb


def brute(m, n):
    """Brute force on an m-wide, n-tall grid of unit squares: every axis-aligned rectangle with corners on grid points.
    Returns (rectangles, squares, {(w, h): count})."""
    sizes = {}
    for x1, x2 in combinations(range(m + 1), 2):
        for y1, y2 in combinations(range(n + 1), 2):
            k = (x2 - x1, y2 - y1)
            sizes[k] = sizes.get(k, 0) + 1
    rects = sum(sizes.values())
    squares = sum(v for (w, h), v in sizes.items() if w == h)
    return rects, squares, sizes


def pairs(lines):
    """Pairs of lines: L times (L - 1), over 2 (the video's spoken form)."""
    assert lines * (lines - 1) % 2 == 0
    return lines * (lines - 1) // 2


def rect_formula(m, n):
    return pairs(m + 1) * pairs(n + 1)


def square_formula(m, n):
    return sum((m - k + 1) * (n - k + 1) for k in range(1, min(m, n) + 1))


# --- both formulas against brute force, many grids ---
for m in range(1, 10):
    for n in range(1, 10):
        r, s, _ = brute(m, n)
        assert r == rect_formula(m, n) == comb(m + 1, 2) * comb(n + 1, 2)
        assert s == square_formula(m, n)
        if m == n:
            assert s == sum(k * k for k in range(1, n + 1))

# --- pair counts and the "1 + 2 + ... + n" tip ---
for L in range(2, 12):
    assert pairs(L) == comb(L, 2) == sum(range(1, L))
assert [pairs(L) for L in (3, 4, 5, 6, 7)] == [3, 6, 10, 15, 21]
# tip two: n by n grid rectangles = 1^3 + ... + n^3
for n in range(1, 12):
    assert rect_formula(n, n) == sum(k ** 3 for k in range(1, n + 1))
assert rect_formula(3, 3) == 36 == 1 + 8 + 27

# --- hook + formula check: 3 by 3 grid ---
r, s, _ = brute(3, 3)
assert pairs(4) == 6 and r == 36 and s == 14
assert (3 * 3, 2 * 2, 1 * 1) == (9, 4, 1) and 9 + 4 + 1 == 14

# --- proof: 3 wide, 2 tall: 4 vertical lines, 3 horizontal lines ---
r, s, sizes = brute(3, 2)
assert pairs(4) == 6 and pairs(3) == 3 and r == 18 == 6 * 3
# width-spans check: width 1 fits 3 places, 2 fits 2, 3 fits 1 -> 6
assert [4 - w for w in (1, 2, 3)] == [3, 2, 1] and 3 + 2 + 1 == 6
# the demo pick: vertical lines 1 and 3, horizontal lines top and middle -> a 2 wide, 1 tall rectangle (exactly one)
# every (vertical pair, horizontal pair) gives a distinct rectangle: bijection
picks = [(v, h) for v in combinations(range(4), 2) for h in combinations(range(3), 2)]
assert len(set(picks)) == 18

# --- Example 1 (c1-548): 4 by 2, all rectangles ---
r, s, _ = brute(4, 2)
assert pairs(5) == 10 and pairs(3) == 3 and r == 30
assert 4 * 2 == 8   # trap: only the unit squares

# --- Example 2 (c2-323): 4 wide by 3 tall, rectangles that are NOT squares ---
r, s, sizes = brute(4, 3)
assert pairs(5) == 10 and pairs(4) == 6 and r == 60
assert (4 * 3, 3 * 2, 2 * 1) == (12, 6, 2) and s == 20
assert r - s == 40
ch2 = [20, 30, 40, 60, 80]
assert ch2[2] == 40                    # bank correct_index 2
# wrong-choice stories ("you'd get ..."):
assert s == 20                         # 20: the squares themselves
assert pairs(5) * pairs(3) == 30       # 30: three horizontal lines instead of four (10 x 3)
assert r == 60                         # 60: forgot to take the squares away
assert r + s == 80                     # 80: added the squares instead of subtracting
# trap three: 1^2 + ... + 4^2 = 30 is wrong for the 4 by 3 (a 4 by 4 square doesn't fit); 1+4+9 = 14 wrong too
assert 1 + 4 + 9 + 16 == 30 and 1 + 4 + 9 == 14 and s == 20

# --- Example 3 (c2-584): 6 by 6, P(square) ---
r, s, sizes = brute(6, 6)
assert pairs(7) == 21 and r == 441 == 21 * 21
assert [(7 - k) ** 2 for k in range(1, 7)] == [36, 25, 16, 9, 4, 1] and s == 91
p = F(s, r)
assert p == F(13, 63) and 91 == 7 * 13 and 441 == 7 * 63
ch3 = [F(4, 49), F(1, 6), F(13, 63), F(11, 45), F(91, 225)]
assert ch3[2] == p                     # bank correct_index 2
# wrong-choice stories:
assert F(36, 441) == F(4, 49)          # only the 1 by 1 squares
# 1/6: pretend every width 1..6 and height 1..6 is equally likely -> match chance 6/36
assert F(sum(1 for w in range(1, 7) for h in range(1, 7) if w == h), 36) == F(1, 6)
# ... but they aren't: a width-w span fits 7 - w places, so the true chance is the 91/441 above
assert sum((7 - w) * (7 - h) for w in range(1, 7) for h in range(1, 7) if w == h) == 91
assert pairs(6) ** 2 == 225 and F(91, 225) == F(91, 225)   # six lines each way: 15 x 15 = 225 on the bottom
assert F(55, 225) == F(11, 45) and 1 + 4 + 9 + 16 + 25 == 55  # 11/45 = the 5 by 5 grid's answer (off by one line)
r5, s5, _ = brute(5, 5)
assert (r5, s5) == (225, 55)
# each wrong choice differs from the answer
assert len(set(ch3)) == 5

# --- trap one: 3 by 3 with squares instead of lines ---
assert pairs(3) * pairs(3) == 9 and pairs(4) * pairs(4) == 36
# trap two: adding the picks
assert 6 + 6 == 12 != 36

print("all checks pass")

# --- hook + tip two: the chessboard (8 by 8) ---
r, s, _ = brute(8, 8)
assert s == 204 == sum(k * k for k in range(1, 9)) and 8 * 8 == 64
assert pairs(9) == 36 and r == 1296 == 36 * 36
print("chessboard checks pass")
