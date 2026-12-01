"""Checks for 2026-12-01-two-black-every-block (amc_practice_amc10_counting_template:c2-018).

Grid: R rows, C columns, each square black (1) or white (0); every 2x2 block has exactly 2 black squares.
"""
from itertools import product

def valid(rows, C):
    for r in range(len(rows) - 1):
        for c in range(C - 1):
            if rows[r][c] + rows[r][c + 1] + rows[r + 1][c] + rows[r + 1][c + 1] != 2:
                return False
    return True

def brute(R, C):
    """Row-by-row DFS over all 2^C rows (exact; same as checking all 2^(R*C) paintings)."""
    allrows = list(product((0, 1), repeat=C))
    out = []
    def go(rows):
        if len(rows) == R:
            out.append(tuple(rows)); return
        for row in allrows:
            if not rows or valid([rows[-1], row], C):
                go(rows + [row])
    go([])
    return out

def full_brute(R, C):
    n = 0
    for bits in range(1 << (R * C)):
        rows = [[(bits >> (r * C + c)) & 1 for c in range(C)] for r in range(R)]
        n += valid(rows, C)
    return n

alt = lambda row: all(row[i] != row[i + 1] for i in range(len(row) - 1))

# --- main question: 4 rows x 5 columns
R, C = 4, 5
P = brute(R, C)
assert len(P) == 46
assert full_brute(R, C) == 46            # all 2^20 = 1,048,576 paintings checked directly
choices = [30, 44, 46, 48, 62]
assert choices.index(len(P)) == 2         # correct_index 2 -> C

# intro surprise: over a million paintings, fewer than 1 in 10,000 pass (true for every choice value too)
assert 2 ** 20 == 1048576 and 2 ** 20 > 10 ** 6
assert all(v * 10000 < 2 ** 20 for v in choices)
# 12 two-by-two blocks
assert (R - 1) * (C - 1) == 12

# key lemma: block's bottom pair has 2 - (top pair blacks); flipped row always works
rows5 = list(product((0, 1), repeat=C))
for top in rows5:
    nexts = [b for b in rows5 if valid([top, b], C)]
    flip = tuple(1 - x for x in top)
    assert flip in nexts
    if alt(top):
        assert len(nexts) == 2 and set(nexts) == {top, flip} and all(alt(b) for b in nexts)
    else:
        assert nexts == [flip] and not alt(flip)   # forced, and the flip keeps a same-colour pair
assert sum(alt(t) for t in rows5) == 2 and len(rows5) == 32

# Solution 1 counts
start_alt = [p for p in P if alt(p[0])]
start_not = [p for p in P if not alt(p[0])]
assert len(start_alt) == 2 * 2 * 2 * 2 == 16
assert len(start_not) == 32 - 2 == 30
assert 16 + 30 == 46

# Solution 2: families
rows_alt = [p for p in P if all(alt(r) for r in p)]
cols_alt = [p for p in P if all(alt([p[r][c] for r in range(R)]) for c in range(C))]
assert len(rows_alt) == 2 ** 4 == 16
assert len(cols_alt) == 2 ** 5 == 32
both = [p for p in P if p in rows_alt and p in cols_alt]
assert len(both) == 2                      # the two checkerboards
assert all(p[r][c] == (p[0][0] + r + c) % 2 for p in both for r in range(R) for c in range(C))
assert set(P) == set(rows_alt) | set(cols_alt)   # every good painting is in a family
assert 16 + 32 - 2 == 46
# forced paintings (non-alternating top row) are exactly the column family minus the checkerboards
assert set(start_not) == set(cols_alt) - set(both)
assert set(start_alt) == set(rows_alt)

# traps
assert 16 + 32 == 48            # D: no overlap removed
assert 16 + 32 - 2 * 2 == 44    # B: checkerboards removed twice
assert len(start_not) == 30     # A: forced paintings only
assert 2 ** 5 + 2 ** 5 - 2 == 62  # E: rows family counted as 2^5

# --- variant: 5 rows x 3 columns
V = brute(5, 3)
assert len(V) == full_brute(5, 3) == 2 ** 5 + 2 ** 3 - 2 == 32 + 8 - 2 == 38
print("all checks pass: 46 (C); variant 5x3 -> 38")
