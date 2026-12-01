"""Verify 2026-11-30-twisted-cube-rectangles
(amc_practice_amc10_geometry_template:c2-038): rectangles with all four corners
among the 27 points of a 3x3x3 grid. Answer 288 (choice D, index 3).
Variant: 3x3x2 grid (18 dots) -> 96.
Run: python3 verify.py
"""
from itertools import combinations, product
from math import comb, acos, degrees, hypot

def sub(a, b): return tuple(i - j for i, j in zip(a, b))
def add(a, b): return tuple(i + j for i, j in zip(a, b))
def dot(a, b): return sum(i * j for i, j in zip(a, b))
def straight(w): return sum(1 for c in w if c) == 1  # along a grid line

def rectangles(dims):
    """Brute force: every set of 4 dots that is a rectangle -> its two side steps."""
    P = list(product(*[range(n) for n in dims]))
    S = set(P)
    out = {}
    for A in P:
        for B in P:
            if B == A: continue
            for D in P:
                if D in (A, B): continue
                u, v = sub(B, A), sub(D, A)
                if dot(u, v): continue
                C = add(B, v)
                if C in S:
                    out.setdefault(frozenset([A, B, C, D]), (u, v))
    return out

def group(uv):
    u, v = uv
    return 1 if straight(u) and straight(v) else 2 if straight(u) or straight(v) else 3

# ---------- main question ----------
R = rectangles((3, 3, 3))
assert len(R) == 288
choices = [54, 81, 234, 288, 342]
correct_index = 3
assert choices[correct_index] == len(R)

g = {k: sum(1 for uv in R.values() if group(uv) == k) for k in (1, 2, 3)}
assert g == {1: 81, 2: 162, 3: 45}, g
assert 81 + 162 + 45 == 288

# Group 1: 3 layer directions x 3 layers x (3 choose 2)^2 = 81
assert 3 * 3 * comb(3, 2) * comb(3, 2) == 81

# Group 2: slanted segments in a 3x3 dot grid = 36 pairs - 18 along rows/cols = 18
grid2 = list(product(range(3), range(3)))
pairs = list(combinations(grid2, 2))
assert len(pairs) == 36
along = [p for p in pairs if p[0][0] == p[1][0] or p[0][1] == p[1][1]]
assert len(along) == 18
slanted = [p for p in pairs if p not in along]
assert len(slanted) == 18
# slanted types: 8 short diagonals (1,1), 8 knight moves (1,2), 2 long diagonals (2,2)
types = {}
for a, b in slanted:
    t = tuple(sorted((abs(a[0] - b[0]), abs(a[1] - b[1]))))
    types[t] = types.get(t, 0) + 1
assert types == {(1, 1): 8, (1, 2): 8, (2, 2): 2}, types
assert 18 * comb(3, 2) * 3 == 162
# The other side of a group-2 rectangle has no step along the straight side (stays in one slice)
for u, v in R.values():
    if group((u, v)) == 2:
        s, o = (u, v) if straight(u) else (v, u)
        axis = [i for i in range(3) if s[i]][0]
        assert o[axis] == 0

# Fitting rule: in each direction the two side steps together use at most 2 steps,
# i.e. the rectangle's box is |u_i| + |v_i| wide, and that must be <= 2.
for u, v in R.values():
    for i in range(3):
        assert abs(u[i]) + abs(v[i]) <= 2
for r, (u, v) in R.items():
    pts = list(r)
    for i in range(3):
        span = max(p[i] for p in pts) - min(p[i] for p in pts)
        assert span == abs(u[i]) + abs(v[i])

# Group 3 argument
# (a) two steps of the form (+-1,+-1,+-1) are never perpendicular: u+v has entries 0/+-2,
#     so |u+v|^2 is 0, 4, 8 or 12, never 3+3 = 6
for u in product((1, -1), repeat=3):
    for v in product((1, -1), repeat=3):
        assert dot(u, v) != 0
        assert sum(c * c for c in add(u, v)) in (0, 4, 8, 12)
        assert all(c in (0, 2, -2) for c in add(u, v))
# (b) so every group-3 rectangle has a side that is flat (a 0 entry)
for u, v in R.values():
    if group((u, v)) == 3:
        assert 0 in u or 0 in v
# (c) flat side in the floor: knight move or long diagonal -> the shortest perpendicular
#     floor shadow needs 3 steps in some direction
for fu, perp in [((1, 2), (2, -1)), ((2, 2), (1, -1))]:
    assert fu[0] * perp[0] + fu[1] * perp[1] == 0
    assert max(abs(fu[0]) + abs(perp[0]), abs(fu[1]) + abs(perp[1])) >= 3
# (d) short diagonal (1,1,0): other side (1,-1,s), s = 0, +-1, +-2
# every group-3 rectangle is one of these (up to symmetry): side lengths^2
kinds = {}
for u, v in R.values():
    if group((u, v)) == 3:
        k = tuple(sorted((dot(u, u), dot(v, v))))
        kinds[k] = kinds.get(k, 0) + 1
assert kinds == {(2, 2): 9, (2, 3): 24, (2, 6): 12}, kinds
# climb 0: 9 layers x 1 tilted square; climb 1: 6 slabs x 4; climb 2: 3 "up" directions x 4
assert 9 * 1 + 6 * 4 + 3 * 4 == 45
# one tilted square per 3x3 layer
sq = [r for r, (u, v) in R.items() if group((u, v)) == 3 and dot(u, u) == dot(v, v)]
assert len(sq) == 9
for r in sq:
    pts = list(r)
    assert any(len({p[i] for p in pts}) == 1 for i in range(3))  # lies in one layer
# climb-1 rectangles: each lies in a 2x2x1 slab; 4 per slab, 6 slabs
from collections import Counter
slab = Counter()
for r, (u, v) in R.items():
    if group((u, v)) == 3 and sorted((dot(u, u), dot(v, v))) == [2, 3]:
        pts = list(r)
        box = tuple((min(p[i] for p in pts), max(p[i] for p in pts)) for i in range(3))
        slab[box] += 1
assert len(slab) == 6 and set(slab.values()) == {4}
# climb-2: whole cube, 12
c2 = [r for r, (u, v) in R.items() if group((u, v)) == 3 and sorted((dot(u, u), dot(v, v))) == [2, 6]]
assert len(c2) == 12
# The four climb-1 rectangles in the floor slab z in {0,1}: bottom side in each corner unit square
corner_sq = Counter()
for r, (u, v) in R.items():
    pts = sorted(r)
    if group((u, v)) == 3 and sorted((dot(u, u), dot(v, v))) == [2, 3]:
        if all(p[2] in (0, 1) for p in pts) and all(p[0] <= 2 and p[1] <= 2 for p in pts):
            bottom = [p for p in pts if p[2] == 0]
            if len(bottom) == 2:
                sqx = min(p[0] for p in bottom); sqy = min(p[1] for p in bottom)
                corner_sq[(sqx, sqy)] += 1
assert dict(corner_sq) == {(0, 0): 1, (0, 1): 1, (1, 0): 1, (1, 1): 1}, corner_sq

# Trap arithmetic
squares = [r for r, (u, v) in R.items() if dot(u, u) == dot(v, v)]
assert len(squares) == 54
small_up = sum(1 for r, (u, v) in R.items() if group((u, v)) == 1 and dot(u, u) == dot(v, v) == 1)
big_up = sum(1 for r, (u, v) in R.items() if group((u, v)) == 1 and dot(u, u) == dot(v, v) == 4)
assert (small_up, big_up) == (36, 9) and 36 + 9 + 9 == 54
assert 288 - 54 == 234          # choice C: squares left out
assert 288 + 54 == 342          # choice E: squares counted twice
assert g[1] == 81               # choice B: only the upright ones
assert 81 + 162 == 243 and 243 not in choices  # forgetting group 3

# Example rectangles used on screen
def is_rect(pts):
    A, B, C, D = pts  # in order around
    return add(A, C) == add(B, D) and dot(sub(B, A), sub(D, A)) == 0
EX = {
    "g1 front wall": [(0, 0, 0), (2, 0, 0), (2, 0, 1), (0, 0, 1)],
    "g2 knight slice": [(0, 0, 0), (0, 2, 1), (2, 2, 1), (2, 0, 0)],
    "g3 tilted square": [(1, 0, 0), (2, 1, 0), (1, 2, 0), (0, 1, 0)],
    "g3 climb one": [(0, 1, 0), (1, 2, 0), (2, 1, 1), (1, 0, 1)],
    "g3 climb two": [(0, 1, 0), (1, 2, 0), (2, 1, 2), (1, 0, 2)],
}
for name, pts in EX.items():
    assert is_rect(pts), name
    assert frozenset(pts) in R, name
# the "two long diagonals" demo from A=(0,1,1): u=(1,1,1), v=(1,-1,-1): not a right angle
u, v = (1, 1, 1), (1, -1, -1)
ang = degrees(acos(dot(u, v) / 3))
assert abs(ang - 109.47) < 0.01
assert sum(c * c for c in add(u, v)) == 4

# ---------- variant: 3 x 3 x 2 block (18 dots) ----------
V = rectangles((3, 3, 2))
gv = {k: sum(1 for uv in V.values() if group(uv) == k) for k in (1, 2, 3)}
assert len(V) == 96 and gv == {1: 36, 2: 54, 3: 6}, gv
assert 2 * 9 + 6 * 3 == 36          # 2 floor layers x 9, 6 walls (3 by 2 dots) x 3
assert 18 * 1 + 6 * 3 * 2 == 54     # 18 floor segments rise; walls: 6 slanted x 3 pairs x 2 ways
w = list(product(range(3), range(2)))
wp = list(combinations(w, 2))
assert len(wp) == 15
assert sum(1 for a, b in wp if a[0] != b[0] and a[1] != b[1]) == 6
assert 2 + 4 == 6                   # two tilted squares + one slab with four
assert 36 + 54 + 6 == 96

# ---------- figure projection: no two dots overlap ----------
def proj(p):
    x, y, z = p
    return (160 + 170 * x + 75 * y, 800 - 45 * y - 170 * z)
pts = [proj(p) for p in product(range(3), repeat=3)]
md = min(hypot(a[0] - b[0], a[1] - b[1]) for a, b in combinations(pts, 2))
assert md > 80, md
xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
assert min(xs) >= 60 and max(xs) <= 940 and min(ys) >= 120 and max(ys) <= 860
print("min dot gap px", round(md, 1), "x", min(xs), max(xs), "y", min(ys), max(ys))
print("all checks passed: 288 (D); groups 81 + 162 + 45; variant 96")
