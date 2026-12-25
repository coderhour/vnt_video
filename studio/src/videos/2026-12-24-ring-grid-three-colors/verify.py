"""amc_practice_amc8_counting_template:c1-743: 3x3 grid, centre blank, other 8 squares red/blue/green, side neighbours differ. 258 (E)."""
from itertools import product

def ring(n, k):
    return sum(all(c[i] != c[i - 1] for i in range(n)) for c in product(range(k), repeat=n))
def rows(n, k):
    return [c for c in product(range(k), repeat=n) if all(a != b for a, b in zip(c, c[1:]))]

# the grid itself, from the picture
cells = [(r, c) for r in range(3) for c in range(3) if (r, c) != (1, 1)]
nb = {p: [q for q in cells if abs(p[0] - q[0]) + abs(p[1] - q[1]) == 1] for p in cells}
assert len(cells) == 8 and all(len(v) == 2 for v in nb.values())           # each square touches just two others
walk = [(0, 0), (0, 1), (0, 2), (1, 2), (2, 2), (2, 1), (2, 0), (1, 0)]
assert all(walk[i - 1] in nb[walk[i]] for i in range(8))                   # one ring; the eighth touches the first
good = [d for d in (dict(zip(cells, c)) for c in product('RBG', repeat=8)) if all(d[p] != d[q] for p in cells for q in nb[p])]
choices, correct_index = [126, 128, 192, 256, 258], 4
assert len(good) == 258 == ring(8, 3) == choices[correct_index]

# solution 1: rows, glue, step up
R8 = rows(8, 3)
assert len(R8) == 384 == 3 * 2 ** 7
bad = [c for c in R8 if c[0] == c[-1]]
glued = {c[:-1] for c in bad}
assert len(glued) == len(bad) == 126 and all(all(g[i] != g[i - 1] for i in range(7)) for g in glued) and ring(7, 3) == 126
row = {n: len(rows(n, 3)) for n in range(3, 9)}
assert row == {3: 12, 4: 24, 5: 48, 6: 96, 7: 192, 8: 384} and 3 * 2 * 2 * 2 == 24
want = {3: 6, 4: 18, 5: 30, 6: 66, 7: 126, 8: 258}
assert ring(3, 3) == 3 * 2 * 1 == 6
for n in range(4, 9):
    assert ring(n, 3) == row[n] - ring(n - 1, 3) == want[n]

# solution 2: left-middle and right-middle first
L, Rt, T, Bm = (1, 0), (1, 2), (0, 1), (2, 1)
def half(l, r, top):
    y = 0 if top else 2
    return [(a, m, b) for a, m, b in product('RBG', repeat=3) if a != l and a != m and b != m and b != r]
for top in (True, False):
    s = half('R', 'R', top); by = {m: sum(x[1] == m for x in s) for m in 'RBG'}
    assert by == {'R': 4, 'B': 1, 'G': 1} and len(s) == 6 and 2 * 2 == 4
    s = half('R', 'B', top); by = {m: sum(x[1] == m for x in s) for m in 'RBG'}
    assert by == {'R': 2, 'B': 2, 'G': 1} and len(s) == 5
assert sum(d[L] == d[Rt] for d in good) == 3 * 6 * 6 == 108
assert sum(d[L] != d[Rt] for d in good) == 6 * 5 * 5 == 150 and 3 * 2 == 6 and 108 + 150 == 258

# traps, as spoken
assert len(bad) == choices[0]                       # A: the rows with matching ends (thrown away, not kept)
assert 2 ** 7 == 128 == choices[1]                  # B: seven doublings, the three colours of the first square forgotten
assert 3 * 2 ** 6 == 192 == choices[2] == row[7]    # C: only seven squares
assert 2 ** 8 == 256 == choices[3]                  # D: two choices for all eight squares

# variant: ring of five stones, four colours
assert len(rows(5, 4)) == 4 * 3 ** 4 == 324 and ring(3, 4) == 4 * 3 * 2 == 24
assert len(rows(4, 4)) == 4 * 3 * 3 * 3 == 108 and ring(4, 4) == 108 - 24 == 84
assert ring(5, 4) == 324 - 84 == 240
print('OK: 258 (E), variant 240')
