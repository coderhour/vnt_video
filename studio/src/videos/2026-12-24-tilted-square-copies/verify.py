"""verify.py: 2026-12-24-tilted-square-copies (amc_practice_amc8_geometry_template:c1-389)."""
from itertools import combinations

def squares(rows, cols, area):
    """Every 4-dot square of this area, as a frozenset (found from each pair of dots taken as a side)."""
    P = {(x, y) for x in range(cols) for y in range(rows)}
    out = set()
    for a in P:
        for b in P:
            dx, dy = b[0]-a[0], b[1]-a[1]
            if dx*dx + dy*dy == area:
                s = [a, b, (b[0]-dy, b[1]+dx), (a[0]-dy, a[1]+dx)]
                if all(p in P for p in s): out.add(frozenset(s))
    return out

def box(s):
    xs, ys = [p[0] for p in s], [p[1] for p in s]
    return min(xs), min(ys), max(xs)-min(xs), max(ys)-min(ys)

def sums(n):
    sq = [k*k for k in range(n+1) if k*k <= n]
    return sq, [(a, b) for a in sq for b in sq if a >= b and a+b == n]

choices = [2, 4, 6, 8, 16]
S = squares(5, 5, 5)
assert len(S) == 8 == choices[3]
shown = frozenset([(1, 0), (3, 1), (2, 3), (0, 2)])
assert shown in S
assert sums(5) == ([0, 1, 4], [(4, 1)]) and 3**2 > 5
assert {box(s)[2:] for s in S} == {(3, 3)}
places = {box(s)[:2] for s in S}
assert places == {(x, y) for x in range(2) for y in range(2)} and len(places) == 4
rel = lambda s: frozenset((x-box(s)[0], y-box(s)[1]) for x, y in s)
assert len({rel(s) for s in S}) == 2                         # two leans per box
low = lambda s: sorted(s, key=lambda p: p[1])[0]
for s in S:                                                 # exactly one lowest corner, 1 or 2 steps along the box
    assert sum(p[1] == low(s)[1] for p in s) == 1
assert {low(s)[0]-box(s)[0] for s in S} == {1, 2}
# sol2: reach from the lowest corner, and its spots
def reach(s):
    x, y = low(s); xs = [p[0] for p in s]
    return x-min(xs), max(xs)-x, max(p[1] for p in s)-y
assert reach(shown) == (1, 2, 3)
same = [s for s in S if reach(s) == (1, 2, 3)]; twin = [s for s in S if reach(s) == (2, 1, 3)]
assert len(same) == len(twin) == 4
assert {low(s) for s in same} == {(x, y) for x in (1, 2) for y in (0, 1)}   # not column 0, not the last two; bottom two rows
# traps as spoken
assert len(same) == choices[1]                              # B one lean
assert len([s for s in S if box(s)[:2] == (0, 0)]) == choices[0]   # A one box
assert all(len([s for s in S if box(s)[:2] != p]) == choices[2] for p in places)   # C one place missed
quarter = lambda s: frozenset((3-y, x) for x, y in s)       # quarter turn of a 3 x 3 box
mirror = lambda s: frozenset((3-x, y) for x, y in s)
assert quarter(shown) == shown and mirror(shown) != shown and mirror(shown) in S
assert 4*4 == choices[4]
# variant: 6 rows of 7 dots, area 10
V = squares(6, 7, 10)
assert len(V) == 12 and sums(10) == ([0, 1, 4, 9], [(9, 1)]) and 4**2 > 10
assert 4 - 3 + 1 == 2 and (6 - 4 + 1, 5 - 4 + 1) == (3, 2)      # spots = grid width - box width + 1
assert {box(s)[2:] for s in V} == {(4, 4)}
vp = {box(s)[:2] for s in V}
assert len({p[0] for p in vp}) == 3 and len({p[1] for p in vp}) == 2 and len(vp) == 6
print('main 8 (D), variant 12 OK')
