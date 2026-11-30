"""Verify 2026-11-19-stick-red-blue-marks (amc_practice_amc8_number_theory_template:c1-334).

A stick: red marks split it into 20 equal parts, blue marks into 28. Cut at every mark.
How many pieces have the shortest length? Answer 8 (choice C, index 2).
Exact arithmetic with Fractions (no common unit assumed), then both solutions, every trap
story as spoken, and the variant (15 red parts, 9 blue parts -> 6).
"""
from fractions import Fraction as F
from math import gcd

CHOICES = [2, 4, 8, 12, 44]
CORRECT_INDEX = 2


def pieces(r, b):
    """Piece lengths (as fractions of the stick) when cut at every red and blue mark."""
    marks = sorted({F(i, r) for i in range(r + 1)} | {F(j, b) for j in range(b + 1)})
    return [y - x for x, y in zip(marks, marks[1:])]


def shortest_count(r, b):
    p = pieces(r, b)
    return p.count(min(p))


# ---- brute force, exact fractions ----
P = pieces(20, 28)
assert shortest_count(20, 28) == CHOICES[CORRECT_INDEX] == 8
assert min(P) == F(1, 140)

# ---- Solution 1: common ruler of 140 units ----
L = 140
assert 20 == 4 * 5 and 28 == 4 * 7 and 4 * 5 * 7 == L
assert L // 20 == 7 and L // 28 == 5          # red every 7 units, blue every 5
assert L == 20 * 7 == 28 * 5
assert L % 20 == 0 and L % 28 == 0
red = set(range(7, L, 7))                      # inner red marks
blue = set(range(5, L, 5))                     # inner blue marks
shared = sorted(red & blue)
assert shared == [35, 70, 105]                 # multiples of 35
assert len(shared) + 1 == 4 and L // 35 == 4   # four stretches of 35
units = sorted({0, L} | red | blue)
gaps = [y - x for x, y in zip(units, units[1:])]
assert [F(g, L) for g in gaps] == P            # the unit picture matches the exact one
# one stretch 0..35
s_blue = [m for m in range(5, 35, 5)]
s_red = [m for m in range(7, 35, 7)]
assert s_blue == [5, 10, 15, 20, 25, 30] and s_red == [7, 14, 21, 28]
s_marks = sorted({0, 35} | set(s_blue) | set(s_red))
s_gaps = [y - x for x, y in zip(s_marks, s_marks[1:])]
assert s_gaps == [5, 2, 3, 4, 1, 5, 1, 4, 3, 2, 5]
assert min(s_gaps) == 1 and s_gaps.count(1) == 2
ones = [(x, y) for x, y in zip(s_marks, s_marks[1:]) if y - x == 1]
assert ones == [(14, 15), (20, 21)]
# every stretch is the same: shift by 35
assert gaps == s_gaps * 4
assert 2 * 4 == 8
# whole numbers -> no piece shorter than one unit
assert all(g >= 1 for g in gaps)

# ---- Solution 2: red marks next to a blue mark (blue ends in 0 or 5) ----
assert len(red) == 19                          # 20 parts -> 19 inner red marks, 7 .. 133
assert min(red) == 7 and max(red) == 133
hits = sorted(m for m in red if (m - 1) % 5 == 0 or (m + 1) % 5 == 0)
assert hits == [14, 21, 49, 56, 84, 91, 119, 126]
assert len(hits) == 8
assert 7 not in hits and (6 % 5 and 8 % 5)    # seven misses: 6 and 8 aren't blue
assert 15 in blue and 20 in blue
# no red mark has blue on both sides (those would be two apart, blue marks are five apart)
assert not any((m - 1) in blue and (m + 1) in blue for m in red)
# a one-unit piece is always red-blue: same-color neighbors are 5 or 7 apart
for x, y in zip(units, units[1:]):
    if y - x == 1:
        assert (x in red) != (y in red) and (x in blue) != (y in blue)
assert sum(1 for g in gaps if g == 1) == len(hits)

# ---- Traps, as spoken ----
# A 2: the count inside just one stretch
assert s_gaps.count(1) == 2 == CHOICES[0]
# E 44: every piece. 19 red + 27 blue - 3 shared = 43 marks -> 44 pieces
assert len(blue) == 27
assert 19 + 27 - 3 == 43 == len(red | blue)
assert 43 + 1 == 44 == len(P) == CHOICES[4]
# B 4: counting the stretches instead of the short pieces
assert L // 35 == 4 == CHOICES[1]
# D 12: counting the LONGEST pieces (five units): three per stretch, times four
assert max(s_gaps) == 5 and s_gaps.count(5) == 3
assert 3 * 4 == 12 == gaps.count(max(gaps)) == CHOICES[3]
assert max(P) == F(5, 140)

# ---- Variant: red 15 parts, blue 9 parts ----
assert 15 == 3 * 5 and 9 == 3 * 3 and 3 * 5 * 3 == 45
VL = 45
assert VL // 15 == 3 and VL // 9 == 5           # red every 3, blue every 5
vred, vblue = set(range(3, VL, 3)), set(range(5, VL, 5))
assert sorted(vred & vblue) == [15, 30]
assert VL // 15 == 3                            # three stretches of 15
vs = sorted({0, 15} | {m for m in vred if m < 15} | {m for m in vblue if m < 15})
assert [m for m in vs[1:-1] if m in vblue] == [5, 10] and [m for m in vs[1:-1] if m in vred] == [3, 6, 9, 12]
vgaps = [y - x for x, y in zip(vs, vs[1:])]
assert vgaps == [3, 2, 1, 3, 1, 2, 3]
assert vgaps.count(1) == 2
assert shortest_count(15, 9) == 2 * 3 == 6
assert min(pieces(15, 9)) == F(1, 45)
# variant answer is not something said before the pause
assert 6 not in CHOICES

# ---- Off-scale: before the pause the stick is drawn with NO marks (labels only), so nothing to measure.
print("stick-red-blue-marks: all checks pass. Answer 8 (C); variant 6.")
