#!/usr/bin/env python3
"""Verify 2026-11-15-spinner-four-colors (amc_practice_amc8_counting_template:c1-736).

Spinner cut into 4 equal parts by an X: top (T), right (R), bottom (B), left (L).
Borders (ring): T-R, R-B, B-L, L-T. T and B meet only at the center point (not a border), same for R and L.
Each part gets one of k colors uniformly at random. P(no two bordering parts match)?
"""
from fractions import Fraction as F
from itertools import product

RING = [(0, 1), (1, 2), (2, 3), (3, 0)]        # T=0, R=1, B=2, L=3
ROW = [(0, 1), (1, 2), (2, 3)]                 # cut open between L and T

def count(k, edges):
    return sum(all(c[a] != c[b] for a, b in edges) for c in product(range(k), repeat=4))

# --- main question, 4 colors ---
total = 4 ** 4
good = count(4, RING)
assert total == 256 and good == 84
ans = F(good, total)
assert ans == F(21, 64) and F(84 // 4, 256 // 4) == ans
choices = [F(3, 32), F(81, 256), F(21, 64), F(27, 64), F(3, 4)]
assert choices.index(ans) == 2          # correct_index 2 -> C
print("answer:", good, "/", total, "=", ans, "-> C")

# --- Solution 1: cases on opposite parts T, B ---
cols = list(product(range(4), repeat=4))
good_c = [c for c in cols if all(c[a] != c[b] for a, b in RING)]
same = sum(c[0] == c[2] for c in good_c)
diff = sum(c[0] != c[2] for c in good_c)
assert same == 4 * 1 * 3 * 3 == 36
assert diff == 4 * 3 * 2 * 2 == 48
assert same + diff == 84
# L and R don't border each other (independent once T, B fixed)
assert (1, 3) not in RING and (3, 1) not in RING
print("sol1: same", same, "+ different", diff, "=", same + diff)

# --- Solution 2: unroll into a row, subtract rows where L == T ---
row = count(4, ROW)
assert row == 4 * 3 * 3 * 3 == 108
bad = [c for c in cols if all(c[a] != c[b] for a, b in ROW) and c[3] == c[0]]
assert len(bad) == 4 * 3 * 2 == 24
assert all(len({c[0], c[1], c[2]}) == 3 for c in bad)   # bad rows: T, R, B all different
assert row - len(bad) == 84
print("sol2: row", row, "- bad", len(bad), "=", row - len(bad))

# --- Traps ---
all_diff = sum(len(set(c)) == 4 for c in cols)
assert all_diff == 24 and F(24, 256) == F(3, 32)                 # A
assert F(3, 4) ** 4 == F(81, 256) and 3 ** 4 == 81 < 84          # B: borders as separate chances
assert F(108, 256) == F(27, 64)                                  # D: row, forgot L-T
one_border = sum(c[0] != c[1] for c in cols)
assert F(one_border, 256) == F(3, 4)                             # E: only one border checked
# B really is wrong: borders are not independent
p_each = F(sum(c[0] != c[1] for c in cols), 256)
assert p_each == F(3, 4) and p_each ** 4 != ans
# Why B is wrong: path borders ARE independent (3/4 each), only the closing 4th border isn't
assert F(sum(c[0] != c[1] and c[1] != c[2] for c in cols), 256) == F(3, 4) ** 2   # 36/64
assert F(108, 256) == F(3, 4) ** 3
assert F(84, 108) == F(7, 9) != F(3, 4)
print("traps: A 24/256=3/32, B (3/4)^4=81/256, D 108/256=27/64, E 3/4 -- ok")

# --- Variant: same spinner, 3 colors ---
vt = 3 ** 4
vg = count(3, RING)
assert vt == 81 and vg == 18
cols3 = list(product(range(3), repeat=4))
g3 = [c for c in cols3 if all(c[a] != c[b] for a, b in RING)]
vs = sum(c[0] == c[2] for c in g3); vd = sum(c[0] != c[2] for c in g3)
assert vs == 3 * 2 * 2 == 12 and vd == 3 * 2 * 1 * 1 == 6
vrow = count(3, ROW)
vbad = sum(all(c[a] != c[b] for a, b in ROW) and c[3] == c[0] for c in cols3)
assert vrow == 3 * 2 * 2 * 2 == 24 and vbad == 3 * 2 * 1 == 6 and vrow - vbad == 18
assert F(vg, vt) == F(2, 9)
print("variant (3 colors):", vs, "+", vd, "=", vg, "/", vt, "=", F(vg, vt), "; row", vrow, "-", vbad)
print("all checks ok")
