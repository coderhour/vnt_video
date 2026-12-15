"""Checks for 2026-12-15-three-rooks-off-diagonal (amc_practice_amc10_mixed_template:c4-050).

3 identical rooks on a 5x5 board, no two in a row/column, none on the long diagonal (r == c).
Choices: 240, 280, 320, 330, 600; correct_index 2 -> 320.
"""
from itertools import combinations, permutations
from math import comb, factorial


def placements(n, k):
    """All sets of k non-attacking rooks on an n x n board (rows/cols 1..n)."""
    out = []
    for rows in combinations(range(1, n + 1), k):
        for cols in combinations(range(1, n + 1), k):
            for p in permutations(cols):
                out.append(tuple(zip(rows, p)))
    return out


def on_diag(pl):
    return sum(1 for r, c in pl if r == c)


# ---------- brute force ----------
ALL = placements(5, 3)
assert len(ALL) == 600
GOOD = [pl for pl in ALL if on_diag(pl) == 0]
TOUCH = [pl for pl in ALL if on_diag(pl) > 0]
assert len(GOOD) == 320 and len(TOUCH) == 280
choices = [240, 280, 320, 330, 600]
assert choices[2] == len(GOOD)

# hook: dodging (320) beats touching (280)
assert len(GOOD) > len(TOUCH)
# breakdown of touching placements by number of rooks on the diagonal
by = {k: sum(1 for pl in ALL if on_diag(pl) == k) for k in range(4)}
assert by == {0: 320, 1: 210, 2: 60, 3: 10}, by

# ---------- total 600 ----------
assert comb(5, 3) == 10 and factorial(3) == 6 and 10 * 10 * 6 == 600

# ---------- Solution 1: inclusion-exclusion ----------
# one chosen diagonal square (i,i) holds a rook: other 2 rooks on the 4x4 left over
one = comb(4, 2) ** 2 * factorial(2)
assert one == 72
for i in range(1, 6):
    assert sum(1 for pl in ALL if (i, i) in pl) == 72
# two chosen diagonal squares: third rook on the 3x3 left over
two = 3 * 3
assert two == 9
for i, j in combinations(range(1, 6), 2):
    assert sum(1 for pl in ALL if (i, i) in pl and (j, j) in pl) == 9
# three chosen diagonal squares: exactly 1 placement each, 10 triples
for t in combinations(range(1, 6), 3):
    assert sum(1 for pl in ALL if all((i, i) in pl for i in t)) == 1
assert comb(5, 1) == 5 and comb(5, 2) == 10 and comb(5, 3) == 10
assert 5 * 72 == 360 and 10 * 9 == 90 and 10 * 1 == 10
assert 600 - 360 == 240            # trap A: stop after the first subtraction
assert 600 - 360 + 90 == 330       # trap D: stop after adding back
assert 600 - 360 + 90 - 10 == 320  # answer
assert 360 - 90 + 10 == 280        # trap B: the placements that touch
# why 360 overcounts: a placement with 2 diagonal rooks is counted twice, with 3 counted 3 times
assert by[1] * 1 + by[2] * 2 + by[3] * 3 == 360
assert by[2] * 1 + by[3] * 3 == 90


# ---------- Solution 2: pick rows, pick columns, then pair them ----------
def pairings_avoiding(R, C):
    """Ways to match rows R to columns C with no (i,i)."""
    return sum(1 for p in permutations(C) if all(r != c for r, c in zip(R, p)))


# example on screen: rows {1,2,3}
R = (1, 2, 3)
cases = {}
for C in combinations(range(1, 6), 3):
    k = len(set(R) & set(C))
    cases.setdefault(k, []).append((C, pairings_avoiding(R, C)))
assert 0 not in cases  # only 2 other numbers (4, 5): every column set shares >= 1 with the rows
assert sorted(cases) == [1, 2, 3]
assert len(cases[3]) == 1 and all(w == 2 for _, w in cases[3])   # same 3 numbers: 2 pairings
assert len(cases[2]) == 6 and all(w == 3 for _, w in cases[2])   # share 2: 3 pairings
assert len(cases[1]) == 3 and all(w == 4 for _, w in cases[1])   # share 1: 4 pairings
assert comb(3, 2) * comb(2, 1) == 6 and comb(3, 1) * comb(2, 2) == 3
per_rows = 1 * 2 + 6 * 3 + 3 * 4
assert per_rows == 32
# share 1 example: rows {1,2,3}, cols {1,4,5}: 6 pairings minus the 2 that put row 1 in column 1
assert pairings_avoiding((1, 2, 3), (1, 4, 5)) == 6 - 2 == 4
# share 2 example: rows {1,2,3}, cols {1,2,4}: listed by hand
ex2 = [p for p in permutations((1, 2, 4)) if all(r != c for r, c in zip((1, 2, 3), p))]
assert ex2 == [(2, 1, 4), (2, 4, 1), (4, 1, 2)], ex2
# share 3: rows {1,2,3}, cols {1,2,3}: the two "rotations"
ex3 = [p for p in permutations((1, 2, 3)) if all(r != c for r, c in zip((1, 2, 3), p))]
assert ex3 == [(2, 3, 1), (3, 1, 2)], ex3
# every row set gives 32 (symmetry), 10 row sets
for R in combinations(range(1, 6), 3):
    assert sum(pairings_avoiding(R, C) for C in combinations(range(1, 6), 3)) == 32
assert 10 * 32 == 320

# ---------- Variant: 3 rooks on a 4x4 board, off the long diagonal ----------
V = placements(4, 3)
assert len(V) == 4 * 4 * 6 == 96
VG = [pl for pl in V if on_diag(pl) == 0]
assert len(VG) == 44
# inclusion-exclusion
assert comb(3, 2) ** 2 * 2 == 18 and 4 * 18 == 72
assert 2 * 2 == 4 and comb(4, 2) * 4 == 24
assert comb(4, 3) * 1 == 4
assert 96 - 72 + 24 - 4 == 44
# rows-then-columns: column set shares >= 2 with the rows (only 1 other number)
R = (1, 2, 3)
vc = {}
for C in combinations(range(1, 5), 3):
    k = len(set(R) & set(C))
    vc.setdefault(k, []).append(pairings_avoiding(R, C))
assert vc == {3: [2], 2: [3, 3, 3]}, vc
assert 2 + 3 * 3 == 11 and 4 * 11 == 44
for R in combinations(range(1, 5), 3):
    assert sum(pairings_avoiding(R, C) for C in combinations(range(1, 5), 3)) == 11
# variant trap values (not the answer)
assert 96 - 72 == 24 and 96 - 72 + 24 == 48

print("all checks passed: answer 320 (C), variant 44")

# line 32 claim: every bad placement ends up removed exactly once (net -1)
from math import comb as _c
for k in (1, 2, 3):
    assert -_c(k, 1) + _c(k, 2) - _c(k, 3) == -1
assert 210 + 60 + 10 == 280 and 600 - 280 == 320
print("line-32 claim ok")
