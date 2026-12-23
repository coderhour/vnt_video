"""Verify amc_practice_amc8_counting_template:c1-789 (5x5x5 cube, three 1x1 tunnels through the center)."""
from itertools import product


def build(n, w=1):
    """n x n x n cube, three w x w tunnels through the center along each axis."""
    lo = (n - w) // 2
    mid = set(range(lo, lo + w))
    cells = set(product(range(n), repeat=3))
    removed = {c for c in cells if sum(v in mid for v in c) >= 2}
    solid = cells - removed
    painted = set()
    for c in solid:
        for d in range(3):
            for s in (-1, 1):
                nb = list(c); nb[d] += s; nb = tuple(nb)
                if not (0 <= nb[d] < n) or nb in removed:
                    painted.add(c)
    return solid, removed, painted, mid


n = 5
solid, removed, painted, mid = build(n)
bare = solid - painted
CHOICES = [8, 12, 15, 20, 27]
assert len(bare) == CHOICES[0] == 8                      # correct_index 0
assert len(removed) == 13                                 # 3*5 - 2 (shared center counted 3 times)
assert 3 * 5 == 15 and 3 * 5 - 2 == 13

inside = {c for c in product(range(1, n - 1), repeat=3)}
assert len(inside) == 27                                  # hidden 3x3x3
assert len(inside & removed) == 7                         # center + 6 face centers of the hidden block
left = inside - removed
assert len(left) == 20                                    # trap D: forget tunnel paint
assert bare <= left
# classify the 20 by how many coordinates are the middle (2)
corners = {c for c in left if sum(v == 2 for v in c) == 0}
edges = {c for c in left if sum(v == 2 for v in c) == 1}
assert len(corners) == 8 and len(edges) == 12 and corners | edges == left
assert edges <= painted and not (corners & painted)       # every edge-middle touches a tunnel; corners don't
# each edge-middle touches exactly two tunnel cubes; each face-center hole has 4 painted neighbours
for e in edges:
    nbs = [tuple(e[i] + (s if i == d else 0) for i in range(3)) for d in range(3) for s in (-1, 1)]
    assert sum(nb in removed for nb in nbs) == 2
assert 6 * 4 // 2 == 12                                   # 6 holes x 4 neighbours, each edge cube counted twice
# traps
assert 27 - 7 == 20          # D: tunnels dug out, tunnel walls forgotten
assert 27 == 3 ** 3          # E: ignore tunnels entirely
assert len(edges) == 12      # B: the painted edge-middles counted instead
assert 27 - 12 == 15         # C: "That's what you'd get if you" took away the 12 painted but left the 7 tunnel cubes in
assert 20 - 12 == 8

# Solution 2: layers top to bottom (y = axis 1). Inner 3x3 of each middle layer.
per_layer = [len({c for c in bare if c[1] == y}) for y in range(n)]
assert per_layer == [0, 4, 0, 4, 0], per_layer
# middle layer y=2: the inner 3x3 keeps only its 4 corners, all painted (they touch the plus sign)
mid_inner = {(x, 2, z) for x in range(1, 4) for z in range(1, 4)} - removed
assert len(mid_inner) == 4 and mid_inner <= painted
# second layer y=1: hole in the center, 4 side cubes painted, 4 corners bare
l1 = {(x, 1, z) for x in range(1, 4) for z in range(1, 4)} - removed
assert len(l1) == 8 and len(l1 & painted) == 4
assert 4 + 0 + 4 == 8

# old single-tunnel answer for the same cube (near-twin 2026-11-18-cube-tunnel) is 12 -> the trap B number
cells = set(product(range(5), repeat=3))
one = {c for c in cells if c[0] == 2 and c[1] == 2}
sol1 = cells - one
p1 = {c for c in sol1 if any(v in (0, 4) for v in c) or any(
    tuple(c[i] + (s if i == d else 0) for i in range(3)) in one for d in range(3) for s in (-1, 1))}
assert len(sol1 - p1) == 12

# Variant: 7x7x7, three 1x1 tunnels through the center
s7, r7, p7, _ = build(7)
b7 = s7 - p7
inside7 = set(product(range(1, 6), repeat=3))
assert len(inside7) == 125
assert len(inside7 & r7) == 13                            # 3*5 - 2
assert 3 * 5 - 2 == 13 and 125 - 13 == 112
paint7 = (inside7 - r7) & p7
assert len(paint7) == 36, len(paint7)
# every painted inside cube lies in exactly one middle slab (one coordinate = 3), 12 per slab
for a in range(3):
    slab = {c for c in paint7 if c[a] == 3}
    assert len(slab) == 12
    plane = {c for c in inside7 if c[a] == 3}
    assert len(plane & r7) == 9 and len(plane - r7) == 16 and len((plane - r7) - p7) == 4
assert all(sum(v == 3 for v in c) == 1 for c in paint7)
assert 3 * 12 == 36
VAR = len(b7)
assert VAR == 125 - 13 - 36 == 76, VAR
assert 125 - 13 == 112 and 112 - 36 == 76
# main problem, same slab view: each middle slab of the hidden 3x3x3 keeps 4 cubes, all painted
for a in range(3):
    plane = {c for c in inside if c[a] == 2}
    assert len(plane - removed) == 4 and (plane - removed) <= painted
assert 3 * 3 - 2 == 7 and 3 * 4 == 12 and 27 - 7 - 12 == 8
# bare cubes of the variant: 8 corner blocks of 2x2x2 (no middle coordinate) + 4 per slab
assert len({c for c in b7 if 3 not in c}) == 64 and 64 + 3 * 4 == 76
# variant layers top to bottom
lay7 = [len({c for c in b7 if c[1] == y}) for y in range(7)]
assert lay7 == [0, 20, 16, 4, 16, 20, 0]
print("bare", len(bare), "variant", VAR, "layers", per_layer, lay7)
print("OK")

# ---- every number the narration states (as spoken) ----
assert 1 + 6 == 7                                  # sol1-dig L3: center + six face centers
assert len(inside & removed) == 1 + 6
assert 27 - 7 - 12 == 8                            # sol1-reveal L1-2
# sol2: positions 1..5 (here 0..4). Bare cubes use only 2/4 (here 1/3) in every direction
pos_bare = {c for c in product((1, 3), repeat=3)}
assert pos_bare == bare and 2 * 2 * 2 == 8
# a remaining inside cube with exactly one middle position is painted (sol2 L4-5)
assert all(c in painted for c in left if sum(v == 2 for v in c) == 1)
# traps: Vivian's 20 = 27 - 7; 12 edge middles; C 15 = 27 - 12; E 27
assert 27 - 7 == 20 and 27 - 12 == 15
# variant (positions 1..7 = 0..6, middle 4 = index 3)
no_mid = {c for c in b7 if 3 not in c}
assert no_mid == {c for c in product((1, 2, 4, 5), repeat=3)} and 4 * 4 * 4 == 64
one_mid = {c for c in b7 if sum(v == 3 for v in c) == 1}
assert len(one_mid) == 12 and all(all(v in (1, 5) for v in c if v != 3) for c in one_mid)
assert 2 * 2 == 4 and 3 * 4 == 12 and 64 + 12 == 76
assert all(sum(v == 3 for v in c) < 2 for c in b7)   # nothing else
print("narration numbers OK")
