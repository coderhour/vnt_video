"""Verify 2026-11-29-whole-distance-odds (amc_practice_amc8_mock_test_template:c2-488).

25 dots in a 5x5 square array, neighbours 1 apart. Two different dots picked at random.
P(distance is a whole number)?  Choices 1/3, 26/75, 9/25, 2/5, 1/2; correct_index 2 (9/25).
Figure: a plain evenly spaced dot grid. No length, sum or area is labelled or used as a ruler,
so there is no off-scale concern (the grid's spacing IS the problem's data).
"""
from fractions import Fraction as F
from itertools import combinations, product
from math import isqrt, comb

CHOICES = [F(1, 3), F(26, 75), F(9, 25), F(2, 5), F(1, 2)]
CORRECT_INDEX = 2

def grid(n):
    return [(x, y) for x in range(n) for y in range(n)]

def is_whole(p, q):
    d2 = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2
    return isqrt(d2) ** 2 == d2

def prob(n):
    pairs = list(combinations(grid(n), 2))
    good = [pq for pq in pairs if is_whole(*pq)]
    return len(good), len(pairs), F(len(good), len(pairs))

# --- brute force -------------------------------------------------------------
g, t, p = prob(5)
assert (g, t) == (108, 300) and p == F(9, 25) == CHOICES[CORRECT_INDEX], (g, t, p)
print("brute force:", g, "/", t, "=", p)

# --- Solution 1 --------------------------------------------------------------
assert 25 * 24 == 600 and 600 // 2 == 300 == comb(25, 2)
assert 5 * 4 // 2 == 10 and 5 * 10 == 50          # one row: 10 pairs; 5 rows: 50
pts = grid(5)
pairs = list(combinations(pts, 2))
row = [pq for pq in pairs if pq[0][1] == pq[1][1]]
col = [pq for pq in pairs if pq[0][0] == pq[1][0]]
assert len(row) == 50 and len(col) == 50 and len(row) + len(col) == 100
# row gaps are 1..4
assert sorted({abs(a[0] - b[0]) for a, b in row}) == [1, 2, 3, 4]
# slanted: across, down each 1..4; squares 1,4,9,16; only 9+16 is a square
sq = [a * a for a in range(1, 5)]
assert sq == [1, 4, 9, 16]
assert 1 + 1 == 2 and isqrt(2) ** 2 != 2
hits = sorted({tuple(sorted((a, b))) for a in range(1, 5) for b in range(1, 5)
               if isqrt(a*a + b*b) ** 2 == a*a + b*b})
assert hits == [(3, 4)] and 9 + 16 == 25 == 5 ** 2
# a 3-across 4-down box: 2 spots across, 1 spot down -> 2 boxes, 2 diagonals each -> 4
assert (5 - 3) * (5 - 4) == 2 and 2 * 2 == 4
slant = [pq for pq in pairs if pq not in row and pq not in col and is_whole(*pq)]
s34 = [pq for pq in slant if abs(pq[0][0] - pq[1][0]) == 3]
s43 = [pq for pq in slant if abs(pq[0][0] - pq[1][0]) == 4]
assert len(s34) == 4 and len(s43) == 4 and len(slant) == 8
assert 100 + 8 == 108 and F(108, 300) == F(9, 25) and 108 // 12 == 9 and 300 // 12 == 25
print("rows 50 + cols 50 + slants 8 = 108 of 300")

# --- Solution 2: dot by dot (ordered picks) ----------------------------------
def partners(p):
    return [q for q in pts if q != p and is_whole(p, q)]
straight = {p: sum(1 for q in partners(p) if q[0] == p[0] or q[1] == p[1]) for p in pts}
assert all(v == 8 for v in straight.values()) and 25 * 8 == 200
sl = {p: len(partners(p)) - 8 for p in pts}
corners = [(0, 0), (0, 4), (4, 0), (4, 4)]
beside = [(1, 0), (3, 0), (0, 1), (0, 3), (4, 1), (4, 3), (1, 4), (3, 4)]
assert all(sl[c] == 2 for c in corners)
assert all(sl[b] == 1 for b in beside)
assert all(sl[p] == 0 for p in pts if p not in corners + beside)
assert 4 * 2 + 8 * 1 == 16 and 200 + 16 == 216 == sum(len(partners(p)) for p in pts)
assert F(216, 600) == F(9, 25)
print("dot by dot: 200 + 16 = 216 of 600 ordered picks = 9/25")

# --- Traps -------------------------------------------------------------------
assert F(100, 300) == CHOICES[0]                      # rows and columns only
assert F(100 + 4, 300) == CHOICES[1] == F(26, 75)     # one diagonal per box only
one_lean = [pq for pq in slant if (pq[1][0] - pq[0][0]) * (pq[1][1] - pq[0][1]) > 0]
assert len(one_lean) == 4                             # leaning one way only: 4 of the 8
diag_pairs = 2 * comb(5, 2)                           # two long diagonals, 10 pairs each
assert comb(5, 2) == 10 and diag_pairs == 20 and F(100 + 20, 300) == CHOICES[3] == F(2, 5)
assert not is_whole((0, 0), (1, 1))                   # diagonal neighbours are root 2 apart
assert CHOICES[4] == F(1, 2) and F(1, 2) * 300 == 150 != 108
print("traps: 100/300=1/3, 104/300=26/75, 120/300=2/5, 1/2 = 150 != 108")

# --- Variant: 4x4 array -------------------------------------------------------
g4, t4, p4 = prob(4)
assert t4 == 16 * 15 // 2 == 120
assert 4 * 3 // 2 == 6 and 4 * 6 == 24 and 24 + 24 == 48
assert g4 == 48 and p4 == F(48, 120) == F(2, 5)
# gaps up to 3; no two of 1, 4, 9 add to a square
assert not any(isqrt(a + b) ** 2 == a + b for a in (1, 4, 9) for b in (1, 4, 9))
print("variant 4x4:", g4, "/", t4, "=", p4)
print("ALL OK")
