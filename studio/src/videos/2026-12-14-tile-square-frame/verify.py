"""verify.py for 2026-12-14-tile-square-frame (amc_practice_amc8_counting_template:c1-829).
Brute-force tilings of grid cell sets with 1x1 and 1x2 tiles (same-size tiles alike)."""
from functools import lru_cache


def tilings(cells):
    cells = frozenset(cells)

    @lru_cache(None)
    def go(rest):
        if not rest:
            return 1
        c = min(rest)  # first uncovered cell (row, col)
        r, k = c
        n = go(rest - {c})  # single
        for d in [(r, k + 1), (r + 1, k)]:  # domino right / down
            if d in rest:
                n += go(rest - {c, d})
        return n

    return go(cells)


def frame(rows, cols):
    return {(r, c) for r in range(rows) for c in range(cols) if r in (0, rows - 1) or c in (0, cols - 1)}


def strip(n):
    return tilings({(0, i) for i in range(n)})


ring = frame(3, 3)
assert len(ring) == 8 and (1, 1) not in ring
# each square touches exactly two others -> a loop
for (r, c) in ring:
    assert sum((r + dr, c + dc) in ring for dr, dc in [(0, 1), (1, 0), (0, -1), (-1, 0)]) == 2

ANSWER = tilings(ring)
choices = [34, 42, 47, 55, 81]
assert ANSWER == 47 == choices[2], ANSWER

# strip list as spoken: 1, 2, 3, 5, 8, 13, 21, 34 (and 55, 89, 144 in the variant)
S = {n: strip(n) for n in range(1, 12)}
assert [S[n] for n in range(1, 12)] == [1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144]
assert 2 + 1 == 3 and 3 + 2 == 5

# Solution 1: corner (0,0) single / domino right / domino down
corner, right, down = (0, 0), (0, 1), (1, 0)
assert tilings(ring - {corner}) == 21 == S[7]
assert tilings(ring - {corner, right}) == 13 == S[6]
assert tilings(ring - {corner, down}) == 13 == S[6]
assert 21 + 13 + 13 == 47

# Solution 2: cut the seam between (0,0) and (0,1)
def count_cross(cells, a, b, crossing):
    # brute force over all tilings, as explicit lists
    cells = sorted(cells)
    out = []
    def go(rest, tiles):
        if not rest:
            out.append(tiles); return
        c = min(rest); r, k = c
        go(rest - {c}, tiles + [(c,)])
        for d in [(r, k + 1), (r + 1, k)]:
            if d in rest:
                go(rest - {c, d}, tiles + [(c, d)])
    go(frozenset(cells), [])
    return sum(((a, b) in t) == crossing for t in out), len(out)
no_cross, total = count_cross(ring, corner, right, False)
cross, _ = count_cross(ring, corner, right, True)
assert total == 47 and no_cross == 34 == S[8] and cross == 13 == S[6]
assert 34 + 13 == 47

# by number of dominoes (not spoken, sanity): 1, 8, 20, 16, 2
# Traps as spoken
assert S[8] == 34                     # straight strip of eight (bank's choice note)
assert 34 + 21 == 55 and S[7] == 21   # domino across seam wrongly leaving a strip of seven
assert S[3] == 3 and 3 ** 4 == 81     # each side of three squares on its own, 3 ways each
assert 34 + 8 == 42                   # strip 34 plus one lone domino on each of the eight seams
_, _ = count_cross(ring, corner, right, True)
_out = []
def _go(rest, tiles):
    if not rest:
        _out.append(tiles); return
    c = min(rest); r, k = c
    _go(rest - {c}, tiles + [(c,)])
    for d in [(r, k + 1), (r + 1, k)]:
        if d in rest:
            _go(rest - {c, d}, tiles + [(c, d)])
_go(frozenset(ring), [])
_one = [t for t in _out if sum(len(x) == 2 for x in t) == 1]
assert len(_one) == 8 and sum((corner, right) in t for t in _one) == 1  # 7 of the 8 are already in the 34
assert len(ring) == 8                 # eight seams in a loop of eight squares
assert ANSWER not in (34, 42, 55, 81)

# Variant: 4x4 frame, 12 squares around a 2x2 hole
v = frame(4, 4)
assert len(v) == 12 and not ({(1, 1), (1, 2), (2, 1), (2, 2)} & v)
VAR = tilings(v)
assert tilings(v - {corner}) == 144 == S[11]
assert tilings(v - {corner, right}) == 89 == S[10]
assert tilings(v - {corner, down}) == 89
assert 144 + 89 + 89 == 322 == VAR, VAR
assert 34 + 21 == 55 and 55 + 34 == 89 and 89 + 55 == 144

print("answer", ANSWER, "variant", VAR, "OK")
