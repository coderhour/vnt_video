"""Verify 2026-11-18-cube-tunnel (amc_practice_amc8_counting_template:c1-778).

An n x n x n cube of unit cubes. Cells (x, d, z): x = 0..n-1 left->right on the front face, d = 0..n-1 depth
(front -> back, the tunnel direction), z = 0..n-1 bottom -> top. The 1 x 1 tunnel is the column (c, d, c), c = n // 2,
for every d. The outside and the tunnel walls are painted. A cube is painted iff one of its FACES lies on the
outer surface or on a tunnel wall (face-adjacent to a missing tunnel cell). Count cubes with no paint.
"""
CHOICES = [9, 12, 18, 24, 27]
CORRECT_INDEX = 1


def build(n):
    c = n // 2
    tunnel = {(c, d, c) for d in range(n)}
    cells = [(x, d, z) for x in range(n) for d in range(n) for z in range(n) if (x, d, z) not in tunnel]
    return c, tunnel, cells


def on_outside(cell, n):
    return any(v == 0 or v == n - 1 for v in cell)


def wall_faces(cell, tunnel, walls=None):
    """Which tunnel walls this cube shares a face with. walls = subset of {'floor','ceiling','left','right'}."""
    x, d, z = cell
    out = set()
    if (x, d, z + 1) in tunnel: out.add('floor')     # cube under the tunnel: its top face is the tunnel floor
    if (x, d, z - 1) in tunnel: out.add('ceiling')
    if (x + 1, d, z) in tunnel: out.add('left')      # cube left of the tunnel: tunnel's left wall
    if (x - 1, d, z) in tunnel: out.add('right')
    if walls is not None:
        out &= walls
    return out


def unpainted(n, walls=None):
    c, tunnel, cells = build(n)
    return [cl for cl in cells if not on_outside(cl, n) and not wall_faces(cl, tunnel, walls)]


# ---------------- main question (n = 5) ----------------
n = 5
c, tunnel, cells = build(n)
assert len(tunnel) == 5 and len(cells) == 120
bare = unpainted(n)
assert len(bare) == 12
assert CHOICES[CORRECT_INDEX] == 12
# the 12 are the four corner columns of the hidden 3x3x3 block, depth 1..3
assert sorted(bare) == sorted((x, d, z) for x in (1, 3) for z in (1, 3) for d in (1, 2, 3))

# corner cubes of the ring touch the tunnel only along an edge (diagonal), never a face
for x in (1, 3):
    for z in (1, 3):
        cl = (x, 2, z)
        assert not wall_faces(cl, tunnel)
        assert any(abs(x - tx) == 1 and abs(z - tz) == 1 and d == td for (tx, td, tz) in tunnel for d in [2])

# ---- Solution 1: slices across the tunnel (fixed depth d) ----
per_slice = [sum(1 for cl in bare if cl[1] == d) for d in range(n)]
assert per_slice == [0, 4, 4, 4, 0]                   # front and back slices: all painted
for d in range(n):
    sl = [cl for cl in cells if cl[1] == d]
    assert len(sl) == 24                              # 5 x 5 square with the hole
    border = [cl for cl in sl if cl[0] in (0, 4) or cl[2] in (0, 4)]
    assert len(border) == 16                          # outer ring, on the outside
    ring = [cl for cl in sl if cl not in border]
    assert len(ring) == 8                             # 3 x 3 middle minus the hole
    side = [cl for cl in ring if wall_faces(cl, tunnel)]
    assert len(side) == 4                             # above, below, left, right of the hole
assert 3 * 4 == 12

# ---- Solution 2: hidden block minus tunnel minus wall cubes ----
hidden = [(x, d, z) for x in range(1, 4) for d in range(1, 4) for z in range(1, 4)]
assert len(hidden) == 27
tunnel_inside = [t for t in tunnel if t in hidden]
assert len(tunnel_inside) == 3                        # 5 long, only the middle 3 inside the hidden block
wall_cubes = [cl for cl in hidden if cl not in tunnel and wall_faces(cl, tunnel)]
assert len(wall_cubes) == 12 and 4 * 3 == 12
for d in (1, 2, 3):
    assert sum(1 for cl in wall_cubes if cl[1] == d) == 4
assert 27 - 3 - 12 == 12
# what's left: four corner columns of three
assert len({(x, z) for x, d, z in bare}) == 4 and all(sum(1 for b in bare if (b[0], b[2]) == k) == 3
                                                     for k in {(x, z) for x, d, z in bare})

# ---- Complement check: 120 cubes left, outer shell present = 98 - 2 = 96, wall cubes 12 ----
shell = [cl for cl in cells if on_outside(cl, n)]
assert len(shell) == 125 - 27 - 2 == 96
assert 120 - 96 - 12 == 12

# ---------------- traps ----------------
# E 27: forget the tunnel entirely -> whole hidden block
assert len(hidden) == 27 == CHOICES[4]
# D 24: remove the 3 tunnel cubes, forget the walls are painted
assert len([cl for cl in hidden if cl not in tunnel]) == 24 == CHOICES[3]
assert 27 - 3 == 24
# C 18: paint only the two walls you can see in the picture (the floor and one side wall)
#       -> per middle layer 8 ring cubes - 2 painted = 6, times 3 layers
visible = {'floor', 'right'}   # either side gives the same count
assert len(unpainted(n, walls=visible)) == 18 == CHOICES[2]
assert len(unpainted(n, walls={'floor', 'left'})) == 18
assert 8 - 2 == 6 and 3 * 6 == 18
# A 9: take the tunnel away twice. Plus sign of 5 per layer (tunnel + 4 neighbours), 3 layers = 15,
#      27 - 15 already removes the tunnel; subtracting its 3 cubes again gives 9.
plus = [cl for cl in hidden if cl in tunnel or wall_faces(cl, tunnel)]
assert len(plus) == 15 and 3 * 5 == 15
assert 27 - 15 == 12 and 27 - 15 - 3 == 9 == CHOICES[0]

# every wrong choice has a story
assert sorted([27, 24, 18, 9]) == sorted(v for i, v in enumerate(CHOICES) if i != CORRECT_INDEX)

# ---------------- variant: 7 x 7 x 7, same 1 x 1 tunnel front to back through the middle ----------------
m = 7
vb = unpainted(m)
assert len(vb) == 100
assert 5 ** 3 == 125                                   # hidden block 5 x 5 x 5
cv, tv, _ = build(m)
hid7 = [(x, d, z) for x in range(1, 6) for d in range(1, 6) for z in range(1, 6)]
assert len([t for t in tv if t in hid7]) == 5          # tunnel 7 long, middle 5 inside
assert len([cl for cl in hid7 if cl not in tv and wall_faces(cl, tv)]) == 20 == 4 * 5
assert 125 - 5 - 20 == 100
per7 = [sum(1 for cl in vb if cl[1] == d) for d in range(m)]
assert per7 == [0, 20, 20, 20, 20, 20, 0]              # each middle slice: 25 - 5 = 20
assert 25 - 5 == 20 and 5 * 20 == 100

print("main: 12 unpainted (choice B) | sol1: 3 slices x 4 = 12 | sol2: 27 - 3 - 12 = 12 | check: 120 - 96 - 12 = 12")
print("traps: E 27 (no tunnel), D 24 (27 - 3), C 18 (2 walls: 3 x 6), A 9 (27 - 15 - 3)")
print("variant 7x7x7: 125 - 5 - 20 = 100 = 5 slices x (25 - 5)")
print("all checks passed")
