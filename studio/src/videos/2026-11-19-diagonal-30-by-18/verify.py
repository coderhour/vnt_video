"""Verify 2026-11-19-diagonal-30-by-18 (amc_practice_amc8_mock_test_template:c2-175).

A 30 by 18 rectangle on grid paper; its diagonal passes through the inside of how many unit squares?
Choices: A 36, B 42, C 45, D 47, E 48. correct_index = 1 (B = 42).
"""
from fractions import Fraction as F
from math import gcd

CHOICES = [36, 42, 45, 47, 48]
CORRECT_INDEX = 1


def squares_crossed(w, h):
    """Brute force: unit squares [i,i+1]x[j,j+1] whose OPEN interior the segment (0,0)-(w,h) meets."""
    n = 0
    for i in range(w):
        lo, hi = F(h * i, w), F(h * (i + 1), w)  # y range over the open x interval (i, i+1)
        for j in range(h):
            if lo < j + 1 and j < hi:  # open intervals (lo,hi) and (j,j+1) overlap
                n += 1
    return n


def interior_grid_points(w, h):
    return [(x, h * x // w) for x in range(1, w) if (h * x) % w == 0]


def corner_only_squares(w, h):
    """Squares the diagonal only touches at a corner (they must NOT count)."""
    pts = interior_grid_points(w, h)
    return 2 * len(pts)  # at each interior grid point: the up-left and down-right squares


W, H = 30, 18
ans = squares_crossed(W, H)
assert ans == 42 and CHOICES[CORRECT_INDEX] == ans, ans
print("brute force:", ans, "-> choice B")

# Solution 1: count crossings
v_lines, h_lines = W - 1, H - 1
assert (v_lines, h_lines) == (29, 17)
first = 1 + v_lines + h_lines
assert first == 47
assert F(H, W) == F(3, 5) and (W // 6, H // 6) == (5, 3)
pts = interior_grid_points(W, H)
assert pts == [(5, 3), (10, 6), (15, 9), (20, 12), (25, 15)], pts
assert first - len(pts) == 42
print("sol1: 1 + 29 + 17 = 47; grid points", pts, "; 47 - 5 = 42")

# Solution 2: six 5x3 blocks
g = gcd(W, H)
assert g == 6 and len(pts) + 1 == 6
assert squares_crossed(5, 3) == 1 + 4 + 2 == 7 and interior_grid_points(5, 3) == []
assert 6 * 7 == 42
assert W + H - g == 42 and W + H == 48
print("sol2: 6 blocks of 5x3, 7 each -> 42; shortcut 30 + 18 - 6 = 42")

# general rule check (shortcut is exact for whole-number sides)
for w in range(1, 25):
    for h in range(1, 25):
        assert squares_crossed(w, h) == w + h - gcd(w, h) == 1 + (w - 1) + (h - 1) - len(interior_grid_points(w, h))
print("rule w + h - gcd(w, h) checked for all sides 1..24")

# Traps
traps = {
    "E 48: just add the sides": W + H,
    "D 47: 1 + 29 + 17, forget the double crossings": 1 + 29 + 17,
    "C 45: use common factor 3 instead of 6": W + H - 3,
    "A 36: take 6 off both sides": (W - 6) + (H - 6),
}
assert list(traps.values()) == [48, 47, 45, 36]
assert W % 3 == 0 and H % 3 == 0
assert (W - 6, H - 6) == (24, 12)
for k, v in traps.items():
    assert v in CHOICES and v != ans
    print("trap", k, "=", v)
assert sorted(set(traps.values()) | {ans}) == sorted(CHOICES)  # every wrong choice explained
print("corner-only squares (not counted):", corner_only_squares(W, H))

# Variant: 21 by 14
VW, VH = 21, 14
vg = gcd(VW, VH)
assert vg == 7 and (VW // vg, VH // vg) == (3, 2)
assert squares_crossed(3, 2) == 1 + 2 + 1 == 4
assert squares_crossed(VW, VH) == 7 * 4 == 28 == VW + VH - vg and VW + VH == 35
print("variant 21x14: 7 blocks of 3x2, 4 each -> 28; 21 + 14 - 7 = 28")

# Packaging
title = "30 by 18 Grid, One Diagonal: How Many Squares? | AMC 8 Geometry"
assert len(title) <= 70, len(title)
print("title length", len(title))
print("ALL OK")
