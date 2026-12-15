"""Verify every number in 2026-12-15-cube-edges-even-red.

Question amc_practice_amc10_counting_template:c5-134: color some of the 12 cube edges red so that every
corner has an even number of red edges. How many ways? Choices 16, 32, 64, 128, 4096; answer 32 (index 1).
"""
from itertools import product, combinations

# Corners (x, y, z) in {0,1}^3: x = left(0)/right(1), y = front(0)/back(1), z = bottom(0)/top(1).
V = list(product((0, 1), repeat=3))
E = [(a, b) for a, b in combinations(V, 2) if sum(p != q for p, q in zip(a, b)) == 1]
assert len(V) == 8 and len(E) == 12
assert all(sum(v in e for e in E) == 3 for v in V)  # 3 edges at every corner


def valid(red, verts=V):
    return all(sum(v in e for e in red) % 2 == 0 for v in verts)


# --- brute force over all 2^12 = 4096 colorings ---
assert 2 ** 12 == 4096
good = [frozenset(e for e, bit in zip(E, bits) if bit) for bits in product((0, 1), repeat=12)]
good = [r for r in good if valid(r)]
assert len(good) == 32
choices = [16, 32, 64, 128, 4096]
assert choices[1] == len(good)  # correct_index 1

# --- Solution 1: even at a 3-edge corner means 0 or 2, so red edges form closed loops ---
for r in good:
    for v in V:
        assert sum(v in e for e in r) in (0, 2)

faces = []
for axis in range(3):
    for val in (0, 1):
        faces.append(frozenset(e for e in E if e[0][axis] == val and e[1][axis] == val))
assert len(faces) == 6 and all(len(f) == 4 for f in faces)
assert all(sum(e in f for f in faces) == 2 for e in E)  # every edge lies on exactly 2 faces


def xor(sets):
    out = frozenset()
    for s in sets:
        out = out ^ s
    return out


def components(red):
    verts = {v for e in red for v in e}
    comps, seen = [], set()
    for s in verts:
        if s in seen:
            continue
        stack, comp = [s], set()
        while stack:
            u = stack.pop()
            if u in comp:
                continue
            comp.add(u)
            stack += [w for e in red if u in e for w in e if w != u]
        seen |= comp
        comps.append(comp)
    return comps


cats = {}
for r in good:
    comps = components(r)
    key = (len(r), len(comps))
    cats[key] = cats.get(key, 0) + 1
# (red edges, number of loops) -> count
assert cats == {(0, 0): 1, (4, 1): 6, (6, 1): 16, (8, 1): 6, (8, 2): 3}, cats

# 4-loops are exactly the 6 faces
four = [r for r in good if len(r) == 4]
assert set(four) == set(faces)
# two 4-loops together = a pair of opposite faces (3 pairs)
two_squares = [r for r in good if len(r) == 8 and len(components(r)) == 2]
opp = {faces[0] | faces[1], faces[2] | faces[3], faces[4] | faces[5]}
assert set(two_squares) == opp
# 6-loops: 12 around two faces that share an edge, 4 zig-zags around three faces at a corner
six = set(r for r in good if len(r) == 6)
around_two = {f ^ g for f, g in combinations(faces, 2) if f & g}
assert len(around_two) == 12 and all(len(s) == 6 for s in around_two)
corner_hex = set()
for v in V:
    at_v = [f for f in faces if any(v in e for e in f)]
    assert len(at_v) == 3
    corner_hex.add(xor(at_v))
assert len(corner_hex) == 4  # opposite corners give the same zig-zag
assert six == around_two | corner_hex and not (around_two & corner_hex)
# zig-zag around a corner uses no edge at that corner nor at the opposite corner
for v in V:
    h = xor([f for f in faces if any(v in e for e in f)])
    opp_v = tuple(1 - c for c in v)
    assert not any(v in e or opp_v in e for e in h)
# 8-loops through all corners: 6 = outlines of a "U" of three faces (middle face + its two opposite neighbours)
eight = set(r for r in good if len(r) == 8 and len(components(r)) == 1)
U = set()
for axis in range(3):          # middle face perpendicular to axis
    for val in (0, 1):
        mid = faces[2 * axis + val]
        for other in range(3):
            if other == axis:
                continue
            U.add(mid ^ faces[2 * other] ^ faces[2 * other + 1])
assert len(U) == 6 and U == eight
assert 1 + 6 + 12 + 4 + 6 + 3 == 32

# --- Solution 2: 5 free edges, 7 forced ---
top = [e for e in E if e[0][2] == 1 and e[1][2] == 1]
vert = [e for e in E if e[0][2] != e[1][2]]
bottom = [e for e in E if e[0][2] == 0 and e[1][2] == 0]
FL, BL, BR, FR = (0, 0, 0), (0, 1, 0), (1, 1, 0), (1, 0, 0)  # bottom corners
ed = lambda a, b: tuple(sorted((a, b)))
E = [tuple(sorted(e)) for e in E]
bottom = [tuple(sorted(e)) for e in bottom]
front = ed(FL, FR)
assert front in bottom
free = [tuple(sorted(e)) for e in top] + [front]
forced_order = [tuple(sorted(e)) for e in vert] + [ed(FL, BL), ed(BL, BR), ed(BR, FR)]
assert len(free) == 5 and len(forced_order) == 7 and set(free) | set(forced_order) == set(E)
count = 0
for bits in product((0, 1), repeat=5):
    red = {e for e, b in zip(free, bits) if b}
    # each top corner fixes its vertical edge
    for v in V:
        if v[2] == 1:
            t = sum(v in e for e in red if e[0][2] == 1 and e[1][2] == 1)
            if t % 2:
                red.add(ed((v[0], v[1], 0), v))
    # walk the bottom: FL fixes FL-BL, BL fixes BL-BR, BR fixes BR-FR
    for corner, nxt in [(FL, ed(FL, BL)), (BL, ed(BL, BR)), (BR, ed(BR, FR))]:
        if sum(corner in e for e in red) % 2:
            red.add(nxt)
    # last corner FR: never chosen, it works by itself
    assert sum(FR in e for e in red) % 2 == 0
    assert valid(red)
    count += 1
assert count == 32 == 2 ** 5
# the 7 forced edges join all 8 corners with no loop (a "tree"): 7 = 8 - 1 and connected
assert len(components(set(forced_order))[0]) == 8 and len(components(set(forced_order))) == 1
# red edge ends: every edge has 2 ends, so the total over all corners is even
for r in good:
    assert sum(sum(v in e for e in r) for v in V) == 2 * len(r)

# --- traps ---
assert 2 ** (12 - 8) == 16          # A: one forced edge per corner, 12 - 8 free
assert 2 ** 6 == 64                 # C: any set of faces; but each pattern made twice
combos = {}
for bits in product((0, 1), repeat=6):
    p = xor([f for f, b in zip(faces, bits) if b])
    combos[p] = combos.get(p, 0) + 1
assert len(combos) == 32 and all(c == 2 for c in combos.values())
assert xor(faces) == frozenset()    # all six faces together cancel
assert 2 ** 7 == 128                # D: coloring the 7 tree edges freely instead
# 128 > 32, and e.g. all 7 tree edges red is invalid
assert not valid(set(forced_order))
assert 2 ** 12 == 4096              # E: no rule

# --- variant: triangular prism, 6 corners, 9 edges, 3 edges at every corner ---
PV = [(i, lvl) for lvl in (0, 1) for i in range(3)]
PE = [((i, 0), ((i + 1) % 3, 0)) for i in range(3)] + [((i, 1), ((i + 1) % 3, 1)) for i in range(3)] \
    + [((i, 0), (i, 1)) for i in range(3)]
assert len(PE) == 9 and all(sum(v in e for e in PE) == 3 for v in PV)
pgood = [r for r in (frozenset(e for e, b in zip(PE, bits) if b) for bits in product((0, 1), repeat=9))
         if valid(r, PV)]
assert len(pgood) == 16 == 2 ** (9 - (6 - 1))
# free: the top triangle's 3 edges + 1 bottom edge = 4; forced: 3 uprights + 2 bottom edges = 5
assert 9 - 5 == 4 and 2 ** 4 == 16
# loops: empty 1, two triangles 2, both triangles 1, three square sides 3, triangle+square 5-loops 6, ... total 16
pc = {}
for r in pgood:
    k = (len(r), len(components(r)))
    pc[k] = pc.get(k, 0) + 1
assert pc == {(0, 0): 1, (3, 1): 2, (4, 1): 3, (5, 1): 6, (6, 1): 3, (6, 2): 1}, pc
assert sum(pc.values()) == 16
print("all checks pass: cube 32, variant prism 16")

# --- extra claims in the narration ---
# light/dark corners: every edge joins corners of different parity, so loops have even length
assert all(sum(a) % 2 != sum(b) % 2 for a, b in E)
assert {len(r) for r in good} == {0, 4, 6, 8}
# a 6-loop skips 2 corners: adjacent pair -> 12 loops (around the 2 faces avoiding both), opposite -> 4, face-diagonal -> none
for r in six:
    skipped = [v for v in V if not any(v in e for e in r)]
    assert len(skipped) == 2
    d = sum(p != q for p, q in zip(*skipped))
    assert d in (1, 3)
    if d == 1:
        avoid = [f for f in faces if not any(v in e for e in f for v in skipped)]
        assert len(avoid) == 2 and r == avoid[0] ^ avoid[1]
# 8-loop splits the 6 faces into two U shapes of 3
for r in eight:
    us = [mid for mid in U if mid == r]
    assert len(us) == 1
print("narration claims pass")
# 12 U shapes (middle face 6 ways x bend 2 ways), two per 8-loop
ushapes = []
for axis in range(3):
    for val in (0, 1):
        for other in range(3):
            if other != axis:
                ushapes.append(faces[2 * axis + val] ^ faces[2 * other] ^ faces[2 * other + 1])
assert len(ushapes) == 12 and all(ushapes.count(r) == 2 for r in eight)
# variant forcing: top triangle 3 edges + bottom edge (0,0)-(1,0) free; uprights, then bottom corners 0 -> 2 -> ... forced
pcount = 0
for bits in product((0, 1), repeat=4):
    pfree = PE[3:6] + [PE[0]]
    red = {e for e, b in zip(pfree, bits) if b}
    for i in range(3):
        if sum((i, 1) in e for e in red) % 2:
            red.add(((i, 0), (i, 1)))
    # bottom corner 0 has edges 0-1 (free), 2-0, upright: forces 2-0; corner 2 forces 1-2; corner 1 checks itself
    if sum((0, 0) in e for e in red) % 2:
        red.add(PE[2])
    if sum((2, 0) in e for e in red) % 2:
        red.add(PE[1])
    assert valid(red, PV)
    pcount += 1
assert pcount == 16
print("variant forcing pass")
