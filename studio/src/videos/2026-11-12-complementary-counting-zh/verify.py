"""Verify every number in the Complementary counting video and its short (run: python3 verify.py)."""
from itertools import combinations, product
from math import comb

# --- What it says / proof: Figure P, a 5 x 5 grid, 4 empty (bad) cells, the rest green (good) ---
EMPTY = {(0, 3), (1, 1), (3, 4), (4, 0)}          # (row, col), 0-based from top-left; brief.md Figure P
cells = set(product(range(5), range(5)))
good = cells - EMPTY
assert len(cells) == 25 == 5 * 5 and len(EMPTY) == 4 and len(good) == 21 and 25 - 4 == 21
assert len(good) + len(EMPTY) == len(cells) and not (good & EMPTY)   # never both, never neither
assert len({r for r, _ in EMPTY}) == 4 and len({c for _, c in EMPTY}) == 4  # scattered: no two in a row/column

# --- Formula: good = all - bad, for any split of a finite set ---
for n in range(0, 9):
    U = set(range(n))
    for k in range(n + 1):
        for G in combinations(U, k):
            B = U - set(G)
            assert len(G) == len(U) - len(B)

# --- Hook + Example 1 (bank amc_practice_amc10_mixed_template:c1-002, d1, answer 252; choices hidden in the video) ---
three = range(100, 1000)
assert len(three) == 900 == 999 - 99
no7 = [n for n in three if '7' not in str(n)]
assert len(no7) == 648 == 8 * 9 * 9 and 8 * 9 == 72 and 72 * 9 == 648
assert sum('7' in str(n) for n in three) == 252 == 900 - 648
# "one, two or three sevens": the good group splits into 3 cases
cases = {k: sum(str(n).count('7') == k for n in three) for k in (1, 2, 3)}
assert cases == {1: 225, 2: 26, 3: 1} and sum(cases.values()) == 252

# --- Example 2 (bank amc_practice_amc10_counting_template:c1-451, d2 (review score 3.88), answer 464) ---
# Choices in the video (own set, NOT the bank's 96/432/464/536/560): 96, 304, 464, 560, 608.
sq = list(product(range(4), range(4)))
places = list(combinations(sq, 3))
assert len(places) == 560 == comb(16, 3) == 16 * 15 * 14 // 6 and 16 * 15 * 14 == 3360 and 3 * 2 * 1 == 6


def same_row(p):
    return len({r for r, _ in p}) < 3


def same_col(p):
    return len({c for _, c in p}) < 3


bad2 = [p for p in places if not same_row(p) and not same_col(p)]
assert len(bad2) == 96 == 16 * 9 * 4 // 6 and 16 * 9 * 4 == 576
# first coin blocks its row and column -> a 3x3 (9) is left; the second leaves a 2x2 (4)
assert 3 * 3 == 9 and 2 * 2 == 4 and (4 - 1) ** 2 == 9 and (4 - 2) ** 2 == 4
good2 = [p for p in places if same_row(p) or same_col(p)]
assert len(good2) == 464 == 560 - 96
# wrong choices
rows_only = sum(same_row(p) for p in places)
cols_only = sum(same_col(p) for p in places)
all_rows_diff = sum(not same_row(p) for p in places)
assert all_rows_diff == 256 == comb(4, 3) * 4 * 4 * 4 == 4 * 64 and 4 * 4 * 4 == 64
assert rows_only == 304 == cols_only == 560 - 256  # "check only rows"
assert rows_only + cols_only == 608 > 560       # "add rows and columns": more than all
both = sum(same_row(p) and same_col(p) for p in places)
assert both == 144 and 304 + 304 - 144 == 464   # the double-counted ones

# --- Example 3 (bank amc_practice_amc10_counting_template:c2-051, d3 (review score 5.15), answer 185) ---
# Choices (bank's): 25, 105, 185, 210, 256.
lines = range(7)                                 # 7 vertical and 7 horizontal grid lines, 0..6
pairs = list(combinations(lines, 2))
assert len(pairs) == 21 == 7 * 6 // 2 and 21 * 21 == 441
widths = [b - a for a, b in pairs]
assert [widths.count(w) for w in range(1, 7)] == [6, 5, 4, 3, 2, 1]
m3 = [w for w in widths if w % 3 == 0]
assert widths.count(3) == 4 and widths.count(6) == 1 and len(m3) == 5
assert 21 - 5 == 16 and 16 * 16 == 256
rects = [(wa, ha) for wa in pairs for ha in pairs]
area = lambda r: (r[0][1] - r[0][0]) * (r[1][1] - r[1][0])
good3 = sum(area(r) % 3 == 0 for r in rects)
assert len(rects) == 441 and good3 == 185 == 441 - 256
# 3 is prime: w*h multiple of 3 <=> w or h multiple of 3 (for all widths 1..6)
for w in range(1, 7):
    for h in range(1, 7):
        assert ((w * h) % 3 == 0) == (w % 3 == 0 or h % 3 == 0)
# wrong choices
assert 5 * 5 == 25 and 5 * 21 == 105 and 5 * 21 + 21 * 5 == 210 and 210 - 25 == 185
assert sum((r[0][1] - r[0][0]) % 3 == 0 and (r[1][1] - r[1][0]) % 3 == 0 for r in rects) == 25
assert sum((r[0][1] - r[0][0]) % 3 == 0 for r in rects) == 105

# --- Traps (on Example 1 and Example 2's own numbers) ---
# Trap 1: bad counted on a different set: 9*9*9 = 729 lists 000..999 with no 7 (e.g. 042) -> 900 - 729 = 171 (wrong)
assert 9 * 9 * 9 == 729 == sum('7' not in f"{n:03d}" for n in range(1000)) and 900 - 729 == 171 != 252
# Trap 2: wrong opposite: "all three in one row" = 4 rows x (one of 4 squares left empty) = 16 (not the bad group, which is 96)
assert sum(len({r for r, _ in p}) == 1 for p in places) == 16 == 4 * 4 == 4 * comb(4, 3)

# --- Pro tip: the "w or h" rule needs a prime: 2 x 2 = 4 is a multiple of 4, but neither side is ---
assert (2 * 2) % 4 == 0 and 2 % 4 != 0
assert all(((w * h) % p == 0) == (w % p == 0 or h % p == 0) for p in (2, 3, 5) for w in range(1, 30) for h in range(1, 30))

# Thumbnail and short use only numbers from the long video (25, 4, 21 / 900, 648, 8, 9, 252), checked above.
print("all checks pass")
