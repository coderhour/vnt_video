"""Verify 2026-11-18-twelve-small-rectangles (amc_practice_amc8_geometry_template:c1-222).

Rectangle, perimeter 50, long side L (horizontal), short side W. Two lines parallel to the long
sides (each length L) make 3 rows; three lines parallel to the short sides (each length W) make
4 columns: 12 pieces, each L/4 by W/3. The 12 piece perimeters add up to 170. Area?
"""
from fractions import Fraction as F

CHOICES = [100, 125, 144, 150, 156]
CORRECT_INDEX = 3


def piece_sum(L, W, rows, cols):
    """Literally add up every small rectangle's perimeter."""
    total = F(0)
    for _ in range(rows):
        for _ in range(cols):
            total += 2 * (F(L) / cols + F(W) / rows)
    return total


def cut_sum(L, W, rows, cols):
    """Outer perimeter + every cut counted twice (rows-1 long cuts, cols-1 short cuts)."""
    return 2 * (L + W) + 2 * ((rows - 1) * L + (cols - 1) * W)


# --- brute force: scan L, W in steps of 1/100 with L >= W > 0, L + W = 25 --------------------
sols = []
for k in range(1, 2500):
    W = F(k, 100)
    L = 25 - W
    if L < W:
        continue
    if piece_sum(L, W, 3, 4) == 170:
        sols.append((L, W))
assert sols == [(15, 10)], sols
L, W = sols[0]
area = L * W
assert area == 150 and CHOICES.index(150) == CORRECT_INDEX
print("answer: L =", L, "W =", W, "area =", area, "-> choice", "ABCDE"[CORRECT_INDEX])

# exact algebra: piece sum is linear in L, so the scan can't miss a non-grid solution
# 6L + 8W = 6L + 8(25 - L) = 200 - 2L = 170 -> L = 15 (unique)
assert piece_sum(15, 10, 3, 4) == cut_sum(15, 10, 3, 4) == 170
for (a, b) in [(20, 5), (16, 9), (13, 12), (F(25, 2), 10), (15, 10)]:
    assert piece_sum(a, b, 3, 4) == cut_sum(a, b, 3, 4)  # the two methods always agree

# --- Solution 1: count each cut twice -------------------------------------------------------
assert 170 - 50 == 120 and 120 // 2 == 60
assert 2 * L + 3 * W == 60          # two long cuts + three short cuts
assert 2 * L + 2 * W == 50          # perimeter
assert (2 * L + 3 * W) - (2 * L + 2 * W) == W == 60 - 50 == 10
assert 2 * W == 20 and 50 - 20 == 30 == 2 * L and L == 15
assert 15 * 10 == 150
# hook: two long cuts vs three short cuts -> a tie
assert 2 * 15 == 30 == 3 * 10
assert 3 * 4 == 12                   # 3 rows x 4 columns
print("sol1: cuts twice = 120, cuts = 60, 2L+3W=60, 2L+2W=50 -> W=10, L=15; hook tie 30 = 30")

# --- Solution 2: add up the pieces (no equal spacing needed) ---------------------------------
# One row's four tops sit end to end = L; 3 rows x (top + bottom) = 6L. One column's three left
# sides stack to W; 4 columns x (left + right) = 8W. Check with an UNEVENLY spaced grid.
def uneven_sum(xs, ys):
    """xs, ys: cut positions incl. the ends; add every piece's perimeter."""
    t = F(0)
    for i in range(len(xs) - 1):
        for j in range(len(ys) - 1):
            t += 2 * ((xs[i + 1] - xs[i]) + (ys[j + 1] - ys[j]))
    return t
xs = [F(0), F(2), F(7), F(23, 2), F(15)]   # 4 columns of different widths, total 15
ys = [F(0), F(1), F(13, 2), F(10)]         # 3 rows of different heights, total 10
row_tops = sum(xs[i + 1] - xs[i] for i in range(4))
col_lefts = sum(ys[j + 1] - ys[j] for j in range(3))
assert row_tops == L and col_lefts == W
assert uneven_sum(xs, ys) == 170 == 3 * 2 * L + 4 * 2 * W
assert 3 * 2 == 6 and 4 * 2 == 8
assert 6 * L + 8 * W == 170
assert 50 // 2 == 25 and 6 * 25 == 150 and 6 * L + 6 * W == 150
assert 170 - 150 == 20 == 2 * W and W == 10 and 25 - 10 == 15
print("sol2: 6L + 8W = 170 (holds for uneven spacing too), 6L + 6W = 150 -> 2W = 20")

# --- Traps -----------------------------------------------------------------------------------
traps = {}
# A 100: 20 by 5 (perimeter 50) -> pieces add to 160
assert 20 + 5 == 25 and 20 * 5 == 100 and 6 * 20 + 8 * 5 == 160 == piece_sum(20, 5, 3, 4)
traps[100] = "20 x 5, pieces 160"
# C 144: 16 by 9 -> 168
assert 16 + 9 == 25 and 16 * 9 == 144 and 6 * 16 + 8 * 9 == 168 == piece_sum(16, 9, 3, 4)
traps[144] = "16 x 9, pieces 168"
# E 156: 13 by 12, the most square-like whole-number rectangle with L + W = 25 -> 174
whole = [(a, 25 - a) for a in range(13, 25)]  # a >= 25 - a
assert max(whole, key=lambda p: p[0] * p[1]) == (13, 12)
assert min(whole, key=lambda p: p[0] - p[1]) == (13, 12)
assert 13 * 12 == 156 and 6 * 13 + 8 * 12 == 174 == piece_sum(13, 12, 3, 4)
traps[156] = "13 x 12 (nearly square), pieces 174"
# B 125: W = 10 found, but L taken as a square's side, 50 / 4 = 12.5
assert F(50, 4) == F(25, 2) and F(25, 2) * 10 == 125
assert F(25, 2) + 10 != 25  # L + W must be 25
traps[125] = "W = 10, L = 50/4 = 12.5"
assert sorted(traps) == sorted(c for i, c in enumerate(CHOICES) if i != CORRECT_INDEX)
for k, v in traps.items():
    print("trap", k, ":", v)

# --- Variant: perimeter 38, one line parallel to long sides, two parallel to short sides ------
# -> 2 rows x 3 columns = 6 pieces; piece perimeters add to 92. Area?
vs = []
for k in range(1, 1900):
    vW = F(k, 100)
    vL = 19 - vW
    if vL < vW:
        continue
    if piece_sum(vL, vW, 2, 3) == 92:
        vs.append((vL, vW))
assert vs == [(11, 8)], vs
vL, vW = vs[0]
assert 2 * 3 == 6
assert 92 - 38 == 54 and 54 // 2 == 27 and vL + 2 * vW == 27
assert 38 // 2 == 19 and vL + vW == 19 and 27 - 19 == 8 == vW
assert 19 - 8 == 11 == vL and vL * vW == 88
assert cut_sum(vL, vW, 2, 3) == 92
print("variant: L =", vL, "W =", vW, "area =", vL * vW)
print("all checks pass")
