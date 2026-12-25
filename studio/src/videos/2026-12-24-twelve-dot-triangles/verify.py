"""verify.py for 2026-12-24-twelve-dot-triangles (amc_practice_amc8_counting_template:c1-565).
Re-derived for this question: 12 points in 3 rows of 4, 1 unit apart (same grid as the parent), brute force."""
from itertools import combinations
from math import comb

def grid(rows, cols):
    return [(x, y) for y in range(rows) for x in range(cols)]

def flat(a, b, c):
    return (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0]) == 0

def count(rows, cols):
    pts = grid(rows, cols)
    triples = list(combinations(pts, 3))
    fl = [t for t in triples if flat(*t)]
    return len(triples), fl

# ---- main question: 3 rows of 4 ----
total, fl = count(3, 4)
assert total == 220 == comb(12, 3) == 12*11*10 // 6
assert 12*11*10 == 1320 and 3*2*1 == 6
same_row = [t for t in fl if len({p[1] for p in t}) == 1]
same_col = [t for t in fl if len({p[0] for p in t}) == 1]
slanted = [t for t in fl if t not in same_row and t not in same_col]
assert len(same_row) == 12 == 3*comb(4, 3) and comb(4, 3) == 4
assert len(same_col) == 4
assert len(slanted) == 4
# every slanted flat triple uses one dot per row, middle dot halfway, slope +-1
for t in slanted:
    assert sorted(p[1] for p in t) == [0, 1, 2]
    s = sorted(t, key=lambda p: p[1])
    assert abs(s[1][0]-s[0][0]) == 1 and s[2][0]-s[1][0] == s[1][0]-s[0][0]
assert len(fl) == 20 == 12 + 4 + 4
ans = total - len(fl)
assert ans == 200
choices = [196, 200, 204, 208, 220]
assert choices[1] == ans  # correct_index 1 -> Choice B

# Solution 2: sort by rows used
two_in_one_row = 3 * comb(4, 2) * 8
assert comb(4, 2) == 6 and 3*6 == 18 and 18*8 == two_in_one_row == 144
one_each = 4**3
assert one_each == 64 and 64 - 8 == 56
tri = [t for t in combinations(grid(3, 4), 3) if not flat(*t)]
rows_used = lambda t: sorted([sum(1 for p in t if p[1] == r) for r in range(3)])
assert sum(1 for t in tri if rows_used(t) == [0, 1, 2]) == 144
assert sum(1 for t in tri if rows_used(t) == [1, 1, 1]) == 56
assert sum(1 for t in combinations(grid(3, 4), 3) if rows_used(t) == [0, 0, 3]) == 12  # all flat
assert 144 + 56 == 200

# Traps AS SPOKEN
assert 220 - 0 == 220            # E: forget the flat groups
assert 220 - 12 == 208           # D: take away only the rows
assert 220 - 12 - 4 == 204       # C: rows and columns, forget slanted
# A (bank note: slanted lines subtracted twice): "give every top dot two slanted lines, eight in all"
assert 4 * 2 == 8 and 220 - 12 - 4 - 8 == 196

# each top dot really has room for exactly one slanted line
for x in range(4):
    assert sum(1 for t in slanted if (x, 0) in t) == 1
# sol1-slant L4: a step of two across needs five columns
assert 2*2 + 1 == 5 > 4
# sol2 L2/L3: two dots in one row + one in another is never flat
assert not [t for t in fl if rows_used(t) == [0, 1, 2]]

# ---- variant: 3 rows of 5 ----
vt, vfl = count(3, 5)
assert vt == 455 == comb(15, 3) == 15*14*13 // 6 and 15*14*13 == 2730
vrow = [t for t in vfl if len({p[1] for p in t}) == 1]
vcol = [t for t in vfl if len({p[0] for p in t}) == 1]
vsl = [t for t in vfl if t not in vrow and t not in vcol]
assert len(vrow) == 30 == 3*comb(5, 3) and comb(5, 3) == 10
assert len(vcol) == 5
steep = [t for t in vsl if abs(sorted(t, key=lambda p: p[1])[1][0]-sorted(t, key=lambda p: p[1])[0][0]) == 1]
shallow = [t for t in vsl if t not in steep]
assert len(steep) == 6 and len(shallow) == 2
assert len(vfl) == 43 == 30 + 5 + 6 + 2
assert 30 + 5 == 35 and 35 + 6 == 41 and 41 + 2 == 43
vans = vt - len(vfl)
assert vans == 412
print("main:", ans, "variant:", vans, "OK")
