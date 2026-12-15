"""Verify 2026-12-14-tunnel-double-paint (amc_practice_amc8_counting_template:c1-790).
n x n x n cube, centered h x h tunnel from top face to bottom face (along z).
Outside + tunnel walls painted. Count unit cubes with exactly two painted faces."""
from collections import Counter

def build(n, h):
    lo = (n - h) // 2
    hole = lambda x, y: lo <= x < lo + h and lo <= y < lo + h
    cells = {(x, y, z) for x in range(n) for y in range(n) for z in range(n) if not hole(x, y)}
    def painted(c):
        x, y, z = c
        k = 0
        for d in [(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)]:
            nb = (x+d[0], y+d[1], z+d[2])
            if nb not in cells:  # outside the big cube, or inside the tunnel
                k += 1
        return k
    return cells, painted, lo

def count(n, h, faces=2):
    cells, painted, _ = build(n, h)
    return sum(1 for c in cells if painted(c) == faces)

choices = [32, 48, 56, 60, 64]
correct_index = 4
ans = count(6, 2)
assert ans == 64 == choices[correct_index], ans

n, h = 6, 2
cells, painted, lo = build(n, h)
outside = lambda c: sum(1 for v in c for b in (0, n-1) if v == b)  # outside faces
def tunnel_faces(c):
    x, y, z = c
    return sum(1 for d in [(1,0),(-1,0),(0,1),(0,-1)]
               if lo <= x+d[0] < lo+h and lo <= y+d[1] < lo+h)
# no cube touches two tunnel walls
assert max(tunnel_faces(c) for c in cells) == 1
# Solution 1: outer edges
assert 6 - 2 == 4 and 12 * 4 == 48
edge2 = [c for c in cells if outside(c) == 2]
assert len(edge2) == 48 and all(painted(c) == 2 for c in edge2)
corners = [c for c in cells if outside(c) == 3]
assert len(corners) == 8 and all(painted(c) == 3 for c in corners)
# face-neighbours of the hole: 8 per layer, 2 on each of its 4 sides
for z in range(n):
    layer_nb = [c for c in cells if c[2] == z and tunnel_faces(c) == 1]
    assert len(layer_nb) == 8
    exp = 2 if z in (0, n-1) else 1
    assert all(painted(c) == exp for c in layer_nb)
# 4 corner cubes of the hole's ring: touch only along an edge -> top layer: 1 painted face
ring = [(x, y) for x in range(lo-1, lo+h+1) for y in range(lo-1, lo+h+1)
        if not (lo <= x < lo+h and lo <= y < lo+h)]
assert len(ring) == 12
diag = [(x, y) for (x, y) in ring if x in (lo-1, lo+h) and y in (lo-1, lo+h)]
assert len(diag) == 4
assert all(painted((x, y, 0)) == 1 for x, y in diag)
assert all(painted((x, y, 2)) == 0 for x, y in diag)
assert 48 + 8 + 8 == 64

# Solution 2: layer by layer
per_layer = [sum(1 for c in cells if c[2] == z and painted(c) == 2) for z in range(n)]
assert per_layer == [24, 4, 4, 4, 4, 24], per_layer
top = [c for c in cells if c[2] == 0]
assert all(painted(c) >= 1 for c in top)  # every top cube has a painted top
top_border = [c for c in top if outside(c) == 2]  # top + one side
assert len(top_border) == 16 == 4 * 4
assert 16 + 8 == 24
mid = [c for c in cells if c[2] == 2 and painted(c) == 2]
assert len(mid) == 4 and all(outside(c) == 2 for c in mid)  # the 4 corner columns
assert 4 * 4 == 16 and 24 + 24 + 16 == 64

# Traps
assert count(6, 0) == 48 == choices[1]          # B: no tunnel / outer edges only (bank note)
assert 48 + 8 == 56 == choices[2]               # C: tunnel cubes in one end layer only (bank note)
assert 12 * 5 == 60 == choices[3]               # D: what you'd get taking only one corner off each edge
assert 4 * 4 == 16 and 16 + 16 == 32 == choices[0]  # A: 4 standing edges + 16 tunnel cubes
# (forgetting the 8 edges around top and bottom: 8 * 4 = 32 cubes)
assert 8 * 4 == 32 and 48 - 32 == 16

# Variant: 8x8x8, 4x4 tunnel top to bottom
v = count(8, 4)
assert 8 - 2 == 6 and 12 * 6 == 72
assert 4 * 4 == 16 and 16 + 16 == 32
assert 72 + 32 == 104 == v, v
vc, vp, vlo = build(8, 4)
assert vlo == 2 and 2 >= 1  # ring row (index 1) is not on the outside
print("choice counts 6x6x6:", Counter(painted(c) for c in cells))
print("OK: answer", ans, "(choice E, index 4); variant", v)
