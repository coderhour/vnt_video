"""Verify amc_practice_amc8_mock_test_template:c2-490 (8 across x 6 down grid, rectangles with whole diagonals).

Run: python3 studio/src/videos/2026-11-29-grid-whole-diagonals/verify.py
"""
from math import isqrt

CHOICES = [19, 21, 38, 39, 40]
CORRECT_INDEX = 3


def is_sq(n):
    return isqrt(n) ** 2 == n


def brute(W, H):
    """Every rectangle with corners on grid points of a W-across, H-down grid; count whole diagonals."""
    count = 0
    by_shape = {}
    for x1 in range(W + 1):
        for x2 in range(x1 + 1, W + 1):
            for y1 in range(H + 1):
                for y2 in range(y1 + 1, H + 1):
                    w, h = x2 - x1, y2 - y1
                    if is_sq(w * w + h * h):
                        count += 1
                        by_shape[(w, h)] = by_shape.get((w, h), 0) + 1
    return count, by_shape


# ---- main question -------------------------------------------------------
total, shapes = brute(8, 6)
assert total == 39 == CHOICES[CORRECT_INDEX], total
# shapes as (wide, tall)
assert shapes == {(3, 4): 18, (4, 3): 20, (8, 6): 1}, shapes

# Solution 1 lines
assert 8 * 8 + 6 * 6 == 100 and isqrt(100) == 10          # diagonal at most ten
squares = [k * k for k in range(1, 11)]
assert squares == [1, 4, 9, 16, 25, 36, 49, 64, 81, 100]
# which squares (as diagonal^2) are a sum of two smaller squares?
splits = {c: [(a, b) for a in squares for b in squares if a <= b and a + b == c] for c in squares}
assert {c: s for c, s in splits.items() if s} == {25: [(9, 16)], 100: [(36, 64)]}
assert [49 - s for s in squares if s < 49] == [48, 45, 40, 33, 24, 13]
assert not any(is_sq(49 - s) for s in squares if s < 49)
# squares never have a whole diagonal (any size)
assert not any(is_sq(2 * w * w) for w in range(1, 1000))
# orientation fit: 6 wide 8 tall is too tall for 6 down
assert 8 > 6
# counting spots (spoken as "eight minus three plus one" etc.)
assert 8 - 3 + 1 == 6 and 6 - 4 + 1 == 3 and 6 * 3 == 18
assert 8 - 4 + 1 == 5 and 6 - 3 + 1 == 4 and 5 * 4 == 20
assert 18 + 20 + 1 == 39

# Solution 2 (famous triples) lines
assert 3 * 3 + 4 * 4 == 5 * 5 and 6 * 6 + 8 * 8 == 10 * 10 and 9 * 9 + 12 * 12 == 15 * 15
assert 9 > 8                                   # nine is too wide
assert 5 * 5 + 12 * 12 == 13 * 13 and 12 > 8   # twelve too long
# every whole-number right triangle with both legs <= 8 is 3-4-5 or 6-8-10
legs = {(a, b) for a in range(1, 9) for b in range(a, 9) if is_sq(a * a + b * b)}
assert legs == {(3, 4), (6, 8)}, legs

# Traps, as spoken
assert 18 + 20 == 38            # skip the whole grid
assert 18 + 1 == 19             # miss the four-wide, three-tall ones (20)
assert 20 + 1 == 21             # miss the three-wide, four-tall ones (18)
assert 18 + 20 + 1 + 1 == 40    # whole grid counted twice
assert sorted(CHOICES) == [19, 21, 38, 39, 40]

# ---- variant: 7 across, 5 down --------------------------------------------
vt, vshapes = brute(7, 5)
assert vt == 22, vt
assert vshapes == {(3, 4): 10, (4, 3): 12}, vshapes
assert 7 * 7 + 5 * 5 == 74 and 74 < 81            # diagonal shorter than nine
assert [c for c in squares if c <= 74 and splits[c]] == [25]
assert 7 - 3 + 1 == 5 and 5 - 4 + 1 == 2 and 5 * 2 == 10
assert 7 - 4 + 1 == 4 and 5 - 3 + 1 == 3 and 4 * 3 == 12
assert 10 + 12 == 22
assert 8 > 7  # six-eight-ten won't fit: eight is wider than seven and taller than five

# ---- figure: the grid is the figure itself (unit squares, drawn exactly). No labelled
# lengths before the pause, so nothing can act as a ruler for 39.

# ---- slip check: 3 wide 2 tall example (if used) is not whole
assert not is_sq(3 * 3 + 2 * 2)

print("all checks pass: answer 39 (choice D), variant 22")
