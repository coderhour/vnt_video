"""verify.py for 2026-12-28-area-one-on-nine-points (amc_practice_amc10_geometry_template:c5-088).
3x3 points, neighbours 1 apart: how many triangles with corners on them have area exactly 1?  Answer 32 (choice D, index 3).
Variant: same 9 points, area exactly 2 -> 8. Checks adapted from 2026-12-14-tic-tac-toe-triangles."""
from itertools import combinations
from collections import Counter


def grid(w, h):
    return [(x, y) for y in range(h) for x in range(w)]


def twice_area(a, b, c):
    return abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]))


def tris(pts, target2):
    return [t for t in combinations(pts, 3) if twice_area(*t) == target2]


def d2(p, q):
    return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2


def shape(t):
    return tuple(sorted(d2(t[i], t[j]) for i, j in ((0, 1), (1, 2), (0, 2))))


def level(p, q):  # horizontal side
    return p[1] == q[1]


def upright(p, q):
    return p[0] == q[0]


def sides(t):
    return [(t[i], t[j]) for i, j in ((0, 1), (1, 2), (0, 2))]


P = grid(3, 3)
A1 = tris(P, 2)
choices = [16, 24, 28, 32, 36]
correct_index = 3
assert len(A1) == 32 == choices[correct_index]

# question facts
allc = list(combinations(P, 3))
assert len(allc) == 84
flat = [t for t in allc if twice_area(*t) == 0]
assert len(flat) == 8                      # 3 rows + 3 columns + 2 diagonals
assert len(allc) - len(flat) == 76

# --- Solution 1: by shape ---
groups = Counter(shape(t) for t in A1)
assert groups == {(1, 4, 5): 16, (2, 2, 4): 8, (1, 5, 8): 8}, groups
# legs 1 and 2: each 1x2 rectangle (2 lying + 2 standing = 4) gives 4 half-rectangles
rects12 = 2 + 2
assert rects12 * 4 == 16
# area of half a 1 by 2 rectangle
assert 1 * 2 / 2 == 1
# isosceles "roofs": legs root 2, long side 2 (level or upright), apex 1 step to the side at the middle
roofs = [t for t in A1 if shape(t) == (2, 2, 4)]
level_roofs = [t for t in roofs if any(level(*s) for s in sides(t))]
upright_roofs = [t for t in roofs if any(upright(*s) for s in sides(t))]
assert len(level_roofs) == 4 and len(upright_roofs) == 4
assert 2 * 1 / 2 == 1                      # base 2, height 1
# skinny obtuse: sides 1, root 5, 2 root 2; long side = one big diagonal, third dot next to one end
skinny = [t for t in A1 if shape(t) == (1, 5, 8)]
bigdiags = [((0, 0), (2, 2)), ((2, 0), (0, 2))]
cnt = 0
for a, b in bigdiags:
    for p in P:
        if p in (a, b):
            continue
        if sorted((d2(p, a), d2(p, b))) == [1, 5]:
            cnt += 1
assert cnt == 8 == len(skinny)
assert all(any(set(dg) <= set(t) for dg in bigdiags) for t in skinny)
# per diagonal: 2 dots next to each end -> 4 per diagonal
assert 2 * 2 == 4 and 4 * 2 == 8
# skinny one: base 1, height 2
assert 1 * 2 / 2 == 1
assert 16 + 8 + 8 == 32

# --- Solution 2: shelf method (a level or upright side), inclusion-exclusion ---
def has_level(t):
    return any(level(*s) for s in sides(t))


def has_upright(t):
    return any(upright(*s) for s in sides(t))


H = [t for t in A1 if has_level(t)]
V = [t for t in A1 if has_upright(t)]
B = [t for t in A1 if has_level(t) and has_upright(t)]
assert len(H) == 24 and len(V) == 24 and len(B) == 16
assert 24 + 24 - 16 == 32
assert all(has_level(t) or has_upright(t) for t in A1)  # every area-1 triangle has one
# shelf count as spoken: level side of length 2 -> third dot in a next row (height 1)
#   top row base: 3 dots in middle row; middle row base: 3 above + 3 below; bottom: 3 -> 12
long_shelf = [t for t in H if any(level(*s) and d2(*s) == 4 for s in sides(t))]
assert len(long_shelf) == 12 == 3 + 6 + 3
# level side of length 1 -> third dot two rows away (height 2): top/bottom rows, 2 shelves each, 3 dots -> 12
short_shelf = [t for t in H if any(level(*s) and d2(*s) == 1 for s in sides(t))]
assert len(short_shelf) == 12 == 2 * 2 * 3
assert not set(long_shelf) & set(short_shelf)
assert 12 + 12 == 24
# a length-1 shelf in the middle row has nothing two rows away
assert all(not any(level(*s) and d2(*s) == 1 and s[0][1] == 1 for s in sides(t)) for t in A1)
# both kinds of side = right triangles with legs 1 and 2 (the 16 from solution 1)
assert set(B) == {t for t in A1 if shape(t) == (1, 4, 5)}

# no level or upright side: corners in 3 different rows and columns -> 6 picks, 2 flat diagonals, 4 triangles
noside = [t for t in allc if len({p[0] for p in t}) == 3 and len({p[1] for p in t}) == 3]
assert len(noside) == 6
noside_real = [t for t in noside if twice_area(*t) > 0]
assert len(noside_real) == 4 and all(twice_area(*t) == 3 for t in noside_real)
# box minus corners for (0,0),(1,2),(2,1): 4 - (1 + 1/2 + 1) = 3/2
assert 4 - (1 + 0.5 + 1) == 1.5

# --- Traps ---
# bank note for B: only triangles with a side of 2 along a row or column = families 1 and 2, i.e. all but the skinny ones
side2 = {t for t in A1 if any((level(*s) or upright(*s)) and d2(*s) == 4 for s in sides(t))}
assert len(side2) == 24 and side2 == set(A1) - set(skinny)
assert len(upright_roofs) == 4                         # C: the roofs that point sideways
assert 16 == groups[(1, 4, 5)]                         # A: only legs 1 and 2
assert 16 + 8 == 24                                    # B (bank): leave out skinny ones
assert len(H) == 24                                    # also 24: only level shelves
assert 16 + 8 + 8 - 4 == 28                            # C: miss the 4 sideways roofs (upright long side)
assert 32 + 4 == 36                                    # E: add the 4 no-shelf triangles (area 3/2)
# area distribution, for the brief
dist = Counter(twice_area(*t) for t in allc if twice_area(*t))
assert dist == {1: 32, 2: 32, 3: 4, 4: 8}, dist

# --- Variant: same 9 points, area exactly 2 ---
VA = tris(P, 4)
assert len(VA) == 8
vH = [t for t in VA if has_level(t)]
vV = [t for t in VA if has_upright(t)]
vB = [t for t in VA if has_level(t) and has_upright(t)]
assert (len(vH), len(vV), len(vB)) == (6, 6, 4) and 6 + 6 - 4 == 8
assert all(has_level(t) or has_upright(t) for t in VA)   # no-shelf triangles have area 3/2
# base x height = 4 with both at most 2 -> only 2 x 2, so every shelf has length 2
assert [(b, h) for b in (1, 2) for h in (1, 2) if b * h == 4] == [(2, 2)]
assert all(d2(*s) == 4 for t in VA for s in sides(t) if level(*s) or upright(*s))
# level shelves: top row 3, middle row 0, bottom row 3
rows = Counter(s[0][1] for t in vH for s in sides(t) if level(*s))
assert rows == {0: 3, 2: 3}
# both kinds: the 4 right triangles on three corners of the grid
corners = [(0, 0), (2, 0), (0, 2), (2, 2)]
assert set(map(frozenset, vB)) == set(map(frozenset, combinations(corners, 3)))
print("all checks pass: answer 32 (choice D), variant 8")
