"""Verify c1-010: 3x3 grid, black (1) / white (0), every 2x2 block has exactly 2 black; variant 6 rows x 4 columns."""
from itertools import product


def fits(a, b):
    return all(a[i] + a[i + 1] + b[i] + b[i + 1] == 2 for i in range(len(a) - 1))


def grids(R, C):
    """Row-by-row search over all rows: exact, every block checked."""
    allrows = list(product((0, 1), repeat=C))
    out = [(r,) for r in allrows]
    for _ in range(R - 1):
        out = [g + (r,) for g in out for r in allrows if fits(g[-1], r)]
    return out


alt = lambda s: all(a != b for a, b in zip(s, s[1:]))
flip = lambda s: tuple(1 - x for x in s)


def families(G):
    rows = {g for g in G if all(map(alt, g))}
    cols = {g for g in G if all(map(alt, zip(*g)))}
    assert rows | cols == set(G)
    both = rows & cols
    assert len(both) == 2 and all((g[r][c] - g[0][0] - r - c) % 2 == 0 for g in both for r in range(len(g)) for c in range(len(g[0])))
    return len(rows), len(cols), len(both)


choices, correct_index = [8, 12, 14, 16, 18], 2
G = grids(3, 3)
full = [b for b in product((0, 1), repeat=9)                          # independent: all 512 colorings
        if all(b[3 * r + c] + b[3 * r + c + 1] + b[3 * r + c + 3] + b[3 * r + c + 4] == 2 for r in (0, 1) for c in (0, 1))]
assert len(G) == len(full) == 14 == choices[correct_index]
assert len([(r, c) for r in range(2) for c in range(2)]) == 4         # four blocks

# block rule: blacks in the bottom pair for each top pair
for top, need in (((1, 1), {0}), ((0, 0), {2}), ((1, 0), {1}), ((0, 1), {1})):
    assert {sum(b) for b in product((0, 1), repeat=2) if fits(top, b)} == need

# solution 1
tops = list(product((0, 1), repeat=3))
assert len(tops) == 2 * 2 * 2 == 8
for t in tops:
    nxt = [r for r in tops if fits(t, r)]
    if alt(t):
        assert set(nxt) == {t, flip(t)} and len(nxt) == 2 and all(map(alt, nxt))
    else:
        assert nxt == [flip(t)] and not alt(flip(t))
assert [r for r in tops if fits((1, 1, 0), r)] == [(0, 0, 1)]         # black, black, white -> white, white, black
assert [t for t in tops if alt(t)] == [(0, 1, 0), (1, 0, 1)]
free, forced = [g for g in G if alt(g[0])], [g for g in G if not alt(g[0])]
assert len(free) == 2 * 2 * 2 == 8 and len(forced) == 8 - 2 == 6
assert len({g[0] for g in forced}) == 6                               # one coloring per top row
assert all(all(map(alt, zip(*g))) for g in forced) and all(all(map(alt, g)) for g in free)
assert 8 + 6 == 14

# brief samples P (columns alternate only), Q (rows alternate only), checkerboards K1, K2
S = lambda s: tuple(tuple(int(x == "B") for x in r) for r in s.split("/"))
P, Q, K1 = S("BBW/WWB/BBW"), S("BWB/BWB/WBW"), S("BWB/WBW/BWB")
K2 = tuple(map(flip, K1))
kinds = lambda g: (all(map(alt, g)), all(map(alt, zip(*g))))
assert {P, Q, K1, K2} <= set(G) and [kinds(g) for g in (P, Q, K1, K2)] == [(0, 1), (1, 0), (1, 1), (1, 1)]
assert {g for g in G if kinds(g) == (1, 1)} == {K1, K2}      # the corner color sets the whole checkerboard

# solution 2 + traps
r, c, b = families(G)
assert (r, c, b) == (8, 8, 2) and r + c - b == 14
assert r == choices[0]                 # row family only (bank note)
assert r + c == choices[3]             # overlap not removed (bank note)
assert r + c + b == choices[4]         # overlap added again (bank note)
assert r + c - b - b == choices[1]     # overlap removed twice

# variant
V = grids(6, 4)
vr, vc, vb = families(V)
assert (vr, vc, vb) == (2 ** 6, 2 ** 4, 2) == (64, 16, 2)
assert len(V) == 64 + 16 - 2 == 78 and 78 not in choices + [30, 38, 44, 46, 48, 62]
print("OK: 14 (choice C) = 8 + 6 = 8 + 8 - 2; variant 6x4 -> 78 = 64 + 16 - 2")
