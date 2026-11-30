"""Verify amc_practice_amc8_mixed_template:c1-922 (4x4x4 cube, two crossing 2x2 middle holes) by voxel brute force,
plus every number the narration states (solutions, traps as spoken, variant)."""

CHOICES = [96, 112, 120, 128, 144]
CORRECT_INDEX = 2


def solid(n, h):
    """n-cube minus a h x h hole front-to-back (along y) and one left-to-right (along x), both centred, same height."""
    lo, hi = (n - h) // 2, (n + h) // 2
    mid = lambda t: lo <= t < hi
    return {(x, y, z) for x in range(n) for y in range(n) for z in range(n)
            if not ((mid(x) and mid(z)) or (mid(y) and mid(z)))}


def faces(S):
    """exposed unit faces, split into vertical-normal (up/down) and sideways."""
    updown = side = 0
    for (x, y, z) in S:
        for d in [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]:
            if (x + d[0], y + d[1], z + d[2]) not in S:
                if d[2]:
                    updown += 1
                else:
                    side += 1
    return updown, side


def outside_faces(S, n):
    """exposed faces lying on the boundary of the n-cube."""
    c = 0
    for (x, y, z) in S:
        for d in [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]:
            q = (x + d[0], y + d[1], z + d[2])
            if q not in S and not all(0 <= t < n for t in q):
                c += 1
    return c


# ---- main question ----
S = solid(4, 2)
ud, sd = faces(S)
total = ud + sd
assert total == 120 and CHOICES[CORRECT_INDEX] == total
assert len(S) == 64 - 24  # 16 + 16 - 8 removed

# Solution 1: outside, then inside
assert 6 * 16 == 96
assert 4 * 4 == 16 and 96 - 16 == 80
assert outside_faces(S, 4) == 80
assert 2 + 2 + 2 + 2 == 8          # one unit of tunnel: 8 squares of wall
assert 4 * 8 == 32                 # four arms, each 1 unit long
assert 4 + 4 == 8                  # crossing room: floor + ceiling
assert total - 80 == 32 + 8        # inside walls
assert 80 + 32 + 8 == 120
assert 96 < 120                    # surface grew

# Solution 2: slabs and pillars
layers = [sum(1 for (x, y, zz) in S if zz == z) for z in range(4)]
assert layers == [16, 4, 4, 16]    # middle layers: only 4 corner cubes
corners = {(x, y) for (x, y, z) in S if z == 1}
assert corners == {(0, 0), (0, 3), (3, 0), (3, 3)}
assert 16 + 16 + 12 + 12 == 56 and 16 - 4 == 12 and ud == 56
assert 4 * 4 * 1 == 16 and 2 * 16 == 32   # slab rims
assert 4 * (1 * 2) == 8 and 4 * 8 == 32   # pillars
assert sd == 32 + 32
assert 56 + 32 + 32 == 120

# Traps as spoken
assert faces(solid(4, 0))[0] + faces(solid(4, 0))[1] == 96          # A: plain cube
assert 4 * 8 == 32 and 80 + 32 == 112                               # B: walls of one tunnel only
assert 2 * 32 == 64 and 80 + 64 == 144                               # E: both full tunnels, no overlap fix
# middle section of each tunnel: floor, ceiling, 2 sides, each 2x2 = 4 -> sides open 2*4 per tunnel, 16 total
assert 2 * 2 * 4 == 16 and 144 - 16 == 128                            # D: remove open sides only
assert 144 - 16 - 8 == 120                                            # floor + ceiling counted twice
# check the "counted twice" story against brute force: 64 full walls - 16 open - 8 double = inside 40
assert 64 - 16 - 8 == total - 80

# ---- variant: 6x6x6, 2x2 holes through the middle ----
V = solid(6, 2)
vt = sum(faces(V))
assert vt == 272
assert 6 * 36 == 216 and 216 - 4 * 4 == 200 and outside_faces(V, 6) == 200
assert 2 * 8 == 16 and 4 * 16 == 64 and 4 + 4 == 8
assert 200 + 64 + 8 == 272
assert vt not in CHOICES

# ---- figure check: the answer is an area, not a length, so the isometric cube can be drawn true to scale.
# Before the pause the figure shows only the labels 4 and 2 (sides). No area/sum may appear before the pause:
# 96 (old surface) would hint "the answer is near 96"; 80, 16, 32, 8 are solution steps.
pre_pause_labels = {4, 2}
assert not pre_pause_labels & {96, 80, 16, 32, 8, 120}
print("OK: answer", total, "(choice C), variant", vt)
