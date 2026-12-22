"""Checks for 2026-12-22-upright-tile-walls (amc_practice_amc10_counting_template:c2-063).
2x7 board, 1x2 and 1x3 tiles (turnable): 60 coverings (choice D). Variant: 2x5 board, 1x2 and 1x4 tiles: 14."""
from collections import Counter
from itertools import product


def tilings(R, C, sizes):
    """All exact covers of an R x C board by 1 x s tiles (s in sizes), either way round."""
    shapes = set()
    for s in sizes:
        shapes.add((1, s)); shapes.add((s, 1))
    cells = [(r, c) for c in range(C) for r in range(R)]
    out = []

    def rec(filled, placed):
        free = [x for x in cells if x not in filled]
        if not free:
            out.append(tuple(sorted(placed))); return
        r, c = free[0]
        for h, w in shapes:
            cs = [(r + i, c + j) for i in range(h) for j in range(w)]
            if all(0 <= a < R and 0 <= b < C and (a, b) not in filled for a, b in cs):
                rec(filled | set(cs), placed + [(r, c, h, w)])
    rec(frozenset(), [])
    return out


def walls(t):  # columns holding an upright (2x1) tile
    return sorted(c for r, c, h, w in t if h == 2)


# --- brute force: the answer
T = {n: tilings(2, n, [2, 3]) for n in range(0, 8)}
a = {n: len(T[n]) for n in T}
assert [a[n] for n in range(8)] == [1, 1, 2, 4, 7, 15, 30, 60], a
choices = [21, 51, 56, 60, 64]
assert choices.index(a[7]) == 3  # correct_index 3 = D

# no 1x3 tile ever stands up on a 2-tall board
assert all(h != 3 for t in T[7] for r, c, h, w in t)
# every upright tile is a 1x2 filling a whole column (a wall)
assert all(h == 2 and w == 1 for t in T[7] for r, c, h, w in t if h > 1)

# --- row table: one row of length m from pieces 2 and 3
def row_ways(m, parts=(2, 3)):
    if m == 0: return 1
    return sum(row_ways(m - p, parts) for p in parts if p <= m)

r = [row_ways(m) for m in range(8)]
assert r == [1, 0, 1, 1, 1, 2, 2, 3]
g = [x * x for x in r]  # stretch between walls: rows independent -> multiply
assert g == [1, 0, 1, 1, 1, 4, 4, 9]
# brute-force check of the stretch table: wall-free coverings of a 2 x m board
for m in range(8):
    assert sum(1 for t in T[m] if not walls(t)) == g[m], m

# --- Solution 1: by number of walls
by_k = Counter(len(walls(t)) for t in T[7])
assert dict(by_k) == {0: 9, 1: 11, 2: 18, 3: 10, 4: 5, 5: 6, 7: 1}, by_k
assert by_k[6] == 0
assert 9 + 11 + 18 + 10 + 5 + 6 + 0 + 1 == 60

def by_walls(n, k, g):
    """sum over stretch lengths (k+1 parts, adding to n-k) of the product of g."""
    tot = 0
    for parts in product(range(n - k + 1), repeat=k + 1):
        if sum(parts) == n - k:
            p = 1
            for x in parts: p *= g[x]
            tot += p
    return tot
assert [by_walls(7, k, g) for k in range(8)] == [9, 11, 18, 10, 5, 6, 0, 1]
# the pieces spoken in Solution 1
assert g[6] * g[0] == 4 and g[0] * g[6] == 4 and g[2] * g[4] + g[3] * g[3] + g[4] * g[2] == 3
assert g[1] * g[5] == 0 and g[5] * g[1] == 0
assert 3 * g[5] == 12 and 6 * g[2] * g[3] == 6 and 12 + 6 == 18          # two walls
assert 4 * g[4] + 6 * g[2] ** 2 == 10                                      # three walls: 4 slots, C(4,2)=6
assert 5 * g[3] == 5 and 6 * g[2] == 6                                     # four / five walls

# --- Solution 2: first wall from the left
def build(n, g):
    A = [1]
    for k in range(1, n + 1):
        A.append(g[k] + sum(g[m] * A[k - 1 - m] for m in range(k)))
    return A
assert build(7, g) == [1, 1, 2, 4, 7, 15, 30, 60]
assert g[5] + g[0]*7 + g[1]*4 + g[2]*2 + g[3]*1 + g[4]*1 == 4 + 7 + 0 + 2 + 1 + 1 == 15
assert g[6] + g[0]*15 + g[1]*7 + g[2]*4 + g[3]*2 + g[4]*1 + g[5]*1 == 4 + 15 + 0 + 4 + 2 + 1 + 4 == 30
# width 7, first wall in column 1..7 (1-indexed), stretch before it has length col-1, rest width 7-col
terms = [g[c - 1] * a[7 - c] for c in range(1, 8)]
assert terms == [30, 0, 7, 4, 2, 4, 4], terms
assert g[7] + sum(terms) == 9 + 30 + 0 + 7 + 4 + 2 + 4 + 4 == 60
# first-wall split matches brute force
for c in range(1, 8):
    assert sum(1 for t in T[7] if walls(t) and walls(t)[0] == c - 1) == terms[c - 1]

# intro fact: one more column more than doubles 2x4 -> 2x5
assert a[4] == 7 and a[5] == 15 and a[5] > 2 * a[4]

# --- traps
assert len(tilings(2, 7, [2])) == 21                         # A: 1x2 tiles only
assert 60 - by_k[0] == 51                                    # B: no-wall coverings left out
# C: drop the 4 "mixed" six-stretches beside one wall (one row 3+3, the other 2+2+2)
mixed = [t for t in T[7] if len(walls(t)) == 1 and walls(t)[0] in (0, 6)
         and len({tuple(sorted(w for rr, c, h, w in t if h == 1 and rr == row)) for row in (0, 1)}) == 2]
assert len(mixed) == 4 and 60 - 4 == 56
assert [2 ** (n - 1) for n in range(1, 8)] == [1, 2, 4, 8, 16, 32, 64]  # E: doubling 1, 2, 4 ...
assert a[4] == 7 != 8                                        # ... breaks at width 4

# --- variant: 2x5 board, 1x2 and 1x4 tiles
V = tilings(2, 5, [2, 4])
assert len(V) == 14
rv = [row_ways(m, (2, 4)) for m in range(6)]
assert rv == [1, 0, 1, 0, 2, 0]
gv = [x * x for x in rv]
assert gv[4] == 4
assert all(len(walls(t)) % 2 == 1 for t in V)                # odd number of walls
assert dict(Counter(len(walls(t)) for t in V)) == {1: 9, 3: 4, 5: 1}
assert 4 + 4 + 1 == 9 and 9 + 4 + 1 == 14
assert build(5, gv)[5] == 14

# Thumb covering exists: wall in column 0, top row 3+3, bottom 2+2+2
thumb = ((0, 0, 2, 1), (0, 1, 1, 3), (0, 4, 1, 3), (1, 1, 1, 2), (1, 3, 1, 2), (1, 5, 1, 2))
assert tuple(sorted(thumb)) in set(T[7])
print("all checks pass: 2x7 -> 60 (D); variant 2x5 with 1x2/1x4 -> 14")
