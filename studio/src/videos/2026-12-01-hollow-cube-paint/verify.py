"""Verify 2026-12-01-hollow-cube-paint (amc_practice_amc8_counting_template:c1-779)."""
from itertools import product
from collections import deque

DIRS = [(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)]

def painted(solid, n):
    """Faces of unit cubes reachable from outside (flood fill of empty space in a padded box)."""
    lo, hi = -1, n
    start = (lo, lo, lo)
    seen = {start}; q = deque([start])
    while q:
        c = q.popleft()
        for d in DIRS:
            m = tuple(a+b for a, b in zip(c, d))
            if all(lo <= v <= hi for v in m) and m not in solid and m not in seen:
                seen.add(m); q.append(m)
    per = {}
    for c in solid:
        per[c] = sum(tuple(a+b for a, b in zip(c, d)) in seen for d in DIRS)
    return per, seen

def kind(c, n):
    return sum(v in (0, n-1) for v in c)  # 3 = corner, 2 = edge, 1 = face, 0 = inside

# ---- main question: 3x3x3 minus center and 6 face centers
n = 3
solid = {c for c in product(range(n), repeat=3) if kind(c, n) >= 2}
assert len(solid) == 20 and 27 - len(solid) == 7
per, seen = painted(solid, n)
corners = [c for c in solid if kind(c, n) == 3]
edges = [c for c in solid if kind(c, n) == 2]
assert len(corners) == 8 and len(edges) == 12
assert all(per[c] == 3 for c in corners)
assert all(per[c] == 4 for c in edges)
# edge cube: 2 outside faces + 2 faces toward removed face-center cells
for c in edges:
    outside = sum(any(v < 0 or v >= n for v in (a+b for a, b in zip(c, d))) for d in DIRS)
    assert outside == 2
    inside = per[c] - outside
    assert inside == 2
# corner cube: 3 neighbours are all edge cubes (present)
for c in corners:
    nb = [tuple(a+b for a, b in zip(c, d)) for d in DIRS]
    assert sum(m in solid for m in nb) == 3
total = sum(per.values())
assert 8*3 == 24 and 12*4 == 48 and 24 + 48 == 72
assert total == 72
choices = [48, 54, 60, 72, 80]; correct_index = 3
assert choices[correct_index] == total

# Solution 2: outside squares + tunnel walls
outside_sq = 6 * (9 - 1)
assert outside_sq == 48
holes = 6; walls_per_hole = 4
# center cell has no walls (all 6 neighbours are removed face-centre cells)
center = (1, 1, 1)
assert all(tuple(a+b for a, b in zip(center, d)) not in solid for d in DIRS)
for d in DIRS:
    h = tuple(1 + x for x in d)
    assert h not in solid and h in seen
    assert sum(tuple(a+b for a, b in zip(h, e)) in solid for e in DIRS) == walls_per_hole
assert holes * walls_per_hole == 24 and outside_sq + 24 == total

# Check: glued faces (120 faces, 24 joints hide 48)
joints = sum(1 for c in solid for d in DIRS[::2] if tuple(a+b for a, b in zip(c, d)) in solid)
assert joints == 24 and 20*6 == 120 and 120 - 2*joints == 72

# ---- traps (as spoken)
assert 12 * 4 == 48          # A: leave out the corner cubes
assert outside_sq == 48      # A: also = only the outside painted
assert 6 * 9 == 54           # B: the full cube's outside, nothing removed
assert 8*3 + 12*3 == 24 + 36 == 60  # C: three faces per edge cube
assert 8*4 + 12*4 == 32 + 48 == 80  # E: four faces per corner cube

# ---- variant: 4x4x4, keep only the cubes along the 12 edges
n = 4
solid = {c for c in product(range(n), repeat=3) if kind(c, n) >= 2}
per, _ = painted(solid, n)
vc = [c for c in solid if kind(c, n) == 3]; ve = [c for c in solid if kind(c, n) == 2]
assert len(solid) == 32 and len(vc) == 8 and len(ve) == 24 and 12*2 == 24
assert all(per[c] == 3 for c in vc) and all(per[c] == 4 for c in ve)
vt = sum(per.values())
assert 8*3 == 24 and 24*4 == 96 and 24 + 96 == 120 and vt == 120
print("main", total, "variant", vt, "OK")
